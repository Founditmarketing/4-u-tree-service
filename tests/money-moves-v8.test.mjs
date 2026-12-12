// The 12/8/2026 money moves (index-v8), in a real browser against public/ served the way Vercel serves it.
//   PLAYWRIGHT=/path/to/node_modules/playwright-core CHROME_CHANNEL=chrome node --test tests/money-moves-v8.test.mjs
// SITE_ROOT=<another copy> runs the same checks against that copy (main fails the first three: the moves are not there).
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
const TEL = 'tel:256-996-4740';
const REVIEWS = 'https://search.google.com/local/reviews?placeid=ChIJ3zlMT5DXYYgR-_1MNOjEKCg';
const WRITE = 'https://search.google.com/local/writereview?placeid=ChIJ3zlMT5DXYYgR-_1MNOjEKCg';
const heroRoutes = Object.keys(pages).filter((r) => r.startsWith('/services/') || r.startsWith('/tree-service-'));

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };
let server, base, browser;
const served = [];
before(async () => {
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    served.push(p);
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

async function open(route, width, { leads, dpr = 1 } = {}) {
  const phone = width < 768;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, hasTouch: phone, isMobile: phone, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await page.route(/googletagmanager|google-analytics|facebook\.net/, (r) => r.abort());
  await page.route(/google\.com\/maps/, (r) => r.fulfill({
    contentType: 'text/html', body: '<!doctype html><title>Local map fixture</title>',
  }));
  // The form posts only to this local stand-in; nothing leaves the machine.
  await page.route('**/api/lead', async (r) => {
    leads?.push(JSON.parse(r.request().postData() || 'null'));
    await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root > *'));
  await page.waitForTimeout(1200); // entrance animations
  return { page, ctx };
}

// Fully on the first screen, not clipped by the hero box, not covered by the fixed header.
const onFirstScreen = (page, selector) => page.evaluate((sel) => {
  const el = document.querySelector(sel);
  if (!el) return 'missing';
  const r = el.getBoundingClientRect();
  const hero = el.closest('section')?.getBoundingClientRect();
  const nav = document.querySelector('nav')?.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return 'no size';
  if (r.top < 0 || r.bottom > innerHeight) return `off screen ${Math.round(r.top)}..${Math.round(r.bottom)} of ${innerHeight}`;
  if (hero && (r.bottom > hero.bottom || r.top < hero.top)) return 'clipped by hero';
  if (nav && r.top < nav.bottom) return 'under header';
  return 'ok';
}, selector);

test('every service and town page has GET A FREE ESTIMATE and the call button on the first phone screen, 390x844', async () => {
  assert.equal(heroRoutes.length, 19); // 11 service pages + 8 town pages
  for (const route of heroRoutes) {
    const { page, ctx } = await open(route, 390);
    assert.equal(await onFirstScreen(page, 'section .hero-cta a[href^="/contact"]'), 'ok', route + ' estimate');
    assert.equal(await onFirstScreen(page, `section .hero-cta a[href="${TEL}"]`), 'ok', route + ' call');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, route + ' no sideways scroll');
    // the hero's own words are not clipped either
    const clipped = await page.evaluate(() => {
      const s = document.querySelector('section.svc-hero'); const b = s.getBoundingClientRect();
      return [...s.querySelectorAll('h1,p,span')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && (r.bottom > b.bottom + 1 || r.top < b.top - 1); }).length;
    });
    assert.equal(clipped, 0, route + ' hero words inside the hero');
    await ctx.close();
  }
});

test('the hero buttons sit in the first screen at 1440x900 too', async () => {
  for (const route of ['/services/tree-work', '/services/crane-tree-removal', '/tree-service-huntsville-al']) {
    const { page, ctx } = await open(route, 1440);
    assert.equal(await onFirstScreen(page, 'section .hero-cta a[href^="/contact"]'), 'ok', route);
    assert.equal(await onFirstScreen(page, `section .hero-cta a[href="${TEL}"]`), 'ok', route);
    await ctx.close();
  }
});

test('home: the two Google review links, links only, open in a new tab', async () => {
  for (const width of [390, 1440]) {
    const { page, ctx } = await open('/', width);
    const links = await page.$$eval('.review-links a', (as) => as.map((a) => [a.textContent.trim(), a.getAttribute('href'), a.target, a.rel]));
    assert.deepEqual(links, [
      ['Read our Google reviews', REVIEWS, '_blank', 'noopener noreferrer'],
      ['Leave us a review', WRITE, '_blank', 'noopener noreferrer'],
    ], String(width));
    // links only: no stars, no review count, no quoted review
    const text = await page.locator('section').first().innerText();
    assert.doesNotMatch(text, /★|\d+\s*reviews|\d\.\d\s*stars?/i, String(width));
    // the hero's Scroll cue never sits on the links
    const overlaps = await page.evaluate(() => {
      const cue = [...document.querySelectorAll('span,p,div')].find((e) => /^scroll$/i.test(e.textContent.trim()) && e.children.length === 0);
      const c = cue.getBoundingClientRect();
      return [...document.querySelectorAll('.review-links a')].filter((a) => { const r = a.getBoundingClientRect(); return !(r.right <= c.left || r.left >= c.right || r.bottom <= c.top || r.top >= c.bottom); }).length;
    });
    assert.equal(overlaps, 0, width + ' Scroll cue clear of the links');
    await ctx.close();
  }
  assert.ok(fs.readFileSync(path.join(pub, 'index.html'), 'utf8').includes(`href="${REVIEWS.replace(/&/g, '&amp;')}"`), 'in the prerendered home page');
});

test('the new hero button reaches /contact, and a test lead posts only to the local stand-in with the campaign', async () => {
  const leads = [];
  const { page, ctx } = await open('/tree-service-scottsboro-al?utm_source=google&utm_medium=cpc&utm_campaign=launch_test&gclid=launch_test_click', 390, { leads });
  await page.locator('section .hero-cta a[href="/contact"]').tap();
  await page.waitForURL(base + '/contact');
  const form = page.locator('main form').first();
  await form.locator('input[type="text"]').first().fill('Launch Test - Ignore');
  await form.locator('input[type="tel"]').fill('2565550100');
  await form.locator('textarea').fill('test');
  await form.locator('button').last().tap();
  await page.waitForFunction(() => document.querySelector('[data-lead-status]')?.textContent.startsWith('Got it'));
  assert.equal(leads.length, 1);
  const sent = new URL(leads[0].page_url);
  assert.equal(sent.pathname, '/contact');
  assert.equal(sent.searchParams.get('utm_campaign'), 'launch_test');
  assert.equal(sent.searchParams.get('gclid'), 'launch_test_click');
  assert.equal(leads[0].fields.phone, '2565550100');
  await ctx.close();
});

test('every tel: link on every page dials 256-996-4740', async () => {
  for (const route of Object.keys(pages)) {
    const html = fs.readFileSync(path.join(pub, pages[route].file || (route === '/' ? 'index.html' : path.join(route.slice(1), 'index.html'))), 'utf8');
    const tels = [...new Set([...html.matchAll(/href="(tel:[^"]*)"/g)].map((m) => m[1]))];
    assert.deepEqual(tels, [TEL], route);
  }
});
