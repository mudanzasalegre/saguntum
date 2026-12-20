const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const [url,output,mode='cold',device='desktop',repeats='5',routeList='']=process.argv.slice(2);
if(!url||!output||!['cold','profile'].includes(mode)||!['desktop','mobile','tablet'].includes(device)||!Number.isSafeInteger(+repeats)||+repeats<1)throw new Error('Usage: node atlas-open.cjs URL output-path-prefix [cold|profile] [desktop|mobile|tablet] [runs]');
const routes=routeList?routeList.split(','):[];
if(routes.some(r=>!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(r)))throw Error('Invalid stop ID');
const outDir=path.dirname(path.resolve(output)),tag=path.basename(output);
fs.mkdirSync(outDir,{recursive:true});
const save=(name,obj)=>fs.writeFileSync(path.join(outDir,name+'.json'),JSON.stringify(obj));
const args=['--enable-gpu',...process.platform==='win32'?['--use-angle=d3d11']:[],'--ignore-gpu-blocklist','--enable-webgl','--disable-backgrounding-occluded-windows','--enable-precise-memory-info'];
const [width,height]=({desktop:[1440,900],mobile:[390,844],tablet:[1024,768]})[device];
(async()=>{
 const samples=[];
 for(let iter=0;iter<Number(repeats);iter++){
 const b=await chromium.launch({args,channel:'chromium'}),name=tag+(iter>0?'-'+(iter+1):'');
 try{
 const p=await b.newPage({viewport:{width,height},screen:{width,height},deviceScaleFactor:1,isMobile:device!=='desktop',hasTouch:device!=='desktop'});
 const cd=await p.context().newCDPSession(p);
 const errors=[],warnings=[],log=[];
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 p.on('pageerror',e=>errors.push(String(e).slice(0,200)));
 p.on('console',m=>{const t=m.text().slice(0,260);if(m.type()==='error')errors.push(t);else if(m.type()==='warning')warnings.push(t);else if(t.includes('tick'))log.push(t);});
 const renderer=await p.evaluate(()=>{let g=document.createElement('canvas').getContext('webgl2');if(!g)throw new Error("WebGL2 unavailable");let ext=g.getExtension('WEBGL_debug_renderer_info');return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2'});
 await p.addInitScript(()=>{
  performance.setResourceTimingBufferSize(5000);
  globalThis.__startupMetrics={long:[],stage:[],frames:[]};
  const bag=globalThis.__startupMetrics;
  new PerformanceObserver(e=>{for(let a of e.getEntries())bag.long.push([Math.round(a.startTime),Math.round(a.duration)])}).observe({type:'longtask',buffered:true});
  new MutationObserver(()=>{
   const ms=Math.round(performance.now()),l=document.querySelector('#loading'),msg=(l?.className+' '+l?.textContent?.trim().replace(/\s+/g,' ')).slice(0,122);
   if(l&&bag.stage.at(-1)?.[1]!==msg)bag.stage.push([ms,msg,Math.round(performance.memory.usedJSHeapSize/1e6)]);
  }).observe(document,{attributes:true,childList:true,subtree:true,characterData:true});
  let last=0;
  function tick(now){let a=window.atlasStatus;if(now>last+100||a?.ready){bag.frames.push([Math.round(now),Math.round(performance.now()),a?.ready||false,Math.round(performance.memory.usedJSHeapSize/1e6)]);last=now;}if(!a?.graphics?.triangleCount)requestAnimationFrame(tick)}
  requestAnimationFrame(tick);
 });
 if(mode==='profile'&&!routes.length){await cd.send("Profiler.enable");await cd.send("Profiler.setSamplingInterval",{interval:750});await cd.send("Profiler.start");}
 let passed=true;
 const start=Date.now();
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 const dom=Date.now()-start;
 try{await p.waitForFunction(()=>window.atlasStatus?.ready&&atlasStatus.mode==='3d'&&atlasStatus.graphics?.triangleCount>0&&document.querySelector('#loading.loaded'),null,{timeout:160000});}catch(e){passed=false;errors.push(String(e).slice(0,120))}
 const elapsed=Date.now()-start;
 const visits=[];
 if(routes.length&&passed){
  await p.waitForTimeout(1100);
  if(mode==='profile'){
   await cd.send('Profiler.enable');await cd.send('Profiler.setSamplingInterval',{interval:800});await cd.send('Profiler.start');
  }
  const base=Date.now();
  for(const [index,h] of routes.entries()){
   const st=Date.now();
   await p.evaluate(k=>{performance.mark('route ' + k);location.hash='#'+k},h);
   await p.waitForFunction(k=>window.atlasStatus?.ready&&atlasStatus.selected===k.split('/')[0]&&!!atlasStatus.graphics?.triangleCount,h,{timeout:85000});
   const ready=Date.now()-st;
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))));
   const rendered=Date.now()-st;
   await p.waitForTimeout(760);
   await p.screenshot({path:path.join(outDir,name+'-'+index+'-'+h.replaceAll('/','_')+'.png'),timeout:60000});
   const row={place:h,start:st-base,ready,after3frames:rendered,screenshot:Date.now()-st};
   visits.push(row);console.log(JSON.stringify(row));
  }
 }
 const snap=await p.evaluate(()=>{
  let a=globalThis.atlasStatus||{},resources=performance.getEntriesByType('resource').map(e=>[e.name.replace(location.origin+'/',''),Math.round(e.startTime),Math.round(e.responseEnd),e.transferSize,e.decodedBodySize,e.initiatorType]);
  return {...globalThis.__startupMetrics,renderer:a.graphics,active:a.activeRegion,native:a.nativePlaces,street:a.streetPlaces,ready:a.ready,mode:a.mode,resources,timing:performance.now(),heap:performance.memory.usedJSHeapSize,marks:performance.getEntriesByType('mark').map(e=>[e.name,Math.round(e.startTime)])};
 });
 if(mode==='profile'&&(passed||!routes.length)){let {profile}=await cd.send("Profiler.stop");save(name+'-cpu',profile);}
 await p.waitForTimeout(760);
 await p.screenshot({path:path.join(outDir,name+'.png'),timeout:60000});
 const out={name,gpu:renderer,dom,elapsed,passed,errors,warnings,log,visits,...snap};save(name,out);
 console.log(JSON.stringify({name,dom,elapsed,mode:snap.mode,native:snap.native?.length,street:snap.street?.length,tris:snap.renderer?.triangleCount,calls:snap.renderer?.calls,heap:Math.round(snap.heap/1e6),resources:snap.resources.length,MiB:Math.round(snap.resources.reduce((s,r)=>s+r[3],0)/1e5)/10,errors:errors.slice(0,3),warnings:warnings.slice(0,1)}));
 if(errors.length||!passed)process.exitCode=1;
 else samples.push(elapsed);
 }finally{await b.close()}
 }
 if(samples.length===Number(repeats)){
  const sorted=[...samples].sort((a,b)=>a-b),mid=(sorted.length-1)/2;
  console.log(JSON.stringify({device,mode,samples,medianMs:(sorted[Math.floor(mid)]+sorted[Math.ceil(mid)])/2}));
 }
})().catch(err=>{console.error(err);process.exit(1)})
