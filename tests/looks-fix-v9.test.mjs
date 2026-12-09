// The 12/8/2026 looks fix (index-v9), in a real browser against public/ served the way Vercel serves it.
//   PLAYWRIGHT=/path/to/node_modules/playwright-core CHROME_CHANNEL=chrome node --test tests/looks-fix-v9.test.mjs
// SITE_ROOT=<another copy> runs the same checks against that copy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pw = process.env.PLAYWRIGHT
  ? pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.mjs')).href : 'playwright';
const { chromium } = await import(pw);
const root = process.env.SITE_ROOT || fileURLToPath(new URL('..', import.meta.url));
const pub = path.join(root, 'public');
const { pages } = await import(pathToFileURL(path.join(root, 'scripts/pages.mjs')).href);
const heroRoutes = Object.keys(pages).filter((r) => r.startsWith('/services/') || r.startsWith('/tree-service-'));

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };
let server, base, browser;
before(async () => {
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(pub, p);
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    let status = 200;
    if (!fs.existsSync(file)) { file = path.join(pub, '404.html'); status = 404; }
    res.writeHead(status, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {});
});
after(async () => { await browser?.close(); server?.close(); });

async function newViewport(width) {
  const phone = width < 768;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, hasTouch: phone, isMobile: phone });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await page.route(/googletagmanager|google-analytics|facebook\.net|google\.com\/maps/, (r) => r.abort());
  return { page, ctx };
}

async function visit(page, route, waitMs = 900) {
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root > *'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(waitMs);
}

// Lines a single-line label takes: the distinct line boxes of its text.
const lineCount = (page, selector) => page.$$eval(selector, (els) => els.filter((e) => e.getBoundingClientRect().height > 0).map((e) => {
  const range = document.createRange();
  range.selectNodeContents(e);
  const tops = new Set([...range.getClientRects()].filter((q) => q.width > 0.5).map((q) => Math.round(q.bottom / 4)));
  const r = e.getBoundingClientRect();
  return { text: e.textContent.trim(), lines: tops.size, right: r.right, left: r.left, w: innerWidth };
}));

test('service and town pages: the photo starts at the top of the page, so no photo edge cuts the header', async () => {
  for (const width of [390, 1440]) {
    const { page, ctx } = await newViewport(width);
    for (const route of heroRoutes) {
      await visit(page, route, 700);
      const r = await page.evaluate(() => {
        const hero = document.querySelector('section.svc-hero').getBoundingClientRect();
        const nav = document.querySelector('nav').getBoundingClientRect();
        const words = document.querySelector('section.svc-hero .svc-eyebrow').getBoundingClientRect();
        return { heroTop: hero.top, navBottom: nav.bottom, wordsTop: words.top };
      });
      assert.ok(r.heroTop <= 0, `${route} @${width}: hero starts at ${r.heroTop}`);
      assert.ok(r.wordsTop >= r.navBottom, `${route} @${width}: hero words ${r.wordsTop} under header ${r.navBottom}`);
    }
    await ctx.close();
  }
});

test('labels, phone numbers, times, stats and eyebrows never break or clip on the changed screens (360, 390, 1440)', async () => {
  const single = 'section .hero-cta a, section .svc-eyebrow, .hero-eyebrow, .stat-label, .stat-value, nav a[href^="tel:"], nav a[href^="sms:"], .review-links a, .svc-plain-card li';
  for (const width of [360, 390, 1440]) {
    const { page, ctx } = await newViewport(width);
    for (const route of ['/', ...heroRoutes]) {
      await visit(page, route, 700);
      for (const l of await lineCount(page, single)) {
        assert.equal(l.lines, 1, `${route} @${width}: "${l.text}" takes ${l.lines} lines`);
        assert.ok(l.left >= -0.5 && l.right <= l.w + 0.5, `${route} @${width}: "${l.text}" runs off screen (${l.left}..${l.right} of ${l.w})`);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${route} @${width} no sideways scroll`);
    }
    await ctx.close();
  }
});

test('photo-less pages get the built hero; hardscaping and storm relief show real daylight 4-U photos; no stock or generated picture', async () => {
  const { page, ctx } = await newViewport(1440);
  for (const [route, img] of [
    ['/services/hardscaping', '/driveways.webp'],
    ['/services/storm-relief', '/2472.webp'],
    ['/services/bush-hogging', null],
    ['/services/pressure-washing', null],
  ]) {
    await visit(page, route, 900);
    const r = await page.evaluate(() => ({
      img: document.querySelector('section.svc-hero img')?.getAttribute('src') || null,
      plain: !!document.querySelector('section.svc-hero .svc-plain-bg'),
      card: (() => { const c = document.querySelector('.svc-plain-card'); return c ? getComputedStyle(c).display : null; })(),
      overlap: (() => {
        const c = document.querySelector('.svc-plain-card')?.getBoundingClientRect(); if (!c) return 0;
        return [...document.querySelectorAll('section.svc-hero h1, section.svc-hero .svc-lead, section.svc-hero .hero-cta a')]
          .filter((e) => { const r = e.getBoundingClientRect(); return !(r.right <= c.left || r.left >= c.right || r.bottom <= c.top || r.top >= c.bottom); }).length;
      })(),
    }));
    assert.equal(r.img, img, route);
    assert.equal(r.plain, img === null, route + ' built hero');
    if (img === null) { assert.equal(r.card, 'block', route + ' list card'); assert.equal(r.overlap, 0, route + ' card clear of the words'); }
  }
  await ctx.close();
  const js = fs.readFileSync(path.join(pub, 'assets/index-v9.js'), 'utf8');
  for (const bad of ['gen-', 'patios.webp', '4-U Specialist Service', 'revitalization', 'Full-Service Tree Care']) assert.ok(!js.includes(bad), 'bundle has no ' + bad);
});

test('home: stat labels above numbers, SCROLL gone, eyebrow one line, desktop fits hero on first screen without internal scroll', async () => {
  for (const width of [390, 1440]) {
    const { page, ctx } = await newViewport(width);
    await visit(page, '/', 1500);
    const r = await page.evaluate(() => ({
      eyebrow: document.querySelector('.hero-eyebrow')?.textContent?.trim(),
      above: [...document.querySelectorAll('.stat-label')].map((l) => l.getBoundingClientRect().bottom <= l.nextElementSibling.getBoundingClientRect().top + 1),
      labels: [...document.querySelectorAll('.stat-label')].map((l) => l.textContent),
      values: [...document.querySelectorAll('.stat-label')].map((l) => l.nextElementSibling.textContent),
      scroll: (() => { const s = document.querySelector('.hero-scroll'); return s ? getComputedStyle(s).display : 'none'; })(),
      overflow: getComputedStyle(document.querySelector('#home')).overflow,
      linksBottom: document.querySelector('.review-links').getBoundingClientRect().bottom,
      h: innerHeight,
    }));
    assert.equal(r.eyebrow, 'Licensed & Insured Tree Care', String(width));
    assert.deepEqual(r.labels, ['Serving since', 'Jobs a Year', 'Emergency Response'], String(width));
    assert.deepEqual(r.values, ['2021', '300+', '24/7'], String(width));
    assert.deepEqual(r.above, [true, true, true], String(width));
    assert.equal(r.scroll, 'none', String(width));
    assert.equal(r.overflow, 'clip', String(width));
    if (width === 1440) assert.ok(r.linksBottom <= r.h + 2, `1440 review links bottom ${r.linksBottom} fits first screen ${r.h}`);
    await ctx.close();
  }
});
