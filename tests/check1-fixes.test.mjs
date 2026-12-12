// The fixes for the 12/4/2026 check (status docs/4u-run-2026-12-04/check-1.md), musts 2 to 5, in a real browser
// against public/ served the way Vercel serves it (a folder's index.html, unknown paths get 404.html).
//   PLAYWRIGHT=/path/to/node_modules/playwright node --test tests/check1-fixes.test.mjs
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
const ADDRESS = '508 Glenn Blvd SW, Fort Payne, AL 35967';
const PHONE = '256-996-4740';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };
let server, base, browser;
const sawRequests = [];

before(async () => {
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/TheSaw.png')) sawRequests.push(p);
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

async function open(route, width, { leads } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, hasTouch: width < 768 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await page.route(/googletagmanager|google-analytics|facebook\.net/, (r) => r.abort());
  await page.route(/google\.com\/maps/, (r) => r.fulfill({
    contentType: 'text/html', body: '<!doctype html><title>Local map fixture</title>',
  }));
  await page.route('**/api/lead', async (r) => {
    leads?.push(JSON.parse(r.request().postData() || 'null'));
    await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root > *'));
  return { page, ctx };
}
const staticHtml = (route) => {
  const meta = pages[route];
  const file = meta.file ? meta.file : route === '/' ? 'index.html' : path.join(route.slice(1), 'index.html');
  return fs.readFileSync(path.join(pub, file), 'utf8');
};

// must 3
test('must 3: Home "Service Reach" names northeast Alabama and Trenton, Georgia, and no page says Louisiana', async () => {
  for (const route of Object.keys(pages)) assert.doesNotMatch(staticHtml(route), /Louisiana|Parish Relief/, route);
  for (const width of [390, 1440]) {
    const { page, ctx } = await open('/', width);
    const reach = await page.locator('span', { hasText: /^Service Reach$/ }).locator('xpath=..').innerText();
    assert.match(reach, /Northeast Alabama and Trenton, Georgia\./, String(width));
    assert.doesNotMatch(await page.locator('body').innerText(), /Louisiana/);
    await ctx.close();
  }
});

test('must 3: /contact shows the shared footer with the street address and phone, and the town list once', async () => {
  assert.ok(staticHtml('/contact').includes(ADDRESS), 'prerendered /contact has the address');
  for (const width of [390, 1440]) {
    const { page, ctx } = await open('/contact', width);
    const footer = page.locator('footer');
    assert.equal(await footer.count(), 1, `${width}: one footer`);
    const text = await footer.innerText();
    assert.ok(text.includes(ADDRESS) && text.includes(PHONE), `${width}: footer address and phone`);
    assert.equal(await page.locator('#areas').count(), 1, `${width}: one town list`);
    await ctx.close();
  }
});

test('sweep: every page in pages.mjs renders the footer with the address and phone', async () => {
  const missing = [];
  const { page, ctx } = await open('/', 390);
  for (const route of Object.keys(pages)) {
    const res = await page.goto(base + (route === '/404' ? '/no-such-page' : route), { waitUntil: 'load' });
    assert.equal(res.status(), route === '/404' ? 404 : 200, route);
    await page.waitForFunction(() => document.querySelector('#root > *'));
    const text = await page.locator('footer').first().innerText().catch(() => '');
    if (!text.includes(ADDRESS) || !text.includes(PHONE)) missing.push(route);
  }
  await ctx.close();
  assert.deepEqual(missing, []);
});

// must 2
function ignoreRules() {
  const file = path.join(root, '.vercelignore');
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : [];
  return lines.map((l) => {
    const anchored = l.replace(/^\//, '').includes('/');
    const body = l.replace(/^\//, '').replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');
    return new RegExp((anchored ? '^' : '(^|/)') + body + '(/|$)');
  });
}
const ignored = (rel, rules) => rules.some((re) => re.test(rel));

test('must 2: the release leaves out all ten AI picture files and nothing a page uses', () => {
  const rules = ignoreRules();
  const gen = fs.readdirSync(pub).filter((f) => /^gen-.*\.(png|webp)$/.test(f));
  assert.equal(gen.length, 10);
  assert.deepEqual(gen.filter((f) => !ignored('public/' + f, rules)), [], 'every gen- file is left out of the upload');
  // every picture a page, the bundle or the town file names still ships
  const used = new Set();
  const scan = (s) => { for (const m of s.matchAll(/["'(]\/([\w.-]+\.(?:webp|png|jpg|jpeg|svg|ico))/g)) used.add(m[1]); };
  for (const route of Object.keys(pages)) scan(staticHtml(route));
  for (const f of ['assets/index-v4.js', 'assets/areas-v2.js', 'assets/site-v4.css']) if (fs.existsSync(path.join(pub, f))) scan(fs.readFileSync(path.join(pub, f), 'utf8'));
  for (const f of ['247.webp', 'treework5.webp', 'services6.webp', 'treework4.webp', 'treework2.webp']) used.add(f);
  assert.deepEqual([...used].filter((f) => ignored('public/' + f, rules) || !fs.existsSync(path.join(pub, f))), []);
  // the env files stay out as before
  assert.ok(ignored('.env.local', rules) && ignored('.env.production', rules));
});

// must 4
test('must 4: every page loads the campaign-keeping form and the tracker with click_to_text, and no old version', () => {
  for (const route of Object.keys(pages)) {
    const html = staticHtml(route);
    assert.ok(html.includes('<script src="/lead-form-v4.js" defer></script>'), route + ' lead-form-v4');
    assert.ok(html.includes('<script src="/tracking-v2.js" defer></script>'), route + ' tracking-v2');
    assert.doesNotMatch(html, /lead-form-v[123]\.js|tracking-v1\.js|tracking-meta|\[ASK/, route);
  }
  const tracker = fs.readFileSync(path.join(pub, 'tracking-v2.js'), 'utf8');
  for (const keep of ["'click_to_call'", "'generate_lead'", "'click_to_text'", "a[href^=\"sms:\"]", 'AW-17794655169', 'G-9W2211MQZZ', "'AW-17789985927'", "CALLS + '/YxtLCNGhj8sdEIfJ9qJC', { phone_conversion_number: '256-996-4740' }"]) assert.ok(tracker.includes(keep), keep);
  assert.doesNotMatch(tracker, /\[ASK|fbq|META/);
  assert.doesNotMatch(fs.readFileSync(path.join(pub, 'lead-form-v4.js'), 'utf8'), /\[ASK|access_token|META_/);
});

test('must 4: a tagged Tree Work visit keeps its campaign through GET A FREE ESTIMATE; text, call and lead events fire', async () => {
  const leads = [];
  const { page, ctx } = await open('/services/tree-work?utm_source=google&utm_medium=cpc&utm_campaign=launch_test&gclid=launch_test_click', 390, { leads });
  await page.locator('main a[href="/contact?service=tree-work"].corner-cut').first().tap();
  await page.waitForURL(base + '/contact?service=tree-work');
  const form = page.locator('.contact-page form');
  await form.getByRole('button', { name: /Request my estimate/i }).waitFor();
  assert.equal(await form.locator('select').inputValue(), 'tree-work');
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
  assert.match(leads[0].meta_event_id, /^lead-\d+-/);
  // TEXT US and a call tap, without leaving the page
  await page.evaluate(() => document.addEventListener('click', (e) => { if (e.target.closest('a[href^="sms:"],a[href^="tel:"]')) e.preventDefault(); }));
  await page.locator('a[href="sms:+12569964740"]').first().tap();
  await page.evaluate(() => document.querySelector('a[href^="tel:"]').click());
  const events = await page.evaluate(() => window.dataLayer.filter((a) => a[0] === 'event').map((a) => a[1]));
  assert.deepEqual(events.sort(), ['click_to_call', 'click_to_text', 'generate_lead']);
  await ctx.close();
  // the control: /contact opened with nothing on it sends its plain address
  const plain = [];
  const c = await open('/contact', 390, { leads: plain });
  const f2 = c.page.locator('main form').first();
  await f2.locator('input[type="tel"]').fill('2565550100');
  await f2.locator('textarea').fill('test');
  await f2.locator('button').last().tap();
  await c.page.waitForFunction(() => document.querySelector('[data-lead-status]')?.textContent.startsWith('Got it'));
  assert.equal(plain[0].page_url, base + '/contact');
  await c.ctx.close();
});

// must 5
test('must 5: at phone width the saw is not in the first paint and the headline shows at once; it comes in on a touch', async () => {
  sawRequests.length = 0;
  const { page, ctx } = await open('/', 390);
  await page.waitForSelector('main h1 [aria-label="FORT PAYNE, ALABAMA."]');
  const first = await page.evaluate(() => ({
    saw: [...document.querySelectorAll('img[src="/TheSaw.png"]')].map((i) => getComputedStyle(i.parentElement).display),
    hidden: [...document.querySelectorAll('main h1 [aria-label] > span')].filter((s) => getComputedStyle(s).opacity !== '1').length,
    subline: getComputedStyle(document.querySelector('#home h1').nextElementSibling).opacity,
  }));
  assert.deepEqual(first.saw, ['none'], 'saw not shown');
  assert.equal(first.hidden, 0, 'every headline letter visible');
  assert.equal(first.subline, '1', 'the subline under it is drawn at once');
  await page.waitForTimeout(500);
  assert.equal(sawRequests.length, 0, 'the saw picture is not fetched before a touch');
  await page.touchscreen.tap(200, 700);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('img[src="/TheSaw.png"]').parentElement).display !== 'none');
  await ctx.close();
  // desktop keeps the saw as it is
  const d = await open('/', 1440);
  assert.notEqual(await d.page.evaluate(() => getComputedStyle(document.querySelector('img[src="/TheSaw.png"]').parentElement).display), 'none');
  await d.ctx.close();
});
