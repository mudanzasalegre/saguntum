// Browser performance and failover probes using the public viewer UI.
// Start dist at 127.0.0.1:8000, or pass --base=https://yourSite/.
// All traces stay on the test machine. No URLs, cookies or headers are saved.
import {chromium,devices} from 'playwright';
import fs from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';
import {atlasOrigin,modelOrigin,textureOrigin} from '../../dist/js/asset-delivery.js';
const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
const {base='http://127.0.0.1:8000/',assets='vps',out='research/qa-delivery/benchmark.json',block='',rate='1',link='',repeat='1'}=args;
const screens={
 desktop:{viewport:{width:1600,height:900},deviceScaleFactor:1},
 phone:{...devices['iPhone 13'],deviceScaleFactor:3},
 android:{...devices['Pixel 7']},
 tablet:{...devices['iPad Pro 11 landscape']},
 compact:{...devices['iPhone 13'],viewport:{width:375,height:812},screen:{width:375,height:812}}
};
const cases={
 cover:'atlas',church:'santa-maria/santa-maria-conjunto',inside:'santa-maria/santa-maria-capillas',
 square:'plaza-mayor',quarter:'juderia',hill:'calvario',port:'puerto',works:'horno',sands:'grau-vell',
 coast:'coast',river:'rio-palancia',reed:'marjal-moros',beach:'dunas-almarda',theatre:'theatre',castle:'castle'
};
const round=x=>Number.isFinite(x)?+x.toFixed(1):null;
const result=[],where=resolve(out);
await fs.mkdir(dirname(where),{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist',
 '--enable-precise-memory-info','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const simpleErr=e=>String(e?.message||e).split('\n')[0].replace(/https?:\/\/[^\s]+/g,'…').slice(0,170);
const wait=async page=>{
 await page.waitForFunction(()=>{
  const t=window.territoryStatus,a=window.atlasStatus;
  return !!((a?.graphics?.triangleCount>0)||(t?.ready&&t.triangles>0)||
    (a?.mode==='2d'&&!!a?.ready)||(t?.ready&&t?.mode==='mapa 2D'));
 },null,{timeout:150000});
};
function install(){
 performance.setResourceTimingBufferSize(8192);
 const timeline=window.__atlasTest={tasks:[],frames:[],stream:[]};
 if(PerformanceObserver.supportedEntryTypes.includes('longtask')){
  new PerformanceObserver(list=>{for(const r of list.getEntries())timeline.tasks.push([r.startTime,r.duration])}).observe({type:'longtask',buffered:true});
 }
 timeline.stages=[];
 const stage=()=>{const text=document.getElementById('loading-status')?.textContent;if(text&&timeline.stages.at(-1)?.[0]!==text)timeline.stages.push([text.slice(0,55),Math.round(performance.now())]);};
 addEventListener('DOMContentLoaded',()=>{
  stage();
  const el=document.getElementById('loading-status');
  if(el)new MutationObserver(stage).observe(el,{childList:true,subtree:true,characterData:true});
 });
 let lastGraphics,lastStream=0;
 function frame(now){
  const u=window.atlasStatus,t=window.territoryStatus;
  const s=t||u;
  const b=s?.blender||s?.heritage?.blender?.['plaza-mayor'];
  if(t?.ready&&now-lastStream>450&&timeline.stream.length<400){
   timeline.stream.push([Math.round(now),t.pending,t.quality,t.pixelScale,t.peripheralQuality,
    t.heritage?.loaded,t.heritage?.loading,t.geometries,t.triangles,t.drawCalls,t.frameP95Ms]);
   lastStream=now;
  }
  if(!timeline.ready&&((u?.graphics?.triangleCount>0)||(t?.ready&&t?.triangles>0)))timeline.ready=now;
  if(!timeline.firstDetail&&b?.phase==='ready')timeline.firstDetail=now;
  if(!timeline.finished&&b?.phase==='ready'&&b.expectedTextures===b.textures)timeline.finished=now;
  if(timeline.frames.length<10000&&(t||u?.graphics!==lastGraphics))timeline.frames.push(now);
  lastGraphics=u?.graphics;
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
function measure(){
 const s=window.territoryStatus||window.atlasStatus,g=s.graphics||{};
 const b=s.blender||s.heritage?.blender?.['plaza-mayor'];
 const r=window.__atlasTest,frames=r.frames.filter(n=>n>r.start);
 const duration=frames.at(-1)-frames[0],deltas=frames.slice(1).map((v,i)=>v-frames[i]).sort((a,b)=>a-b);
 const percentile=frac=>deltas[Math.min(deltas.length-1,Math.floor(deltas.length*frac))];
 const draw=s.drawCalls||g.drawCalls;
 return {release:document.documentElement.dataset.atlasRelease,mode:s.mode,simulator:!!window.territoryStatus,
  selected:s.selected,stop:s.stop,backend:g.backend||s.renderer,quality:g.profile||g.mode,
  viewport:[innerWidth,innerHeight],buffer:g.viewport||[g.bufferWidth,g.bufferHeight],
  firstContent:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
  firstGeometry:r.ready,firstDetail:r.firstDetail,allDetail:r.finished,elapsed:performance.now(),
  stages:r.stages,start:r.start,stream:r.stream,stalls:r.tasks.filter(x=>x[1]>=120).map(x=>x.map(Math.round)),
  measured:duration,frames:frames.length,avgFps:(frames.length-1)*1000/duration,
  frameMedian:percentile(.5),frameP95:percentile(.95),frameP99:percentile(.99),frameMax:deltas.at(-1),
  framesOver100:deltas.filter(t=>t>100).length,
  longTasksLoad:r.tasks.filter(x=>x[0]<r.start).length,longTasksSample:r.tasks.filter(x=>x[0]>=r.start).length,
  blockingLoad:r.tasks.filter(x=>x[0]<r.start).reduce((a,x)=>a+Math.max(0,x[1]-50),0),
  heapMiB:performance.memory?.usedJSHeapSize/1048576,triangles:s.triangles??g.triangleCount,
  drawCalls:draw,textures:s.textures??g.textures,geometries:s.geometries??g.geometries,
  blend:b?{phase:b.phase,reason:b.reason,failures:b.failures,revision:b.revision,textures:b.textures,expected:b.expectedTextures,mode:b.mode}:null,
  lost:!!s.contextLost,overflow:document.documentElement.scrollWidth>innerWidth+1};
}
async function run(profile,key,cycle){
 const route=key.startsWith('sim-')?key.slice(4):key;
 const hash=cases[route]||route;
 const u=new URL(base);u.hash=(key.startsWith('sim-')?'simulador/':'')+hash;
 if(u.protocol==='http:')u.searchParams.set('modules',args.modules||'packed');
 if(assets!=='auto')u.searchParams.set('assets',assets);
 if(args.prefetch)u.searchParams.set("preparar",args.prefetch);
 if(args.staged)u.searchParams.set("carga",args.staged);
 if(args.engine)u.searchParams.set('atlas3d',args.engine);
 const context=await browser.newContext({...screens[profile],serviceWorkers:args.sw||'block'});
 const row={profile,key,cycle,staged:args.staged,assets,block,link,cpu:Number(rate),live:u.origin===atlasOrigin,errors:[],http:{},network:{}};
 const group=url=>url.startsWith(modelOrigin)?'vps':url.startsWith(textureOrigin)?'cdn':url.startsWith(u.origin)?'site':null;
 try{
  await context.addInitScript(install);
  const page=await context.newPage();
  const cdp=await context.newCDPSession(page);
  await cdp.send('Performance.enable');await cdp.send('Network.enable');
  if(+rate>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:+rate});
  if(link)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:link==='slow'?120:50,
   downloadThroughput:(link==='slow'?5:15)*125000,uploadThroughput:2*125000,connectionType:'cellular4g'});
  if(block){
   const urls=block==='both'?[textureOrigin+'*',modelOrigin+'*']:
    block==='geometry'?[modelOrigin+'*.gz']:block==='cdn'?[textureOrigin+'*']:[modelOrigin+'*'];
   await cdp.send('Network.setBlockedURLs',{urls});
  }
  const requests=new Map();
  cdp.on('Network.requestWillBeSent',({requestId,request})=>{
   const server=group(request.url);
   if(!server)return;
   const channel=server==='vps'&&request.url.endsWith('.gz')?'geo':server;
   const o=row.network[channel]??={count:0,failed:0,wireBytes:0,cache:0};
   o.count++;requests.set(requestId,o);
  });
  cdp.on('Network.responseReceived',({requestId,response:r})=>{
   const o=requests.get(requestId);if(!o)return;
   if(r.fromDiskCache||r.fromServiceWorker)o.cache++;
   row.http[r.status]=(row.http[r.status]||0)+1;
  });
  cdp.on('Network.loadingFinished',({requestId,encodedDataLength})=>{
   const o=requests.get(requestId);if(o)o.wireBytes+=encodedDataLength;
  });
  cdp.on('Network.loadingFailed',({requestId,canceled})=>{
   const o=requests.get(requestId);if(o&&!canceled)o.failed++;
  });
  page.on('pageerror',e=>row.errors.push(simpleErr(e)));
  page.on('crash',()=>row.errors.push('page crash'));
  async function profileStart(){
   await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:1500});
   await cdp.send('Profiler.start');
  }
  async function profileEnd(){
   const {profile:stats}=await cdp.send('Profiler.stop');
   const tick=new Map();
   for(const n of stats.nodes){
    const c=n.callFrame;
    const label=(c.url||'').split('/').pop().split('?')[0]+':'+(c.lineNumber+1)+' '+c.functionName;
    tick.set(label,(tick.get(label)||0)+(n.hitCount||0));
   }
   row.samples=[...tick].sort((a,b)=>b[1]-a[1]).slice(0,32);
  }
  const delayed=args.trace==='sample';
  if(args.trace&&!delayed)await profileStart();
  await page.goto(u.href,{waitUntil:'domcontentloaded',timeout:120000});
  await wait(page);
  if(args.trace&&!delayed)await profileEnd();
  if(delayed)await profileStart();
  if(['church','inside','square'].includes(route)&&assets!=='local'&&base!=='http://127.0.0.1:8001/'){
   await page.waitForFunction(()=>{
    const s=window.territoryStatus||window.atlasStatus;
    const b=s.blender||s.heritage?.blender?.['plaza-mayor'];
    return b?.phase==='native'||b?.phase==='ready'&&b.textures===b.expectedTextures||s.mode==='2d'||s.mode==='mapa 2D';
   },null,{timeout:65000});
  }
  await page.waitForTimeout(+args.settle||2600);
  await page.evaluate(()=>{window.__atlasTest.start=performance.now()});
  await page.waitForTimeout(+args.duration||5300);
  const m=await page.evaluate(measure);
  if(delayed)await profileEnd();
  for(const [k,v] of Object.entries(m))row[k]=typeof v==='number'?round(v):v;
  const stats=(await cdp.send('Performance.getMetrics')).metrics;
  for(const field of ['JSHeapUsedSize','TaskDuration','ScriptDuration','LayoutDuration','Nodes','Documents']){
   const v=stats.find(x=>x.name===field)?.value;
   row[field]=round(field==='JSHeapUsedSize'?v/1048576:v);
  }
  if(args.capture==='yes')await page.screenshot({path:where.replace(/\.json$/,'')+'-'+profile+'-'+key.replaceAll('/','_')+'-'+cycle+'.jpg',quality:90});
  assert.equal(row.errors.length,0);
  assert(!row.lost&&row.frames>2&&!row.overflow,'context, frames or viewport');
  if(block==='both'||block==='geometry'||block==='vps')assert(row.blend?.phase==='native'||!row.blend,'asset fallback');
  if(!block&&assets!=='local'&&['church','inside','square'].includes(route)){
   assert.equal(row.blend?.phase,'ready',row.blend?.reason||'missing Blender detail');
   assert.equal(row.blend?.failures?.length??0,0);
   assert.equal(row.blend?.textures,row.blend?.expected);
  }
  if(assets==='local')assert(!row.network.geo&&!row.network.cdn&&!row.network.vps,'unexpected remote request');
  if(key==='cover')assert(!row.network.geo,'regional page must not fetch a detailed model');
 }catch(error){row.failure=simpleErr(error);process.exitCode=1}
 finally{
  await context.close();
  result.push(row);
  await fs.writeFile(where,JSON.stringify(result,null,2)+'\n');
  console.log(profile,key,cycle,row.mode,row.firstGeometry,row.allDetail,row.avgFps,row.frameP95,row.heapMiB,row.failure||'ok');
 }
}
try{
 for(const profile of (args.profiles||'desktop,tablet,phone').split(',')){
  assert(screens[profile]);
  for(const key of (args.cases||'cover,church,sim-inside').split(',')){
   for(let cycle=1;cycle<=+repeat;cycle++)await run(profile,key,cycle);
  }
 }
}finally{await browser.close()}
