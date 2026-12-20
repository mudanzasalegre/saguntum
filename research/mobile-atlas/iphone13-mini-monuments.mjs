// Local browser smoke test, not a physical iPhone or GPU benchmark.
// npm install --no-save playwright && npx playwright install webkit
// python -m http.server 8000 --directory dist
// node research/mobile-atlas/iphone13-mini-monuments.mjs http://127.0.0.1:8000/
import A from 'node:assert/strict';
import {createRequire} from 'node:module';
import {basename,dirname} from 'node:path';
const require=createRequire(import.meta.url);
const {webkit,devices}=require(process.env.SAGUNTUM_PLAYWRIGHT_MODULE||'playwright');
const target=new URL(process.argv[2]||'http://127.0.0.1:8000/');
A.ok(['http:','https:'].includes(target.protocol));
A.equal(target.hash,'','Start from the Atlas home page without a monument hash.');
A.equal(target.search,'','Do not opt into an alternate Atlas rendering mode.');
const p0=devices['iPhone 13 Mini'];
A.ok(p0,'Named iPhone 13 Mini profile is required.');
A.deepEqual(p0.viewport,{width:375,height:629});
(async()=>{
 const override=process.env.SAGUNTUM_WEBKIT_EXECUTABLE;
 const binary=override||webkit.executablePath();
 const b=await webkit.launch({headless:true,...(override?{executablePath:override}:{})});
 const context=await b.newContext({...p0});const page=await context.newPage();const faults=[],consoleErrors=[],navs=[];
 page.setDefaultTimeout(45000);
 page.on('pageerror',e=>faults.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
 page.on('framenavigated',frame=>{if(frame===page.mainFrame())navs.push(frame.url());});
 await page.addInitScript(()=>{
  window.miniProbe={id:crypto.randomUUID?.()??Math.random().toString(36),gl:0,lost:0};
  const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(t,...a){
   const c=get.call(this,t,...a);
   if(/webgl/i.test(t)&&c){this.dataset.qaContext=t;window.miniProbe.gl++;this.addEventListener('webglcontextlost',()=>window.miniProbe.lost++,{once:true});}
   return c;
  };
 });
 const report=tag=>page.evaluate(tag=>({tag,url:location.href,probe:window.miniProbe,viewport:[innerWidth,innerHeight],back:document.querySelector('.sim-atlas')?.textContent?.trim(),atlasCanvas:!!document.querySelector('#world canvas[data-qa-context]'),light:!!document.querySelector('#light-day'),orbit:!!document.querySelector('#rotate-button'),fallback:!document.querySelector('#fallback')?.hidden,territory:window.territoryStatus?.mode,simTriangles:window.territoryStatus?.triangles,atlasMode:window.atlasStatus?.mode,atlasTriangles:window.atlasStatus?.graphics?.triangleCount,selected:window.atlasStatus?.selected,navType:performance.getEntriesByType('navigation')[0]?.type}),tag);
 async function atlas(tag,expected){
  await page.waitForFunction(selected=>{
   const atlas=window.atlasStatus;
   return atlas?.ready&&atlas.mode==='3d'&&atlas.selected===selected&&atlas.graphics?.triangleCount>0
    &&document.querySelector('#world canvas[data-qa-context]')&&document.querySelector('#fallback')?.hidden;
  },expected,{timeout:120000});
  const v=await report(tag);A.equal(v.probe.lost,0);A.equal(v.viewport[0],375);A.ok(v.light&&v.orbit);console.log(JSON.stringify(v));return v;
 }
 try{
  console.log(JSON.stringify({profile:p0,engine:b.version(),revision:basename(dirname(binary))}));
  await page.goto(target.href,{waitUntil:'domcontentloaded'});
  const cold=await atlas('cold','overview');
  await page.locator('#minimap').waitFor({state:'visible'});
  const light=page.locator('#light-day'),orbit=page.locator('#rotate-button');
  await light.tap();A.ok((await light.getAttribute('class')).includes('selected'));
  await orbit.tap();A.equal(await orbit.getAttribute('aria-pressed'),'true');
  await orbit.tap();A.equal(await orbit.getAttribute('aria-pressed'),'false');
  await page.evaluate(()=>location.hash='#theatre/teatro-aditus-oriental');
  const past=page.locator('#theatre-panel button[data-visit-presentation=historical]');
  await past.waitFor({state:'visible',timeout:33000});await past.tap();
  // The same comparison is present in two guide entries.
  const img=page.locator('#theatre-panel img[src$="/preobra-aditus-este-arco-exterior-visores.webp"]').first();
  await img.waitFor({state:'attached',timeout:22000});
  A.deepEqual(await img.evaluate(async e=>{e.closest('details').open=true;e.loading='eager';await e.decode();return[e.naturalWidth,e.naturalHeight];}),[1240,694]);
  A.equal((await atlas('theatre-historical','theatre')).probe.id,cold.probe.id);
  await page.locator('#theatre-panel button[data-visit-presentation=current]').tap();
  await page.waitForFunction(()=>location.hash==='#theatre/teatro-aditus-oriental');
  const next=page.locator('#theatre-panel').getByRole('button',{name:'Siguiente',exact:true});
  if(!(await next.isVisible())){
   const start=page.locator('#theatre-panel').getByRole('button',{name:/Iniciar visita|Empezar/});
   if(await start.isVisible())await start.tap();
  }
  await next.waitFor({state:'visible',timeout:12000});const stopBefore=await page.evaluate(()=>location.hash);await next.tap();await page.waitForFunction(prior=>location.hash!==prior,stopBefore);
  A.equal((await atlas('theatre-next','theatre')).probe.id,cold.probe.id);
  await page.evaluate(()=>location.hash='#atlas');await atlas('atlas-after-theatre','overview');
  await page.evaluate(()=>location.hash='#castle/puerta-san-fernando');
  const castle=page.locator('#castle-panel img[src$="/san-fernando-arco-ladrillo-armas-visores.webp"]');await castle.waitFor({state:'attached',timeout:22000});await atlas('castle','castle');
  const simulator=page.locator('a.simulator-entry').first();await simulator.tap();
  await page.locator('.sim-atlas').waitFor({state:'visible',timeout:35000});
  await page.waitForFunction(()=>document.querySelector('canvas[data-qa-context]')&&document.documentElement.classList.contains('territorial')&&window.territoryStatus?.ready&&window.territoryStatus?.triangles>0&&window.territoryStatus?.mode!=='mapa 2D',{},{timeout:120000});
  const sim=await report('simulator');A.ok(sim.simTriangles>0&&sim.probe.lost===0);console.log(JSON.stringify(sim));
  await page.getByRole('link',{name:'Volver al Atlas',exact:true}).tap();
  const end=await atlas('atlas-after-simulator','overview');A.notEqual(end.probe.id,cold.probe.id);
  A.deepEqual(faults,[]);console.log(JSON.stringify({faults,consoleErrors,navs}));
 }catch(error){console.log(JSON.stringify(await report('failure')));console.log(JSON.stringify({faults,consoleErrors,navs}));if(process.env.SAGUNTUM_SMOKE_FAILURE_PNG)await page.screenshot({path:process.env.SAGUNTUM_SMOKE_FAILURE_PNG}).catch(()=>{});throw error}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});


