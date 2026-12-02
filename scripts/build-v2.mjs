// Builds public/assets/index-v2.js from index-scottsboro-v1.js (the repo has no app source, only
// the compiled bundle). Every patch must match exactly once, or the build stops.
//   - all service-area pages from assets/areas-v1.js (was Scottsboro only)
//   - phone menu in the nav
//   - images point at the resized .webp copies; below-the-fold images load lazily
//   node scripts/build-v2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'public/assets/index-scottsboro-v1.js');
const out = path.join(root, 'public/assets/index-v2.js');
let js = fs.readFileSync(src, 'utf8');

function patch(from, to) {
  const n = js.split(from).length - 1;
  if (n !== 1) throw new Error(`expected 1 match, found ${n}: ${from.slice(0, 80)}`);
  js = js.replace(from, () => to);
}

patch(
  'import { scottsboro, serviceDetails, linkPhone, areaLink, areasServed } from "./scottsboro-v1.js";',
  'import { areas, areaPaths, serviceDetails, linkPhone, areaLink, areasServed, MobileMenu } from "./areas-v1.js";',
);
patch(
  'reloadDocument:f=location.pathname.replace(/\\/$/,"")===scottsboro.path,',
  'reloadDocument:f=areaPaths.includes(location.pathname.replace(/\\/$/,"")),',
);
patch(
  'y.jsx(Il,{path:scottsboro.path,element:y.jsx(XC,{area:scottsboro})}),',
  '...areas.map(a=>y.jsx(Il,{path:a.path,element:y.jsx(XC,{area:a})},a.path)),',
);
patch('area?serviceDetails(y,et):', 'area?serviceDetails(y,et,area):');
// phone menu after CALL NOW in the nav
patch(
  'shadow-2xl shadow-brand-red/40",children:"CALL NOW"})]})',
  'shadow-2xl shadow-brand-red/40",children:"CALL NOW"}),y.jsx("div",{className:"lg:hidden",children:y.jsx(MobileMenu,{React:j,jsx:y,services:Zi,pathname:o.pathname})})]})',
);

// images -> resized webp
const imgs = ['247', '2472', 'driveways', 'patios', 'services2', 'team', 'treework', 'treework2', 'treework3', 'treework4',
  'treework5', 'treework6', 'treework7', 'treework8', '4ulogo', 'gen-bush-hogging', 'gen-hard-access', 'gen-heavy-equipment',
  'gen-pressure-washing', 'gen-storm-relief', 'services', 'services6'];
for (const name of imgs) {
  js = js.replace(new RegExp(`"/${name}\\.(jpg|png)"`, 'g'), `"/${name}.webp"`);
}
js = js.replace(/"\/landclearing\.webp"/g, '"/landclearing-opt.webp"');
const left = js.match(/"\/[\w-]+\.(jpg|png)"/g)?.filter((s) => s !== '"/TheSaw.png"');
if (left?.length) throw new Error('unconverted images: ' + left.join(' '));

// lazy-load images that are not in the first screen (hero and logos stay eager)
let lazy = 0;
js = js.replace(/y\.jsx\("img",\{src:(?!"\/4ulogo|"\/treework4\.webp"|i\.img,)/g, (m) => { lazy++; return 'y.jsx("img",{loading:"lazy",decoding:"async",src:'; });

fs.writeFileSync(out, js);
console.log('wrote', path.relative(root, out), js.length, 'bytes;', lazy, 'lazy images');
