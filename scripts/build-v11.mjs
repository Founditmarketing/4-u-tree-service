// The site ships a compiled React app. Keep the previous release reproducible and
// replace only the components and assets needed by this visual revision.
import fs from 'node:fs';

const assets = new URL('../public/assets/', import.meta.url);
const read = name => fs.readFileSync(new URL(name, assets), 'utf8');
const write = (name, text) => fs.writeFileSync(new URL(name, assets), text);

function replaceOnce(text, from, to) {
  if (text.split(from).length !== 2) throw Error('Expected one occurrence of ' + from.slice(0, 100));
  return text.replace(from, () => to);
}

let app = read('index-v10.js');
function edit(from, to) { app = replaceOnce(app, from, to); }
function replaceSection(start, end, replacement) {
  const a = app.indexOf(start);
  const b = app.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw Error('Missing component boundary: ' + start);
  edit(app.slice(a, b), replacement);
}

let areas = read('areas-v2.js');
areas = replaceOnce(areas, "' | DeKalb, Jackson and Cherokee counties.'", "'. DeKalb, Jackson and Cherokee counties.'");
areas = replaceOnce(areas, 'export function linkPhone(jsx, text)', `export function placeNames(jsx, text) {
  return text.split(/(4-U Tree Service(?: LLC)?|Fort Payne, (?:Alabama|AL)|Trenton, (?:Georgia|GA)|Dade County, Georgia|Fort Payne|256-996-4740|I-59|US-11)/g)
    .map((part, index) => index % 2 ? jsx.jsx('span', {className:'place-name', children:part}, index) : part);
}

export function linkPhone(jsx, text)`);
areas = replaceOnce(areas, 'if (!text.includes(PHONE)) return text;', 'if (!text.includes(PHONE)) return placeNames(jsx, text);');
areas = replaceOnce(areas, 'return [before, jsx.jsx', 'return [placeNames(jsx, before), jsx.jsx');
areas = replaceOnce(areas, "}, 'phone'), after]", "}, 'phone'), placeNames(jsx, after)]");
areas = replaceOnce(areas, 'children: place.local', 'children: placeNames(jsx, place.local)');
areas = replaceOnce(areas, 'children: `Working in ${place.town}`', 'children: placeNames(jsx, `Working in ${place.town}`)');
write('areas-v3.js', areas);
edit('"./areas-v2.js"', '"./areas-v3.js"');
edit('areaPaths, serviceDetails, linkPhone,', 'areaPaths, serviceDetails, placeNames, linkPhone,');
app = app.replace(/children:(["`])([^"`\n]*(?:Fort Payne, |Trenton, Georgia)[^"`\n]*)\1/g,
  (match, quote, words) => words.includes('|') ? match : 'children:placeNames(y,' + quote + words + quote + ')');
replaceSection('className:"ticker-inner ', '})}),y.jsx("nav"', `className:"site-facts",children:
  ["256-996-4740","Licensed & Insured","Fort Payne, Alabama","24/7 Emergency Storm Relief"]
    .map(fact=>y.jsx("span",{children:fact},fact))`);

edit('word:"TREE REMOVAL."', 'word:"TREE REMOVAL"');
edit('["DIRECT ",y.jsx("br",{}),y.jsx("span",{className:"text-brand-red",children:"CONTACT."})]', '["DIRECT ",y.jsx("span",{className:"text-brand-red",children:"CONTACT."})]');
edit('className:"bg-brand-black min-h-screen pt-40 pb-20"', 'className:"contact-page bg-brand-black min-h-screen pt-40 pb-20"');
edit('["GET A FREE ",y.jsx("br",{}),y.jsx("span",{className:"text-brand-red",children:"ESTIMATE."})]',
  '["GET A ",y.jsx("span",{className:"text-brand-red",children:"FREE ESTIMATE."})]');
edit('word:"FORT PAYNE,",delay:.8})}),y.jsx("div",{className:"block",children:y.jsx(Ir,{word:"ALABAMA.",delay:1.05,className:"hero-dim"})})',
  'word:"FORT PAYNE, ALABAMA.",delay:.8,className:"hero-dim"})})');

// Paint the photos and text as siblings so every label has an opaque surface.
// Native links retain normal keyboard, touch and open-in-new-tab behavior.
replaceSection('function aC({service:n,idx:i})', 'function iC()', `function aC({service,idx}) {
  return y.jsxs("a", {
    href: "/services/" + service.id,
    className: "service-card" + (service.img ? "" : " service-row"),
    children: [
      service.img && y.jsx("img", {src:service.img, alt:"", loading:"lazy", decoding:"async"}),
      y.jsxs("div", {className:"service-summary", children:[
        y.jsx("span", {className:"service-label", children:svcEyebrow[service.id]}),
        y.jsx("h3", {children:service.title}),
        y.jsx("p", {children:service.desc})
      ]}),
      y.jsx("small", {className:"service-number", children:String(idx + 1).padStart(2, "0")})
    ]
  });
}
`);
edit('className:"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",children:Zi.map',
  'className:"service-directory grid",children:Zi.map');

edit('className:"group block relative h-48 overflow-hidden border border-brand-border hover:border-brand-red/40 transition-colors"',
  'className:"related-service"');
replaceSection('className:"w-full h-full object-cover group-hover:scale-110 transition-all duration-700 opacity-50',
  '},f.id)', 'className:"related-photo"}):null,y.jsx("span",{className:"related-title",children:f.title})]})');

replaceSection('y.jsx(et.span,{className:"text-brand-red font-black uppercase tracking-[0.6em] text-[10px] mb-6 block",initial:{opacity:0,y:10}', 'y.jsx("div",{children:y.jsxs(et.h2', '');
edit('["DRIVEN BY ",y.jsx("br",{}),y.jsx("span",{className:"text-brand-red text-glow-red",children:"PERFORMANCE."})]', '["How we work"]');
edit('className:"absolute -top-8 -left-2 font-black italic text-[7rem] leading-none stroke-text opacity-60 select-none pointer-events-none z-0 transition-opacity duration-500 group-hover:opacity-30"', 'className:"work-number"');

edit('const o=s==="All"?Wf:Wf.filter(f=>f.category===s);return y.jsxs("div",{className:"bg-brand-black min-h-screen pt-40"',
  'const o=s==="All"?Wf:Wf.filter(f=>f.category===s);return y.jsxs("div",{className:"job-gallery bg-brand-black min-h-screen"');
replaceSection('y.jsx(et.span,{className:"text-brand-red font-black uppercase tracking-[0.6em] text-[12px] mb-6 block",initial:{opacity:0,y:10}', 'y.jsx("div",{children:y.jsxs(et.h1', '');
edit('["FIELD ",y.jsx("br",{}),y.jsx("span",{className:"text-brand-red text-glow-red",children:"ARCHIVES."})]', '["Job photos"]');
edit('A comprehensive visual log of our highest-priority tree removals and land management operations across Northeast Alabama.',
  'Tree removal and land clearing in Northeast Alabama.');
edit('className:"flex flex-wrap gap-3 mt-12",initial:{opacity:0,y:15}', 'className:"gallery-filters",role:"group","aria-label":"Photo categories",initial:{opacity:0,y:15}');
edit('onClick:()=>r(f),className:', 'onClick:()=>r(f),"aria-pressed":s===f,className:');
const photoComponents = `function useJobPhoto() {
  const [selected,setSelected]=j.useState(null);
  const opener=j.useRef(null);
  function open(photo,event) {
    opener.current=event.currentTarget.closest("figure").querySelector("button");
    setSelected(photo.img);
  }
  return [selected,setSelected,open,opener];
}
function jobPhoto(photo,open) {
  return y.jsxs("figure",{className:"job-photo",children:[
    y.jsx("img",{src:photo.img,alt:photo.title,loading:"lazy",decoding:"async",onClick:event=>open(photo,event)}),
    y.jsx("figcaption",{children:y.jsxs("button",{
      type:"button","aria-label":"Enlarge "+photo.title,onClick:event=>open(photo,event),children:[
        y.jsxs("span",{children:[y.jsx("small",{children:photo.category}),y.jsx("strong",{children:photo.title})]}),
        y.jsx(ov,{size:18,"aria-hidden":true})
      ]
    })})
  ]});
}
`;
edit('function qC(){const[n,i]=j.useState(null),', photoComponents + 'function qC(){const[n,i,showPhoto,opener]=useJobPhoto(),');
edit('function ZC(){const[n,i]=j.useState(null),', 'function ZC(){const[n,i,showPhoto,opener]=useJobPhoto(),');
replaceSection('children:y.jsxs("div",{onClick:()=>i(d.img),className:"relative h-full overflow-hidden group',
  '},h))})}),y.jsx(bo', 'children:jobPhoto(d,showPhoto)');
replaceSection('onClick:()=>i(f.img),children:y.jsxs("div",{className:"relative overflow-hidden group cursor-pointer',
  '},f.id))},s)', 'children:jobPhoto(f,showPhoto)');
for (const [from, to] of [
  ['y.jsx(bo,{children:n&&y.jsxs(et.div,{initial:{opacity:0}', 'y.jsx(bo,{onExitComplete:()=>opener.current?.focus({preventScroll:true}),children:n&&y.jsxs(et.div,{role:"dialog","aria-modal":true,"aria-label":"Job photo",onKeyDown:e=>{if(e.key==="Escape")i(null);if(e.key==="Tab")e.preventDefault()},initial:{opacity:0}'],
  ['className:"fixed inset-0 z-[9999] bg-brand-black/97', 'className:"photo-viewer fixed inset-0 z-[9999] bg-brand-black/97'],
  ['className:"absolute top-8 right-8 text-white w-12 h-12 bg-brand-red', 'autoFocus:true,"aria-label":"Close photo",className:"text-white w-12 h-12 bg-brand-red'],
]) {
  if (app.split(from).length !== 3) throw Error('Expected both photo viewers');
  app = app.replaceAll(from, to);
}

edit('children:i.title.split(" ").map', 'children:(area?["Tree Service","in "+area.town]:i.title.split(" ")).map');
edit('className:d===1?"text-brand-red text-glow-red":""', 'className:area?"town-heading-part":d===1?"text-brand-red":""');
edit('className:"svc-lead text-xl font-medium max-w-2xl leading-relaxed",children:i.desc',
  'className:"svc-lead text-xl font-medium max-w-2xl leading-relaxed",children:area?.town==="Scottsboro"?"Tree work, storm relief and land clearing across Jackson County.":placeNames(y,i.desc)');
edit('y.jsx("p",{className:"mt-1",children:"Licensed & Insured | 508 Glenn Blvd SW, Fort Payne, AL 35967 | 256-996-4740"})',
  'y.jsxs("p",{className:"footer-contact mt-1",children:[y.jsx("span",{children:"Licensed & Insured"})," ",y.jsx("span",{children:"508 Glenn Blvd SW, Fort Payne, AL 35967"})," ",y.jsx("span",{children:"256-996-4740"})]})');
write('index-v11.js', app);
write('index-v11.css', read('index-v10.css') + '\n' + read('site-v8.css'));
