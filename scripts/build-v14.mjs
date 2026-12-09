// The repository ships a compiled React app. Build this release from its
// versioned predecessor so earlier public asset URLs remain valid.
import fs from 'node:fs';

const assets = new URL('../public/assets/', import.meta.url);
const read = file => fs.readFileSync(new URL(file, assets), 'utf8').replaceAll('\r\n', '\n');
const write = (file, source) => fs.writeFileSync(new URL(file, assets), source);

function replaceOnce(source, before, after) {
  if (source.split(before).length !== 2) throw new Error('Missing or ambiguous release input: ' + before);
  return source.replace(before, () => after);
}

let areas = read('areas-v4.js');
areas = replaceOnce(areas,
  'Dade County, Georgia|Fort Payne|256-996-4740|I-59|US-11',
  'Dade County(?:, Georgia)?|(?:Cherokee|DeKalb|Jackson|Madison) County|(?:Lookout|Sand) Mountain|Weiss Lake|Lake Guntersville|(?:Northeast|NE) Alabama|Fort Payne|256-996-4740|I-59|US-(?:11|72)');
areas = replaceOnce(areas, "children: ['Areas we serve: Fort Payne, ', ...links",
  "children: [...placeNames(jsx, 'Areas we serve: Fort Payne, '), ...links");
write('areas-v5.js', areas);

let app = replaceOnce(read('index-v13.js'), '"./areas-v4.js"', '"./areas-v5.js"');
// With dragFree, the plugin can have a restart waiting for the track to
// settle. Its public stop() must cancel that as well as the running timer.
app = replaceOnce(app, 'function X(){d&&x()}function J(){d&&(x(),z())}',
  'function X(){s.off("settle",D);x()}function J(){d&&(x(),z())}');
app = replaceOnce(app,
  ',o=j.useCallback(()=>r==null?void 0:r.scrollPrev(),[r]),f=j.useCallback(()=>r==null?void 0:r.scrollNext(),[r]);',
  `;
  function selectPhoto(direction) {
    if (!r) return;
    r.plugins().autoScroll.stop();
    if (direction === "previous") r.scrollPrev();
    else r.scrollNext();
  }
  const o = () => selectPhoto("previous"), f = () => selectPhoto("next");`);
app = replaceOnce(app, 'pt-8 grid grid-cols-2 gap-6 border-t border-brand-border mt-8',
  'about-details pt-8 grid gap-6 border-t border-brand-border mt-8');
app = replaceOnce(app, 'backdrop-blur-sm border-t border-brand-border/50 flex z-20',
  'backdrop-blur-sm border-t border-brand-border/50 flex z-20 about-stats');
app = replaceOnce(app, 'italic text-lg",children:o.value', 'italic text-lg",children:placeNames(y,o.value)');

for (const copy of [
  'Big and dangerous trees taken down, stumps ground, lots cleared and storm damage handled. Licensed and insured, based in Fort Payne.',
  "Our mission is simple: To provide the most professional, safest, and most dependable tree services in Northeast Alabama. Whether it's clearing 50 acres of land or removing a hazardous oak from a residential rooftop, our crew executes with precision.",
  'Tree removal and land clearing in Northeast Alabama.',
]) {
  const literal = JSON.stringify(copy);
  app = replaceOnce(app, 'children:' + literal, 'children:placeNames(y,' + literal + ')');
}
app = replaceOnce(app,
  'area?.town==="Scottsboro"?"Tree work, storm relief and land clearing across Jackson County.":placeNames(y,i.desc)',
  'placeNames(y,area?.town==="Scottsboro"?"Tree work, storm relief and land clearing across Jackson County.":i.desc)');
write('index-v14.js', app);

write('index-v14.css', read('index-v13.css') + `
.about-details {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
}
@media (max-width: 767px) {
  .about-stats > div { padding-inline: clamp(0.25rem, 1.75vw, 1rem); }
}
`);
