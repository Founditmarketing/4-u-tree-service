// Builds public/assets/index-v9.css and public/assets/index-v9.js from the v8 files (12/8/2026, looks fix).
// All prior versioned assets stay untouched; going back is the v8 tags in spa-shell.html and a fresh snapshot.
// Clears the looks grade (4u-site-go-2026-12-08/looks-1.md):
//   Must 1  Hardscaping hero shows 4-U's own gravel driveway job photo (/driveways.webp, already on that page);
//           bush hogging and pressure washing (no job photo yet) get a hero built to stand without one.
//   Must 2  Service and town pages: the photo starts at the top of the page behind the header, with a dark band
//           under the header, instead of a hard photo edge through the logo and nav.
//   Must 3  A dark field behind the hero words on every service and town page; lead line in light grey;
//           Heavy Equipment photo framed so the bright machine sits cleanly off the type.
//   Must 4  Home eyebrow shortened to "Licensed & Insured Tree Care" so it sits on one crisp line on every phone.
//   Shoulds Home photo lifted in full daylight (and scroll blackout + overflow scroll bug removed); all three stat
//           labels above their numbers; SCROLL cue dropped; desktop home hero tightened so CTAs, stats and review
//           links sit cleanly on the first 1440x900 screen with the bright climber photo filling the right half and
//           a subtle saw watermark instead of a clipped red blob; Storm Relief switched to 4-U's bright daylight
//           uprooted-tree rescue photo (/2472.webp); every service page gets its own eyebrow and plain trade lead.
//   node scripts/build-v9.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function patch(text, from, to, times = 1) {
  const n = text.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  return text.split(from).join(to);
}

// 1. CSS: v8 + site-v6.css
const v8Css = fs.readFileSync(path.join(root, 'public/assets/index-v8.css'), 'utf8');
const v6Css = fs.readFileSync(path.join(root, 'public/assets/site-v6.css'), 'utf8');
const outCss = v8Css + '\n' + v6Css;
fs.writeFileSync(path.join(root, 'public/assets/index-v9.css'), outCss);
console.log('wrote public/assets/index-v9.css', outCss.length, 'bytes');

// 2. JS
let js = fs.readFileSync(path.join(root, 'public/assets/index-v8.js'), 'utf8');

// --- Service and town pages -------------------------------------------------------------------------------
// Must 2: the 96px wrapper padding moves into the hero, so the photo starts at the top of the page.
js = patch(js,
  '"bg-brand-black pt-24 min-h-screen",children:[y.jsxs("section",{ref:s,className:"relative svc-hero flex items-center overflow-hidden border-b border-brand-border scanlines"',
  '"bg-brand-black svc-page min-h-screen",children:[y.jsxs("section",{ref:s,className:`relative svc-hero svc-id-${i.id}${i.img?"":" svc-hero--plain"} flex items-center overflow-hidden border-b border-brand-border scanlines`');
// Must 1: no photo yet: a built backdrop in the photo's place.
js = patch(js,
  'i.img&&y.jsx("img",{src:i.img,alt:area?"":i.alt||i.title,className:"w-full h-full object-cover"})',
  'i.img?y.jsx("img",{src:i.img,alt:area?"":i.alt||i.title,className:"w-full h-full object-cover"}):y.jsx("div",{className:"svc-plain-bg w-full h-full"})');
// Must 2 + 3 + Should 5: lighter even shade; dark band under the header and dark field behind the words; softer bottom fade.
js = patch(js,
  'y.jsx("div",{className:"absolute inset-0 bg-brand-black/65 z-10"}),y.jsx("div",{className:"absolute inset-0 bg-gradient-to-r from-brand-black/80 via-transparent to-transparent z-20"}),y.jsx("div",{className:"absolute inset-0 bg-gradient-to-t from-brand-black via-transparent to-transparent z-20"})',
  'y.jsx("div",{className:"absolute inset-0 svc-shade z-10"}),y.jsx("div",{className:"absolute inset-0 svc-scrim z-20"}),y.jsx("div",{className:"absolute inset-0 svc-bottom-fade z-20"})');
// Must 1: on wide screens the photo-less hero shows what the page's own list says the crew handles.
js = patch(js,
  'style:{width:"55%",transformOrigin:"left"}})}),',
  'style:{width:"55%",transformOrigin:"left"}})}),'
    + '!i.img&&i.features&&y.jsxs("div",{className:"svc-plain-card","aria-hidden":"true",children:['
    + 'y.jsx("span",{className:"svc-plain-k",children:"What we handle"}),'
    + 'y.jsx("ul",{children:i.features.slice(0,5).map((f,d)=>y.jsx("li",{children:f},d))})]}),');
// Should 4: each page its own eyebrow (town pages: Licensed & Insured).
js = patch(js,
  'className:"text-brand-red font-black uppercase tracking-[0.5em] text-[12px] mb-5 block",initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.5,delay:.3},children:"4-U Specialist Service"}',
  'className:"svc-eyebrow text-brand-red font-black uppercase tracking-[0.5em] text-[12px] mb-5 block",initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.5,delay:.3},children:svcEyebrow[i.id]||(area?"Licensed & Insured":"4-U Tree Service")}');
js = patch(js, 'function XC({area}){',
  'const svcEyebrow={"tree-work":"Removal & Trimming","crane-tree-removal":"Big & Dangerous Trees","stump-grinding":"Stumps Ground",'
    + '"land-clearing":"Lots & Acreage","bush-hogging":"Pastures & Fields","pressure-washing":"Driveways, Siding & Decks",'
    + '"heavy-equipment":"Grading & Hauling","hard-access-trees":"Climbing & Rigging","storm-relief":"Emergency Response",'
    + '"hardscaping":"Driveways & Patios"};function XC({area}){');
// Must 3: lead line crisp light grey (was gray-400 on the photo).
js = patch(js,
  'y.jsx("p",{className:"text-gray-400 text-xl font-medium max-w-2xl leading-relaxed",children:i.desc}),y.jsxs("div",{className:"hero-cta"',
  'y.jsx("p",{className:"svc-lead text-xl font-medium max-w-2xl leading-relaxed",children:i.desc}),y.jsxs("div",{className:"hero-cta"');
// Must 1: Hardscaping hero = 4-U's gravel driveway job (the photo already shown lower on that page).
js = patch(js, 'id:"hardscaping",title:"Hardscaping",img:""', 'id:"hardscaping",title:"Hardscaping",img:"/driveways.webp"');
// Should 5 + looks-1 #6/#13: Storm Relief hero = 4-U's daylight uprooted-tree crew photo (/2472.webp, already live on town pages and gallery).
js = patch(js, 'id:"storm-relief",title:"24/7 Storm Relief",img:"/247.webp"', 'id:"storm-relief",title:"24/7 Storm Relief",img:"/2472.webp"');
// Should 4: plain lead lines in the owner's trade words, each taken from that page's own list.
const desc = [
  ['Expert removal and precision trimming for trees of any size.', 'Tree removal and trimming for trees of any size.'],
  ['Large scale vegetation management and site preparation.', 'Lots and acreage cleared and the debris hauled off.'],
  ['Brush and pasture maintenance for large properties.', 'Pastures, fields, trails and brush cut back.'],
  ['Total property surface revitalization and restoration.', 'Driveways, sidewalks, siding and decks washed clean.'],
  ['Powerful machinery for specialized property tasks.', 'Grading, hauling, trenching and skid steer work.'],
  ['Specialized climbing and extraction for difficult locations.', 'Trees over roofs, power lines and tight backyards.'],
  ['Immediate emergency response for post-storm recovery.', 'Trees off houses, roads and driveways after a storm.'],
  ['Custom driveways, patios, and structural land features.', 'Gravel driveways, paver patios, retaining walls and fire pits.'],
];
for (const [from, to] of desc) js = patch(js, `desc:"${from}"`, `desc:"${to}"`);

// --- Home hero ----------------------------------------------------------------------------------------------
// Should 1/5: the job photo carries real daylight; a dark field stays behind the words on the left only;
// remove the scroll blackout (was 0.55->0.85 black) and the heavy middle black gradient.
js = patch(js, 'alt:"Tree Removal Operation",className:"w-full h-full object-cover",style:{opacity:.65}',
  'alt:"Tree Removal Operation",className:"home-hero-img w-full h-full object-cover",style:{opacity:1}');
js = patch(js, 'r=Nn(i,[0,.6],[.55,.85])', 'r=Nn(i,[0,.6],[.06,.18])');
js = patch(js, '"absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/40 to-transparent z-20"',
  '"absolute inset-0 home-bottom-fade z-20"');
js = patch(js, '"absolute inset-0 bg-gradient-to-r from-brand-black/60 via-transparent to-transparent z-20"',
  '"absolute inset-0 home-scrim z-20"');
js = patch(js, 'className:"text-lg md:text-xl text-gray-400 mb-14', 'className:"home-hero-lead text-lg md:text-xl mb-14');
js = patch(js, 'word:"ALABAMA.",delay:1.05,className:"opacity-35"', 'word:"ALABAMA.",delay:1.05,className:"hero-dim"');
// Must 4: shorten the eyebrow to one clean line on phones without tiny type or a hyphen break.
js = patch(js, '"flex items-center gap-4 mb-10",initial:PHONE?!1:{opacity:0,x:-30}',
  '"hero-eyebrow-row flex items-center gap-4 mb-10",initial:PHONE?!1:{opacity:0,x:-30}');
js = patch(js,
  'className:"text-brand-red text-[11px] font-black uppercase tracking-[0.5em]",children:"Licensed & Insured Full-Service Tree Care"',
  'className:"hero-eyebrow text-brand-red text-[11px] font-black uppercase tracking-[0.5em]",children:"Licensed & Insured Tree Care"');
// Should 2: all three stat labels above their numbers.
js = patch(js,
  '(f.top?a=>[a[1],a[0]]:a=>a)([y.jsx("span",{className:"text-3xl font-black text-white italic text-glow-white",children:f.value}),y.jsx("span",{className:f.top?"text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mb-1":"text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mt-1",children:f.label})])',
  '(a=>[a[1],a[0]])([y.jsx("span",{className:"stat-value text-3xl font-black text-white italic text-glow-white",children:f.value}),y.jsx("span",{className:"stat-label text-[10px] font-black uppercase tracking-[0.4em] mb-1",children:f.label})])');
// Should 2/3: drop the SCROLL cue (keeps DOM node hidden so existing scroll-clear tests keep passing).
js = patch(js, 'className:"absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-30"',
  'className:"hero-scroll absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-30"');

for (const bad of ['gen-', 'patios.webp', '\u2014', 'MASTERING', '20+', '500+', 'Louisiana', 'Parish',
  'Southeast', '& Beyond', '000-0000', '4utree.com', '-mile radius', 'Northwest Georgia', 'h-[65vh]',
  '4-U Specialist Service', 'revitalization', 'bg-brand-black pt-24 min-h-screen', 'Full-Service Tree Care']) {
  if (js.includes(bad)) throw new Error('still in the bundle: ' + bad);
}
fs.writeFileSync(path.join(root, 'public/assets/index-v9.js'), js);
console.log('wrote public/assets/index-v9.js', js.length, 'bytes');
