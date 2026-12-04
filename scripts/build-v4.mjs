// Builds public/assets/index-v4.js from index-v3.js (the live bundle stays in place untouched; going back is the old tags).
// Every patch must match the stated number of times, or the build stops. Fixes from the 12/4/2026 check (check-1.md):
//   must 3   the home "Service Reach" line names the real area; /contact gets the shared footer (address and phone)
//            and loses its own copy of the town list, which the footer carries
//   must 5   phone widths: the rotating saw is left out of the hero's first paint (it comes in on the visitor's first
//            touch, scroll or key) and the headline is drawn at once instead of letter by letter
//   node scripts/build-v4.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'public/assets/index-v3.js');
const out = path.join(root, 'public/assets/index-v4.js');
let js = fs.readFileSync(src, 'utf8');

function patch(from, to, times = 1) {
  const n = js.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  js = js.split(from).join(to);
}

// must 3. The service area (4 U works in northeast Alabama and Trenton, Georgia; never Louisiana).
patch('"NE Alabama & Louisiana Parish Relief Operations."', '"Northeast Alabama and Trenton, Georgia."');

// must 3. The shared footer on every page, /contact included (kit 05-website.md change 9: address and phone on every page).
patch(
  'function FC(){const{pathname:n}=hn();return n==="/contact"?null:y.jsx($j,{})}',
  'function FC(){return y.jsx($j,{})}',
);
// ... so /contact drops its own copy of the town list (the footer's list keeps id "areas" for the /contact#areas links).
patch('Northwest Georgia."}),areasServed(y)]', 'Northwest Georgia."})]');

// must 5. Phone widths: the saw is not in the first paint, and the headline shows at once.
// PHONE is read once when the app starts; wider screens keep the letter-by-letter entrance and the saw as they are.
patch(
  'import { areas,',
  'const PHONE=typeof matchMedia=="function"&&matchMedia("(max-width: 767px)").matches;' +
    'if(typeof window!="undefined"){const sawOn=()=>document.documentElement.classList.add("saw-on");' +
    '["pointerdown","touchstart","keydown","wheel","scroll"].forEach(e=>window.addEventListener(e,sawOn,{once:!0,passive:!0}))}\n' +
    'import { areas,',
);
patch('initial:{y:"110%",opacity:0,rotateX:-40}', 'initial:PHONE?!1:{y:"110%",opacity:0,rotateX:-40}');
// The rest of the hero's text block (label, subline, buttons, stat row) is drawn with it: once the saw is out, the
// subline is the phone page's largest paint, and its 1.5 s fade-in was the delay (local mobile Lighthouse, 12/4/2026).
for (const entrance of [
  'initial:{opacity:0,x:-30},animate:{opacity:1,x:0},transition:{duration:.7,delay:.2,',
  'initial:{width:0},animate:{width:48},transition:{duration:.8,delay:.5}',
  'initial:{opacity:0,y:20},animate:{opacity:1,y:0},transition:{duration:.8,delay:1.5,',
  'initial:{opacity:0,y:20},animate:{opacity:1,y:0},transition:{duration:.8,delay:1.7,',
  'initial:{opacity:0},animate:{opacity:1},transition:{duration:1,delay:2.1}',
]) patch(entrance, 'initial:PHONE?!1:' + entrance.slice('initial:'.length));
patch(
  'className:"absolute top-1/2 right-0 z-[18] pointer-events-none select-none"',
  'className:"hero-saw absolute top-1/2 right-0 z-[18] pointer-events-none select-none"',
);

// checks
for (const bad of ['gen-', 'patios.webp', '—', 'MASTERING', '20+', '500+', 'Louisiana', 'Parish']) {
  if (js.includes(bad)) throw new Error('still in the bundle: ' + bad);
}
fs.writeFileSync(out, js);
console.log('wrote', path.relative(root, out), js.length, 'bytes');
