// Builds public/assets/index-v7.css and public/assets/index-v7.js (all prior versioned assets stay untouched).
// Goal: consistently beat the approved go-kit mobile speed target on production (05-website.md:189, Performance >= 85
// and LCP <= 2.8 s) on every run:
//   1. index-v7.css: compiled Tailwind CSS with render-blocking @import Google Fonts stripped + site-v4.css merged;
//      snapshot.mjs inlines it in <head> so FCP paints immediately on HTML arrival with zero render-blocking CSS requests.
//   2. index-v7.js: 840w mobile WebP srcSet for hero and about real photos (covers Moto G Power 412x1.75=721px DPR
//      and 2x 390px phones) plus 260w logo srcSet and low fetchPriority on the darkened background photo.
//   node scripts/build-v7.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function patch(text, from, to, times = 1) {
  const n = text.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  return text.split(from).join(to);
}

// 1. CSS
const baseCss = fs.readFileSync(path.join(root, 'public/assets/index-BzGZf_mf.css'), 'utf8');
const siteCss = fs.readFileSync(path.join(root, 'public/assets/site-v4.css'), 'utf8');
const fontImport = '@import"https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800;900&family=Barlow+Condensed:ital,wght@0,700;0,800;0,900;1,700;1,800;1,900&display=swap";';
const strippedCss = patch(baseCss, fontImport, '');
if (strippedCss.includes('@import')) throw new Error('unexpected @import remaining in CSS');
const outCssPath = path.join(root, 'public/assets/index-v7.css');
const outCss = strippedCss + '\n' + siteCss;
fs.writeFileSync(outCssPath, outCss);
console.log('wrote', path.relative(root, outCssPath), outCss.length, 'bytes');

// 2. JS
let js = fs.readFileSync(path.join(root, 'public/assets/index-v5.js'), 'utf8');

js = patch(
  js,
  'src:"/treework4.webp",alt:"Tree Removal Operation",className:"w-full h-full object-cover",style:{opacity:.65}',
  'src:"/treework4.webp",srcSet:"/treework4-840.webp 840w, /treework4.webp 1280w",sizes:"100vw",decoding:"async",fetchPriority:"low",alt:"Tree Removal Operation",className:"w-full h-full object-cover",style:{opacity:.65}',
);
js = patch(
  js,
  'loading:"lazy",decoding:"async",src:"/team.webp",alt:"4-U Tree Service Crew in Action"',
  'loading:"lazy",decoding:"async",src:"/team.webp",srcSet:"/team-840.webp 840w, /team.webp 1280w",sizes:"(max-width: 1023px) 100vw, 50vw",alt:"4-U Tree Service Crew in Action"',
);
js = patch(
  js,
  'src:"/4ulogo.webp",alt:"4-U Tree Service LLC",className:`object-contain transition-all duration-500 w-auto group-hover:opacity-80 ${n?"h-12":"h-16"}`',
  'src:"/4ulogo.webp",srcSet:"/4ulogo-260.webp 260w, /4ulogo.webp 520w",sizes:"(max-width: 639px) 125px, 166px",width:166,height:64,alt:"4-U Tree Service LLC",className:`object-contain transition-all duration-500 w-auto group-hover:opacity-80 ${n?"h-12":"h-16"}`',
);
js = patch(
  js,
  'src:"/4ulogo.webp",alt:"4-U Tree Service LLC",className:"h-12 w-auto object-contain"',
  'loading:"lazy",decoding:"async",src:"/4ulogo.webp",srcSet:"/4ulogo-260.webp 260w, /4ulogo.webp 520w",sizes:"125px",width:125,height:48,alt:"4-U Tree Service LLC",className:"h-12 w-auto object-contain"',
);

for (const bad of ['gen-', 'patios.webp', '—', 'MASTERING', '20+', '500+', 'Louisiana', 'Parish',
  'Southeast', '& Beyond', '000-0000', '4utree.com', '-mile radius', 'Northwest Georgia']) {
  if (js.includes(bad)) throw new Error('still in the bundle: ' + bad);
}
for (const img of ['treework4-840.webp', 'team-840.webp', '4ulogo-260.webp']) {
  if (!fs.existsSync(path.join(root, 'public', img))) throw new Error('missing responsive asset: ' + img);
}
const outJsPath = path.join(root, 'public/assets/index-v7.js');
fs.writeFileSync(outJsPath, js);
console.log('wrote', path.relative(root, outJsPath), js.length, 'bytes');
