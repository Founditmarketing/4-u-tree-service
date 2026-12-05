// Builds public/assets/index-v5.js from index-v4.js (the live v4 bundle stays in place untouched; going back is the old tags).
// Every patch must match the stated number of times, or the build stops. Fixes from the 12/5/2026 release check
// (status docs/4u-release-b-2026-12-05/check-1.md):
//   must 2   the shared footer drops its blanket "Serving the Southeast" (the town list under it stays); /contact's
//            "Service Area" box reads "Northeast Alabama and Trenton, Georgia" instead of "Northeast Alabama & Beyond"
//   must 3   both quote forms (home #quote and /contact) show "Your phone number" in the empty phone box,
//            not a second number, (256) 000-0000
//   sweep    the same mistakes elsewhere in the bundle: /contact's "Our Service Area" paragraph claimed a 60-mile
//            radius and all of Northwest Georgia; both email boxes showed an address that is not 4 U's
//   node scripts/build-v5.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'public/assets/index-v4.js');
const out = path.join(root, 'public/assets/index-v5.js');
let js = fs.readFileSync(src, 'utf8');

function patch(from, to, times = 1) {
  const n = js.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times} match(es), found ${n}: ${from.slice(0, 90)}`);
  js = js.split(from).join(to);
}

// must 2. The footer on every page: address, phone and the named towns (areasServed), no blanket region.
patch(
  '"Licensed & Insured | 508 Glenn Blvd SW, Fort Payne, AL 35967 | 256-996-4740 | Serving the Southeast"',
  '"Licensed & Insured | 508 Glenn Blvd SW, Fort Payne, AL 35967 | 256-996-4740"',
);
// must 2. /contact, the "Service Area" box above the form.
patch('children:"Northeast Alabama & Beyond"', 'children:"Northeast Alabama and Trenton, Georgia"');

// must 3. The empty phone box on both forms (lead-form-v4.js finds it by type="tel", not by its placeholder).
patch('type:"tel",placeholder:"(256) 000-0000"', 'type:"tel",placeholder:"Your phone number"', 2);

// sweep, service area: /contact "Our Service Area" names the counties and Trenton, not a radius or a whole region.
patch(
  '"We primarily deploy within a 60-mile radius of Fort Payne, Alabama, covering DeKalb, Jackson, and Cherokee counties. Specialized high-priority extractions are considered throughout Northeast Alabama and Northwest Georgia."',
  '"We primarily deploy from Fort Payne, Alabama, covering DeKalb, Jackson, and Cherokee counties. Specialized high-priority extractions are considered throughout Northeast Alabama and in Trenton, Georgia."',
);
// sweep, second contact detail: the email box's example was an address that is not 4 U's (4utreeservicellc@gmail.com).
patch('type:"email",placeholder:"service@4utree.com"', 'type:"email",placeholder:"Your email address"', 2);

// checks
for (const bad of ['gen-', 'patios.webp', '—', 'MASTERING', '20+', '500+', 'Louisiana', 'Parish',
  'Southeast', '& Beyond', '000-0000', '4utree.com', '-mile radius', 'Northwest Georgia']) {
  if (js.includes(bad)) throw new Error('still in the bundle: ' + bad);
}
fs.writeFileSync(out, js);
console.log('wrote', path.relative(root, out), js.length, 'bytes');
