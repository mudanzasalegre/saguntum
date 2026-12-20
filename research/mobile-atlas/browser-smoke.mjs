// Browser integration checks. Requires an installed Playwright package and Chromium:
// npm install --no-save playwright && npx playwright install chromium
// node research/mobile-atlas/browser-smoke.mjs [base-url]
// Start the static server first: python -m http.server 8000 --directory dist
import assert from 'node:assert/strict';
import {chromium,devices} from 'playwright';
import {atlasArea,atlasPlaceIds} from '../../dist/js/atlas-order.js';
const base=process.argv[2]||'http://127.0.0.1:8000/';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const townIds=atlasPlaceIds.filter(id=>atlasArea({id}).id==='sagunto').sort();
async function assertTown(page){
 const {native,street}=await page.evaluate(()=>({
  native:window.atlasStatus.nativePlaces,street:window.atlasStatus.streetPlaces
 }));
 assert.deepEqual([...native,...street].sort(),townIds,'missing or duplicated place before opening a visit');
}
async function assertDiagnosticStop(page,place,stop){
 const diagnostic=await page.evaluate(async()=>(await import('./js/atlas-diagnostic.js')).atlasDiagnostic());
 assert.equal(diagnostic.place,place);
 assert.equal(diagnostic.stop,stop);
}
async function check(label,options,blockGPU,hash,query,expect){
 const context=await browser.newContext(options);
 // The Atlas and its deferred visits request more than the default 250
 // resource entries. Keep enough history to check late context downloads.
 await context.addInitScript(()=>performance.setResourceTimingBufferSize(4096));
 try{
  if(blockGPU)await context.addInitScript(()=>{
   const old=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){if(['webgl','webgl2','experimental-webgl','webgpu'].includes(type))return null;return old.call(this,type,...args);};
  });
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Recovery intentionally replaces the document, so an interrupted initial navigation is not itself a failure.
  try{await page.goto(base+query+hash,{waitUntil:'domcontentloaded',timeout:120000});}catch(error){if(!String(error).includes('net::ERR_ABORTED'))throw error;}
  await expect(page);
  assert.deepEqual(errors,[],label+' uncaught errors');
  console.log('PASS '+label);
 }finally{await context.close();}
}
try{
 const phone=devices['iPhone 13'],android=devices['Pixel 7'],ipad=devices['iPad Pro 11 landscape'];
 assert(ipad,'Playwright iPad profile missing');
 const mini={...phone,viewport:{width:375,height:812},screen:{width:375,height:812}};
 await check('iPhone 13 mini · unavailable WebGL keeps the editorial plan',mini,true,'#castle/almenara','',async page=>{
  await page.waitForFunction(()=>window.atlasStatus?.mode==='2d'&&window.atlasStatus.stop==='almenara',null,{timeout:120000});
  assert.equal(new URL(page.url()).searchParams.get('vista'),'plano');
  assert.equal(await page.locator('#editorial').count(),1);
  await assertDiagnosticStop(page,'castle','almenara');
  assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/mobile-atlas\.js|\/territory\.js/.test(r.name))));
 });
 await check('Android · explicit editorial plan preserves historic Circus',android,true,'#circo/circo-historica','?vista=plano',async page=>{
  await page.waitForFunction(()=>window.atlasStatus?.mode==='2d'&&window.atlasStatus.stop==='circo-historica',null,{timeout:120000});
  await assertDiagnosticStop(page,'circo','circo-historica');
 });
 await check('iPad landscape viewport · fallback preserves historical circus',ipad,true,'#circo/circo-historica','?atlas3d=seguro',async page=>{
  await page.waitForFunction(()=>window.territoryStatus?.ready&&window.territoryStatus?.presentation==='atlas-compatible'&&window.territoryStatus?.mode==='mapa 2D'&&window.territoryStatus?.stop==='circo-historica',{},{timeout:180000});
  const u=new URL(page.url());assert.equal(u.hash,'#circo/circo-historica');assert.equal(u.searchParams.get('vista'),'plano');
  await page.waitForFunction(()=>document.querySelector('#sim-stop')?.value==='circo-historica');
  assert.equal(await page.locator('#sim-stop').inputValue(),'circo-historica');
 });
 // Software rendering is a smoke test, not a device performance benchmark.
 if(process.env.SAGUNTUM_GPU_SMOKE==='1'){
  await check('iPhone 13 mini · city overview and original architecture in the same Atlas',mini,false,'#atlas','?vista=movil',async page=>{
   async function rendered(place){
    await page.waitForFunction(id=>window.atlasStatus?.selected===id&&window.atlasStatus.memoryPolicy.detail===id&&window.atlasStatus.graphics?.triangleCount>10000,place,{timeout:180000});
   }
   await rendered('overview');
   await assertTown(page);
   assert.equal(await page.locator('#intro-title').innerText().then(v=>v.replace(/\s+/g,' ').trim().replace('Saguntoy','Sagunto y')),'Sagunto y su puerto.');
   assert.equal(await page.locator('#start-tour').isVisible(),true);
   assert.equal(await page.locator('#map-card').isVisible(),true);
   assert.equal(await page.locator('#world canvas').count(),1);
   await page.locator('#light-day').click();
   const nativeResources=()=>performance.getEntriesByType('resource').map(r=>r.name);
   const home=await page.evaluate(nativeResources);
   assert(!home.some(n=>/\/domus-context\.json(\.gz)?$/.test(n)||/\/barrio-plan\.json(\.gz)?$/.test(n)||n.endsWith('/mobile-atlas.js')||n.endsWith('/territory.js')||/\/mobile\/[^/]+\.mesh(\?|$)/.test(n)));
   const builds=()=>page.evaluate(()=>atlasStatus.memoryPolicy.modelBuilds);
   const first=await builds();
   for(const place of ['theatre','atlas']){
    await page.evaluate(id=>location.hash=id,place);
    await rendered(place==='atlas'?'overview':place);
    assert.equal(await builds(),first);
   }
   for(const place of ['santa-maria','plaza-mayor','santa-maria','atlas']){
    await page.evaluate(id=>location.hash=id,place);
    await rendered(place==='atlas'?'overview':place);
    assert.equal(await builds(),first+1);
    await assertTown(page);
   }
   await page.evaluate(()=>location.hash='castle/almenara');await rendered('castle');
   assert.equal(await page.evaluate(()=>!!window.atlasStatus.castle.geometry),true);
   await assertDiagnosticStop(page,'castle','almenara');
   await page.evaluate(()=>location.hash='circo/circo-historica');await rendered('circo');
   assert.equal(await page.evaluate(()=>window.atlasStatus.circo.mode),'historical');
   assert.equal(await page.evaluate(()=>!!window.atlasStatus.castle.geometry),false);
   assert((await page.evaluate(nativeResources)).some(n=>n.endsWith('/circo-context.json')));
   await page.evaluate(()=>location.hash='atlas');await rendered('overview');
   await assertTown(page);
   assert.equal(await page.evaluate(()=>window.atlasStatus.places),atlasPlaceIds.length);
  });
  for(const [name,profile,query] of [['iPhone',phone,'?atlas3d=completo'],['iPad landscape',ipad,'?atlas3d=seguro']]){
   await check(name+' viewport · detailed Atlas renders the selected stop',profile,false,'#castle/almenara',query,async page=>{
    await page.waitForFunction(()=>window.atlasStatus?.ready&&window.atlasStatus?.mode==='3d'&&window.atlasStatus?.selected==='castle'&&window.atlasStatus?.castle?.selected==='almenara'&&window.atlasStatus?.graphics?.triangleCount>0,{},{timeout:240000});
    assert.equal(new URL(page.url()).hash,'#castle/almenara');
    assert.equal(new URL(page.url()).searchParams.get('atlas3d'),new URLSearchParams(query).get('atlas3d'));
    await assertDiagnosticStop(page,'castle','almenara');
    await assertTown(page);
    assert(await page.evaluate(()=>atlasStatus.nativePlaces.includes('castle')));
    if(profile===ipad)assert(await page.evaluate(()=>atlasStatus.streetPlaces.length>0),'safe tablet bounds simultaneous visits');
    assert.equal(await page.evaluate(()=>window.atlasStatus.places),atlasPlaceIds.length);
    assert.equal(await page.evaluate(()=>window.atlasStatus.graphics.mobile),true);
    assert.equal(await page.evaluate(()=>window.atlasStatus.memoryPolicy.maximumBuiltRegions),1);
   });
  }
  await check('Android viewport · progressive 3D draws actual triangles',android,false,'#castle/almenara','?atlas3d=progresivo',async page=>{
   await page.waitForFunction(()=>window.territoryStatus?.ready&&window.territoryStatus?.presentation==='atlas-compatible'&&window.territoryStatus?.stop==='almenara'&&window.territoryStatus?.triangles>0,{},{timeout:240000});
   assert.equal(new URL(page.url()).hash,'#castle/almenara');
   assert(!new URL(page.url()).searchParams.has('vista'));
   await assertDiagnosticStop(page,'castle','almenara');
  });
 }
}finally{await browser.close();}
