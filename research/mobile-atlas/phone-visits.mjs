// Check the shipping mobile Atlas in a fresh phone session without a 3D context.
import assert from 'node:assert/strict';
import {chromium,devices} from 'playwright';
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
 await page.goto(base+'#atlas');
 await page.locator('[data-place]').first().waitFor();
 const ids=await page.locator('[data-place]').evaluateAll(nodes=>nodes.map(n=>n.dataset.place));assert.equal(ids.length,33);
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
 assert.equal(stops,543);assert.equal(await page.evaluate(()=>window.gpuRequests),0);
 assert(!requests.some(p=>p.includes('/vendor/three')||p.endsWith('/app.js')||p.endsWith('/territory.js')));
 // Model a process restart on a previously requested heavy URL.
 await page.evaluate(()=>sessionStorage.setItem('saguntum-phone-explicit-render-v57',JSON.stringify({mode:'completo',time:Date.now()})));
 await page.goto(base+'?atlas3d=completo#castle/almenara');
 await page.waitForFunction(()=>window.atlasStatus?.mode==='3d'&&window.atlasStatus.stop==='almenara');
 assert.equal(new URL(page.url()).searchParams.get('vista'),'movil');
 const pixels=()=>page.locator('canvas').evaluate(c=>c.toDataURL());
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const before=await pixels();await page.getByRole('button',{name:'Girar a la derecha'}).click();
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 assert.notEqual(await pixels(),before);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({places:ids.length,stops,maxTriangles,gpuRequests:0,errors,rotationChangesPixels:true,interruptedReturn:'castle/almenara'}));
}finally{await browser.close();}
