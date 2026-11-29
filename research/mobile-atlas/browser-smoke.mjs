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
 const mini={...phone,viewport:{width:375,height:812},screen:{width:375,height:812}};
 await check('iPhone 13 mini · catalogue and mobile geometry without WebGL',mini,true,'#atlas','',async page=>{
  await page.locator('a[data-place="castle"]').waitFor();
  assert.equal(await page.locator('a[data-place]').count(),33);
  await page.locator('a[data-place="castle"]').click();
  await page.locator('#mobile-stops').selectOption('almenara');
  await page.waitForFunction(()=>window.atlasStatus?.graphics?.triangleCount>512&&window.atlasStatus?.stop==='almenara');
  assert.equal(new URL(page.url()).hash,'#castle/almenara');
  assert.equal(await page.locator('canvas:visible').count(),1);
  await page.getByRole('button',{name:'Girar a la derecha'}).click();
  await page.getByRole('button',{name:'Ver el plano'}).click();
  await page.waitForFunction(()=>window.atlasStatus?.mode==='2d');
  await assertDiagnosticStop(page,'castle','almenara');
  const loaded=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname));
  assert(!loaded.some(p=>/vendor\/three|\/territory\.js|\/app\.js|cartography\.json|elevation\.json/.test(p)));
  assert(!loaded.some(p=>p.endsWith('.mesh')&&!p.endsWith('castle.mesh')));
  await page.getByText('Abrir el Atlas 3D detallado',{exact:true}).click();
  await page.waitForFunction(()=>window.atlasStatus?.presentation==='atlas-movil'&&window.atlasStatus.stop==='almenara');
  assert.equal(new URL(page.url()).hash,'#castle/almenara');
 });
 await check('Android · mobile plan preserves historic Circus and optional 3D',android,true,'#circo/circo-historica','?vista=plano',async page=>{
  await page.waitForFunction(()=>window.atlasStatus?.mode==='2d'&&window.atlasStatus.stop==='circo-historica');
  await assertDiagnosticStop(page,'circo','circo-historica');
  await page.getByRole('button',{name:'Ver la maqueta móvil'}).click();
  await page.waitForFunction(()=>window.atlasStatus?.graphics?.triangleCount>512);
  assert(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/circo-historica.mesh'))));
 });
 await check('iPad landscape viewport · fallback preserves historical circus',ipad,true,'#circo/circo-historica','?atlas3d=seguro',async page=>{
  await page.waitForFunction(()=>window.territoryStatus?.ready&&window.territoryStatus?.presentation==='atlas-compatible'&&window.territoryStatus?.mode==='mapa 2D'&&window.territoryStatus?.stop==='circo-historica',{},{timeout:180000});
  const u=new URL(page.url());assert.equal(u.hash,'#circo/circo-historica');assert.equal(u.searchParams.get('vista'),'plano');
  await page.waitForFunction(()=>document.querySelector('#sim-stop')?.value==='circo-historica');
  assert.equal(await page.locator('#sim-stop').inputValue(),'circo-historica');
 });
 // Software rendering is a smoke test, not a device performance benchmark.
 if(process.env.SAGUNTUM_GPU_SMOKE==='1'){
  for(const [name,profile,query] of [['iPhone',phone,'?atlas3d=completo'],['iPad landscape',ipad,'?atlas3d=seguro']]){
   await check(name+' viewport · detailed Atlas renders the selected stop',profile,false,'#castle/almenara',query,async page=>{
    await page.waitForFunction(()=>window.atlasStatus?.ready&&window.atlasStatus?.mode==='3d'&&window.atlasStatus?.selected==='castle'&&window.atlasStatus?.castle?.selected==='almenara'&&window.atlasStatus?.graphics?.triangleCount>0,{},{timeout:240000});
    assert.equal(new URL(page.url()).hash,'#castle/almenara');
    assert.equal(new URL(page.url()).searchParams.get('atlas3d'),new URLSearchParams(query).get('atlas3d'));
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
