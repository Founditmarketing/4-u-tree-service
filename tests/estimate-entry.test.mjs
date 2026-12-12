import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allRoutes, newViewport, visit } from './browser-site.mjs';

async function firstScreenAction(page, pattern) {
  return page.locator('a,button').evaluateAll((controls, source) => {
    for (const control of controls) {
      if (!new RegExp(source, 'i').test(control.innerText)) continue;
      const box = control.getBoundingClientRect();
      const x = box.left + box.width / 2, y = box.top + box.height / 2;
      if (box.top >= 0 && box.bottom <= innerHeight &&
          control.contains(document.elementFromPoint(x, y))) return { x, y };
    }
    return null;
  }, pattern);
}

for (const route of allRoutes) {
  test(`cold phone tap starts an estimate on ${route}`, async () => {
    const { page, ctx } = await newViewport(390);
    try {
      await visit(page, route);
      assert.equal(await page.evaluate(() => scrollY), 0);
      assert.ok(await firstScreenAction(page, 'call now|call 256'), 'call in view');
      const point = await firstScreenAction(page, 'estimate|free quote');
      assert.ok(point, 'estimate action in view');
      await page.touchscreen.tap(point.x, point.y);
      if (route === '/contact' || route === '/gallery') {
        await page.waitForFunction(() => {
          const name = document.querySelector('main form input[type=text]');
          const rect = name.getBoundingClientRect();
          return document.activeElement === name && rect.bottom <= innerHeight &&
            name.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
        });
      } else if (route === '/') {
        await page.waitForFunction(() => location.pathname === '/contact' ||
          Math.abs(document.querySelector('#quote').getBoundingClientRect().top) < innerHeight);
      } else {
        await page.waitForURL('**/contact*');
        const service = route.startsWith('/services/') ? route.split('/').pop() : '';
        assert.equal(await page.locator('main form select').inputValue(), service);
      }
    } finally { await ctx.close(); }
  });
}

test('Heavy Equipment offers published grading and hauling services', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/services/heavy-equipment');
    const copy = await page.locator('main').innerText();
    for (const work of ['grading', 'hauling', 'trenching', 'driveway']) {
      assert.match(copy, new RegExp(work, 'i'));
    }
    assert.doesNotMatch(copy, /\bpads?\b/i);
  } finally { await ctx.close(); }
});
