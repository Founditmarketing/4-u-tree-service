// Builds public/assets/index-v3.js from index-v2.js (the repo has no app source, only the
// compiled bundle). Every patch must match the stated number of times, or the build stops.
// The go kit's website changes (status docs/4u-golive-2026-12-03/kit/05-website.md):
//   1 to 5   home headline, subline, Serving since 2021, 300+ Jobs a Year, about line
//   6        financing line above both quote forms' submit buttons
//   7        "Questions we get" on the home page, above the footer
//   9        footer address and phone
//   10       TEXT US next to CALL NOW (phone widths)
//   12       no generated pictures: real photos, or no picture until Tyler sends one
//   13       unknown addresses show "That page moved."
//   A and B  /services/crane-tree-removal and /services/stump-grinding, in the Services menus
//            after Tree Work and linked from /services/tree-work
// Not here: change 8 (review excerpt) and 14 (town job recaps) wait on the client.
//   node scripts/build-v3.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'public/assets/index-v2.js');
const out = path.join(root, 'public/assets/index-v3.js');
let js = fs.readFileSync(src, 'utf8');

function patch(from, to, times = 1) {
  const n = js.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  js = js.split(from).join(to);
}

patch(
  'import { areas, areaPaths, serviceDetails, linkPhone, areaLink, areasServed, MobileMenu } from "./areas-v1.js";',
  'import { areas, areaPaths, serviceDetails, linkPhone, areaLink, areasServed, MobileMenu, extraServices, menuServices, pageSections, serviceLinks, faqBlock, finLine, textUs, NotFound } from "./areas-v2.js";',
);

// 1. Home headline (four Ir words; classes unchanged)
patch('word:"MASTERING"', 'word:"TREE REMOVAL."');
patch('word:"THE OUTDOORS."', 'word:"& CRANE WORK."');
patch('word:"PROTECTING"', 'word:"FORT PAYNE,"');
patch('word:"YOUR PROPERTY."', 'word:"ALABAMA."');

// 2. Home subline
patch(
  `"Northeast Alabama's premier specialist in high-risk removals, land management, and emergency storm response. No excuses. Just professional results."`,
  '"Big and dangerous trees taken down, stumps ground, lots cleared and storm damage handled. Licensed and insured, based in Fort Payne."',
);

// 3 and 4. Hero stat row: Serving since 2021 (label above the value), 300+ Jobs a Year
patch(
  '{value:"20+",label:"Years Experience"},{value:"500+",label:"Projects Completed"}',
  '{value:"2021",label:"Serving since",top:!0},{value:"300+",label:"Jobs a Year"}',
);
patch(
  'children:[y.jsx("span",{className:"text-3xl font-black text-white italic text-glow-white",children:f.value}),y.jsx("span",{className:"text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mt-1",children:f.label})]',
  'children:(f.top?a=>[a[1],a[0]]:a=>a)([y.jsx("span",{className:"text-3xl font-black text-white italic text-glow-white",children:f.value}),y.jsx("span",{className:f.top?"text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mb-1":"text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mt-1",children:f.label})])',
);
// 3. The badge
patch(
  'children:[y.jsx("span",{className:"text-4xl font-black text-brand-black italic leading-none",children:"20+"}),y.jsx("span",{className:"text-[9px] font-bold uppercase tracking-[0.2em] text-brand-red mt-1",children:"Years Experience"})]',
  'children:[y.jsx("span",{className:"text-[9px] font-bold uppercase tracking-[0.2em] text-brand-red mb-1",children:"Serving since"}),y.jsx("span",{className:"text-4xl font-black text-brand-black italic leading-none",children:"2021"})]',
);
// 4. The about photo's stat bar
patch('{value:"500+",label:"Jobs Done"}', '{value:"300+",label:"Jobs a Year"}');

// 5. About paragraph (first sentence stays)
patch(
  'We don\'t just "cut trees"—we mitigate liability and defend structures through professional land management.',
  'We take down the trees other crews pass on: over the house, in the backyard, near the lines.',
);

// 6. Financing line directly above the submit button (home #quote and /contact)
patch(
  'y.jsxs(et.button,{whileHover:{scale:1.02},whileTap:{scale:.98},className:"w-full bg-brand-red text-white py-6',
  'finLine(y),y.jsxs(et.button,{whileHover:{scale:1.02},whileTap:{scale:.98},className:"w-full bg-brand-red text-white py-6',
  2,
);

// 7. Questions block, last section of the home page (the footer follows)
patch('y.jsx(qC,{}),y.jsx(Zd,{})]})}function XC', 'y.jsx(qC,{}),y.jsx(Zd,{}),faqBlock(y)]})}function XC');

// 9. Footer address and phone
patch(
  '"Licensed & Insured | Fort Payne, Alabama | Serving the Southeast"',
  '"Licensed & Insured | 508 Glenn Blvd SW, Fort Payne, AL 35967 | 256-996-4740 | Serving the Southeast"',
);

// 10. TEXT US next to CALL NOW
patch(
  'shadow-2xl shadow-brand-red/40",children:"CALL NOW"}),',
  'shadow-2xl shadow-brand-red/40",children:"CALL NOW"}),textUs(y),',
);

// 12. Generated pictures out
patch('"/gen-storm-relief.webp"', '"/247.webp"', 2);
patch('"/gen-hard-access.webp"', '"/treework5.webp"', 2);
patch('"/gen-heavy-equipment.webp"', '"/services6.webp"', 2);
patch('img:"/gen-bush-hogging.webp",secondaryImg:"/gen-bush-hogging.webp"', 'img:"",secondaryImg:""');
patch('img:"/gen-pressure-washing.webp",secondaryImg:"/gen-pressure-washing.webp"', 'img:"",secondaryImg:""');
patch('img:"/patios.webp",secondaryImg:"/driveways.webp"', 'img:"",secondaryImg:"/driveways.webp"');
// a card or page with no picture shows no image at all
patch(
  'children:[y.jsx("img",{loading:"lazy",decoding:"async",src:n.img,alt:n.title,',
  'children:[n.img&&y.jsx("img",{loading:"lazy",decoding:"async",src:n.img,alt:n.title,',
);
patch(
  'children:y.jsx("img",{src:i.img,alt:area?"":i.title,className:"w-full h-full object-cover"})',
  'children:i.img&&y.jsx("img",{src:i.img,alt:area?"":i.alt||i.title,className:"w-full h-full object-cover"})',
);
patch(
  'y.jsxs("div",{className:"relative aspect-video overflow-hidden border border-brand-border group",children:[y.jsx("img",{loading:"lazy",decoding:"async",src:i.secondaryImg,',
  'i.secondaryImg&&y.jsxs("div",{className:"relative aspect-video overflow-hidden border border-brand-border group",children:[y.jsx("img",{loading:"lazy",decoding:"async",src:i.secondaryImg,',
);
patch(
  'children:[y.jsx("img",{loading:"lazy",decoding:"async",src:area&&f.id==="hard-access-trees"?',
  'children:[f.img&&y.jsx("img",{loading:"lazy",decoding:"async",src:area&&f.id==="hard-access-trees"?',
);

// A and B. The two new pages, the menus, and links from Tree Work
patch('i=area||Zi.find(f=>f.id===n)', 'i=area||menuServices(Zi).find(f=>f.id===n)');
patch('children:Zi.map(m=>y.jsxs(En,{to:`/services/${m.id}`', 'children:menuServices(Zi).map(m=>y.jsxs(En,{to:`/services/${m.id}`');
patch('services:Zi,pathname:', 'services:menuServices(Zi),pathname:');
patch('area?serviceDetails(y,et,area):', 'area?serviceDetails(y,et,area):i.sections?pageSections(y,et,i):');
patch(
  'children:"GET A FREE QUOTE"}),y.jsx("p",{className:"text-gray-400 font-medium mb-10 leading-relaxed",children:area?linkPhone(y,area.estimate):',
  'children:i.estimateHead||"GET A FREE QUOTE"}),y.jsx("p",{className:"text-gray-400 font-medium mb-10 leading-relaxed",children:area?linkPhone(y,area.estimate):i.estimate?linkPhone(y,i.estimate):',
);
patch(
  '{id:"tree-work",title:"Tree Work",',
  '{id:"tree-work",title:"Tree Work",links:[["/services/crane-tree-removal","Crane Tree Removal"],["/services/stump-grinding","Stump Grinding"]],',
);
patch(
  '},d))})]}),y.jsxs("div",{className:"space-y-10",children:[',
  '},d))}),i.links&&serviceLinks(y,i.links)]}),y.jsxs("div",{className:"space-y-10",children:[',
);

// 13. Unknown addresses (and unknown /services/<id>)
patch(
  'y.jsx("div",{className:"min-h-screen flex items-center justify-center bg-brand-black text-white px-6",children:y.jsxs("div",{className:"text-center",children:[y.jsx("h1",{className:"text-6xl font-black italic mb-8",children:"404 - SERVICE NOT FOUND"}),y.jsx(En,{to:"/",className:"text-brand-red font-bold hover:underline",children:"Return to Home"})]})})',
  'y.jsx(NotFound,{jsx:y})',
);
patch(
  'y.jsx(Il,{path:"/gallery",element:y.jsx(ZC,{})})]',
  'y.jsx(Il,{path:"/gallery",element:y.jsx(ZC,{})}),y.jsx(Il,{path:"*",element:y.jsx(NotFound,{jsx:y})})]',
);

// checks
for (const bad of ['gen-', 'patios.webp', '—', 'MASTERING', '20+', '500+']) {
  if (js.includes(bad)) throw new Error('still in the bundle: ' + bad);
}
fs.writeFileSync(out, js);
console.log('wrote', path.relative(root, out), js.length, 'bytes');
