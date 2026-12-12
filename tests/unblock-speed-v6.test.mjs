// Verifies the v6 mobile speed release (non-render-blocking Google Fonts, single merged stylesheet without @import,
// no unconditional cross-route treework4.webp preload, responsive mobile real-photo srcSet, and untouched rollback files).
//   PLAYWRIGHT=/path/to/node_modules/playwright node --test tests/unblock-speed-v6.test.mjs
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

const staticHtml = (route) => {
  const meta = pages[route];
  const file = meta.file ? meta.file : route === '/' ? 'index.html' : path.join(route.slice(1), 'index.html');
  return fs.readFileSync(path.join(pub, file), 'utf8');
};

test('all 22 prerendered pages use the current stylesheet, non-blocking fonts and modulepreload without a global treework4 preload', () => {
  const css = fs.readFileSync(path.join(pub, 'assets/index-v17.css'), 'utf8');
  for (const route of Object.keys(pages)) {
    const html = staticHtml(route);
    assert.ok(html.includes(`<style data-site-css="v17">${css}</style>`), route + ' inlined v17 css');
    assert.ok(html.includes('src="/assets/index-v18.js"'), route + ' index-v18.js');
    assert.ok(html.includes('rel="modulepreload" href="/assets/areas-v7.js"'), route + ' modulepreload');
    assert.ok(html.includes('rel="preconnect" href="https://fonts.gstatic.com"'), route + ' preconnect');
    assert.ok(html.includes('media="print" onload="this.media=\'all\'"'), route + ' async fonts');
    assert.ok(html.includes('<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?'), route + ' noscript fonts');
    assert.doesNotMatch(html, /rel="preload"[^>]*treework4\.webp/, route + ' no global treework4 preload');
    assert.doesNotMatch(html, /src="[^"]*index-v[56789]\.js"|href="[^"]*(?:index-BzGZf_mf|site-v4)\.css"/, route + ' no old css/js tag');
  }
});

test('index-v7.css has no @import and retains site-v4 overrides; rollback files stay intact', () => {
  const css = fs.readFileSync(path.join(pub, 'assets/index-v7.css'), 'utf8');
  assert.ok(!css.includes('@import'), 'no @import in index-v7.css');
  for (const rule of ['.text-us', '.hero-saw', '.faq-head', '.m-menu-toggle']) {
    assert.ok(css.includes(rule), 'keeps ' + rule);
  }
  for (const keep of [
    'assets/index-v14.js', 'assets/index-v14.css', 'assets/areas-v5.js',
    'assets/index-v9.js', 'assets/index-v9.css', 'assets/site-v6.css', 'assets/index-v8.js', 'assets/index-v8.css', 'assets/site-v5.css', 'assets/index-v7.js', 'assets/index-v7.css', 'assets/index-v6.js', 'assets/index-v5.js', 'assets/index-v4.js', 'assets/index-BzGZf_mf.css', 'assets/site-v4.css',
    'treework4.webp', 'team.webp', '4ulogo.webp',
    'treework4-840.webp', 'team-840.webp', '4ulogo-260.webp',
  ]) {
    assert.ok(fs.existsSync(path.join(pub, keep)), 'exists: ' + keep);
  }
  assert.ok(fs.statSync(path.join(pub, 'treework4-840.webp')).size < fs.statSync(path.join(pub, 'treework4.webp')).size);
  assert.ok(fs.statSync(path.join(pub, 'team-840.webp')).size < fs.statSync(path.join(pub, 'team.webp')).size);
  assert.ok(fs.statSync(path.join(pub, '4ulogo-260.webp')).size < fs.statSync(path.join(pub, '4ulogo.webp')).size);
});

test('390px mobile selects responsive real photos, loads webfonts, has zero overflow and reveals saw on touch', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.route(/googletagmanager|google-analytics|facebook\.net|google\.com\/maps/, (r) => r.fulfill({ status: 204, body: '' }));
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const res = await page.evaluate(() => {
    const heroImg = document.querySelector('#home img[alt="Tree Removal Operation"]');
    const logoImg = document.querySelector('nav img[alt="4-U Tree Service LLC"]');
    const broken = [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src);
    return {
      heroSrc: heroImg?.currentSrc,
      logoSrc: logoImg?.currentSrc,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      barlow: document.fonts.check('italic 900 48px "Barlow Condensed"'),
      inter: document.fonts.check('500 18px "Inter"'),
      broken,
    };
  });
  assert.match(res.heroSrc, /\/treework4-840\.webp$/);
  assert.match(res.logoSrc, /\/4ulogo-260\.webp$/);
  assert.equal(res.overflow, 0);
  assert.equal(res.barlow, true);
  assert.equal(res.inter, true);
  assert.deepEqual(res.broken, []);
  assert.deepEqual(errs, []);
  await page.touchscreen.tap(10, 400);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('img[src="/TheSaw.png"]').parentElement).display !== 'none');
  await ctx.close();
});

test('1440px desktop selects full-size hero photo and keeps saw visible', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.route(/googletagmanager|google-analytics|facebook\.net|google\.com\/maps/, (r) => r.fulfill({ status: 204, body: '' }));
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const res = await page.evaluate(() => ({
    heroSrc: document.querySelector('#home img[alt="Tree Removal Operation"]')?.currentSrc,
    sawDisplay: getComputedStyle(document.querySelector('img[src="/TheSaw.png"]').parentElement).display,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  }));
  assert.match(res.heroSrc, /\/treework4\.webp$/);
  assert.notEqual(res.sawDisplay, 'none');
  assert.equal(res.overflow, 0);
  assert.deepEqual(errs, []);
  await ctx.close();
});
