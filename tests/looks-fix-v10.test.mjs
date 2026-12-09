// Fix-1 for 4u-looks-fix-2026-12-08 (index-v10), in a real browser against public/ served the way Vercel serves it.
// Fails before the v10 fix (on 915d283 / index-v9) and passes after.
//   PLAYWRIGHT=/path/to/node_modules/playwright-core CHROME_CHANNEL=chrome node --test tests/looks-fix-v10.test.mjs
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
const allRoutes = Object.keys(pages);
const heroRoutes = allRoutes.filter((r) => r.startsWith('/services/') || r.startsWith('/tree-service-'));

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

async function newViewport(width, height) {
  const phone = width < 768;
  const ctx = await browser.newContext({
    viewport: { width, height: height || (phone ? 844 : 900) },
    hasTouch: phone,
    isMobile: phone,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await page.route(/googletagmanager|google-analytics|facebook\.net|google\.com\/maps/, (r) => r.abort());
  return { page, ctx };
}

async function visit(page, route, waitMs = 900) {
  await page.goto(base + (route === '/404' ? '/no-such-page' : route), { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root > *'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(waitMs);
}

// Helper executed in browser: returns any text element whose computed text-shadow is clipped
// by a non-viewport overflow:hidden/clip box (ignoring viewport boundaries at x<=1 or x>=innerWidth-1).
const findClippedShadows = () => {
  function shadowExtent(shadow) {
    if (!shadow || shadow === 'none') return null;
    const layers = [];
    let cur = '', depth = 0;
    for (const ch of shadow) {
      if (ch === '(') depth++; else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { layers.push(cur.trim()); cur = ''; } else cur += ch;
    }
    if (cur.trim()) layers.push(cur.trim());
    let top = 0, right = 0, bottom = 0, left = 0;
    for (const layer of layers) {
      const nums = [...layer.matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((m) => parseFloat(m[1]));
      const [ox = 0, oy = 0, blur = 0] = nums;
      top = Math.max(top, blur - oy);
      bottom = Math.max(bottom, blur + oy);
      left = Math.max(left, blur - ox);
      right = Math.max(right, blur + ox);
    }
    return { top, right, bottom, left };
  }
  const hits = [];
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const hasDirectText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    const ext = shadowExtent(cs.textShadow);
    if (!hasDirectText || !ext) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    let cur = el;
    while (cur && cur !== document.documentElement && cur !== document.body) {
      const acs = getComputedStyle(cur);
      const ox = acs.overflowX, oy = acs.overflowY;
      if (ox !== 'visible' || oy !== 'visible') {
        const ar = cur.getBoundingClientRect();
        const atLeftEdge = ar.left <= 1;
        const atRightEdge = ar.right >= innerWidth - 1;
        const clipTop = oy !== 'visible' && (r.top - ext.top < ar.top - 1);
        const clipBottom = oy !== 'visible' && (r.bottom + ext.bottom > ar.bottom + 1);
        const clipLeft = ox !== 'visible' && !atLeftEdge && (r.left - ext.left < ar.left - 1);
        const clipRight = ox !== 'visible' && !atRightEdge && (r.right + ext.right > ar.right + 1);
        if (clipTop || clipBottom || clipLeft || clipRight) {
          hits.push({
            text: el.textContent.trim().slice(0, 32),
            clipper: `${cur.tagName}.${String(cur.className || '').slice(0, 48)}`,
            sides: [clipTop && 'T', clipRight && 'R', clipBottom && 'B', clipLeft && 'L'].filter(Boolean).join(''),
          });
          break;
        }
      }
      cur = cur.parentElement;
    }
  }
  return hits;
};

test('must 1: home hero headline has no overflow-hidden wrappers clipping shadows at 360, 390, and 1440', async () => {
  for (const [w, h] of [[360, 800], [390, 844], [1440, 900]]) {
    const { page, ctx } = await newViewport(w, h);
    await visit(page, '/', 1600);
    const r = await page.evaluate(() => {
      const h1 = document.querySelector('#home h1');
      const wrappers = [...h1.querySelectorAll('div, span[aria-label]')];
      const clipping = wrappers
        .filter((el) => {
          const cs = getComputedStyle(el);
          return cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
        })
        .map((el) => ({ tag: el.tagName, cls: el.className, ox: getComputedStyle(el).overflowX, oy: getComputedStyle(el).overflowY }));
      const lines = [...h1.querySelectorAll('span[aria-label]')].map((sp) => {
        const rect = sp.getBoundingClientRect();
        return { word: sp.getAttribute('aria-label'), left: rect.left, right: rect.right, w: innerWidth };
      });
      return { clipping, lines, overflowX: document.documentElement.scrollWidth - innerWidth };
    });
    assert.deepEqual(r.clipping, [], `/${w}x${h}: #home h1 must not have overflow-clipping line/word wrappers`);
    assert.deepEqual(r.lines.map(l => l.word), ['TREE REMOVAL', '& CRANE WORK.', 'FORT PAYNE, ALABAMA.'], `/${w}x${h}: complete headline and one unbroken location`);
    for (const l of r.lines) {
      assert.ok(l.left >= 0 && l.right <= l.w + 0.5, `/${w}x${h}: "${l.word}" fits viewport (${l.left}..${l.right} of ${l.w})`);
    }
    assert.equal(r.overflowX, 0, `/${w}x${h}: zero horizontal scroll`);
    await ctx.close();
  }
});

async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(700);
}

test('sweep: zero clipped text-shadows across all 22 routes and zero clipped heading wrappers (incl. #why PERFORMANCE. and /gallery FIELD ARCHIVES.)', async () => {
  for (const [w, h] of [[360, 800], [390, 844], [1440, 900]]) {
    const { page, ctx } = await newViewport(w, h);
    for (const route of allRoutes) {
      await visit(page, route, 500);
      await scrollThrough(page);
      const hits = await page.evaluate(findClippedShadows);
      assert.deepEqual(hits, [], `${route} @${w}x${h}: clipped text-shadows`);
    }
    // Specifically prove #why PERFORMANCE. and /gallery FIELD ARCHIVES. and all home h2s have no overflow-hidden mask and fit gutters
    await visit(page, '/', 600);
    await scrollThrough(page);
    for (const sel of ['#why h2', '#about h2', '#services h2']) {
      await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
      await page.waitForTimeout(500);
      const info = await page.evaluate((s) => {
        const el = document.querySelector(s);
        const wrap = el.parentElement;
        const wcs = getComputedStyle(wrap);
        const range = document.createRange();
        range.selectNodeContents(el);
        const rr = range.getBoundingClientRect();
        return {
          text: el.textContent.trim(),
          wrapOverflow: `${wcs.overflowX}/${wcs.overflowY}`,
          scrollOverflowX: wrap.scrollWidth - wrap.clientWidth,
          right: rr.right,
          left: rr.left,
          w: innerWidth,
        };
      }, sel);
      assert.equal(info.wrapOverflow, 'visible/visible', `${sel} @${w}: parent wrapper must not clip`);
      assert.ok(info.left >= 0 && info.right <= info.w - 4, `${sel} @${w}: "${info.text}" fits inside viewport (${info.left}..${info.right} of ${info.w})`);
    }
    const recent = await page.evaluate(() => {
      const h2 = [...document.querySelectorAll('h2')].find((e) => /RECENT\s+WORK/i.test(e.textContent));
      const wcs = getComputedStyle(h2.parentElement);
      return `${wcs.overflowX}/${wcs.overflowY}`;
    });
    assert.equal(recent, 'visible/visible', `/ RECENT WORK h2 @${w}: parent wrapper must not clip`);
    await visit(page, '/gallery', 800);
    const gal = await page.evaluate(() => {
      const h1 = document.querySelector('main h1');
      const wrap = h1.parentElement;
      const wcs = getComputedStyle(wrap);
      return { wrapOverflow: `${wcs.overflowX}/${wcs.overflowY}` };
    });
    assert.equal(gal.wrapOverflow, 'visible/visible', `/gallery h1 @${w}: wrapper must not clip text-glow-red`);
    await ctx.close();
  }
});

test('should 1: desktop home hero stat row never leaves a blank hole above .review-links', async () => {
  const { page, ctx } = await newViewport(1440, 900);
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root > *'));
  // Sample early and settled states: whenever review-links are visible, stats cannot be stuck at opacity 0
  for (const ms of [250, 600, 1200]) {
    await page.waitForTimeout(ms === 250 ? 250 : ms === 600 ? 350 : 600);
    const state = await page.evaluate(() => {
      const stats = document.querySelector('#home .stat-label')?.closest('div.mt-12');
      const links = document.querySelector('#home .review-links');
      return {
        statsOpacity: parseFloat(getComputedStyle(stats).opacity),
        linksOpacity: parseFloat(getComputedStyle(links).opacity),
      };
    });
    assert.ok(!(state.linksOpacity > 0.5 && state.statsOpacity < 0.2), `t=${ms}ms: review-links (${state.linksOpacity}) stranded below blank stat row (${state.statsOpacity})`);
    if (ms === 1200) {
      assert.ok(state.statsOpacity >= 0.95 && state.linksOpacity >= 0.95, `t=1200ms: both visible (stats=${state.statsOpacity}, links=${state.linksOpacity})`);
    }
  }
  await ctx.close();
});

test('should 2: decorative hairline never cuts across hero lead copy on any service or town page', async () => {
  for (const width of [390, 1440]) {
    const { page, ctx } = await newViewport(width);
    for (const route of heroRoutes) {
      await visit(page, route, 650);
      const crosses = await page.evaluate(() => {
        const hero = document.querySelector('section.svc-hero');
        const lead = hero.querySelector('.svc-lead');
        const lines = [...hero.querySelectorAll('.h-px')].filter((e) => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0);
        if (!lead || !lines.length) return 0;
        const lr = lead.getBoundingClientRect();
        return lines.filter((l) => {
          const r = l.getBoundingClientRect();
          return r.bottom >= lr.top - 4 && r.top <= lr.bottom + 4;
        }).length;
      });
      assert.equal(crosses, 0, `${route} @${width}: hairline crosses .svc-lead`);
    }
    await ctx.close();
  }
});

test('home service directory keeps labels off full-color photos and uses short rows without photos', async () => {
  for (const width of [390, 1440]) {
    const { page, ctx } = await newViewport(width);
    await visit(page, '/', 800);
    const res = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('#services a[href^="/services/"]')];
      return cards.map((a) => {
        const sp = a.querySelector('span');
        const range = document.createRange();
        range.selectNodeContents(sp);
        const lines = new Set([...range.getClientRects()].filter((q) => q.width > 0.5).map((q) => Math.round(q.bottom / 4))).size;
        const image = a.querySelector('img');
        const cardStyle = getComputedStyle(a);
        const labelBox = sp.getBoundingClientRect();
        const imageBox = image?.getBoundingClientRect();
        return {
          href: a.getAttribute('href'),
          eyebrow: sp?.textContent?.trim(),
          lines,
          hasImg: !!a.querySelector('img'),
          compact: a.getBoundingClientRect().height <= 150,
          evenBorder: cardStyle.borderInlineStart === cardStyle.borderInlineEnd && cardStyle.borderInlineStartWidth === '1px',
          offPhoto: !imageBox || labelBox.left >= imageBox.right || labelBox.top >= imageBox.bottom,
          fullColor: !image || (getComputedStyle(image).filter === 'none' && getComputedStyle(image).opacity === '1'),
        };
      });
    });
    assert.equal(res.length, 8, `${width}: 8 home service cards`);
    assert.equal(res.filter((c) => /4-U Specialized/i.test(c.eyebrow || '')).length, 0, `${width}: no generic 4-U Specialized eyebrow`);
    assert.equal(new Set(res.map((c) => c.eyebrow)).size, 8, `${width}: 8 distinct service eyebrows`);
    for (const c of res) {
      assert.ok(c.offPhoto && c.fullColor, `${width} ${c.href}: full-color photo beside its label`);
      assert.equal(c.lines, 1, `${width} ${c.href}: eyebrow "${c.eyebrow}" takes ${c.lines} lines`);
      assert.ok(c.hasImg || c.compact, `${width} ${c.href} has either a real photo or a short text row`);
      if (!c.hasImg) assert.ok(c.evenBorder, `${width} ${c.href}: text row has the shared 1px card border on both sides`);
    }
    await ctx.close();
  }
});

test('gallery opens on a job photo and every filter works from the single row', async () => {
  for (const width of [390, 1440]) {
    const { page, ctx } = await newViewport(width);
    await visit(page, '/gallery');
    const filters = page.locator('.gallery-filters button');
    assert.equal(await filters.count(), 9);
    const tops = await filters.evaluateAll(buttons => buttons.map(b => b.getBoundingClientRect().top));
    assert.equal(new Set(tops).size, 1);
    const firstPhoto = await page.locator('.masonry-grid img').first().boundingBox();
    assert.ok(firstPhoto && firstPhoto.y + 120 <= (width === 390 ? 844 : 900));
    for (const filter of await filters.all()) {
      await filter.click();
      assert.equal(await filter.getAttribute('aria-pressed'), 'true');
      assert.ok(await page.locator('.masonry-grid img').count() > 0);
    }
    const caption = page.locator('.job-photo button').first();
    await caption.click();
    const viewer = page.getByRole('dialog', { name: 'Job photo' });
    await viewer.waitFor();
    const picture = await viewer.locator('img').boundingBox();
    const close = await viewer.getByRole('button', { name: 'Close photo' }).boundingBox();
    assert.ok(close && picture && close.y + close.height <= picture.y);
    await page.keyboard.press('Escape');
    await viewer.waitFor({ state: 'detached' });
    await ctx.close();
  }
});
