import fs from 'node:fs';

const assets = new URL('../public/assets/', import.meta.url);
const read = file => fs.readFileSync(new URL(file, assets), 'utf8').replaceAll('\r\n', '\n');
const write = (file, value) => fs.writeFileSync(new URL(file, assets), value);

function replaceOnce(source, before, after) {
  if (source.split(before).length !== 2) throw new Error('Missing or ambiguous release input: ' + before);
  return source.replace(before, () => after);
}

let areas = read('areas-v3.js');
areas = replaceOnce(areas,
  "    return () => document.documentElement.classList.remove('m-menu-open');",
  `    if (!open) return;
    const desktop = matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      document.documentElement.classList.remove('m-menu-open');
    };`);
areas = replaceOnce(areas, "        className: 'm-menu-panel',", `        className: 'm-menu-panel',
        onClick: event => { if (event.target.closest('a')) setOpen(false); },`);
write('areas-v4.js', areas);

let app = replaceOnce(read('index-v11.js'), '"./areas-v3.js"', '"./areas-v4.js"');
// These pages reset scroll on mount, after Chrome has located the fragment in
// the prerender. Keep their reset for plain URLs and honor an explicit target.
app = replaceOnce(app, 'j.useEffect(()=>{r(!1)},[o.pathname]);const f=', `j.useEffect(()=>{
  r(false);
  const target = document.getElementById(window.location.hash.slice(1));
  if (target) target.scrollIntoView({behavior:"instant"});
},[o.pathname]);const f=`);
const scrollReset = 'j.useEffect(()=>{window.scrollTo(0,0)},';
if (app.split(scrollReset).length !== 4) throw new Error('Expected three route scroll effects');
app = app.replaceAll(scrollReset, 'j.useEffect(()=>{if(!document.getElementById(window.location.hash.slice(1)))window.scrollTo(0,0)},');
// Reserve each gallery photo's actual aspect ratio before its lazy request.
// The estimate follows the gallery and must stay put as the images arrive.
const gallery = app.match(/Wf=\[.*?\],QC=/)?.[0];
if (!gallery) throw new Error('Missing gallery inventory');
let sizedGallery = gallery;
for (const [file, width, height] of [
  ['treework2', 1280, 960], ['2472', 1250, 1250], ['landclearing-opt', 1280, 960],
  ['treework5', 1250, 1250], ['treework6', 1250, 1250], ['services6', 1250, 1250],
  ['services', 1280, 1280], ['treework7', 600, 800], ['treework8', 600, 800],
]) {
  const src = `img:"/${file}.webp"`;
  sizedGallery = replaceOnce(sizedGallery, src, `${src},width:${width},height:${height}`);
}
app = replaceOnce(app, gallery, sizedGallery);
app = replaceOnce(app, 'src:photo.img,alt:photo.title,loading:', 'src:photo.img,alt:photo.title,width:photo.width,height:photo.height,loading:');
app = replaceOnce(app,
  'y.jsx(et.span,{className:"text-brand-red font-black uppercase tracking-[0.5em] text-[10px] mb-4 block",initial:{opacity:0,x:-15},whileInView:{opacity:1,x:0},viewport:{once:!0},transition:{duration:.5},children:"Field Archives"}),', '');
write('index-v13.js', app);

let css = read('index-v12.css');
css = replaceOnce(css, 'nav.fixed > .max-w-7xl { height: 5.25rem; }', `:root {
  --nav-row-height: 5.25rem;
  --header-space: calc(2rem + var(--nav-row-height) + 1px);
}
nav.fixed > .max-w-7xl { height: var(--nav-row-height); }`);
css = replaceOnce(css, ':is(#home, .svc-hero) { --header-space: 7.3125rem; }', '');
css = replaceOnce(css, '--header-space: 6.5625rem; --photo-height:', '--photo-height:');
css = replaceOnce(css, 'nav.fixed > .max-w-7xl { height: 4.5rem; }', ':root { --nav-row-height: 4.5rem; }');
css = replaceOnce(css, `.m-menu-panel {
  position: fixed;
  left: 0;
  right: 0;
  top: calc(2rem + 80px);
  bottom: 0;`, `.m-menu-panel {
  position: absolute;
  inset-inline: 0;
  top: calc(100% + 1px);
  height: calc(100vh - var(--header-space));
  height: calc(100dvh - var(--header-space));
  overscroll-behavior-y: contain;`);
css += `
:is(main, footer) [id] { scroll-margin-block-start: var(--header-space); }

nav .absolute.top-full {
  max-height: calc(100vh - var(--header-space));
  max-height: calc(100dvh - var(--header-space));
  overflow-y: auto;
  overscroll-behavior-y: contain;
}

#root > div:has(> main > .nf) {
  display: grid;
  grid-template-rows: 1fr auto;
  min-height: 100dvh;
}
main:has(> .nf) { display: grid; }
`;
write('index-v13.css', css);
