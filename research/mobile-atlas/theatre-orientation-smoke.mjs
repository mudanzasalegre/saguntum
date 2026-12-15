import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const require=createRequire(import.meta.url);
const {webkit,devices}=require(process.env.SAGUNTUM_PLAYWRIGHT_MODULE||'playwright');
const device=devices['iPhone 13 Mini'];
const base=new URL(process.argv[2]||'http://127.0.0.1:8000/index.html');
assert.ok(['localhost','127.0.0.1','[::1]'].includes(base.hostname),'Serve the worktree on loopback; do not test against the public site.');
assert.equal(base.search,'');
const captures=process.argv[3];
if(captures)await mkdir(captures,{recursive:true});
const browser=await webkit.launch({headless:true,...(process.env.SAGUNTUM_WEBKIT_EXECUTABLE?{executablePath:process.env.SAGUNTUM_WEBKIT_EXECUTABLE}:{})});
const stop='teatro-frons-scaenae';
async function probe(atlas){
 const page=await browser.newPage(device),tag=atlas?'atlas':'sim',errors=[],failed=[];
 page.on('pageerror',error=>errors.push(String(error)));
 page.on('response',response=>{const url=new URL(response.url());if(url.origin===base.origin&&!url.pathname.endsWith('/favicon.ico')&&response.status()>=400)failed.push([response.status(),url.pathname]);});
 await page.addInitScript(()=>{
  window.rotationProbe={lost:0,restored:0};
  addEventListener('webglcontextlost',()=>window.rotationProbe.lost++,true);
  addEventListener('webglcontextrestored',()=>window.rotationProbe.restored++,true);
 });
 const url=new URL(base);url.hash=(atlas?'theatre':'simulador/theatre')+'/'+stop;
 const change=atlas?'#theatre-panel button[data-visit-presentation=historical]':'#sim-theatre-earlier';
 const restore=atlas?'#theatre-panel button[data-visit-presentation=current]':'#sim-theatre-current';
 const press=async selector=>page.locator(selector).evaluate(node=>node.click());
 const ready=era=>page.waitForFunction(([a,m])=>{
  const s=a?window.atlasStatus:window.territoryStatus;
  return s?.selected==='theatre'&&s.ready&&(a?s.theatre?.presentationMode===m&&s.mode==='3d'&&s.graphics?.triangleCount>0:s.theatreEra===m&&s.mode!=='mapa 2D'&&s.triangles>0);
 },[atlas,era],{timeout:80000});
 async function sample(label,era,width){
  await ready(era);
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  const measured=await page.evaluate(a=>{
   const s=a?window.atlasStatus:window.territoryStatus;
   const canvases=Array.from(document.querySelectorAll('canvas')).map(c=>{const b=c.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height),c.width,c.height];});
   return {mode:s.mode,width:innerWidth,scroll:document.documentElement.scrollWidth,...window.rotationProbe,canvases};
  },atlas);
  assert.equal(measured.width,width);
  assert.equal(measured.scroll,width);
  assert.equal(measured.lost,0);
  assert.ok(measured.canvases.some(c=>c[0]>=width-4&&c[2]>80),JSON.stringify(measured));
  if(captures)await page.screenshot({path:join(captures,tag+'-'+label+'.png'),timeout:15000,scale:'css'});
  console.log(JSON.stringify({tag,label,...measured}));
 }
 try{
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await ready('current');
  if(atlas)await press('#editorial-hide');
  await sample('portrait-current','current',device.viewport.width);
  await press(change);
  await sample('portrait-historical','historical',device.viewport.width);
  await page.setViewportSize({width:device.viewport.height,height:device.viewport.width});
  if(!atlas)await press('#sim-hide-ui');
  await sample('landscape-historical','historical',device.viewport.height);
  await page.setViewportSize(device.viewport);
  await sample('restored-historical','historical',device.viewport.width);
  if(!atlas){
   await press('#sim-show-ui');
   assert.equal(await page.locator('#sim-location').isVisible(),true);
  }
  await press(restore);
  if(!atlas)await press('#sim-hide-ui');
  await sample('restored-current','current',device.viewport.width);
  assert.equal(await page.evaluate(a=>a?window.atlasStatus?.theatre?.selected:window.territoryStatus?.stop,atlas),stop);
  assert.deepEqual(errors,[]);
  assert.deepEqual(failed,[]);
 }finally{await page.close();}
}
try{const results=await Promise.allSettled([probe(true),probe(false)]);const rejected=results.flatMap(x=>x.status==='rejected'?[x.reason]:[]);if(rejected.length)throw new AggregateError(rejected,'Theatre orientation checks failed');}
finally{await browser.close();}
