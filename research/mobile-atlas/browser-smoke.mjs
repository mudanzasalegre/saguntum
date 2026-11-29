// Browser integration checks. Requires an installed Playwright package and Chromium:
// npm install --no-save playwright && npx playwright install chromium
// node research/mobile-atlas/browser-smoke.mjs [base-url]
// Start the static server first: python -m http.server 8000 --directory dist
import assert from 'node:assert/strict';
import {chromium,devices} from 'playwright';
const base=process.argv[2]||'http://127.0.0.1:8000/';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function assertDiagnosticStop(page,place,stop){
 const diagnostic=await page.evaluate(async()=>(await import('./js/atlas-diagnostic.js')).atlasDiagnostic());
 assert.equal(diagnostic.place,place);
 assert.equal(diagnostic.stop,stop);
}
async function check(label,options,blockGPU,hash,query,expect){
 const context=await browser.newContext(options);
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
 await check('iPhone viewport · blocked GPU falls back without losing castle stop',phone,true,'#castle/almenara','',async page=>{
  await page.waitForFunction(()=>window.territoryStatus?.ready&&window.territoryStatus?.presentation==='atlas-compatible'&&window.territoryStatus?.mode==='mapa 2D'&&window.territoryStatus?.stop==='almenara',{},{timeout:180000});
  const u=new URL(page.url());assert.equal(u.hash,'#castle/almenara');assert.equal(u.searchParams.get('atlas3d'),'progresivo');assert.equal(u.searchParams.get('vista'),'plano');
  assert.equal(await page.locator('#sim-stop').inputValue(),'almenara');
  const guide=new URL(await page.locator('#sim-visit').getAttribute('href'));assert.equal(guide.hash,'#castle/almenara');assert.equal(guide.searchParams.get('vista'),'plano');assert(!guide.searchParams.has('atlas3d'));
  assert.equal(await page.locator('.sim-top h1').textContent(),'Atlas 3D compatible');
 });
 await check('Android viewport · explicit Atlas 2D remains native',android,true,'#circo/circo-historica','?vista=plano',async page=>{
  await page.waitForFunction(()=>window.atlasStatus?.mode==='2d'&&window.atlasStatus?.selected==='circo'&&window.atlasStatus?.circo?.selected==='circo-historica',{},{timeout:180000});
  assert.equal(new URL(page.url()).hash,'#circo/circo-historica');
  assert.equal(await page.locator('#atlas-streamed-3d').count(),1);
  await assertDiagnosticStop(page,'circo','circo-historica');
 });
 await check('iPad landscape viewport · fallback preserves historical circus',ipad,true,'#circo/circo-historica','?atlas3d=seguro',async page=>{
  await page.waitForFunction(()=>window.territoryStatus?.ready&&window.territoryStatus?.presentation==='atlas-compatible'&&window.territoryStatus?.mode==='mapa 2D'&&window.territoryStatus?.stop==='circo-historica',{},{timeout:180000});
  const u=new URL(page.url());assert.equal(u.hash,'#circo/circo-historica');assert.equal(u.searchParams.get('vista'),'plano');
  assert.equal(await page.locator('#sim-stop').inputValue(),'circo-historica');
 });
 // Software rendering is a smoke test, not a device performance benchmark.
 if(process.env.SAGUNTUM_GPU_SMOKE==='1'){
  for(const [name,profile,query] of [['iPhone',phone,''],['iPad landscape',ipad,'?atlas3d=seguro']]){
   await check(name+' viewport · detailed Atlas renders the selected stop',profile,false,'#castle/almenara',query,async page=>{
    await page.waitForFunction(()=>window.atlasStatus?.ready&&window.atlasStatus?.mode==='3d'&&window.atlasStatus?.selected==='castle'&&window.atlasStatus?.castle?.selected==='almenara'&&window.atlasStatus?.graphics?.triangleCount>0,{},{timeout:240000});
    assert.equal(new URL(page.url()).hash,'#castle/almenara');
    assert.equal(new URL(page.url()).searchParams.get('atlas3d'),query?'seguro':null);
    await assertDiagnosticStop(page,'castle','almenara');
    assert.equal(await page.evaluate(()=>window.atlasStatus.places),33);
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
