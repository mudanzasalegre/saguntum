import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Serve dist locally. PLAYWRIGHT_MODULE and PLAYWRIGHT_WEBKIT can point
// to the module and browser executable used by a preview environment.
const base=new URL(process.argv[2]||'http://127.0.0.1:8000/');
assert(['127.0.0.1','localhost','[::1]'].includes(base.hostname),'Serve the checkout locally');
const spec=process.env.PLAYWRIGHT_MODULE;
const {webkit}=await import(spec?(spec.startsWith('/')?pathToFileURL(resolve(spec)).href:spec):'playwright');
const executablePath=process.env.PLAYWRIGHT_WEBKIT;
const route=hash=>{const u=new URL('index.html',base);u.searchParams.set('vista','plano');u.hash=hash;return u.href;};
const files=['castillo-cerro-molinos-1795.webp','castillo-desde-palancia-laborde.webp'];
const expected=[[1240,852],[1240,830]];
const b=await webkit.launch(executablePath?{executablePath}:{});
try {
 for(const which of ['Atlas','Simulador'])for(const width of [390,950]){
  const atlas=which==='Atlas', host=atlas?'#castle-panel':'#sim-theatre-photos';
  const page=await b.newPage({viewport:{width,height:840},deviceScaleFactor:1});
  const errors=[],requested=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(files.some(f=>req.url().endsWith(f)))requested.push(req.url());});
  await page.goto(route(atlas?'castle':'simulador/castle'),{waitUntil:'domcontentloaded'});
  const scope=page.locator(host);
  const album=scope.locator('details.visit-photo-collection');
  const cover=album.getByText('Vistas y grabados del Castillo',{exact:true});
  await cover.waitFor({state:'visible',timeout:45000});
  if(atlas)await page.waitForFunction(()=>window.atlasStatus?.mode==='2d',{}, {timeout:30000});
  await page.evaluate(()=>{const e=document.getElementById('fallback-dismiss');if(e?.checkVisibility())e.click();});
  assert.equal(await album.count(),1);
  assert.equal(await album.getAttribute('open'),null);
  assert.deepEqual(requested,[],'The new images must not load before the album opens');
  const noStop=async()=>atlas?scope.locator('.castle-stats >div:nth-child(3) strong').innerText():page.evaluate(()=>window.territoryStatus.stop);
  const state0=atlas?'0/25':null;
  assert.equal(await noStop(),state0);
  const hash=await page.evaluate(()=>location.hash);
  await album.locator('summary').evaluate(e=>e.click());
  assert.equal(await album.getByRole('heading',{name:'Grabados de archivo'}).count(),1);
  for(const [i,file] of files.entries()){
   const img=album.locator('img[src$="/'+file+'"]');
   assert.equal(await img.count(),1);
   const dim=await img.evaluate(async e=>{e.loading='eager';await e.decode();return [e.naturalWidth,e.naturalHeight];});
   assert.deepEqual(dim,expected[i]);
   const caption=img.locator('../..').locator('figcaption');
   assert.equal(await caption.locator('a[href^="https://bivaldi.gva.es/es/catalogo_imagenes/"]').count(),1);
   assert.equal(await caption.locator('a[href="https://creativecommons.org/publicdomain/mark/1.0/"]').count(),1);
  }
  assert.equal(await page.evaluate(()=>location.hash),hash);
  assert.equal(await noStop(),state0);
  const start=atlas?'#castle-panel [data-castle-start]':'#sim-next';
  const next=atlas?'#castle-panel .castle-current button.small[data-castle-next]':'#sim-next';
  await page.locator(start).evaluate(e=>e.click());
  if(atlas)await scope.locator('.castle-current').waitFor({state:'visible'});
  else assert.equal(await page.evaluate(()=>window.territoryStatus.stop),'conjunto');
  assert.equal(await album.count(),1);
  assert.equal(await album.locator('img[src$="/'+files[0]+'"]').count(),1);
  await page.locator(next).evaluate(e=>e.click());
  await page.locator(host+' img[src$="/'+files[0]+'"]').waitFor({state:'detached',timeout:15000});
  assert.deepEqual(errors,[]);
  console.log(which,width,'grabados acreditados en vista general y primera parada; no aparecen en la segunda.');
  await page.close();
 }
} finally { await b.close(); }
