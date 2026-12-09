import assert from 'node:assert/strict';
import { test } from 'node:test';
import { base, newViewport, visit } from './browser-site.mjs';

// Fixed-header navigation is shared by every route. Exercise the actual links
// so browser fragment navigation, React state and scroll locking run together.
test('phone menu fills the available viewport before and after scrolling', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/');
    for (const offset of [640, 0]) {
      await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), offset);
      if (offset) await page.locator('nav.backdrop-blur-xl').waitFor();
      await page.getByRole('button', { name: 'Open menu' }).tap();
      const panel = page.locator('.m-menu-panel');
      const size = await panel.evaluate(el => {
        const box = el.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom, header: document.querySelector('nav').getBoundingClientRect().bottom, height: innerHeight };
      });
      assert.ok(Math.abs(size.top - size.header) <= 1 && Math.abs(size.bottom - size.height) <= 1,
        'scroll ' + offset + ': ' + JSON.stringify(size));
      assert.equal(await panel.locator('a').count(), 23);
      const last = panel.locator('a').last();
      await last.scrollIntoViewIfNeeded();
      assert.equal(await last.evaluate(el => {
        const box = el.getBoundingClientRect();
        return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest('a') === el;
      }), true);
      await page.getByRole('button', { name: 'Close menu' }).tap();
    }
  } finally { await ctx.close(); }
});

test('choosing About releases the phone menu even on the same fragment', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/');
    for (let selection = 0; selection < 2; selection++) {
      await page.getByRole('button', { name: 'Open menu' }).tap();
      await page.locator('.m-menu-panel a[href="/#about"]').tap();
      await page.waitForURL('**/#about');
      await page.locator('.m-menu-panel').waitFor({ state: 'detached', timeout: 2500 });
      assert.equal(await page.locator('.m-menu-toggle').getAttribute('aria-expanded'), 'false');
      assert.notEqual(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY), 'hidden');
    }
    const beforeSwipe = await page.evaluate(() => scrollY);
    const touch = await ctx.newCDPSession(page);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y: 620 }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 180, y: 360 }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(start => scrollY > start + 40, beforeSwipe);
  } finally { await ctx.close(); }
});

test('switching to desktop navigation releases an open touch menu', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/');
    await page.getByRole('button', { name: 'Open menu' }).tap();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForFunction(() => !document.documentElement.classList.contains('m-menu-open'), null, { timeout: 2500 });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded'), 'false');
  } finally { await ctx.close(); }
});

for (const [id, link, label] of [
  ['services', 'footer a[href="/#services"]', 'What We Do'],
  ['about', 'footer a[href="/#about"]', 'Serving since'],
  ['quote', 'a[href="#quote"]', 'Request a Free Quote'],
]) {
  test('the ' + id + ' link lands with its first label clear of the fixed header', async () => {
    for (const width of [390, 1440]) {
      const { page, ctx } = await newViewport(width);
      try {
        await visit(page, '/');
        await page.locator(link)[width === 390 ? 'tap' : 'click']();
        await page.waitForURL('**/#' + id);
        const text = page.locator('#' + id).getByText(label, { exact: true });
        await text.waitFor();
        await page.waitForTimeout(1500);
        const position = await text.evaluate(el => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const { top, bottom } = range.getBoundingClientRect();
          return { top, bottom, header: document.querySelector('nav').getBoundingClientRect().bottom, height: innerHeight };
        });
        assert.ok(position.top >= position.header && position.bottom <= position.height,
          width + ' ' + id + ': ' + JSON.stringify(position));
      } finally { await ctx.close(); }
    }
  });
}

test('a missing page fills the viewport through the footer and keeps its recovery links', async () => {
  for (const width of [1440, 390]) {
    const { page, ctx } = await newViewport(width);
    try {
      const response = await page.goto(base + '/missing-navigation-test');
      assert.equal(response.status(), 404);
      await page.getByRole('heading', { name: 'That page moved.' }).waitFor();
      assert.deepEqual(await page.locator('.nf-links a').evaluateAll(links => links.map(a => a.pathname + a.hash)), ['/', '/#services', '/contact']);
      const bottom = await page.locator('footer').evaluate(el => el.getBoundingClientRect().bottom);
      assert.ok(Math.abs(bottom - page.viewportSize().height) <= 1, width + ': footer ends at ' + bottom);
    } finally { await ctx.close(); }
  }
});

test('bookmarks to a quote survive the service, town and gallery route mounting', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    for (const route of ['/services/tree-work', '/tree-service-scottsboro-al', '/gallery']) {
      await visit(page, route + '#quote', 1550);
      const label = page.getByText('Request a Free Quote', { exact: true });
      const box = await label.boundingBox();
      const header = await page.locator('nav.fixed').boundingBox();
      assert.ok(box.y >= header.y + header.height && box.y + box.height <= 844, route + ': ' + box.y);
    }
  } finally { await ctx.close(); }
});

test('Towns we serve opens the areas list on the contact page', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/');
    await page.getByRole('link', { name: 'Towns we serve' }).tap();
    await page.waitForURL('**/contact#areas');
    await page.waitForTimeout(1500);
    const box = await page.locator('#areas').boundingBox();
    assert.ok(box.y >= 105 && box.y + box.height <= 844, 'areas list at ' + box.y);
  } finally { await ctx.close(); }
});

test('the nine gallery photos occupy their final height before the image bytes arrive', async () => {
  const { page, ctx } = await newViewport(390);
  const release = Promise.withResolvers();
  try {
    await page.route('**/*.webp', async request => {
      await release.promise;
      await request.continue();
    });
    await page.goto(base + '/gallery#quote', { waitUntil: 'domcontentloaded' });
    const photos = page.locator('.masonry-grid img');
    await photos.first().waitFor({ state: 'attached' });
    const heights = () => photos.evaluateAll(images => images.map(img => Math.round(img.getBoundingClientRect().height)));
    const pending = await heights();
    assert.equal(pending.length, 9);
    assert.ok(pending.every(height => height > 0), 'all nine photos have space before loading: ' + pending);
    release.resolve();
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded();
      await photo.evaluate(img => img.decode());
    }
    assert.deepEqual(await heights(), pending);
  } finally {
    release.resolve();
    await ctx.close();
  }
});

test('desktop Services dropdown fits short viewports and its last link can be selected', async () => {
  const { page, ctx } = await newViewport(1024, 500);
  try {
    await visit(page, '/');
    await page.locator('nav').getByRole('button', { name: 'Services' }).hover();
    const dropdown = page.locator('nav .absolute.top-full');
    await dropdown.waitFor();
    const box = await dropdown.boundingBox();
    assert.ok(box.y + box.height <= 501, 'dropdown ends at ' + (box.y + box.height));
    const last = dropdown.locator('a').last();
    const href = await last.getAttribute('href');
    await last.click();
    await page.waitForURL('**' + href);
  } finally { await ctx.close(); }
});

test('Recent Work has one section label and both carousel controls', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/');
    const carousel = page.locator('#gallery');
    assert.equal(await carousel.getByRole('heading', { name: /recent work/i }).count(), 1);
    assert.equal(await carousel.getByText('Field Archives', { exact: true }).count(), 0);
    assert.equal(await carousel.locator('button[aria-label*="slide"]').count(), 2);
  } finally { await ctx.close(); }
});
