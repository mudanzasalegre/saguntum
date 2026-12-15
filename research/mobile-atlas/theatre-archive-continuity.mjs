import a from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
const require=createRequire(import.meta.url);
const {webkit,chromium,devices}=require(process.env.SAGUNTUM_PLAYWRIGHT_MODULE||'playwright');
const plan=process.argv.includes('--plan'),root=new URL(process.argv[2]||'http://127.0.0.1:8000/index.html');
a.ok(['localhost','127.0.0.1','[::1]'].includes(root.hostname),'Use a locally served dist');
const engine=plan?chromium:webkit;
const exe=plan?process.env.SAGUNTUM_CHROMIUM_EXECUTABLE:process.env.SAGUNTUM_WEBKIT_EXECUTABLE;
const b=await engine.launch({headless:true,...(exe?{executablePath:exe}:{})});
const file='preobra-orchestra-borde-curvo-visores.webp',second='preobra-escalera-tablero-visores.webp';
async function run(at,mobile){
 const page=await b.newPage(mobile?devices['iPhone 13 Mini']:{viewport:{width:1080,height:840}}),fail=[],http=[];
 page.setDefaultTimeout(75000);page.on('pageerror',e=>fail.push(String(e)));
 page.on('response',x=>{const u=new URL(x.url());if(u.origin===root.origin&&x.status()>=400&&!u.pathname.endsWith('favicon.ico'))http.push([x.status(),u.pathname]);});
 const scope=page.locator(at?'#theatre-panel':'#sim-theatre-photos'),route=at?'theatre':'simulador/theatre';
 const earlier=page.locator(at?'#theatre-panel button[data-visit-presentation=historical]':'#sim-theatre-earlier');
 const current=page.locator(at?'#theatre-panel button[data-visit-presentation=current]':'#sim-theatre-current');
 const state=()=>page.evaluate(at=>{const s=at?window.atlasStatus:window.territoryStatus;return {stop:(at?s?.theatre?.selected:s?.stop)||null,view:(at?s?.theatre?.historicalView:s?.theatreDetail)||null,hash:location.hash};},at);
 const when=era=>page.waitForFunction(([at,plan,era])=>{
  const s=at?window.atlasStatus:window.territoryStatus;
  return s?.selected==='theatre'&&(at?s.theatre?.presentationMode===era&&(plan||(s.ready&&s.mode==='3d'&&s.graphics?.triangleCount>0)):s.theatreEra===era&&(plan||(s.ready&&s.mode!=='mapa 2D'&&s.triangles>0)));
 },[at,plan,era],{timeout:100000});
 const photo=name=>scope.locator('[data-theatre-archive-result] img[src$="/'+name+'"]');
 const press=async (control)=>control.evaluate(el=>el.click());
 await page.addInitScript(()=>{window.lossProbe=0;addEventListener('webglcontextlost',()=>window.lossProbe++,true);});
 try{
  const open=async stop=>{const u=new URL(root);if(plan)u.searchParams.set('vista','plano');u.hash=route+'/'+stop;
    await page.goto(u.href,{waitUntil:'domcontentloaded'});
    if(plan)await page.evaluate(()=>document.querySelector('#fallback-dismiss')?.click());
    await when('current');
  };
  await open('teatro-orchestra');
  const actual=await state();
  if(!plan||!at)a.equal(actual.stop,'teatro-orchestra');
  a.equal(await photo(file).count(),0);
  await press(earlier);await when('historical');
  const sel=scope.locator('[data-theatre-archive-select]');
  await sel.waitFor({state:'attached'});
  a.equal(await sel.inputValue(),'teatro-orchestra');
  const image=photo(file);a.equal(await image.count(),1);
  a.equal(await image.evaluate(e=>e.closest('details').open),false);
  a.deepEqual(await image.evaluate(async e=>{e.closest('details').open=true;e.loading='eager';await e.decode();return [e.naturalWidth,e.naturalHeight];}),[1200,760]);
  const old=await state();a.notEqual(old.stop,'teatro-orchestra');
  await sel.selectOption('teatro-proscaenium');a.equal(await photo(second).count(),1);
  a.deepEqual(await state(),old);
  if(at){
   const tabs=scope.locator('[data-castle-tab]');
   await press(tabs.filter({hasText:'Cronología'}));
   await press(tabs.filter({hasText:'Recorrido'}));
   a.equal(await sel.inputValue(),'teatro-proscaenium');
  }
  await press(current);await when('current');
  a.equal(await sel.count(),0);a.equal(await photo(second).count(),0);
  const resumed=await state();a.equal(resumed.stop,actual.stop);
  a.equal(await page.evaluate(()=>document.documentElement.scrollWidth),page.viewportSize().width);
  a.equal(await page.evaluate(()=>window.lossProbe),0);
  if(plan){
   await open('teatro-vivo');await press(earlier);await when('historical');
   a.equal(await sel.inputValue(),'');a.equal(await scope.locator('[data-theatre-archive-result] img').count(),0);
  }
  a.deepEqual(fail,[]);a.deepEqual(http,[]);
  console.log(at?'Atlas':'Simulador',page.viewportSize().width,plan?'plano':'WebKit 3D','zona recuperada, cambio de álbum sin mover escena y retorno a Actual');
 }finally{await page.close();}
}
try{await Promise.all([true,false].flatMap(at=>(plan?[true,false]:[true]).map(m=>run(at,m))));}finally{await b.close();}
