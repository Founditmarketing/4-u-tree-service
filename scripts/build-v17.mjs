// Builds public/assets/areas-v7.js, index-v17.js and index-v16.css from the live crane wording and credentials (12/11/2026).
// Every earlier versioned asset stays untouched for rollback.
// Changes:
//   1. Plan Move 5 / Wk 5-6 missing page: /services/winter-storm-tree-removal (Winter Storm Removal),
//      wired into Services menu, /services/tree-work, /services/storm-relief, all 8 town pages and sitemap.
//   2. Fix wrong internal link on all 8 town pages: Stump grinding now links to /services/stump-grinding.
//   3. Fix live Home phone-scroll bug: remove downward hero content parallax so both Google review links
//      stay unclipped and tappable throughout scroll until they pass behind the fixed header.
//   4. Replace eager ~1.9 MB Google Maps embed on /contact with a click-to-load interactive map card.
//   5. Fix desktop /404 empty bands with a framed recovery layout carrying Call, Estimate and top services.
//   6. Heavy Equipment copy in plain trade words (no "arsenal" or "tactical"); snappier carousel settle.
import fs from 'node:fs';

const assets = new URL('../public/assets/', import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, assets), 'utf8').replaceAll('\r\n', '\n');
const write = (file, source) => fs.writeFileSync(new URL(file, assets), source);

function replaceOnce(source, before, after) {
  const count = source.split(before).length - 1;
  if (count !== 1) throw new Error(`Expected 1 match (got ${count}) for: ${before.slice(0, 110)}`);
  return source.replace(before, () => after);
}

// ---- 1. areas-v7.js ----
let areas = read('areas-v6.js');

// Keep 508 Glenn Blvd SW unbroken too.
areas = replaceOnce(
  areas,
  'Fort Payne|256-996-4740|I-59|US-(?:11|72)',
  '508 Glenn Blvd SW|Fort Payne|256-996-4740|I-59|US-(?:11|72)',
);

// Fix wrong town-page links: Stump grinding -> /services/stump-grinding; Winter -> /services/winter-storm-tree-removal.
areas = replaceOnce(
  areas,
  `  {\n    title: 'Stump grinding',\n    path: '/services/tree-work',`,
  `  {\n    title: 'Stump grinding',\n    path: '/services/stump-grinding',`,
);
areas = replaceOnce(
  areas,
  `  {\n    title: 'Winter is a good time for big removals',\n    path: '/services/tree-work',`,
  `  {\n    title: 'Winter is a good time for big removals',\n    path: '/services/winter-storm-tree-removal',`,
);

// Add Winter Storm Removal page to extraServices (Plan Move 5 / Wk 5-6).
areas = replaceOnce(
  areas,
  `        ['Where we work', \`\${WHERE}.\`],\n      ],\n    },\n  },\n];`,
  `        ['Where we work', \`\${WHERE}.\`],\n      ],\n    },\n  },\n  {\n    id: 'winter-storm-tree-removal',\n    title: 'Winter Storm Removal',\n    img: '/2472.webp',\n    alt: '4-U crew at an uprooted tree after a storm',\n    secondaryImg: '',\n    desc: 'Dormant winter tree removals and 24/7 ice storm cleanup in Fort Payne and Northeast Alabama.',\n    features: [],\n    estimateHead: 'GET A FREE ESTIMATE',\n    estimate: \`Call \${PHONE} or use the form below. Tell us where the tree sits and whether a roof, driveway or power line is underneath.\`,\n    sections: {\n      intro: 'Winter is a strong time for big tree removals and hazard work across Fort Payne and Northeast Alabama. With the leaves off, dead limbs, cracked trunks and leaning trees show up clearly, and trees are lighter to rig before ice and wind hit.',\n      parts: [\n        ['Why winter works for big removals', 'From late fall through February, hardwoods are dormant and bare. Our climbers can see the structure of the tree, rigging sections down is lighter, and firmer winter ground helps protect yards while we work.'],\n        ['Ice and wind on the ridges', 'Winter storms on Lookout Mountain and Sand Mountain can bring trees down on cabins, homes and driveways. Call for an estimate on a leaning or damaged tree before the next storm.'],\n        ['24/7 storm cleanup and tarping', \`When a storm puts a tree on your house or across the driveway, call \${PHONE} day or night. Our crew takes the tree off the structure, clears the drive, tarps the damage and helps with the insurance paperwork.\`],\n        ['Where we work', \`\${WHERE}, plus the rest of DeKalb, Jackson and Cherokee counties.\`],\n      ],\n    },\n  },\n];`,
);

// Wrap pageSections intro with placeNames so Fort Payne / Northeast Alabama never split across lines.
areas = replaceOnce(
  areas,
  `children: page.sections.intro }, 'intro'),`,
  `children: placeNames(jsx, page.sections.intro) }, 'intro'),`,
);

// Upgrade NotFound so /404 has a balanced framed recovery layout (no 53% blank desktop bands) and Call/Estimate CTAs.
const oldNotFound = `export function NotFound({ jsx }) {
  return jsx.jsx('div', {
    className: 'nf',
    children: jsx.jsxs('div', {
      className: 'nf-inner',
      children: [
        jsx.jsx('h1', { className: 'nf-head', children: 'That page moved.' }),
        jsx.jsxs('p', {
          className: 'nf-links',
          children: [
            jsx.jsx('a', { href: '/', children: 'Home' }, 'home'),
            jsx.jsx('a', { href: '/#services', children: 'Services' }, 'services'),
            jsx.jsx('a', { href: '/contact', children: 'Contact' }, 'contact'),
          ],
        }),
      ],
    }),
  });
}`;

const newNotFound = `export function NotFound({ jsx }) {
  const quick = [
    ['/services/tree-work', 'Tree Removal & Trimming', 'Big and dangerous trees taken down and hauled off.'],
    ['/services/crane-tree-removal', 'Crane-Assisted Tree Removal', 'Trees over roofs or tight yards lifted in sections.'],
    ['/services/stump-grinding', 'Stump Grinding', 'Stumps ground below grass level, with a removal or alone.'],
    ['/services/winter-storm-tree-removal', 'Winter Storm Removal', 'Dormant winter removals and 24/7 storm cleanup.'],
  ];
  return jsx.jsx('div', {
    className: 'nf',
    children: jsx.jsxs('div', {
      className: 'nf-inner',
      children: [
        jsx.jsx('p', { className: 'nf-eyebrow', children: placeNames(jsx, '4-U Tree Service LLC, Fort Payne, AL') }),
        jsx.jsx('h1', { className: 'nf-head', children: 'That page moved.' }),
        jsx.jsx('p', {
          className: 'nf-copy',
          children: linkPhone(jsx, \`Need a tree taken down, a stump ground or storm cleanup? Call \${PHONE} or pick a page below.\`),
        }),
        jsx.jsxs('div', {
          className: 'nf-cta',
          children: [
            jsx.jsx('a', { href: '/contact', className: 'cta-est', children: 'Get a Free Estimate' }),
            jsx.jsx('a', { href: 'tel:' + PHONE, className: 'cta-call', children: 'Call ' + PHONE }),
          ],
        }),
        jsx.jsx('div', {
          className: 'nf-grid',
          children: quick.map(([href, label, blurb]) => jsx.jsxs('a', {
            href,
            className: 'nf-card',
            children: [
              jsx.jsx('strong', { children: label }),
              jsx.jsx('span', { children: blurb }),
            ],
          }, href)),
        }),
        jsx.jsxs('p', {
          className: 'nf-links',
          children: [
            jsx.jsx('a', { href: '/', children: 'Home' }, 'home'),
            jsx.jsx('a', { href: '/#services', children: 'Services' }, 'services'),
            jsx.jsx('a', { href: '/contact', children: 'Contact' }, 'contact'),
          ],
        }),
      ],
    }),
  });
}

const MAP_EMBED = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d105214.39704281789!2d-85.79444391969371!3d34.43425941916327!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88600d831518e19b%3A0x6d90d8a571f3088b!2sFort%20Payne%2C%20AL!5e0!3m2!1sen!2sus!4v1713374400000!5m2!1sen!2sus';
const MAPS_URL = 'https://maps.google.com/?cid=2893779262174461435';

export function ContactMap({ React, jsx }) {
  const [loaded, setLoaded] = React.useState(false);
  return jsx.jsx('div', {
    className: 'flex-1 min-h-[340px] relative border border-brand-border bg-brand-elevated group overflow-hidden contact-map-box',
    children: loaded
      ? jsx.jsx('iframe', {
          src: MAP_EMBED,
          title: '4-U Tree Service LLC map in Fort Payne, AL',
          width: '100%',
          height: '100%',
          style: { border: 0, minHeight: '340px' },
          allowFullScreen: true,
          referrerPolicy: 'no-referrer-when-downgrade',
          className: 'w-full h-full min-h-[340px]',
        })
      : jsx.jsxs('div', {
          className: 'contact-map-facade',
          children: [
            jsx.jsxs('div', {
              className: 'contact-map-badge',
              children: [
                jsx.jsx('span', { className: 'contact-map-dot', 'aria-hidden': 'true' }),
                jsx.jsx('span', { children: placeNames(jsx, 'HQ: Fort Payne, AL') }),
              ],
            }),
            jsx.jsx('h4', { className: 'contact-map-title', children: placeNames(jsx, '508 Glenn Blvd SW, Fort Payne, AL 35967') }),
            jsx.jsx('p', { className: 'contact-map-desc', children: placeNames(jsx, 'Based in Fort Payne, serving DeKalb, Jackson and Cherokee counties plus Huntsville and Trenton, Georgia.') }),
            jsx.jsxs('div', {
              className: 'contact-map-actions',
              children: [
                jsx.jsx('button', {
                  type: 'button',
                  className: 'contact-map-btn',
                  onClick: () => setLoaded(true),
                  children: 'Load Interactive Map',
                }),
                jsx.jsx('a', {
                  href: MAPS_URL,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'contact-map-link',
                  children: 'Open in Google Maps',
                }),
              ],
            }),
          ],
        }),
  });
}`;

areas = replaceOnce(areas, oldNotFound, newNotFound);
write('areas-v7.js', areas);

// ---- 2. index-v17.js ----
let app = read('index-v16.js');
app = replaceOnce(
  app,
  'faqBlock, finLine, textUs, NotFound } from "./areas-v6.js";',
  'faqBlock, finLine, textUs, NotFound, ContactMap } from "./areas-v7.js";',
);

// Eyebrow for the new Winter Storm Removal page.
app = replaceOnce(
  app,
  '"stump-grinding":"Stumps Ground",',
  '"stump-grinding":"Stumps Ground","winter-storm-tree-removal":"Winter & Ice Work",',
);

// Link Winter Storm Removal from Tree Work and 24/7 Storm Relief.
app = replaceOnce(
  app,
  'links:[["/services/crane-tree-removal","Crane-Assisted Tree Removal"],["/services/stump-grinding","Stump Grinding"]]',
  'links:[["/services/crane-tree-removal","Crane-Assisted Tree Removal"],["/services/stump-grinding","Stump Grinding"],["/services/winter-storm-tree-removal","Winter Storm Removal"]]',
);
app = replaceOnce(
  app,
  '{id:"storm-relief",title:"24/7 Storm Relief",img:"/2472.webp"',
  '{id:"storm-relief",title:"24/7 Storm Relief",links:[["/services/winter-storm-tree-removal","Winter Storm Removal"],["/services/crane-tree-removal","Crane-Assisted Tree Removal"]],img:"/2472.webp"',
);

// Heavy Equipment and How-We-Work card 03 plain trade words (check-3 should 1).
app = replaceOnce(
  app,
  'longDesc:"Our arsenal of professional-grade machinery is available for tactical property tasks. From grading to hauling, we have the horsepower and the operators to execute projects that require more than just manual labor."',
  'longDesc:"Grading, hauling, trenching and skid steer work for driveways, pads and rough ground. We bring the machines and operators for property jobs that take more than hand work."',
);
app = replaceOnce(
  app,
  'Years of hands-on experience paired with professional-grade arsenal of heavy equipment.',
  'Years of hands-on experience paired with the bucket truck, lift and heavy equipment for the job.',
);

// Fix Home phone-scroll clipping of "Leave us a review" (check-3 must 1):
// remove downward scroll parallax transform on the hero content wrapper so links stay unclipped inside #home.
app = replaceOnce(
  app,
  'y.jsxs(et.div,{className:"max-w-7xl mx-auto px-6 relative z-30 w-full",style:{y:o},children:[',
  'y.jsxs(et.div,{className:"max-w-7xl mx-auto px-6 relative z-30 w-full",children:[',
);

// Snappier Embla settle after touch drag + Previous/Next tap (check-3 must 3).
app = replaceOnce(
  app,
  'Kd({align:"start",loop:!0,dragFree:!0},[Qd(',
  'Kd({align:"start",loop:!0,dragFree:!0,duration:14},[Qd(',
);

// Replace eager ~1.9 MB Google Maps iframe on /contact with click-to-load ContactMap.
const oldMapBlock = `y.jsxs("div",{className:"flex-1 min-h-[400px] relative border border-brand-border bg-brand-elevated group overflow-hidden",children:[y.jsx("iframe",{src:"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d105214.39704281789!2d-85.79444391969371!3d34.43425941916327!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88600d831518e19b%3A0x6d90d8a571f3088b!2sFort%20Payne%2C%20AL!5e0!3m2!1sen!2sus!4v1713374400000!5m2!1sen!2sus",width:"100%",height:"100%",style:{border:0},allowFullScreen:!0,loading:"lazy",referrerPolicy:"no-referrer-when-downgrade",className:"grayscale opacity-60 contrast-125 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000"}),y.jsx("div",{className:"absolute top-4 left-4 pointer-events-none",children:y.jsx("div",{className:"bg-brand-black/80 backdrop-blur-md border border-brand-border p-4 skew-x-[-12deg]",children:y.jsxs("div",{className:"skew-x-[12deg] flex items-center gap-3",children:[y.jsx("div",{className:"w-2 h-2 bg-brand-red animate-pulse rounded-full"}),y.jsx("span",{className:"text-[10px] text-white font-black uppercase tracking-widest",children:placeNames(y,"HQ: Fort Payne, AL")})]})})})]})`;
app = replaceOnce(app, oldMapBlock, 'y.jsx(ContactMap,{React:j,jsx:y})');

// Include the 3 newer tree services (Crane-Assisted Tree Removal, Stump Grinding, Winter Storm Removal)
// in BOTH quote form <select> dropdowns (Home #quote and /contact).
const oldSelectOpts = 'children:"Select Specialist Service"}),Zi.map(n=>y.jsx("option",{value:n.id,children:n.title},n.id)),y.jsx("option",{value:"other",children:"Other / Custom Request"})';
const newSelectOpts = 'children:"Select Specialist Service"}),menuServices(Zi).map(n=>y.jsx("option",{value:n.id,children:n.title},n.id)),y.jsx("option",{value:"other",children:"Other / Custom Request"})';
if (app.split(oldSelectOpts).length - 1 !== 2) {
  throw new Error(`Expected 2 quote form select blocks (got ${app.split(oldSelectOpts).length - 1})`);
}
app = app.replaceAll(oldSelectOpts, newSelectOpts);

for (const bad of [
  'gen-', 'patios.webp', '\u2014', '\u2013', 'MASTERING', '20+', '500+', 'Louisiana', 'Parish',
  'Southeast', '& Beyond', '000-0000', '4utree.com', '-mile radius', 'Northwest Georgia',
  'h-[65vh]', 'arsenal', 'tactical property',
]) {
  if (app.includes(bad) || areas.includes(bad)) {
    throw new Error('Disallowed token in v15 output: ' + bad);
  }
}

// Service pages carry the job into the contact form. Towns use the generic estimate.
const contactLink = 'to:area?"/contact":"/contact?service="+encodeURIComponent(i.id)';
for (const classes of ['cta-est', 'flex items-center justify-center bg-brand-red text-white py-6']) {
  app = replaceOnce(app, 'to:"/contact",className:"' + classes, contactLink + ',className:"' + classes);
}
const contactStart = app.indexOf('function KC()');
const beforeContact = app.slice(0, contactStart);
let contact = app.slice(contactStart);
contact = replaceOnce(contact, 'function KC(){return', 'function KC(){const requested=new URLSearchParams(location.search).get("service");const service=menuServices(Zi).some(item=>item.id===requested)?requested:"";return');
contact = replaceOnce(contact, 'y.jsxs("select",{className:', 'y.jsxs("select",{defaultValue:service,className:');
contact = replaceOnce(contact, 'disabled:!0,selected:!0,children:"Select Specialist Service"', 'disabled:!0,children:"Choose a service"');
contact = replaceOnce(contact, 'children:"Get In Touch"', 'children:"4-U Tree Service"');
contact = replaceOnce(contact, '["DIRECT ",y.jsx("span",{className:"text-brand-red",children:"CONTACT."})]', '["FREE ",y.jsx("span",{className:"text-brand-red",children:"ESTIMATE."})]');
contact = replaceOnce(contact, 'y.jsxs("div",{className:"grid lg:grid-cols-2 gap-20 items-start"', 'y.jsx("a",{className:"estimate-call",href:"tel:256-996-4740",children:"Call 256-996-4740"}),y.jsxs("div",{className:"grid lg:grid-cols-2 gap-20 items-start"');
contact = replaceOnce(contact, 'className:"space-y-16"', 'className:"space-y-16 estimate-column"');
contact = replaceOnce(contact, 'className:"bg-brand-elevated border border-brand-border p-10 md:p-12 relative"', 'className:"estimate-form-box bg-brand-elevated border border-brand-border p-10 md:p-12 relative"');
contact = replaceOnce(contact, '"Send Mission Request"', '"Request my estimate"');
contact = replaceOnce(contact, 'children:"Service Required"', 'children:"Service"');
contact = replaceOnce(contact, 'placeholder:"Describe your tree management needs..."', 'placeholder:"What needs work?"');
app = beforeContact + contact;
// The same form also appears below the service description, on Home and in the gallery.
app = replaceOnce(app, 'function Zd(){return', 'function Zd({service=""}){return');
app = replaceOnce(app, 'y.jsx(Zd,{})]}):y.jsx(NotFound', 'y.jsx(Zd,{service:area?"":i.id},i.id)]}):y.jsx(NotFound');
app = replaceOnce(app, 'y.jsxs("select",{className:', 'y.jsxs("select",{defaultValue:service,className:');
app = replaceOnce(app, 'disabled:!0,selected:!0,children:"Select Specialist Service"', 'disabled:!0,children:"Choose a service"');
app = replaceOnce(app, '"Submit Assessment Request"', '"Request my estimate"');
write('index-v17.js', app);

// ---- 3. index-v16.css ----
const css = read('index-v15.css') + `

/* v15 (12/10/2026): prevent fixed header from covering scrolled links/buttons,
   balanced /404 recovery panel (fits 390x844 and 1440x900), and lightweight /contact map card. */
html {
  scroll-padding-top: var(--header-space);
}
:is(main, footer) :is(a, button, input, select, textarea) {
  scroll-margin-block-start: var(--header-space);
}

.nf {
  padding: calc(var(--header-space) + 1.25rem) 1.5rem 1.25rem;
  align-items: center;
  justify-content: center;
  text-align: left;
}
.nf-inner {
  width: 100%;
  max-width: 68rem;
  background: #111111;
  border: 1px solid var(--color-brand-border);
  padding: 1.75rem 2.25rem;
}
.nf-eyebrow {
  color: var(--color-brand-red);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  margin: 0 0 0.5rem;
}
.nf-head {
  margin: 0 0 0.65rem;
  font-size: clamp(2rem, 4.5vw, 3.5rem);
}
.nf-copy {
  color: #d1d5db;
  font-size: 1rem;
  line-height: 1.5;
  max-width: 44rem;
  margin: 0 0 1.15rem;
}
.nf-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 1.25rem;
}
.nf-cta a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.85rem;
  padding: 0.65rem 1.25rem;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
}
.nf-cta .cta-est {
  background: var(--color-brand-red);
  color: #ffffff;
}
.nf-cta .cta-est:hover { background: #b91c1c; }
.nf-cta .cta-call {
  background: transparent;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.35);
}
.nf-cta .cta-call:hover { border-color: var(--color-brand-red); color: var(--color-brand-red); }
.nf-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1.15rem;
}
.nf-card {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.85rem 1rem;
  background: #0a0a0a;
  border: 1px solid var(--color-brand-border);
  text-decoration: none;
  transition: border-color 0.2s ease;
}
.nf-card:hover { border-color: var(--color-brand-red); }
.nf-card strong {
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 900;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.nf-card span {
  color: #9ca3af;
  font-size: 0.825rem;
  line-height: 1.35;
}
.nf-links {
  justify-content: flex-start;
  padding-top: 0.9rem;
  border-top: 1px solid var(--color-brand-border);
}
@media (max-width: 767px) {
  .nf {
    padding: calc(var(--header-space) + 0.5rem) 1rem 0.5rem;
  }
  .nf-inner {
    padding: 0.9rem 1rem;
  }
  .nf-eyebrow {
    margin-bottom: 0.35rem;
  }
  .nf-head {
    font-size: 1.75rem;
    margin-bottom: 0.4rem;
  }
  .nf-copy {
    font-size: 0.875rem;
    line-height: 1.38;
    margin-bottom: 0.7rem;
  }
  .nf-cta {
    gap: 0.5rem;
    margin-bottom: 0.7rem;
  }
  .nf-cta a {
    flex: 1 1 auto;
    min-height: 2.6rem;
    padding: 0.5rem 0.75rem;
    font-size: 11px;
  }
  .nf-grid {
    display: none;
  }
  .nf-links {
    padding-top: 0.55rem;
    gap: 0.75rem 1.5rem;
  }
}

.contact-map-box {
  display: flex;
  align-items: stretch;
  background:
    radial-gradient(circle at 80% 20%, rgba(211, 47, 47, 0.16), transparent 55%),
    repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 36px),
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 36px),
    #111111;
}
.contact-map-facade {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 1rem;
  width: 100%;
  padding: clamp(1.5rem, 4vw, 2.5rem);
}
.contact-map-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  align-self: flex-start;
  padding: 0.45rem 0.85rem;
  background: rgba(10, 10, 10, 0.9);
  border: 1px solid var(--color-brand-border);
  color: #ffffff;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.contact-map-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  background: var(--color-brand-red);
}
.contact-map-title {
  color: #ffffff;
  font-size: clamp(1.25rem, 2.5vw, 1.65rem);
  font-weight: 900;
  font-style: italic;
  text-transform: uppercase;
  line-height: 1.2;
  margin: 0;
}
.contact-map-desc {
  color: #d1d5db;
  font-size: 0.95rem;
  line-height: 1.5;
  max-width: 30rem;
  margin: 0;
}
.contact-map-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.25rem;
}
.contact-map-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  padding: 0.75rem 1.25rem;
  background: var(--color-brand-red);
  color: #ffffff;
  border: 0;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  white-space: nowrap;
}
.contact-map-btn:hover { background: #b91c1c; }
.contact-map-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  padding: 0.75rem 1.25rem;
  background: transparent;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
}
.contact-map-link:hover { border-color: var(--color-brand-red); color: var(--color-brand-red); }
`;

const estimateCss = `
.contact-page .mb-20 { margin-bottom: 1.25rem; }
.estimate-call { display: inline-flex; align-items: center; min-height: 48px; color: white; font-weight: 700; margin-bottom: 1.5rem; }
.estimate-call:hover { text-decoration: underline; }
@media (max-width: 767px) {
  .contact-page { padding-top: calc(var(--header-space) + 1.5rem); }
  .contact-page .mb-20 { text-align: left; margin-bottom: 0; }
  .contact-page h1 { font-size: clamp(2.8rem, 12vw, 4rem); }
  .contact-page .estimate-column { display: flex; flex-direction: column; gap: 2rem; }
  .estimate-form-box { order: -1; margin: 0; padding: 1.25rem; }
  .estimate-form-box input, .estimate-form-box select, .estimate-form-box textarea { font-size: 1rem; }
}
`;
write('index-v16.css', css + estimateCss);
console.log('Built areas-v7.js, index-v17.js, index-v16.css');
