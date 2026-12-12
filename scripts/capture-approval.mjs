import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { allowApprovalRequest, captureApprovalScreenshot } from './approval-screenshot.mjs';
const playwright = process.env.PLAYWRIGHT
  ? pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.mjs')).href : 'playwright';
const { chromium } = await import(playwright);
// The output folder contains show/, the evidence manifest and optional branch-proof.json.
// No arguments captures every row. Pass 0 and a row number to retake just that pair.
const record = process.env.FOURU_APPROVAL_DIR;
if (!record) throw new Error('Set FOURU_APPROVAL_DIR to the approval record folder');
const out=path.join(record, 'show');fs.mkdirSync(out,{recursive:true});
const pub=fileURLToPath(new URL('../public', import.meta.url)),live='https://www.4utreeservicellc.com';
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.png':'image/png','.xml':'text/xml','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 let f=path.join(pub,new URL(req.url,'http://localhost').pathname);
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html');
 const ok=fs.existsSync(f);if(!ok)f=path.join(pub,'404.html');
 res.writeHead(ok?200:404,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const local='http://127.0.0.1:'+server.address().port;
const baseRows=[
 ['/contact','Estimate form','Tap Start my estimate to enter your name, or call from the first screen.','top'],
 ['/services/winter-storm-tree-removal','Winter storm removal','A missing page now takes winter removal calls and estimate requests.','top'],
 ['/','Home','Both Google review links stay within the hero as you scroll.','review'],
 ['/missing-4u-estimate-dec11','Missing page','Call or ask for an estimate from a bad link.','top'],
 ['/services/storm-relief','Storm relief','Storm Relief adds links to Winter Storm Removal and Crane-Assisted Tree Removal.','related'],
 ['/services/tree-work','Tree work','Tree removal customers can open the winter page here.','related'],
 ['/services/heavy-equipment','Heavy equipment','See which grading and hauling work the crew does.','equipment'],
 ...['stump-grinding','crane-tree-removal','land-clearing','hard-access-trees','bush-hogging','pressure-washing','hardscaping'].map(s=>['/services/'+s,s==='crane-tree-removal'?'Crane-assisted tree removal':s.replaceAll('-',' '),'The estimate form opens with this service selected. You can change it.','select']),
 ...['scottsboro-al','mentone-al','rainsville-al','collinsville-al','leesburg-al','gurley-al','trenton-ga','huntsville-al'].map(s=>['/tree-service-'+s,s.replace(/-(al|ga)$/,''),'Stump grinding and winter removal each open their own service page.','town']),
 ['/gallery','Gallery','The photo gallery’s form now offers all eleven services and says “Request my estimate.”','submit'],
 ['/contact','Map on the estimate page','The street address and directions show immediately. The map loads when tapped.','map'],
 ['/services/stump-grinding','From a stump job to an estimate','The estimate button carries Stump Grinding from the service page to the contact form.','journey'],
 ['/','Home estimate form','The form adds three services. The full Crane-Assisted Tree Removal label fits beside the arrow.','choices'],
 ['/','Phone navigation','Winter Storm Removal is available from Services throughout the site.','menu'],
 ['/','Equipment on the home page','The home page names the bucket truck, lift and heavy equipment the crew uses.','homeEquipment'],
 ['/','Recent work photos','The job-photo strip settles sooner after a swipe. Both arrows still move through the photos.','carousel'],
 ['/tree-service-scottsboro-al','After tapping Stump grinding','The town link opens Stump Grinding where it used to open general Tree Work.','stumpTap'],
 ['/tree-service-scottsboro-al','After tapping Winter','The town link opens Winter Storm Removal where it used to open general Tree Work.','winterTap'],
];
baseRows.push(['/gallery','Start an estimate from the gallery','Start my estimate takes you straight from the job photos to the name field.','top']);
const browser=await chromium.launch({channel:'chrome'});
async function context(width){
 const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},deviceScaleFactor:1,hasTouch:width===390,isMobile:width===390});
 await ctx.route('**/*', route => allowApprovalRequest(route.request()) ? route.continue() : route.abort());
 return ctx;
}
async function move(p,selector){const el=p.locator(selector).first();await el.waitFor({state:'attached'});await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(700);}
async function centerField(p){
 const el=p.locator('main form select').first();
 await el.evaluate(e=>window.scrollTo({top:scrollY+e.getBoundingClientRect().top-478,behavior:'instant'}));
 await p.waitForTimeout(700);
}
async function ready(p){await p.locator('main').waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1050);}
const resume=Number(process.argv[2]||0);
const one=Number(process.argv[3]||0);
const manifestFile=path.join(record, 'phone-comparisons.json');
const existing = resume || one
  ? (fs.existsSync(manifestFile)
      ? JSON.parse(fs.readFileSync(manifestFile,'utf8'))
      : JSON.parse(fs.readFileSync(path.join(record, 'branch-proof.json'),'utf8')).phoneComparisons)
  : [];
const manifest=one?existing:existing.slice(0,resume);const errors=[];const dims=[];
try{
 const contexts=await Promise.all([context(390),context(390)]);
 for(const [i,[route,title,caption,view]] of baseRows.entries()){
  if(i<resume||(one&&i+1!==one))continue;
  const n=String(i+1).padStart(2,'0');
  const sides=[];
  for(const [k,ctx] of contexts.entries()){
   const base=k?local:live,p=await ctx.newPage();const side=k?'after':'before';p.setDefaultTimeout(15000); console.log('opening',n,side); await p.bringToFront();
   if(k)p.on('pageerror',e=>errors.push([route,e.message]));
   try{
    const res=await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:45000});await ready(p);
    const status=res.status();assert.equal(status,route.startsWith('/missing-')||(!k&&i===1)?404:200);
    const metrics=await p.evaluate(()=>({title:document.title,tel:[...new Set([...document.querySelectorAll('[href^="tel:"]')].map(a=>a.getAttribute('href')))],overflow:document.documentElement.scrollWidth-innerWidth,formTop:Math.round(document.querySelector('main form')?.getBoundingClientRect().top||0),callTop:Math.round(document.querySelector('.estimate-call')?.getBoundingClientRect().top||0)}));
    assert.deepEqual(metrics.tel,['tel:256-996-4740']);assert.equal(metrics.overflow,0);if(i===0&&k)assert.ok(metrics.formTop<844);
    if(view==='review'){await p.evaluate(()=>scrollTo({top:415,behavior:'instant'}));await p.waitForTimeout(500);}
    if(view==='town'){await move(p,'main a:text-is("Stump grinding")');metrics.stump=await p.locator('main a:text-is("Stump grinding")').first().getAttribute('href');metrics.winter=await p.locator('main a:text-is("Winter is a good time for big removals")').first().getAttribute('href');}
    if(view==='journey'){const button=p.locator('main .hero-cta a').first();
    const next=await button.getAttribute('href');await button.tap({noWaitAfter:true});
    await p.waitForURL(base+next,{waitUntil:'domcontentloaded'});await ready(p);metrics.landing=new URL(p.url()).pathname+new URL(p.url()).search;}
    if(view==='select'||view==='journey'){await centerField(p);metrics.selected=await p.locator('main form select').first().inputValue();metrics.options=await p.locator('main form select option').allTextContents();if(k&&route.startsWith('/services/'))assert.equal(metrics.selected,route.split('/').pop());}
    if(view==='choices'){
      const select=p.locator('main form select').first();await centerField(p);
      metrics.options=await select.locator('option').allTextContents();
      if(k){
       for(const [suffix,value] of [['crane','crane-tree-removal'],['stump','stump-grinding'],['winter','winter-storm-tree-removal']]){
        await select.selectOption(value);await captureApprovalScreenshot(p,path.join(out,'26-'+suffix+'.png'));
       }
      }
    }
    if(view==='submit')await move(p,'main form button');
    if(view==='homeEquipment')await move(p,k?'#why p:has-text("bucket truck")':'#why p:has-text("arsenal")');
    if(view==='carousel'){await move(p,'#gallery button[aria-label="Next slide"]');await p.getByRole('button',{name:'Next slide'}).click();await p.waitForTimeout(900);}
    if(view==='stumpTap'||view==='winterTap'){
     const link=p.locator(view==='stumpTap'?'main a:text-is("Stump grinding")':'main a:text-is("Winter is a good time for big removals")').first();
     const target=await link.getAttribute('href');await link.tap({noWaitAfter:true});await p.waitForURL(base+target,{waitUntil:'domcontentloaded'});await ready(p);
     metrics.landing=new URL(p.url()).pathname;
    }
    if(view==='map')await move(p,k?'.contact-map-box':'main iframe');
    if(view==='equipment')await move(p,k?'main p:has-text("rough ground")':'main p:has-text("Our arsenal")');
    if(view==='related'){let target=p.locator('.svc-links').first();if(!await target.count())target=p.locator('main .svc-hero + section').first();await target.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(600);}
    if(view==='menu'){await p.getByRole('button',{name:'Open menu'}).click();await move(p,k?'.m-menu-panel a[href="/services/winter-storm-tree-removal"]':'.m-menu-panel a[href="/services/stump-grinding"]');}
    await p.waitForTimeout(650);
    let map;
    if(view==='map' && side==='before') map=p.locator('main iframe[src*="/maps/embed"]').first();
    if(view==='map' && side==='after') {
     assert.equal(await p.locator('main iframe').count(),0);
     assert.ok(await p.locator('.contact-map-box button').isVisible());
    }
    const mapProof=await captureApprovalScreenshot(p,path.join(out,n+'-'+side+'.png'),{map});
    if(mapProof) metrics.map=mapProof;
    sides.push({status,...metrics});
   }finally{await p.close();}
  }
  const [before,after]=sides;
  manifest[i]={n,route,title,caption,view,before,after};fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2));console.log(n,route,view);
 }
 for(const ctx of contexts)await ctx.close();
 if(!one){
 const desk=await context(1440);const p=await desk.newPage();await p.goto(local);await ready(p);await captureApprovalScreenshot(p,path.join(out,'home-1440-after.png'));
 const paths=[...new Set(baseRows.map(r=>r[0]))];
 for(const route of paths){
  await p.goto(local+route,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('main'));const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.equal(overflow,0,route);dims.push({route,overflow});
 }
 await desk.close();assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(record,'desktop-comparisons.json'),JSON.stringify(dims,null,2));
 }
}finally{await browser.close();server.close();}
