// The fixes for the 12/5/2026 release check (status docs/4u-release-b-2026-12-05/check-1.md), musts 2 and 3 and their
// sweep, in a real browser against public/ served the way Vercel serves it (a folder's index.html, unknown paths get 404.html).
// Must 1 (the GA4 measurement ID) needs the GA4 account and is not a site change; see fix-1.md there.
//   PLAYWRIGHT=/path/to/node_modules/playwright node --test tests/release-b-fix1.test.mjs
//   SITE_ROOT=/a/checkout/of/another/commit runs the same tests against that commit.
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
const EMAIL = '4utreeservicellc@gmail.com';
// The website brief's area: Fort Payne and these towns, plus Trenton, Georgia.
const TOWNS = ['Fort Payne', 'Scottsboro', 'Mentone', 'Rainsville', 'Collinsville', 'Leesburg', 'Gurley', 'Huntsville', 'Trenton'];
// Wording that claims more than the named towns (the check's two, and the same kind found in the sweep).
const WIDE = /Southeast|(&|and) Beyond|mile radius|Northwest Georgia|Louisiana|Parish/i;
const PHONES = /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
const EMAILS = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;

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

async function context(width, leads) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, hasTouch: width < 768 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await page.route(/googletagmanager|google-analytics|facebook\.net|google\.com\/maps/, (r) => r.abort());
  await page.route('**/api/lead', async (r) => {
    leads?.push(JSON.parse(r.request().postData() || 'null'));
    await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  return { page, ctx };
}
async function go(page, route) {
  const res = await page.goto(base + (route === '/404' ? '/no-such-page' : route), { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root > *'));
  return res;
}
const staticHtml = (route) => {
  const meta = pages[route];
  const file = meta.file ? meta.file : route === '/' ? 'index.html' : path.join(route.slice(1), 'index.html');
  return fs.readFileSync(path.join(pub, file), 'utf8');
};
// What a visitor can read on the page: its text, every box's example and value, and the meta description.
const readable = (page) => page.evaluate(() => [
  document.body.innerText,
  ...[...document.querySelectorAll('input, textarea')].flatMap((el) => [el.placeholder || '', el.value || '']),
  document.querySelector('meta[name="description"]')?.content || '',
].join('\n'));

// must 2
test('must 2: every footer, at 390 and 1440, has the address, phone and named towns and no blanket region', async () => {
  for (const route of Object.keys(pages)) {
    assert.doesNotMatch(staticHtml(route), /Serving the Southeast/, route + ' prerendered');
  }
  const bad = [];
  for (const width of [390, 1440]) {
    const { page, ctx } = await context(width);
    for (const route of Object.keys(pages)) {
      await go(page, route);
      const text = await page.locator('footer').first().innerText();
      if (WIDE.test(text)) bad.push(`${width} ${route}: ${text.match(WIDE)[0]}`);
      for (const want of [ADDRESS, PHONE, ...TOWNS]) if (!text.includes(want)) bad.push(`${width} ${route}: footer lacks ${want}`);
    }
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('must 2: /contact names Northeast Alabama and Trenton, Georgia above the form, at 390 and 1440', async () => {
  assert.doesNotMatch(staticHtml('/contact'), WIDE);
  for (const width of [390, 1440]) {
    const { page, ctx } = await context(width);
    await go(page, '/contact');
    const box = await page.locator('span', { hasText: /^Service Area$/ }).locator('xpath=..').innerText();
    assert.match(box, /Northeast Alabama and Trenton, Georgia/, String(width));
    assert.doesNotMatch(await readable(page), WIDE, String(width));
    await ctx.close();
  }
});

// must 3
test('must 3: both quote forms say "Your phone number" in the empty phone box; call and text links dial the business', async () => {
  for (const route of Object.keys(pages)) assert.doesNotMatch(staticHtml(route), /000-0000/, route);
  for (const width of [390, 1440]) {
    const { page, ctx } = await context(width);
    for (const [route, form] of [['/', '#quote form'], ['/contact', 'main form']]) {
      await go(page, route);
      const tel = page.locator(form).first().locator('input[type="tel"]');
      assert.equal(await tel.inputValue(), '', `${width} ${route}: empty`);
      assert.equal(await tel.getAttribute('placeholder'), 'Your phone number', `${width} ${route}`);
      const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="tel:"], a[href^="sms:"]')].map((a) => a.getAttribute('href')));
      assert.ok(links.length > 0, `${width} ${route}: call links`);
      assert.deepEqual([...new Set(links)].sort().filter((h) => h !== 'tel:' + PHONE && h !== 'sms:+12569964740'), [], `${width} ${route}`);
    }
    await ctx.close();
  }
});

// sweep: a second phone number or email, and blanket-area wording, anywhere a visitor can read it
test('sweep: no page shows any phone but 256-996-4740, any email but 4 U\'s, or area wording beyond the named towns', async () => {
  const bad = [];
  for (const route of Object.keys(pages)) {
    const html = staticHtml(route);
    if (WIDE.test(html)) bad.push(`${route} prerendered: ${html.match(WIDE)[0]}`);
  }
  for (const width of [390, 1440]) {
    const { page, ctx } = await context(width);
    for (const route of Object.keys(pages)) {
      await go(page, route);
      const text = await readable(page);
      for (const m of text.match(PHONES) || []) if (m.replace(/\D/g, '') !== '2569964740') bad.push(`${width} ${route}: phone ${m}`);
      for (const m of text.match(EMAILS) || []) if (m.toLowerCase() !== EMAIL) bad.push(`${width} ${route}: email ${m}`);
      if (WIDE.test(text)) bad.push(`${width} ${route}: ${text.match(WIDE)[0]}`);
    }
    await ctx.close();
  }
  assert.deepEqual([...new Set(bad)], []);
});

// nothing a visitor can do goes away: both forms still send name, phone, email and address with the new examples
test('the home and /contact forms still send every field with the new examples in the boxes', async () => {
  const leads = [];
  const { page, ctx } = await context(390, leads);
  for (const [route, sel] of [['/', '#quote form'], ['/contact', 'main form']]) {
    await go(page, route);
    const form = page.locator(sel).first();
    await form.locator('input[type="text"]').first().fill('Release Test - Ignore');
    await form.locator('input[type="tel"]').fill('2565550100');
    await form.locator('input[type="email"]').fill('test@example.com');
    const addr = form.locator('input[placeholder*="Address"]');
    if (await addr.count()) await addr.first().fill('1 Test Rd');
    await form.locator('textarea').fill('test');
    await form.locator('button').last().click();
    await page.waitForFunction((s) => document.querySelector(s + ' [data-lead-status]')?.textContent.startsWith('Got it'), sel);
  }
  assert.equal(leads.length, 2);
  for (const l of leads) {
    assert.equal(l.fields.name, 'Release Test - Ignore');
    assert.equal(l.fields.phone, '2565550100');
    assert.equal(l.fields.email, 'test@example.com');
    assert.equal(l.fields.address, '1 Test Rd');
  }
  await ctx.close();
});
