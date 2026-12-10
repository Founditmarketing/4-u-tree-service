// Plan-next v15 tests (2026-12-10):
//   1. New /services/winter-storm-tree-removal page (prerendered, sitemap, nav, hero buttons, links).
//   2. Fixed town-page Stump Grinding & Winter links across all 8 town pages.
//   3. Home phone-scroll fix: both Google review links stay unclipped and tappable across scroll offsets.
//   4. /contact lightweight click-to-load map card (zero eager Google Maps requests, mounts iframe on click).
//   5. Balanced /404 recovery layout on 1440x900 and 390x844 (no giant empty bands, Call + Estimate CTAs).
//   6. Heavy Equipment plain trade words (no "arsenal" / "tactical property") and no em/en dashes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { base, newViewport, visit } from './browser-site.mjs';

const root = process.env.SITE_ROOT || fileURLToPath(new URL('..', import.meta.url));
const pub = path.join(root, 'public');

test('winter-storm-tree-removal is prerendered, in sitemap, and linked from Tree Work, Storm Relief, and all 8 town pages', async () => {
  const html = fs.readFileSync(path.join(pub, 'services/winter-storm-tree-removal/index.html'), 'utf8');
  assert.ok(html.includes('Winter &amp; Ice Storm Tree Removal'), 'prerendered title');
  assert.match(html, /Winter[\s\S]*Storm[\s\S]*Removal/i, 'prerendered h1');
  assert.ok(html.includes('tel:256-996-4740'), 'prerendered tel link');
  assert.ok(html.includes('Lookout Mountain'), 'mentions ridge winter work');
  assert.ok(html.includes('"@type":"LocalBusiness"'), 'has LocalBusiness JSON-LD');
  const sitemap = fs.readFileSync(path.join(pub, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('https://www.4utreeservicellc.com/services/winter-storm-tree-removal'), 'in sitemap');

  for (const width of [390, 1440]) {
    const { page, ctx } = await newViewport(width);
    try {
      await visit(page, '/services/winter-storm-tree-removal');
      const h1 = await page.locator('main h1').innerText();
      assert.match(h1, /WINTER\s+STORM\s+REMOVAL/i);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, width + ' no overflow');
      await visit(page, '/services/tree-work', 400);
      assert.ok(await page.locator('a[href="/services/winter-storm-tree-removal"]').count() >= 1);
      await visit(page, '/services/storm-relief', 400);
      assert.ok(await page.locator('a[href="/services/winter-storm-tree-removal"]').count() >= 1);
    } finally { await ctx.close(); }
  }
});

test('all 8 town pages link Stump grinding to /services/stump-grinding and Winter to /services/winter-storm-tree-removal', () => {
  const towns = [
    'tree-service-scottsboro-al', 'tree-service-mentone-al', 'tree-service-rainsville-al',
    'tree-service-collinsville-al', 'tree-service-leesburg-al', 'tree-service-gurley-al',
    'tree-service-trenton-ga', 'tree-service-huntsville-al',
  ];
  for (const slug of towns) {
    const html = fs.readFileSync(path.join(pub, slug, 'index.html'), 'utf8');
    assert.match(html, /href="\/services\/stump-grinding"[^>]*>Stump grinding<\/a>/, slug + ' stump link');
    assert.match(html, /href="\/services\/winter-storm-tree-removal"[^>]*>Winter is a good time for big removals<\/a>/, slug + ' winter link');
  }
});

test('home: both Google review links stay unclipped and tappable throughout ordinary phone scroll', async () => {
  const { page, ctx } = await newViewport(390, 844);
  try {
    await visit(page, '/', 1000);
    for (const offset of [0, 150, 250, 400, 600, 755]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), offset);
      await page.waitForTimeout(120);
      const check = await page.evaluate(() => {
        const hero = document.querySelector('#home').getBoundingClientRect();
        const nav = document.querySelector('nav').getBoundingClientRect();
        return [...document.querySelectorAll('.review-links a')].map((a) => {
          const r = a.getBoundingClientRect();
          const inView = r.top >= nav.bottom && r.bottom <= innerHeight;
          const hit = inView ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
          return {
            text: a.textContent.trim(),
            top: Math.round(r.top),
            bottom: Math.round(r.bottom),
            heroBottom: Math.round(hero.bottom),
            clippedByHero: r.bottom > hero.bottom + 1,
            inView,
            hitMatches: !inView || (hit && hit.closest('a') === a),
          };
        });
      });
      for (const item of check) {
        assert.equal(item.clippedByHero, false, `scroll ${offset}: ${JSON.stringify(item)}`);
        assert.equal(item.hitMatches, true, `scroll ${offset} hit-test: ${JSON.stringify(item)}`);
      }
    }
  } finally { await ctx.close(); }
});

test('/contact loads zero Google Maps network requests until clicked, then mounts the interactive map iframe', async () => {
  for (const width of [390, 1440]) {
    const { page, ctx } = await newViewport(width);
    const mapHits = [];
    try {
      await page.unroute(/googletagmanager|google-analytics|facebook\.net|google\.com\/maps/);
      await page.route(/googletagmanager|google-analytics|facebook\.net/, (r) => r.abort());
      await page.route(/google\.com\/maps/, (r) => {
        mapHits.push(r.request().url());
        return r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Local Map</title>' });
      });
      await visit(page, '/contact', 600);
      assert.equal(mapHits.length, 0, `${width}: zero eager google maps requests`);
      assert.equal(await page.locator('iframe[src*="google.com/maps"]').count(), 0, `${width}: no eager iframe`);
      const loadBtn = page.getByRole('button', { name: 'Load Interactive Map' });
      await loadBtn.waitFor();
      await loadBtn[width === 390 ? 'tap' : 'click']();
      await page.locator('iframe[src*="google.com/maps"]').waitFor();
      assert.ok(mapHits.length >= 1, `${width}: clicking Load Interactive Map requests the embed`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${width}: no overflow`);
    } finally { await ctx.close(); }
  }
});

test('/404 fills the desktop viewport without massive blank bands and provides Call and Estimate CTAs', async () => {
  for (const width of [1440, 390]) {
    const { page, ctx } = await newViewport(width);
    try {
      const res = await page.goto(base + '/missing-v15-check', { waitUntil: 'load' });
      assert.equal(res.status(), 404);
      await page.getByRole('heading', { name: 'That page moved.' }).waitFor();
      const metrics = await page.evaluate(() => {
        const nav = document.querySelector('nav').getBoundingClientRect();
        const inner = document.querySelector('.nf-inner').getBoundingClientRect();
        const footer = document.querySelector('footer').getBoundingClientRect();
        return {
          gapAbove: Math.round(inner.top - nav.bottom),
          gapBelow: Math.round(footer.top - inner.bottom),
          innerHeight: Math.round(inner.height),
          footerBottom: Math.round(footer.bottom),
          vh: innerHeight,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      assert.equal(metrics.overflow, 0, `${width}: no sideways scroll`);
      if (width === 1440) {
        assert.ok(Math.abs(metrics.footerBottom - 900) <= 2, `1440 footer at ${metrics.footerBottom}`);
        assert.ok(metrics.gapAbove + metrics.gapBelow < 260, `1440 gaps too large: ${JSON.stringify(metrics)}`);
      }
      assert.equal(await page.locator('.nf-cta a[href="tel:256-996-4740"]').count(), 1);
      assert.equal(await page.locator('.nf-cta a[href="/contact"]').count(), 1);
    } finally { await ctx.close(); }
  }
});

test('plain trade words: no arsenal, tactical property, em dashes, or en dashes in active assets', () => {
  for (const rel of ['assets/index-v15.js', 'assets/areas-v6.js', 'services/heavy-equipment/index.html', 'services/winter-storm-tree-removal/index.html']) {
    const text = fs.readFileSync(path.join(pub, rel), 'utf8');
    assert.doesNotMatch(text, /arsenal|tactical property/i, rel);
    assert.doesNotMatch(text, /\u2014|\u2013/, rel);
  }
});
