// The compiled app is the source for this site's static snapshots.
import fs from 'node:fs';

const assets = new URL('../public/assets/', import.meta.url);
let app = fs.readFileSync(new URL('index-v17.js', assets), 'utf8').replaceAll('\r\n', '\n');
function replaceOnce(before, after) {
  if (app.split(before).length !== 2) throw new Error('Unexpected bundle markup: ' + before);
  app = app.replace(before, () => after);
}

const start = 'y.jsx("a",{href:"#estimate-name",className:"inline-flex items-center justify-center bg-brand-red text-white px-4 py-4 mb-4 text-sm uppercase font-black",children:"Start my estimate"})';
const call = 'y.jsx("a",{className:"estimate-call",href:"tel:256-996-4740",children:"Call 256-996-4740"})';
replaceOnce(call, 'y.jsxs("div",{className:"flex flex-wrap items-start gap-4",children:[' + start + ',' + call + ']})');
const filters = 'y.jsx(et.div,{className:"gallery-filters"';
replaceOnce(filters, start + ',' + filters);

// Link directly to the editable field so a tap works with native fragment navigation.
for (const placeholder of ['John Doe', 'Full Name']) {
  const field = 'type:"text",placeholder:"' + placeholder + '"';
  replaceOnce(field, 'id:"estimate-name",' + field);
}
const nameLabel = 'children:"Your Name"';
const label = 'y.jsx("label",{className:"text-[11px] font-black uppercase tracking-widest text-gray-500",' + nameLabel;
if (app.split(label).length !== 3) throw new Error('Expected both estimate name labels');
app = app.replaceAll(label, label.replace('{className:', '{htmlFor:"estimate-name",className:'));

replaceOnce('for driveways, pads and rough ground', 'for driveways and rough ground');
fs.writeFileSync(new URL('index-v18.js', assets), app);
