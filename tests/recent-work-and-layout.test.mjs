import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allRoutes, newViewport, visit } from './browser-site.mjs';

function leadingPhoto(figures) {
  return figures.map((figure, index) => ({
    index, caption: figure.querySelector('strong').textContent,
    left: figure.getBoundingClientRect().left,
  })).sort((a, b) => Math.abs(a.left) - Math.abs(b.left))[0];
}

for (const width of [390, 1440]) {
  test('Recent Work advances one caption and returns to it from auto-scroll at ' + width, async () => {
    const { page, ctx } = await newViewport(width);
    try {
      await visit(page, '/#gallery');
      const photos = page.locator('#gallery figure');
      const titles = await photos.locator('strong').allTextContents();
      const next = page.getByRole('button', { name: 'Next slide' });
      const previous = page.getByRole('button', { name: 'Previous slide' });
      await next.scrollIntoViewIfNeeded();
      const initial = await photos.first().evaluate(el => el.getBoundingClientRect().left);
      await page.waitForFunction(x => Math.abs(document.querySelector('#gallery figure').getBoundingClientRect().left - x) > 8, initial);
      const original = await photos.evaluateAll(leadingPhoto);
      const activate = button => width === 390 ? button.tap() : button.click();
      for (const [button, index] of [[next, (original.index + 1) % titles.length], [previous, original.index]]) {
        await activate(button);
        await page.waitForFunction(i => Math.abs(document.querySelectorAll('#gallery figure')[i].getBoundingClientRect().left) < 2,
          index, { timeout: 3500 });
        // Allow the old auto-scroll restart delay to expire before checking the selection.
        await page.waitForTimeout(1250);
        const current = await photos.evaluateAll(leadingPhoto);
        assert.equal(current.caption, titles[index]);
        assert.ok(Math.abs(current.left) < 2, current.caption + ' drifted to ' + current.left);
      }
      if (width === 1440) {
        await photos.nth(original.index).hover();
        await next.hover();
        await page.waitForFunction(i => Math.abs(document.querySelectorAll('#gallery figure')[i].getBoundingClientRect().left) > 8,
          original.index, { timeout: 3500 });
      }
    } finally { await ctx.close(); }
  });
}

test('Previous holds its photo when pressed just after a touch drag', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/#gallery');
    const track = page.locator('#gallery .cursor-grab');
    await track.scrollIntoViewIfNeeded();
    const box = await track.boundingBox();
    const y = Math.max(box.y, 105) + 60;
    const touch = await ctx.newCDPSession(page);
    for (const [type, x] of [['touchStart', 320], ['touchMove', 240], ['touchMove', 140], ['touchEnd', 0]]) {
      await touch.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y }] : [] });
    }
    await page.getByRole('button', { name: 'Previous slide' }).tap();
    const photos = track.locator('figure');
    await page.waitForTimeout(1000);
    const selected = await photos.evaluateAll(leadingPhoto);
    await page.waitForTimeout(1500);
    const held = await photos.evaluateAll(leadingPhoto);
    assert.equal(held.index, selected.index);
    assert.ok(Math.abs(held.left) < 2 && Math.abs(held.left - selected.left) < 2,
      held.caption + ' moved from ' + selected.left + ' to ' + held.left);
  } finally { await ctx.close(); }
});

function measureCards(card) {
  const bounds = card.getBoundingClientRect();
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  const faults = [];
  while (walker.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    const lines = [...range.getClientRects()].filter(box => box.width);
    const text = walker.currentNode.textContent;
    if (lines.some(box => box.left < bounds.left || box.right > bounds.right)) faults.push(text + ' overflows');
    if (['Service Reach', 'Credentials'].includes(text) && lines.length !== 1) faults.push(text + ' wraps');
  }
  return faults;
}

test('both About cards have room for their headings, locations and links', async () => {
  const { page, ctx } = await newViewport(390);
  try {
    await visit(page, '/#about');
    const results = [];
    for (const width of [390, 320, 375, 414, 640, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      for (const title of ['Service Reach', 'Credentials']) {
        const card = page.getByText(title, { exact: true }).locator('..');
        for (const fault of await card.evaluate(measureCards)) results.push(width + ' ' + fault);
      }
    }
    assert.deepEqual(results, []);
  } finally { await ctx.close(); }
});

function measureNames() {
  const names = /\b(?:4-U Tree Service(?: LLC)?|Fort Payne(?:, (?:Alabama|AL))?|Trenton, (?:Georgia|GA)|Dade County(?:, Georgia)?|(?:Cherokee|DeKalb|Jackson|Madison) County|(?:Lookout|Sand) Mountain|Weiss Lake|Lake Guntersville|(?:Northeast|NE) Alabama|508 Glenn Blvd SW|I-59|US-(?:11|72)|256-996-4740)\b/g;
  const walker = document.createTreeWalker(document.querySelector('#root'), NodeFilter.SHOW_TEXT);
  const splits = [];
  while (walker.nextNode()) {
    for (const match of walker.currentNode.data.matchAll(names)) {
      const range = document.createRange();
      range.setStart(walker.currentNode, match.index);
      range.setEnd(walker.currentNode, match.index + match[0].length);
      const tops = [...range.getClientRects()].filter(box => box.width).map(box => Math.round(box.top));
      if (new Set(tops).size > 1) splits.push(match[0]);
    }
  }
  return splits;
}

for (const width of [390, 1440]) {
  test('place names, route codes and phone numbers stay together across all pages at ' + width, async () => {
    const { page, ctx } = await newViewport(width);
    try {
      const splits = [];
      for (const route of allRoutes) {
        await visit(page, route, 0);
        const broken = await page.evaluate(measureNames);
        for (const name of broken) splits.push(route + ' ' + name);
      }
      assert.deepEqual(splits, []);
    } finally { await ctx.close(); }
  });
}
