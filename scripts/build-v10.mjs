// Builds public/assets/index-v10.css and public/assets/index-v10.js from the v9 files (12/8/2026, looks fix-1).
// All prior versioned assets stay untouched; going back is the v9 tags in spa-shell.html and a fresh snapshot.
// Clears 4u-looks-fix-2026-12-08/check-1.md Must 1, its full site-wide class sweep, and branch-regression Shoulds 1-3:
//   Must 1   Remove overflow-hidden masks inside #home h1 (both div.block and Ir() span.inline-flex) and refine
//            headline shadow + upper phone scrim so no hard-edged shadow rectangle appears over the sky.
//   Sweep    Remove tight overflow-hidden masks around all other italic/glow headings across the site
//            (#why h2 "DRIVEN BY PERFORMANCE.", #about h2, #services h2, home "RECENT WORK." h2, and /gallery h1
//            "FIELD ARCHIVES.") and scale #why h2 cleanly on narrow phones so nothing clips glow or letters.
//   Should 1 Synchronize desktop #home stat row and .review-links fade-in so no 2.1s blank gap appears above links.
//   Should 2 Hide the decorative bottom-[30%] red hairline in .svc-hero that crossed .svc-lead after v9 header fix.
//   Should 3 Give photo-less service cards (Bush Hogging, Pressure Washing) the subtle .svc-plain-bg texture and
//            replace repeated "4-U Specialized" card eyebrows with each service's own trade eyebrow.
//   node scripts/build-v10.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function patch(text, from, to, times = 1) {
  const n = text.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  return text.split(from).join(to);
}

// 1. CSS: v9 + site-v7.css
const v9Css = fs.readFileSync(path.join(root, 'public/assets/index-v9.css'), 'utf8');
const v7Css = fs.readFileSync(path.join(root, 'public/assets/site-v7.css'), 'utf8');
const outCss = v9Css + '\n' + v7Css;
fs.writeFileSync(path.join(root, 'public/assets/index-v10.css'), outCss);
console.log('wrote public/assets/index-v10.css', outCss.length, 'bytes');

// 2. JS: build v10 from v9
let js = fs.readFileSync(path.join(root, 'public/assets/index-v9.js'), 'utf8');

// Must 1: remove overflow-hidden inside Ir() and #home h1 line wrappers so shadows and italic overhang never clip.
js = patch(
  js,
  'function Ir({word:n,delay:i=0,className:s=""}){return y.jsx("span",{className:`inline-flex overflow-hidden ${s}`,"aria-label":n,children:n.split("").map((r,o)=>y.jsx(et.span,{initial:PHONE?!1:{y:"110%",opacity:0,rotateX:-40},',
  'function Ir({word:n,delay:i=0,className:s=""}){return y.jsx("span",{className:`inline-flex ${s}`,"aria-label":n,children:n.split("").map((r,o)=>y.jsx(et.span,{initial:PHONE?!1:{y:"35%",opacity:0,rotateX:-25},',
);
js = patch(
  js,
  'y.jsx("div",{className:"block overflow-hidden",children:y.jsx(Ir,',
  'y.jsx("div",{className:"block",children:y.jsx(Ir,',
  4,
);

// Class sweep: remove tight overflow-hidden masks on all remaining italic/glow display headings (#why, #about,
// #services, home gallery carousel, and /gallery h1) and use a gentle 24px rise that never needs an overflow clip.
js = patch(
  js,
  'y.jsx("div",{className:"overflow-hidden",children:y.jsxs(et.h2,{className:"text-6xl md:text-9xl font-black text-white italic uppercase tracking-tighter leading-none",initial:{y:"100%",opacity:0},',
  'y.jsx("div",{children:y.jsxs(et.h2,{className:"text-6xl md:text-9xl font-black text-white italic uppercase tracking-tighter leading-none",initial:{y:24,opacity:0},',
);
js = patch(
  js,
  'y.jsx("div",{className:"overflow-hidden mb-8",children:y.jsxs(et.h2,{className:"text-5xl md:text-6xl font-black text-white italic uppercase tracking-tighter leading-none",initial:{y:"100%",opacity:0},',
  'y.jsx("div",{className:"mb-8",children:y.jsxs(et.h2,{className:"text-5xl md:text-6xl font-black text-white italic uppercase tracking-tighter leading-none",initial:{y:24,opacity:0},',
);
js = patch(
  js,
  'y.jsx("div",{className:"overflow-hidden",children:y.jsxs(et.h2,{className:"text-5xl md:text-7xl font-black text-white italic uppercase tracking-tighter leading-none mb-6",initial:{y:"100%",opacity:0},',
  'y.jsx("div",{children:y.jsxs(et.h2,{className:"text-5xl md:text-7xl font-black text-white italic uppercase tracking-tighter leading-none mb-6",initial:{y:24,opacity:0},',
);
js = patch(
  js,
  'y.jsx("div",{className:"overflow-hidden",children:y.jsxs(et.h2,{className:"text-5xl md:text-7xl font-black text-white italic uppercase tracking-tighter leading-none mb-4",initial:{y:"100%",opacity:0},',
  'y.jsx("div",{children:y.jsxs(et.h2,{className:"text-5xl md:text-7xl font-black text-white italic uppercase tracking-tighter leading-none mb-4",initial:{y:24,opacity:0},',
);
js = patch(
  js,
  'y.jsx("div",{className:"overflow-hidden",children:y.jsxs(et.h1,{className:"text-6xl md:text-9xl font-black text-white italic uppercase tracking-tighter leading-[0.85]",initial:{y:"100%",opacity:0},',
  'y.jsx("div",{children:y.jsxs(et.h1,{className:"text-6xl md:text-9xl font-black text-white italic uppercase tracking-tighter leading-[0.85]",initial:{y:24,opacity:0},',
);

// Should 1: tighten desktop #home cascade and fade stat row + .review-links together so no 2.1s blank hole appears.
js = patch(
  js,
  'className:"home-hero-lead text-lg md:text-xl mb-14 font-medium max-w-2xl leading-relaxed",initial:PHONE?!1:{opacity:0,y:20},animate:{opacity:1,y:0},transition:{duration:.8,delay:1.5,ease:[.16,1,.3,1]}',
  'className:"home-hero-lead text-lg md:text-xl mb-14 font-medium max-w-2xl leading-relaxed",initial:PHONE?!1:{opacity:0,y:16},animate:{opacity:1,y:0},transition:{duration:.5,delay:.45,ease:[.16,1,.3,1]}',
);
js = patch(
  js,
  'className:"flex flex-col sm:flex-row gap-5",initial:PHONE?!1:{opacity:0,y:20},animate:{opacity:1,y:0},transition:{duration:.8,delay:1.7,ease:[.16,1,.3,1]}',
  'className:"flex flex-col sm:flex-row gap-5",initial:PHONE?!1:{opacity:0,y:16},animate:{opacity:1,y:0},transition:{duration:.5,delay:.55,ease:[.16,1,.3,1]}',
);
js = patch(
  js,
  'y.jsx(et.div,{className:"mt-12 flex flex-wrap gap-12 pb-4",initial:PHONE?!1:{opacity:0},animate:{opacity:1},transition:{duration:1,delay:2.1},children:',
  'y.jsx(et.div,{className:"mt-12 flex flex-wrap gap-12 pb-4",initial:PHONE?!1:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.45,delay:.65,ease:[.16,1,.3,1]},children:',
);
js = patch(
  js,
  'y.jsxs("div",{className:"review-links",children:',
  'y.jsxs(et.div,{className:"review-links",initial:PHONE?!1:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.45,delay:.65,ease:[.16,1,.3,1]},children:',
);

// Should 2: tag the decorative bottom-[30%] hairline wrapper in .svc-hero so site-v7.css hides it cleanly.
js = patch(
  js,
  'y.jsx("div",{className:"absolute inset-0 z-[5] pointer-events-none",children:y.jsx(et.div,{className:"absolute bottom-[30%] left-0 h-px bg-gradient-to-r from-transparent via-brand-red/30 to-transparent",',
  'y.jsx("div",{className:"svc-hairline-wrap absolute inset-0 z-[5] pointer-events-none",children:y.jsx(et.div,{className:"absolute bottom-[30%] left-0 h-px bg-gradient-to-r from-transparent via-brand-red/30 to-transparent",',
);

// Should 3: give photo-less service cards (.svc-plain-bg) texture and match each home card eyebrow to its service page.
js = patch(
  js,
  'n.img&&y.jsx("img",{loading:"lazy",decoding:"async",src:n.img,alt:n.title,className:"absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-110 opacity-45 group-hover:opacity-90 grayscale group-hover:grayscale-0"})',
  'n.img?y.jsx("img",{loading:"lazy",decoding:"async",src:n.img,alt:n.title,className:"absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-110 opacity-45 group-hover:opacity-90 grayscale group-hover:grayscale-0"}):y.jsx("div",{className:"svc-plain-bg svc-card-plain absolute inset-0 w-full h-full"})',
);
js = patch(
  js,
  'children:"4-U Specialized"',
  'children:svcEyebrow[n.id]||"4-U Tree Service"',
);
js = patch(
  js,
  'f.img&&y.jsx("img",{loading:"lazy",decoding:"async",src:area&&f.id==="hard-access-trees"?"/treework5.webp":area&&f.id==="storm-relief"?"/2472.webp":f.img,alt:f.title,className:"w-full h-full object-cover group-hover:scale-110 transition-all duration-700 opacity-50 group-hover:opacity-90 grayscale group-hover:grayscale-0"})',
  'f.img?y.jsx("img",{loading:"lazy",decoding:"async",src:area&&f.id==="hard-access-trees"?"/treework5.webp":area&&f.id==="storm-relief"?"/2472.webp":f.img,alt:f.title,className:"w-full h-full object-cover group-hover:scale-110 transition-all duration-700 opacity-50 group-hover:opacity-90 grayscale group-hover:grayscale-0"}):y.jsx("div",{className:"svc-plain-bg svc-card-plain w-full h-full"})',
);

for (const bad of ['gen-', 'patios.webp', '\u2014', 'MASTERING', '20+', '500+', 'Louisiana', 'Parish',
  'Southeast', '& Beyond', '000-0000', '4utree.com', '-mile radius', 'Northwest Georgia', 'h-[65vh]',
  '4-U Specialist Service', '4-U Specialized', 'revitalization', 'bg-brand-black pt-24 min-h-screen',
  'Full-Service Tree Care', 'block overflow-hidden', 'inline-flex overflow-hidden']) {
  if (js.includes(bad)) throw new Error('still in the bundle: ' + bad);
}
fs.writeFileSync(path.join(root, 'public/assets/index-v10.js'), js);
console.log('wrote public/assets/index-v10.js', js.length, 'bytes');
