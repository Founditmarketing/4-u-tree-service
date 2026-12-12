// Every public route with its own title and description (written from that page's content).
// public/sitemap.xml lists the same routes.
export const SITE = 'https://www.4utreeservicellc.com';
const serviceBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "4-U Tree Service LLC",
  "url": "https://4utreeservicellc.com",
  "telephone": "256-996-4740",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Fort Payne",
    "addressRegion": "Alabama",
    "addressCountry": "US",
    "streetAddress": "508 Glenn Boulevard Southwest",
    "postalCode": "35967"
  },
  "areaServed": [
    {
      "@type": "Place",
      "name": "Fort Payne"
    }
  ]
};
const svc = (name, blurb) => ({
  business: serviceBusiness,
  title: `${name} in Fort Payne, AL | 4-U Tree Service LLC`,
  description: `${blurb} 4-U Tree Service LLC is licensed and insured in Fort Payne, AL, serving DeKalb, Jackson and Cherokee counties. Call 256-996-4740.`,
});
// One page per town in public/assets/areas-v1.js (same order).
const town = (path, name, extra) => ({
  title: `Tree Service in ${name} | 4-U Tree Service LLC`,
  description: extra,
  stylesheet: '/assets/scottsboro-v1.css',
  business: {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: '4-U Tree Service LLC',
    url: SITE + '/',
    telephone: '256-996-4740',
    address: { '@type': 'PostalAddress', streetAddress: '508 Glenn Blvd SW', addressLocality: 'Fort Payne', addressRegion: 'AL', postalCode: '35967' },
    areaServed: { '@type': 'City', name },
  },
  path,
});
// Home page schema (go kit 05-website.md change 11); the two new service pages carry it too.
const homeBusiness = {"@context":"https://schema.org","@type":"LocalBusiness","name":"4-U Tree Service LLC","url":"https://www.4utreeservicellc.com/","telephone":"+1-256-996-4740","email":"4utreeservicellc@gmail.com","address":{"@type":"PostalAddress","streetAddress":"508 Glenn Blvd SW","addressLocality":"Fort Payne","addressRegion":"AL","postalCode":"35967","addressCountry":"US"},"geo":{"@type":"GeoCoordinates","latitude":34.4349617,"longitude":-85.7380663},"areaServed":["Fort Payne, AL","Rainsville, AL","Mentone, AL","Collinsville, AL","Scottsboro, AL","Leesburg, AL","Gurley, AL","Huntsville, AL","Trenton, GA"],"sameAs":["https://www.facebook.com/4UTREESERVICE","https://maps.google.com/?cid=2893779262174461435"]};
export const areaList = [
  town('/tree-service-scottsboro-al', 'Scottsboro, AL', 'Tree removal, trimming, stump grinding, storm relief and land clearing in Scottsboro. Call the licensed and insured Fort Payne crew at 256-996-4740 for a free estimate.'),
  town('/tree-service-mentone-al', 'Mentone, AL', 'Tree removal, trimming and storm cleanup on Lookout Mountain in Mentone. Licensed and insured crew from Fort Payne. Call 256-996-4740 for a free estimate.'),
  town('/tree-service-rainsville-al', 'Rainsville, AL', 'Tree removal, stump grinding, land clearing and bush hogging in Rainsville and on Sand Mountain. Licensed and insured. Call 256-996-4740 for a free estimate.'),
  town('/tree-service-collinsville-al', 'Collinsville, AL', 'Tree removal, trimming, stump grinding and land clearing in Collinsville, AL. Licensed and insured crew from Fort Payne. Call 256-996-4740 for a free estimate.'),
  town('/tree-service-leesburg-al', 'Leesburg, AL', 'Tree removal and trimming for homes and lake lots around Leesburg and Weiss Lake. Licensed and insured crew from Fort Payne. Call 256-996-4740.'),
  town('/tree-service-gurley-al', 'Gurley, AL', 'Tree removal, storm cleanup and land clearing in Gurley, AL. Licensed and insured crew from Fort Payne. Call 256-996-4740 for a free estimate.'),
  town('/tree-service-trenton-ga', 'Trenton, GA', 'Tree removal, trimming and storm cleanup in Trenton and Dade County, GA, from the licensed and insured 4-U Tree Service crew. Call 256-996-4740.'),
  town('/tree-service-huntsville-al', 'Huntsville, AL', 'Big tree removals and land clearing in south and east Huntsville from a licensed and insured Fort Payne crew. Call 256-996-4740.'),
];
const areaPages = Object.fromEntries(areaList.map(({ path, ...meta }) => [path, meta]));
export const pages = {
  // Unknown addresses (go kit change 13): saved as public/404.html, kept out of the sitemap.
  '/404': {
    title: 'Page moved | 4-U Tree Service LLC',
    description: 'That page moved. 4-U Tree Service LLC, Fort Payne, AL. Call 256-996-4740.',
    file: '404.html',
    noindex: true,
  },
  '/': {
    title: '4-U Tree Service LLC | Professional Tree Care in Northeast Alabama',
    description: 'Licensed & insured tree service in Fort Payne, AL. Expert tree removal, trimming, emergency services & stump grinding throughout DeKalb, Jackson & Cherokee counties. Call 256-996-4740.',
    business: homeBusiness,
  },
  '/services/tree-work': svc('Tree Removal & Trimming', 'Expert removal and precision trimming for trees of any size, from hazardous tree identification to stump grinding.'),
  '/services/crane-tree-removal': {
    title: 'Crane-Assisted Tree Removal in Fort Payne, AL | 4-U Tree Service',
    description: 'Big trees over houses come down in sections. We bring in a crane when the job calls for one. Licensed and insured, Fort Payne. Call 256-996-4740.',
    business: homeBusiness,
  },
  '/services/stump-grinding': {
    title: 'Stump Grinding in Fort Payne, AL | 4-U Tree Service',
    description: 'Stumps ground down below the grass so the yard is ready to mow. With a tree removal or by themselves. Fort Payne and NE Alabama. 256-996-4740.',
    business: homeBusiness,
  },
  '/services/winter-storm-tree-removal': {
    title: 'Winter & Ice Storm Tree Removal | 4-U Tree Service',
    description: 'Dormant winter removals and 24/7 ice storm tree cleanup in Fort Payne, Mentone, Scottsboro and NE Alabama. Licensed and insured. Call 256-996-4740.',
    business: homeBusiness,
  },
  ...areaPages,
  '/services/land-clearing': svc('Land Clearing', 'Large scale vegetation management and site preparation.'),
  '/services/bush-hogging': svc('Bush Hogging', 'Brush and pasture maintenance for large properties, fields and right-of-ways.'),
  '/services/pressure-washing': svc('Pressure Washing', 'Surface restoration for driveways, siding and decks: mold, mildew and grime removed.'),
  '/services/heavy-equipment': svc('Heavy Equipment Services', 'Professional-grade machinery and operators for grading, hauling and other property tasks.'),
  '/services/hard-access-trees': svc('Hard-Access Tree Removal', 'Specialized climbing and extraction for trees over structures, power lines or tight backyards.'),
  '/services/storm-relief': svc('24/7 Storm Relief', 'Emergency response for post-storm recovery: trees removed from structures and access paths cleared.'),
  '/services/hardscaping': svc('Hardscaping', 'Custom driveways, patios, retaining walls and structural land features.'),
  '/gallery': {
    business: serviceBusiness,
    title: 'Project Gallery | 4-U Tree Service LLC, Fort Payne, AL',
    description: 'Photos of tree removals, land clearing and property work by 4-U Tree Service LLC across Northeast Alabama.',
  },
  '/contact': {
    business: serviceBusiness,
    title: 'Contact 4-U Tree Service LLC | Free Estimate in Fort Payne, AL',
    description: 'Request a free estimate from 4-U Tree Service LLC in Fort Payne, AL, serving DeKalb, Jackson and Cherokee counties and Trenton, GA. Call 256-996-4740.',
  },
};
