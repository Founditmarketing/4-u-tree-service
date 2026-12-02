// Service-area pages and the phone menu, plugged into the compiled app (index-v2.js).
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
    path: '/services/tree-work',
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
    path: '/services/tree-work',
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
          jsx.jsx('h2', { className: 'text-3xl font-black text-white italic uppercase tracking-tighter mb-6', children: `Working in ${place.town}` }),
          jsx.jsx('p', { className: 'text-gray-300 font-medium leading-relaxed', children: place.local }),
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

export function linkPhone(jsx, text) {
  if (!text.includes(PHONE)) return text;
  const [before, after] = text.split(PHONE);
  return [before, jsx.jsx('a', { href: 'tel:' + PHONE, className: 'text-white hover:text-brand-red', children: PHONE }, 'phone'), after];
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
    children: ['Areas we serve: Fort Payne, ', ...links, ' | DeKalb, Jackson and Cherokee counties.'],
  });
}

// Phone-width menu: the compiled nav only shows its links at lg and up.
export function MobileMenu({ React, jsx, services: list, pathname }) {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => setOpen(false), [pathname]);
  React.useEffect(() => {
    document.documentElement.classList.toggle('m-menu-open', open);
    return () => document.documentElement.classList.remove('m-menu-open');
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
