// Builds public/assets/index-v8.css and public/assets/index-v8.js from the live v7 files (12/8/2026, money moves).
// All prior versioned assets stay untouched; going back is the v7 tags in spa-shell.html and a fresh snapshot.
//   1. Service and town pages: GET A FREE ESTIMATE (to /contact, where the quote form already posts) and
//      CALL 256-996-4740 in the hero, so both are on the first phone screen. The hero grows to fit instead of
//      a fixed 65vh box, so the words and buttons never clip.
//   2. Home: the two Google review links under the stat row (go kit 05-website.md change 8; Trevor 12/8/2026:
//      links only, no review quoted, no reviewer named, no star or review count).
//   node scripts/build-v8.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PHONE = '256-996-4740';
const PLACE = 'ChIJ3zlMT5DXYYgR-_1MNOjEKCg'; // Listing 1, 508 Glenn Blvd SW (go kit 05-website.md change 8)
export const REVIEWS_URL = `https://search.google.com/local/reviews?placeid=${PLACE}`;
export const WRITE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${PLACE}`;

function patch(text, from, to, times = 1) {
  const n = text.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  return text.split(from).join(to);
}

// 1. CSS: v7 as live + site-v5.css
const v7Css = fs.readFileSync(path.join(root, 'public/assets/index-v7.css'), 'utf8');
const v5Css = fs.readFileSync(path.join(root, 'public/assets/site-v5.css'), 'utf8');
const outCss = v7Css + '\n' + v5Css;
fs.writeFileSync(path.join(root, 'public/assets/index-v8.css'), outCss);
console.log('wrote public/assets/index-v8.css', outCss.length, 'bytes');

// 2. JS
let js = fs.readFileSync(path.join(root, 'public/assets/index-v7.js'), 'utf8');

// 2a. Service/town hero: fixed 65vh box becomes a growing one.
js = patch(
  js,
  'className:"relative h-[65vh] flex items-center overflow-hidden border-b border-brand-border scanlines"',
  'className:"relative svc-hero flex items-center overflow-hidden border-b border-brand-border scanlines"',
);
// 2b. Service/town hero: the two buttons right under the page's lead line.
js = patch(
  js,
  'y.jsx("p",{className:"text-gray-400 text-xl font-medium max-w-2xl leading-relaxed",children:i.desc})]',
  'y.jsx("p",{className:"text-gray-400 text-xl font-medium max-w-2xl leading-relaxed",children:i.desc}),'
    + 'y.jsxs("div",{className:"hero-cta",children:['
    + 'y.jsx(En,{to:"/contact",className:"cta-est",children:"Get a Free Estimate"}),'
    + `y.jsx("a",{href:"tel:${PHONE}",className:"cta-call",children:"Call ${PHONE}"})`
    + ']})]',
);
// 2c. Home: review links directly under the stat row.
const statRowEnd = 'f.label})])},d))})]})';
js = patch(
  js,
  statRowEnd,
  'f.label})])},d))}),'
    + 'y.jsxs("div",{className:"review-links",children:['
    + `y.jsx("a",{href:"${REVIEWS_URL}",target:"_blank",rel:"noopener noreferrer",children:"Read our Google reviews"}),`
    + `y.jsx("a",{href:"${WRITE_REVIEW_URL}",target:"_blank",rel:"noopener noreferrer",children:"Leave us a review"})`
    + ']})]})',
);

for (const bad of ['gen-', 'patios.webp', '\u2014', 'MASTERING', '20+', '500+', 'Louisiana', 'Parish',
  'Southeast', '& Beyond', '000-0000', '4utree.com', '-mile radius', 'Northwest Georgia', 'h-[65vh]']) {
  if (js.includes(bad)) throw new Error('still in the bundle: ' + bad);
}
fs.writeFileSync(path.join(root, 'public/assets/index-v8.js'), js);
console.log('wrote public/assets/index-v8.js', js.length, 'bytes');
