// Check the shipping mobile Atlas in a fresh phone session without a 3D context.
import assert from 'node:assert/strict';
import {chromium,devices} from 'playwright';
import {atlasPlaceIds} from '../../dist/js/atlas-order.js';
const base=process.argv[2]||'http://127.0.0.1:8000/';
const browser=await chromium.launch();
try{
 const context=await browser.newContext({...devices['iPhone 13'],screen:{width:375,height:812},viewport:{width:375,height:812}});
 await context.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  window.gpuRequests=0;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
   if(type!=='2d'){window.gpuRequests++;return null;}
   return original.call(this,type,...args);
  };
 });
 const page=await context.newPage(),errors=[],requests=[];
 page.on('pageerror',err=>errors.push(err.message));page.on('request',r=>requests.push(new URL(r.url()).pathname));
 await page.goto(base+'?vista=ligera#atlas');
 await page.locator('[data-place]').first().waitFor();
 const ids=await page.locator('[data-place]').evaluateAll(nodes=>nodes.map(n=>n.dataset.place));assert.deepEqual(ids,atlasPlaceIds);
 assert(!requests.some(path=>path.endsWith('.mesh')));
 let stops=0,maxTriangles=0;
 for(const id of ids){
  await page.locator('[data-place="'+id+'"]').click();
  await page.waitForFunction(id=>window.atlasStatus?.selected===id&&window.atlasStatus.mode==='3d',id);
  const triangles=await page.evaluate(()=>window.atlasStatus.graphics.triangleCount);
  assert(triangles>=512&&triangles<=1562);maxTriangles=Math.max(maxTriangles,triangles);
  stops+=await page.locator('#mobile-stops option').count()-1;
  await page.getByRole('link',{name:'‹ Todos los lugares'}).click();
 }
 const expectedStops=await page.evaluate(async()=>{
  const places=await (await fetch('./assets/mobile/places.json')).json();
  const guides=await Promise.all(places.map(async p=>(await fetch('./'+p.guide)).json()));
  return guides.reduce((n,g)=>n+g.stops.length,0);
 });
 assert.equal(stops,expectedStops);assert.equal(await page.evaluate(()=>window.gpuRequests),0);
 assert(!requests.some(p=>p.includes('/vendor/three')||p.endsWith('/app.js')||p.endsWith('/territory.js')));
 await page.goto(base+'?vista=ligera#castle/puerta-almenara');
 await page.waitForFunction(()=>window.atlasStatus?.mode==='3d'&&window.atlasStatus.stop==='puerta-almenara');
 const pixels=()=>page.locator('canvas').evaluate(c=>c.toDataURL());
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const before=await pixels();await page.getByRole('button',{name:'Girar a la derecha'}).click();
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 assert.notEqual(await pixels(),before);
 const roomImages=[];
 for(const [stop,room] of [['plenos','salon'],['presidencia','salon'],['zaguan','zaguan']]){
  await page.evaluate(stop=>{location.hash='ayuntamiento/'+stop;},stop);
  await page.waitForFunction(stop=>window.atlasStatus?.mode==='3d'&&window.atlasStatus.stop===stop,stop);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert((await page.locator('.model-stage img').getAttribute('src')).endsWith('-'+room+'.webp'));
  assert(await page.locator('.model-stage canvas').isVisible());
  assert((await page.evaluate(()=>window.atlasStatus.graphics.triangleCount))<=4000);
  roomImages.push(await pixels());
 }
 assert.equal(new Set(roomImages).size,roomImages.length);assert.deepEqual(errors,[]);
 // A slow mesh must not close a gallery or move the reader to a new node.
 // Defer this request until both the archive and the stop gallery are open.
 let releaseMesh;
 const gate=new Promise(resolve=>{releaseMesh=resolve;});
 await page.route('**/theatre.mesh',async route=>{await gate;await route.continue();});
 await page.goto(base+'?vista=ligera#theatre/teatro-conjunto',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.atlasStatus?.mode==='cargando'&&window.atlasStatus.stop==='teatro-conjunto');
 const gallery=page.locator('details.visit-photo-collection').first();
 await gallery.locator('summary').tap();
 const snapshot=await gallery.elementHandle();
 const archive=page.locator('details[data-mobile-theatre-archive]');
 await archive.locator('summary').tap();
 await archive.locator('img[src*="pre-reform-plan"]').waitFor();
 releaseMesh();
 await page.waitForFunction(()=>window.atlasStatus?.mode==='3d'&&window.atlasStatus.stop==='teatro-conjunto');
 assert.equal(await snapshot.evaluate(el=>el.isConnected&&el.open),true,'gallery stays open after mesh download');
 assert.equal(await archive.evaluate(el=>el.open),true);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({places:ids.length,stops,maxTriangles,gpuRequests:0,errors,rotationChangesPixels:true}));
}finally{await browser.close();}
