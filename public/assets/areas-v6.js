// Service-area pages, the phone menu and the 12/2026 go-kit additions, plugged into the compiled app (index-v3.js).
// Each area renders through the same page component as the Scottsboro page:
// title (h1), desc, img, secondaryImg, estimate, plus its own `local` paragraph.
const PHONE = '256-996-4740';

const area = (slug, town, a) => ({
  path: `/tree-service-${slug}`,
  town,
  title: `Tree Service in ${town}`,
  estimate: `Call ${PHONE} or use the form below for a free estimate. Enter the address or ZIP code for the property in ${town}, choose a service and tell us what needs attention. If several trees are involved, tell us which one you want us to look at first.`,
  ...a,
});

export const areas = [
  area('scottsboro-al', 'Scottsboro', {
    img: '/treework.webp',
    secondaryImg: '/treework2.webp',
    desc: '4-U Tree Service LLC is based in Fort Payne. Our licensed and insured crew comes to Scottsboro and the rest of Jackson County for tree work, storm relief and land clearing.',
    local: 'Scottsboro sits in Jackson County on the far side of Sand Mountain from our Fort Payne shop. We handle tree removals around homes in town and around lake lots on Lake Guntersville, plus land clearing on rural property in the county.',
  }),
  area('mentone-al', 'Mentone', {
    img: '/treework3.webp',
    secondaryImg: '/treework6.webp',
    desc: 'Tree removal, trimming and storm cleanup on Lookout Mountain. 4-U Tree Service LLC is a licensed and insured crew from Fort Payne, a short drive from Mentone.',
    local: 'Mentone sits on top of Lookout Mountain in DeKalb County, about 12 miles from our Fort Payne shop. Cabins and homes up here are often on steep lots with big oaks and pines close to the roof. Winter ice and wind on the ridge bring limbs and whole trees down, so we do a lot of hazard removal and storm cleanup on the mountain.',
  }),
  area('rainsville-al', 'Rainsville', {
    img: '/treework5.webp',
    secondaryImg: '/landclearing-opt.webp',
    desc: 'Tree removal, stump grinding, land clearing and bush hogging in Rainsville and across Sand Mountain from the licensed and insured 4-U Tree Service crew in Fort Payne.',
    local: 'Rainsville is up on Sand Mountain in DeKalb County, just across the valley from Fort Payne. Along with tree removal around homes, we clear fence rows, overgrown pasture and lots being readied for building, and we bush hog fields that have gotten away from their owners.',
  }),
  area('collinsville-al', 'Collinsville', {
    img: '/treework4.webp',
    secondaryImg: '/247.webp',
    desc: 'Tree removal, trimming, stump grinding and land clearing in Collinsville. Licensed and insured crew from Fort Payne. Call 256-996-4740 for a free estimate.',
    local: 'Collinsville is at the south end of DeKalb County along I-59 and US-11, a quick drive down the valley from our Fort Payne shop. We remove trees that hang over houses and outbuildings, grind stumps and clear rural property for new homes and pasture.',
  }),
  area('leesburg-al', 'Leesburg', {
    img: '/treework6.webp',
    secondaryImg: '/treework3.webp',
    desc: 'Tree removal and trimming for homes and lake lots around Leesburg and Weiss Lake. Licensed and insured crew from Fort Payne. Call 256-996-4740.',
    local: 'Leesburg is in Cherokee County on Weiss Lake. On lake lots, trees often lean over the water, a dock or the house, and a truck cannot always get close. Our climbers rig and lower those trees in sections, and we clear brush to open up views and access to the water.',
  }),
  area('gurley-al', 'Gurley', {
    img: '/treework2.webp',
    secondaryImg: '/treework5.webp',
    desc: 'Tree removal, crane removals, storm cleanup and land clearing in Gurley and eastern Madison County from the licensed and insured 4-U Tree Service crew.',
    local: 'Gurley is in eastern Madison County along US-72, where the valley meets the wooded ridges east of Huntsville. We take on larger removals there, including trees that need a crane or a bucket truck, along with storm cleanup and land clearing on rural tracts.',
  }),
  area('trenton-ga', 'Trenton, GA', {
    img: '/treework.webp',
    secondaryImg: '/2472.webp',
    desc: 'Tree removal, trimming and storm cleanup in Trenton and Dade County, Georgia, from the licensed and insured 4-U Tree Service crew in Fort Payne, AL.',
    local: 'Trenton is in Dade County, Georgia, in the valley between Lookout Mountain and Sand Mountain, straight up I-59 from Fort Payne. We cross the state line for tree removals, storm cleanup after wind and ice on the mountains, and clearing work on rural property.',
  }),
  area('huntsville-al', 'Huntsville', {
    img: '/treework3.webp',
    secondaryImg: '/treework4.webp',
    desc: 'Big tree removals, crane work and land clearing in south and east Huntsville from 4-U Tree Service LLC, a licensed and insured crew based in Fort Payne.',
    local: 'Huntsville is about 50 miles from our Fort Payne shop, so we focus on the jobs worth the drive: large and hazardous removals, crane removals and land clearing, mostly on the south and east side of the city toward Gurley. Call to tell us about the job and we will let you know when the crew can be there.',
    estimate: `Call ${PHONE} or use the form below for a free estimate. Tell us the address or ZIP code in Huntsville, the size of the tree or the area to be cleared, and what is nearby (house, power lines, fence). Photos help us plan a crane or bucket truck job.`,
  }),
];

export const scottsboro = areas[0];
export const areaPaths = areas.map((a) => a.path);

const services = [
  {
    title: 'Tree removal and trimming',
    path: '/services/tree-work',
    text: 'If a limb hangs over your house, tell us whether you want the limb trimmed or the whole tree assessed for removal. We prune trees, identify hazardous trees and take trees down. For a removal, the crew can use rigging, a bucket truck or a crane. If the branches also need to be chipped, include that in your request.',
  },
  {
    title: 'Stump grinding',
    path: '/services/stump-grinding',
    text: 'You can ask for stump grinding with a tree removal or request an estimate for a stump that is already in the yard. Tell us where the stump sits and whether there are others you want ground. If the tree is still standing, mention that you want the stump included when we look at the tree.',
  },
  {
    title: 'Trees in tight spaces',
    path: '/services/hard-access-trees',
    text: 'A tree behind the house can be out of reach of a truck. Our climbers use ropes and rigging to lower sections in tight backyards and to remove trees over structures. When you ask for an estimate, describe what is beneath the branches and where a truck can get in. Mention any power lines near the tree.',
  },
  {
    title: '24/7 storm relief',
    path: '/services/storm-relief',
    text: `Call ${PHONE} for storm relief, day or night. If a tree is on the house or across the driveway, give us the property address and say what is blocked. The crew removes fallen trees from structures and clears driveways and roads. Storm work also includes tarping damaged structures and help with documentation for insurance.`,
  },
  {
    title: 'Land clearing',
    path: '/services/land-clearing',
    text: 'For an overgrown lot, tell us which part you need cleared and what you want to keep. You may only need the brush taken off a fence line, or you may need a larger area cleared for construction. Our land clearing work includes underbrush removal, site preparation and hauling away the debris.',
  },
  {
    title: 'Winter is a good time for big removals',
    path: '/services/winter-storm-tree-removal',
    text: 'Late fall through February, hardwoods are dormant and bare. Without leaves the crew can see the structure of the tree, rigging is lighter and lawns and gardens take less damage. It is also when ice and wind on the mountains bring down weak limbs, so it is a good time to have a hazardous tree looked at before the next storm.',
  },
];

export function serviceDetails(jsx, motion, place) {
  const intro = place?.local
    ? [jsx.jsxs(motion.section, {
        initial: { opacity: 0, x: -15 },
        whileInView: { opacity: 1, x: 0 },
        viewport: { once: true },
        transition: { duration: 0.5 },
        children: [
          jsx.jsx('h2', { className: 'text-3xl font-black text-white italic uppercase tracking-tighter mb-6', children: placeNames(jsx, `Working in ${place.town}`) }),
          jsx.jsx('p', { className: 'text-gray-300 font-medium leading-relaxed', children: placeNames(jsx, place.local) }),
        ],
      }, 'local')]
    : [];
  return jsx.jsx('div', {
    className: 'space-y-12',
    children: intro.concat(services.map(({ title, path, text }) => jsx.jsxs(motion.section, {
      initial: { opacity: 0, x: -15 },
      whileInView: { opacity: 1, x: 0 },
      viewport: { once: true },
      transition: { duration: 0.5 },
      children: [
        jsx.jsx('h2', {
          className: 'text-3xl font-black text-white italic uppercase tracking-tighter mb-6',
          children: jsx.jsx('a', { href: path, className: 'hover:text-brand-red transition-colors', children: title }),
        }),
        jsx.jsx('p', { className: 'text-gray-300 font-medium leading-relaxed', children: linkPhone(jsx, text) }),
      ],
    }, title))),
  });
}

export function placeNames(jsx, text) {
  return text.split(/(4-U Tree Service(?: LLC)?|Fort Payne, (?:Alabama|AL)|Trenton, (?:Georgia|GA)|Dade County(?:, Georgia)?|(?:Cherokee|DeKalb|Jackson|Madison) County|(?:Lookout|Sand) Mountain|Weiss Lake|Lake Guntersville|(?:Northeast|NE) Alabama|508 Glenn Blvd SW|Fort Payne|256-996-4740|I-59|US-(?:11|72))/g)
    .map((part, index) => index % 2 ? jsx.jsx('span', {className:'place-name', children:part}, index) : part);
}

export function linkPhone(jsx, text) {
  if (!text.includes(PHONE)) return placeNames(jsx, text);
  const [before, after] = text.split(PHONE);
  return [placeNames(jsx, before), jsx.jsx('a', { href: 'tel:' + PHONE, className: 'text-white hover:text-brand-red', children: PHONE }, 'phone'), placeNames(jsx, after)];
}

export function areaLink(jsx, label = 'Towns we serve') {
  return jsx.jsx('a', {
    href: '/contact#areas',
    className: 'text-white hover:text-brand-red transition-colors',
    children: label,
  });
}

export function areasServed(jsx) {
  const links = [];
  areas.forEach((a, i) => {
    if (i) links.push(', ');
    links.push(jsx.jsx('a', { href: a.path, className: 'text-white hover:text-brand-red transition-colors', children: a.town }, a.path));
  });
  return jsx.jsxs('p', {
    id: 'areas',
    className: 'mt-1 text-sm text-gray-400',
    children: [...placeNames(jsx, 'Areas we serve: Fort Payne, '), ...links, '. DeKalb, Jackson and Cherokee counties.'],
  });
}

// Phone-width menu: the compiled nav only shows its links at lg and up.
export function MobileMenu({ React, jsx, services: list, pathname }) {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => setOpen(false), [pathname]);
  React.useEffect(() => {
    document.documentElement.classList.toggle('m-menu-open', open);
    if (!open) return;
    const desktop = matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      document.documentElement.classList.remove('m-menu-open');
    };
  }, [open]);
  const link = (href, label, sub) => jsx.jsx('a', { href, className: sub ? 'm-menu-sub' : 'm-menu-link', children: label }, href);
  return jsx.jsxs(React.Fragment, {
    children: [
      jsx.jsx('button', {
        type: 'button',
        className: 'm-menu-toggle',
        'aria-label': open ? 'Close menu' : 'Open menu',
        'aria-expanded': open,
        onClick: () => setOpen(!open),
        children: jsx.jsx('span', { className: open ? 'm-menu-bars is-open' : 'm-menu-bars', 'aria-hidden': 'true' }),
      }),
      open && jsx.jsxs('div', {
        className: 'm-menu-panel',
        onClick: event => { if (event.target.closest('a')) setOpen(false); },
        children: [
          link('/', 'Home'),
          link('/#about', 'About'),
          jsx.jsx('p', { className: 'm-menu-head', children: 'Services' }),
          ...list.map((s) => link(`/services/${s.id}`, s.title, true)),
          jsx.jsx('p', { className: 'm-menu-head', children: 'Towns we serve' }),
          ...areas.map((a) => link(a.path, a.town, true)),
          link('/gallery', 'Gallery'),
          link('/contact', 'Free Estimate'),
          jsx.jsx('a', { href: 'tel:' + PHONE, className: 'm-menu-call', children: 'Call ' + PHONE }),
        ],
      }),
    ],
  });
}

// ---- v2 additions (go kit 12/3/2026, 05-website.md), used by index-v3.js ----

// New service pages A and B. They render through the same service page component;
// `sections` replaces the compiled "How We Handle It" column.
const WHERE = 'Fort Payne, Rainsville, Mentone, Collinsville, Scottsboro, Leesburg, Gurley, Huntsville and Trenton, Georgia';
export const extraServices = [
  {
    id: 'crane-tree-removal',
    title: 'Crane Tree Removal',
    img: '/treework4.webp',
    alt: '4-U climber taking down a tree above a roof',
    secondaryImg: '',
    desc: '',
    features: [],
    estimateHead: 'GET A FREE ESTIMATE',
    estimate: `Call ${PHONE} or use the form below. Tell us what the tree is near and where a truck can park.`,
    sections: {
      intro: 'Some trees are too big, too close to the house, or too far from the road to drop. Those come down in pieces. Our climbers cut each section, and the crew lowers it on ropes or lifts it clear with a bucket truck or a crane instead of dropping it near the roof.',
      parts: [
        ['When a crane is the right call', "A big oak or pine leaning over the house. A tree with nowhere to fall. A backyard a truck can't get into. When we look at the tree, we tell you whether it needs a crane, a bucket truck or just rigging, and you get the price for that."],
        ['What the job looks like', 'We walk the property with you first: what is under the tree, where the power lines run, where a truck can get in. On the day, the crew sets up, takes the tree down in sections, cleans up the limbs and hauls off the wood. Want the stump ground too? Ask when we give you the estimate, and the crew will confirm when they can grind it.'],
        ['Winter is a good time for it', 'With the leaves off, the tree is lighter to rig and we can see its structure. The ground is usually firmer than in spring.'],
        ['Where we work', `${WHERE}, plus the rest of DeKalb, Jackson and Cherokee counties.`],
      ],
    },
  },
  {
    id: 'stump-grinding',
    title: 'Stump Grinding',
    img: '/treework2.webp',
    alt: 'A big stump left after a 4-U removal',
    secondaryImg: '',
    desc: '',
    features: [],
    estimateHead: 'GET A FREE ESTIMATE',
    estimate: `Call ${PHONE} or use the form below.`,
    sections: {
      intro: 'A stump left in the yard is in the way of the mower, the fence and whatever you want to plant next. We grind it down below the grass so you can rake it over, seed it and mow.',
      parts: [
        ['With a removal or by itself', "Getting a tree taken down? Ask for the stump grinding with your estimate, and the crew will confirm when they can do it. Already have an old stump? We'll grind that too. Tell us how many there are and roughly how big."],
        ['What to tell us', 'Where each stump sits, whether a gate or fence is in the way, and anything buried near it like a water line or a sprinkler. If you want the chips hauled off instead of left to settle, say so when you ask.'],
        ['Where we work', `${WHERE}.`],
      ],
    },
  },
  {
    id: 'winter-storm-tree-removal',
    title: 'Winter Storm Removal',
    img: '/2472.webp',
    alt: '4-U crew at an uprooted tree after a storm',
    secondaryImg: '',
    desc: 'Dormant winter tree removals and 24/7 ice storm cleanup in Fort Payne and Northeast Alabama.',
    features: [],
    estimateHead: 'GET A FREE ESTIMATE',
    estimate: `Call ${PHONE} or use the form below. Tell us where the tree sits and whether a roof, driveway or power line is underneath.`,
    sections: {
      intro: 'Winter is a strong time for big tree removals and hazard work across Fort Payne and Northeast Alabama. With the leaves off, dead limbs, cracked trunks and leaning trees show up clearly, and trees are lighter to rig before ice and wind hit.',
      parts: [
        ['Why winter works for big removals', 'From late fall through February, hardwoods are dormant and bare. Our climbers can see the structure of the tree, rigging sections down is lighter, and firmer winter ground helps protect yards while we work.'],
        ['Ice and wind on the ridges', 'Winter storms on Lookout Mountain and Sand Mountain bring heavy limbs and whole trees down fast, including cabins, homes and lake lots. Taking down a leaning oak or pine before the next ice storm prevents bigger damage.'],
        ['24/7 storm cleanup and tarping', `When a storm puts a tree on your house or across the driveway, call ${PHONE} day or night. Our crew takes the tree off the structure, clears the drive, tarps the damage and helps with the insurance paperwork.`],
        ['Where we work', `${WHERE}, plus the rest of DeKalb, Jackson and Cherokee counties.`],
      ],
    },
  },
];

// Services menu order: Tree Work, then the two new pages, then the rest.
let menuCache;
export function menuServices(list) {
  if (!menuCache || menuCache.src !== list) menuCache = { src: list, all: [list[0], ...extraServices, ...list.slice(1)] };
  return menuCache.all;
}

const h2 = 'text-3xl font-black text-white italic uppercase tracking-tighter mb-6';
const body = 'text-gray-300 font-medium leading-relaxed';
export function pageSections(jsx, motion, page) {
  const reveal = { initial: { opacity: 0, x: -15 }, whileInView: { opacity: 1, x: 0 }, viewport: { once: true }, transition: { duration: 0.5 } };
  return jsx.jsxs('div', {
    className: 'space-y-12',
    children: [
      jsx.jsx(motion.p, { ...reveal, className: 'text-gray-300 text-xl font-medium leading-relaxed', children: placeNames(jsx, page.sections.intro) }, 'intro'),
      ...page.sections.parts.map(([title, text]) => jsx.jsxs(motion.section, {
        ...reveal,
        children: [jsx.jsx('h2', { className: h2, children: title }), jsx.jsx('p', { className: body, children: linkPhone(jsx, text) })],
      }, title)),
    ],
  });
}

// Links from /services/tree-work to the two new pages.
export function serviceLinks(jsx, links) {
  return jsx.jsx('div', {
    className: 'svc-links',
    children: links.map(([href, label]) => jsx.jsx('a', { href, className: 'svc-link', children: label }, href)),
  });
}

// Questions block on the home page, above the footer (02-google-profile.md, word for word).
const FAQ = [
  ['Do you give free estimates?', `Yes. Call ${PHONE} or send the form on our website and we will come look at the tree.`],
  ['Can you take down a tree that is hanging over my house?', 'Yes. Our climbers rig it down in sections, and for the big ones the crew can bring a bucket truck or a crane.'],
  ['Do you handle storm damage?', `Yes. Call ${PHONE}. We take trees off houses and driveways, tarp damage and help with the insurance paperwork.`],
  ['Do you grind stumps?', 'Yes, with a removal or by themselves.'],
  ['What towns do you work in?', `${WHERE}, plus the rest of DeKalb, Jackson and Cherokee counties.`],
  ['Are you licensed and insured?', 'Yes. 4-U Tree Service LLC is licensed and insured.'],
  ['Do you clear land?', 'Yes. Lots, fence lines and build sites, with the debris hauled off.'],
  ['Is winter a good time to take a tree down?', "It is a good time. With the leaves off we can see the tree's structure, the tree is lighter to rig, and the ground is often firmer than in spring."],
];
export function faqBlock(jsx) {
  return jsx.jsx('section', {
    id: 'questions',
    className: 'faq',
    children: jsx.jsxs('div', {
      className: 'faq-inner',
      children: [
        jsx.jsx('h2', { className: 'faq-head', children: 'Questions we get' }),
        jsx.jsx('dl', {
          className: 'faq-list',
          children: FAQ.map(([q, a]) => jsx.jsxs('div', {
            className: 'faq-item',
            children: [jsx.jsx('dt', { className: 'faq-q', children: q }), jsx.jsx('dd', { className: 'faq-a', children: linkPhone(jsx, a) })],
          }, q)),
        }),
      ],
    }),
  }, 'questions');
}

// Financing line, directly above each quote form's submit button.
export function finLine(jsx) {
  return jsx.jsx('p', { className: 'fin-line', children: 'Financing through 4 U on every job. Ask when you call.' });
}

// Tap to text, next to CALL NOW in the header (phone widths only, site-v3.css).
export function textUs(jsx) {
  return jsx.jsx('a', { href: 'sms:+12569964740', className: 'text-us', children: 'TEXT US' });
}

// Unknown addresses: the site's header and footer stay, the page says it moved.
export function NotFound({ jsx }) {
  const quick = [
    ['/services/tree-work', 'Tree Removal & Trimming', 'Big and dangerous trees taken down and hauled off.'],
    ['/services/crane-tree-removal', 'Crane Tree Removal', 'Trees over roofs or tight yards lifted in sections.'],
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
          children: linkPhone(jsx, `Need a tree taken down, a stump ground or storm cleanup? Call ${PHONE} or pick a page below.`),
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
          loading: 'lazy',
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
}
