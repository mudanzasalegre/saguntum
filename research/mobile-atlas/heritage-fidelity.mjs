// Run against "python -m http.server 8000 --directory dist" with Playwright installed.
// node research/mobile-atlas/heritage-fidelity.mjs http://127.0.0.1:8000/ /tmp/views desktop
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {atlasPlaceIds} from '../../dist/js/atlas-order.js';

const [base='http://127.0.0.1:8000/',dir='',profile='desktop',only='']=process.argv.slice(2);
const places=JSON.parse(await readFile(new URL('../../dist/assets/mobile/places.json',import.meta.url)));
assert.deepEqual(places.map(p=>p.id),[...atlasPlaceIds]);
const regions=[...new Set(places.map(p=>p.region))];
// A filter can list regions, specific visits or both. Preserve the regional
// overview even for a single visit to detect a broken distant model.
const wanted=new Set(only?only.split(','):regions);
for(const id of wanted)assert.ok(regions.includes(id)||atlasPlaceIds.includes(id),'Unknown visit or region: '+id);
const sizes={desktop:[1440,900],tablet:[1024,768],narrow:[870,650],phone:[390,844]};
const [width,height]=sizes[profile],touch=profile==='tablet'||profile==='phone';
const browser=await chromium.launch({args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errors=[],samples=[];
if(dir)await mkdir(dir,{recursive:true});
try{
 const page=await browser.newPage({viewport:{width,height},screen:{width,height},deviceScaleFactor:1,
   reducedMotion:'reduce',isMobile:touch,hasTouch:touch});
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error'||/WebGL.*(CONTEXT_LOST|INVALID_|out of memory)|Visita 3D ·/.test(m.text()))errors.push(m.text());});
 page.on('response',r=>{
  if(r.status()>=400)errors.push([r.status(),r.url()]);
  if(/\/mobile\/[^/]+\.mesh(\?|$)/.test(r.url()))errors.push(['light guide silhouette in 3D',r.url()]);
 });
 let first=true;
 async function check(region,route,selected,ids){
  const start=Date.now();
  if(first){await page.goto(base+'#'+route,{waitUntil:'domcontentloaded',timeout:120000});first=false;}
  else await page.evaluate(id=>location.hash=id,route);
  await page.waitForFunction(([region,selected])=>{
   const a=window.atlasStatus;
   return a?.ready&&a.mode==='3d'&&a.selected===selected&&a.activeRegion===region&&
    a.loadedRegions.includes(region)&&a.graphics?.triangleCount>0&&document.querySelector('#loading.loaded');
  },[region,selected],{timeout:240000});
  await page.evaluate(async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);});
  if(new URL(base).searchParams.get('luz')==='noche'){
   await page.waitForFunction(()=>window.atlasStatus.illumination?.ready&&atlasStatus.illumination.receivers>0);
   const state=await page.evaluate(()=>[atlasStatus.lighting,atlasStatus.illumination.amount,atlasStatus.illumination.error]);
   assert.deepEqual(state,['night',1,null],route+' · alumbrado');
  }
  const sample=await page.evaluate(()=>{
   const a=window.atlasStatus;
   return {id:location.hash,selected:a.selected,region:a.activeRegion,native:a.nativePlaces,street:a.streetPlaces,
    triangles:a.graphics.triangleCount,overflow:document.documentElement.scrollWidth-innerWidth};
  });
  const missing=ids.filter(id=>!sample.native?.includes(id));
  if(missing.length)errors.push([route,'missing native models',...missing]);
  const expected=places.filter(p=>p.region===region).map(p=>p.id);
  const drawn=[...sample.native||[],...sample.street||[]];
  const absent=expected.filter(id=>!drawn.includes(id));
  if(absent.length||drawn.length!==expected.length)errors.push([route,'exterior coverage',absent,drawn]);
  if(sample.overflow>1)errors.push([route,'horizontal overflow',sample.overflow]);
  if(dir)await page.screenshot({path:join(dir,route+'.jpg'),type:'jpeg',quality:90,timeout:60000});
  samples.push({...sample,ms:Date.now()-start});
  console.log(route,sample.native?.length,'models',sample.triangles,'triangles',Date.now()-start,'ms',missing);
 }
 for(const region of regions){
  const ids=places.filter(p=>p.region===region).map(p=>p.id);
  const visits=wanted.has(region)?ids:ids.filter(id=>wanted.has(id));
  if(!visits.length)continue;
  // A visit can replace a bad foreground mesh. Check the regional scene first.
  await check(region,region==='sagunto'?'atlas':region,'overview',profile==='phone'?[]:ids);
  for(const id of visits)await check(region,id,id,profile==='phone'?[id]:ids);
 }
 if(!only)assert.equal(samples.length,atlasPlaceIds.length+regions.length);
 assert.deepEqual(errors,[]);
 console.log('PASS',profile,samples.length,'views');
}finally{
 if(dir)await writeFile(join(dir,'report.json'),JSON.stringify({profile,samples,errors},null,2));
 await browser.close();
}
