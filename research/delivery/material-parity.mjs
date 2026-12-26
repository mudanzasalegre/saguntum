// Compare the WebGL framebuffer twice at a fixed instant. The test only
// instruments a local copy. No debug hooks ship with the published viewer.
import {chromium,devices} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const script=await fs.readFile('dist/js/territory.js','utf8');
const preset=process.argv[2]||'desktop';
const routes=process.argv.slice(3);
if(!routes.length)routes.push('plaza-mayor','santa-maria/santa-maria-capillas','juderia','calvario');
const browser=await chromium.launch({args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});
try {
 for(const visit of routes){
  const ctx=await browser.newContext({...preset==='mobile'?devices['iPhone 13']:{viewport:{width:1600,height:900}},serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const code=script.replace('await buildings.ready;', 'window.drawTest={renderer,scene,camera,heritage,render};await buildings.ready;');
  await page.route(/127\.0\.0\.1:8000\/js\/territory\.js(\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:code}));
  await page.goto('http://127.0.0.1:8000/?assets=vps&modules=packed#simulador/'+visit,{waitUntil:'domcontentloaded'});
  const id=visit.split('/')[0],key=({['santa-maria']:'plaza-mayor',diana:'berenguer'})[id]||id;
  await page.waitForFunction(key=>{
   const s=window.territoryStatus,b=s?.heritage?.blender?.[key];
   return window.drawTest&&s.ready&&s.heritage?.loaded?.includes(key)&&!s.pending&&!s.heritage.loading&&(!b||b.phase==='ready'&&b.textures===b.expectedTextures);
  },key,{timeout:100000});
  await page.waitForTimeout(1000);
  const r=await page.evaluate(()=>{
   const {renderer,scene,camera,heritage,render}=window.drawTest;
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   const before=new Map();
   heritage.group.traverse(o=>{if(o.isMesh)before.set(o,o.material);});
   function take(){
    renderer.info.reset();
    render(scene,camera,window.territoryStatus.graphics.contact,window.territoryStatus.quality,heritage.stats.loaded,0);
    const screen=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,screen);
    return {screen,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,
     unique:new Set([...before.keys()].map(o=>o.material)).size};
   }
   // Finish any scheduled shadow refresh before measuring the two draws.
   // Don't count a once-only depth pass in just the first sample.
   take();
   const a=take(),b=heritage.draw(take);
   let count=0,max=0,error=0,ink=0;
   for(let i=0;i<a.screen.length;i+=4){
    let delta=0;
    for(let k=0;k<3;k++){
     const v=Math.abs(a.screen[i+k]-b.screen[i+k]);
     if(v>delta)delta=v;
    }
    if(delta>max)max=delta;
    if(delta>0)count++;
    if(delta>4)error++;
    if(a.screen[i]>5)ink++;
   }
   return {materials:[a.unique,b.unique],triangles:[a.triangles,b.triangles],calls:[a.calls,b.calls],pixels:w*h,ink,
    changed:count,significant:error,max,glError:gl.getError(),restored:[...before.entries()].every(([o,m])=>o.material===m)};
  });
  console.log(visit,JSON.stringify(r));
  assert.equal(r.glError,0);
  assert(r.restored&&r.ink>r.pixels*.04);
  assert.equal(r.triangles[0],r.triangles[1]);
  assert.deepEqual(errors,[]);
  assert.equal(r.changed,0);
  await ctx.close();
 }
}finally{await browser.close()}
