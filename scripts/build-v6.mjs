// Builds public/assets/index-v6.css and public/assets/index-v6.js (the live v5 bundle, index-BzGZf_mf.css and
// site-v4.css stay in place untouched; going back is the old tags).
// Goal: meet the approved go-kit mobile speed target on the home page (05-website.md:189, Performance >= 85 and
// LCP <= 2.8 s) without changing visible copy, layout, fonts or tracking:
//   1. index-v6.css: index-BzGZf_mf.css with its render-blocking @import Google Fonts stripped, plus site-v4.css
//      merged in one stylesheet (Google Fonts loads non-render-blocking in spa-shell.html with preconnect).
//   2. index-v6.js: adds responsive mobile-sized WebP srcSet for the hero, about and logo real photos
//      (treework4-720.webp, team-720.webp, 4ulogo-260.webp) and lazy-loads the footer logo; desktop keeps the
//      full-size real photos untouched.
//   node scripts/build-v6.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function patch(text, from, to, times = 1) {
  const n = text.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  return text.split(from).join(to);
}

// 1. CSS: strip render-blocking @import Google Fonts from compiled Tailwind CSS and append site-v4.css
const baseCss = fs.readFileSync(path.join(root, 'public/assets/index-BzGZf_mf.css'), 'utf8');
const siteCss = fs.readFileSync(path.join(root, 'public/assets/site-v4.css'), 'utf8');
const fontImport = '@import"https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800;900&family=Barlow+Condensed:ital,wght@0,700;0,800;0,900;1,700;1,800;1,900&display=swap";';
const strippedCss = patch(baseCss, fontImport, '');
if (strippedCss.includes('@import')) throw new Error('unexpected @import remaining in CSS');
const outCssPath = path.join(root, 'public/assets/index-v6.css');
const outCss = strippedCss + '\n' + siteCss;
fs.writeFileSync(outCssPath, outCss);
console.log('wrote', path.relative(root, outCssPath), outCss.length, 'bytes');

// 2. JS: responsive mobile srcSet on hero, about and logo real photos
let js = fs.readFileSync(path.join(root, 'public/assets/index-v5.js'), 'utf8');

js = patch(
  js,
  'src:"/treework4.webp",alt:"Tree Removal Operation",className:"w-full h-full object-cover",style:{opacity:.65}',
  'src:"/treework4.webp",srcSet:"/treework4-720.webp 720w, /treework4.webp 1280w",sizes:"100vw",decoding:"async",alt:"Tree Removal Operation",className:"w-full h-full object-cover",style:{opacity:.65}',
);
js = patch(
  js,
  'loading:"lazy",decoding:"async",src:"/team.webp",alt:"4-U Tree Service Crew in Action"',
  'loading:"lazy",decoding:"async",src:"/team.webp",srcSet:"/team-720.webp 720w, /team.webp 1280w",sizes:"(max-width: 1023px) 100vw, 50vw",alt:"4-U Tree Service Crew in Action"',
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
for (const img of ['treework4-720.webp', 'team-720.webp', '4ulogo-260.webp']) {
  if (!fs.existsSync(path.join(root, 'public', img))) throw new Error('missing responsive asset: ' + img);
}
const outJsPath = path.join(root, 'public/assets/index-v6.js');
fs.writeFileSync(outJsPath, js);
console.log('wrote', path.relative(root, outJsPath), js.length, 'bytes');
