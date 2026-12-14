// Diagnostic for the local Saguntum checkout, not a physical-device certification.
// Usage: node research/mobile-atlas/theatre-webgl-composite.mjs http://127.0.0.1:8000/index.html webkit-mini ./captures
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require=createRequire(import.meta.url);
const {webkit,chromium,devices}=require(process.env.SAGUNTUM_PLAYWRIGHT_MODULE||'playwright');
const root=new URL(process.argv[2]||'http://127.0.0.1:8000/index.html');
assert.ok(['127.0.0.1','localhost','[::1]'].includes(root.hostname),'Serve the checkout locally.');
assert.equal(root.search,'');assert.equal(root.hash,'');
const name=process.argv[3]||'webkit-mini';
assert.ok(['webkit-mini','webkit-desktop','chromium-mini'].includes(name));
const out=process.argv[4]||'theatre-webgl-output';
const experiment=process.env.SAGUNTUM_COMPOSITOR_VARIANT||'auto';
assert.ok(['auto','eco','high','layer','reattach','repaint','preserve'].includes(experiment));
await mkdir(out,{recursive:true});
const mini=name.endsWith('-mini'), wk=name.startsWith('webkit');
const engine=wk?webkit:chromium, executablePath=wk?process.env.SAGUNTUM_WEBKIT_EXECUTABLE:process.env.SAGUNTUM_CHROMIUM_EXECUTABLE;
const browser=await engine.launch({headless:true,...(executablePath?{executablePath}:{}),...(wk?{}:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})});
const page=await browser.newPage(mini?{...devices['iPhone 13 Mini']}:{viewport:{width:1140,height:800}});
const err=[];
page.on('pageerror',e=>err.push(String(e)));
const output=(stage)=>join(out,name+(experiment==='auto'?'':'-'+experiment)+'-'+stage);
await page.addInitScript(mode=>{
 if(mode==='eco'||mode==='high')localStorage.setItem('saguntum.atlas.resolution.v1',mode);
 const original=HTMLCanvasElement.prototype.getContext;
 const raf=window.requestAnimationFrame.bind(window);
 const contexts=new Map(), renderedSize=new WeakMap();
 let armed=null;
 let last=null;
 const widths=[.14,.27,.39,.50,.66,.82,.93], heights=[.26,.33,.40,.48,.56,.64,.73];
 const coordinates=widths.flatMap(x=>heights.map(y=>[x,y]));
 HTMLCanvasElement.prototype.getContext=function(type,...args){
  const gl=original.call(this,type,...(/^webgl/.test(type)&&mode==='preserve'?[{...args[0],preserveDrawingBuffer:true}]:args));
  if(/^webgl/.test(type)&&gl&&!contexts.has(this)) contexts.set(this,gl);
  return gl;
 };
 window.qaNextFrame=()=>new Promise(resolve=>{armed=resolve;});
 window.qaLatest=()=>last;
 window.requestAnimationFrame=callback=>raf(now=>{
  callback(now);
  if(mode==='reattach'||mode==='repaint'){
   const canvas=document.querySelector('#world canvas'),gl=contexts.get(canvas);
   if(gl){
    const previous=renderedSize.get(canvas),size=gl.drawingBufferWidth+'x'+gl.drawingBufferHeight;
    if(previous&&previous!==size){
     if(mode==='reattach'){
      const parent=canvas.parentNode,next=canvas.nextSibling;
      canvas.remove();parent.insertBefore(canvas,next);
     }else{
      const prior=canvas.style.display;
      canvas.style.display='none';void canvas.offsetWidth;canvas.style.display=prior;
     }
    }
    renderedSize.set(canvas,size);
   }
  }
  if(!armed||!window.atlasStatus?.ready||!window.atlasStatus.graphics?.triangleCount)return;
  const canvas=document.querySelector('#world canvas'),gl=contexts.get(canvas);
  if(!gl||gl.isContextLost()||gl.getParameter(gl.FRAMEBUFFER_BINDING)!==null)return;
  const size=[gl.drawingBufferWidth,gl.drawingBufferHeight],pixel=new Uint8Array(4),samples=[];
  for(const [x,y] of coordinates){
   gl.readPixels(Math.floor(x*(size[0]-1)),Math.floor((1-y)*(size[1]-1)),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   samples.push([...pixel]);
  }
  const thumb=document.createElement('canvas');thumb.width=256;thumb.height=Math.round(256*size[1]/size[0]);
  thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);
  const css=getComputedStyle(canvas);
  last={size,samples,coordinates,thumb:thumb.toDataURL('image/png'),context:gl.getContextAttributes(),triangles:window.atlasStatus.graphics.triangleCount,
    canvas:{css:[css.display,css.visibility,css.opacity,css.zIndex],bounds:canvas.getBoundingClientRect().toJSON()},
    atCenter:document.elementFromPoint(innerWidth*.51,innerHeight*.51)?.className??null,
    view:window.atlasStatus.theatre?.selected??null};
  const resolve=armed;armed=null;resolve(last);
 });
},experiment);
async function capture(stage){
 const r=await page.evaluate(()=>Promise.race([window.qaNextFrame(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('No matching Atlas frame')),12000))]));
 const {thumb,...data}=r;
 assert.ok(r.samples.length===49&&r.triangles>0);
 data.distinct=new Set(r.samples.map(p=>p.join(','))).size;
 await writeFile(output(stage+'-buffer.png'),Buffer.from(thumb.split(',').at(-1),'base64'));
 await page.screenshot({path:output(stage+'-page.png'),timeout:22000,animations:'disabled'});
 await writeFile(output(stage+'.json'),JSON.stringify(data,null,2));
 console.log(JSON.stringify({profile:name,stage,triangles:r.triangles,colors:data.distinct,alphaZero:r.samples.filter(p=>p[3]===0).length,size:r.size,view:r.view,atCenter:r.atCenter}));
}
try{
 await page.goto(root.href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.atlasStatus?.ready&&atlasStatus.mode==='3d'&&atlasStatus.graphics?.triangleCount>0,undefined,{timeout:100000});
 await capture('home');
 await page.evaluate(()=>location.hash='#theatre/teatro-frons-scaenae');
 await page.waitForFunction(()=>window.atlasStatus?.theatre?.selected==='teatro-frons-scaenae',undefined,{timeout:45000});
 await page.locator('#light-day').click();
 await page.locator('#editorial-hide').click();
 await page.waitForFunction(()=>document.body.classList.contains('editorial-collapsed')&&atlasStatus?.graphics?.triangleCount>0);
 // Leave the native camera tween to settle before comparing rendered pixels.
 await page.waitForTimeout(1700);
 await capture('theatre');
 if(experiment==='layer'){
  await page.evaluate(()=>{const canvas=document.querySelector('#world canvas');canvas.style.transform='translateZ(0)';});
  await page.waitForTimeout(800);
  await capture('layer');
 }
 await page.close();
 const control=await browser.newPage(mini?{...devices['iPhone 13 Mini']}:{viewport:{width:1140,height:800}});
 const markup='<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#13404a}</style><canvas id="compositor-check" width="300" height="180" style="position:fixed;inset:30px auto auto 15px;width:300px;height:180px"></canvas>';
 await control.goto('data:text/html,'+encodeURIComponent(markup),{waitUntil:'domcontentloaded'});
 await control.evaluate(()=>{
  const canvas=document.querySelector('#compositor-check'),gl=canvas.getContext('webgl2',{alpha:false,preserveDrawingBuffer:false});
  if(!gl)throw Error('Control WebGL2 context unavailable');
  const sample=new Uint8Array(4);
  function paint(){
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.disable(gl.SCISSOR_TEST);
   gl.clearColor(.8,.08,.22,1);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.enable(gl.SCISSOR_TEST);gl.scissor(gl.drawingBufferWidth/2,0,gl.drawingBufferWidth/2,gl.drawingBufferHeight);
   gl.clearColor(.08,.75,.19,1);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.readPixels(20,30,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);window.controlWebglPixel=[...sample];
   requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
 });
 const samples={};
 for(const [stage,factor] of [['fixed',1],['doubled',2],['reset',1]]){
  await control.evaluate(n=>{
   const c=document.querySelector('#compositor-check');c.width=300*n;c.height=180*n;window.controlWebglPixel=null;
  },factor);
  await control.waitForFunction(()=>window.controlWebglPixel?.[0]>180);
  const px=await control.evaluate(()=>window.controlWebglPixel);
  assert.equal(px[3],255);assert.ok(px[0]>180&&px[1]<40);samples[stage]=px;
  await control.screenshot({path:output('control-'+stage+'.png'),timeout:22000,animations:'disabled'});
 }
 await writeFile(output('summary.json'),JSON.stringify({name,engine:browser.version(),experiment,control:samples,errors:err},null,2));
 console.log(JSON.stringify({profile:name,engine:browser.version(),experiment,control:samples,errors:err}));
 assert.deepEqual(err,[]);
}finally {await browser.close();}
