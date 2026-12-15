import A from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {webkit,chromium,devices}=require(process.env.SAGUNTUM_PLAYWRIGHT_MODULE||'playwright');
const root=new URL(process.argv[2]||'http://127.0.0.1:8000/index.html');
A.ok(['localhost','127.0.0.1','[::1]'].includes(root.hostname),'Use a locally served dist');
const plan=process.argv.includes('--plan'),engine=plan?chromium:webkit;
const exe=plan?process.env.SAGUNTUM_CHROMIUM_EXECUTABLE:process.env.SAGUNTUM_WEBKIT_EXECUTABLE;
const guideResponse=await fetch(new URL('./assets/data/castle-visit.json',root));
A.ok(guideResponse.ok);
const {stops}=await guideResponse.json();
A.equal(stops.length,25);
A.equal(new Set(stops.map(s=>s.id)).size,25);
const b=await engine.launch({headless:true,...(exe?{executablePath:exe}:{})});
async function drive(atlas,mobile){
 const page=await b.newPage(mobile?devices['iPhone 13 Mini']:{viewport:{width:1080,height:840}}),fail=[],http=[];
 page.setDefaultTimeout(65000);page.on('pageerror',e=>fail.push(String(e)));
 page.on('response',x=>{const u=new URL(x.url());if(u.origin===root.origin&&x.status()>=400&&!u.pathname.endsWith('favicon.ico'))http.push([x.status(),u.pathname]);});
 await page.addInitScript(()=>{window.localContextLosses=0;addEventListener('webglcontextlost',()=>window.localContextLosses++,true);});
 const scope=page.locator(atlas?'#castle-panel .castle-current':'#sim-theatre-photos'),route=atlas?'castle':'simulador/castle';
 const read=id=>page.waitForFunction(([atlas,plan,id])=>{
   const s=atlas?window.atlasStatus:window.territoryStatus,stop=atlas?s?.castle?.selected:s?.stop;
   return s?.selected==='castle'&&stop===id&&(plan||(s.ready&&(atlas?s.mode==='3d'&&s.graphics?.triangleCount>0:s.mode!=='mapa 2D'&&s.triangles>0)));
 },[atlas,plan,id],{timeout:80000});
 let checked=0;
 try{
  const u=new URL(root);if(plan)u.searchParams.set('vista','plano');u.hash=route+'/'+stops[0].id;
  await page.goto(u.href,{waitUntil:'domcontentloaded'});
  if(plan)await page.evaluate(()=>document.querySelector('#fallback-dismiss')?.click());
  for(const stop of stops){
   if(checked){await page.evaluate(h=>location.hash=h,route+'/'+stop.id);}
   // The direct plan-link bootstrap can defer the stop status until initial
   // render. The exact unique gallery asset also checks the first stop.
   if(checked||!plan)await read(stop.id);
   const item=stop.gallery.photos[0];
   A.ok(item?.src.startsWith('./assets/visitas/'));
   A.ok(item.alt&&item.caption);
   const im=scope.locator('figure.visit-artifact-photo img[src="'+item.src+'"]');
   await im.waitFor({state:'attached'});A.equal(await im.count(),1,stop.id);
   const size=await im.evaluate(async e=>{
     for(let q=e.parentElement;q;q=q.parentElement)if(q.tagName==='DETAILS')q.open=true;
     e.loading='eager';await e.decode();return [e.naturalWidth,e.naturalHeight];
   });
   A.deepEqual(size,[item.width,item.height],stop.id);
   A.equal(await im.getAttribute('alt'),item.alt,stop.id);
   A.equal(await page.evaluate(()=>document.documentElement.scrollWidth),page.viewportSize().width,stop.id);
   checked++;
  }
  A.equal(await page.evaluate(()=>window.localContextLosses),0);
  A.deepEqual(fail,[]);A.deepEqual(http,[]);
  console.log(atlas?'Atlas':'Simulador',page.viewportSize().width,plan?'plano':'WebKit 3D',checked+' paradas y primera imagen decodificada en cada parada');
 }catch(e){throw Error((atlas?'Atlas':'Simulador')+' '+page.viewportSize().width+' '+(plan?'plano':'WebKit 3D')+' tras '+checked+' paradas: '+e.message,{cause:e});}finally{await page.close();}
}
try{const jobs=await Promise.allSettled([true,false].flatMap(a=>(plan?[true,false]:[true]).map(m=>drive(a,m))));for(const job of jobs)if(job.status==='rejected'){console.error(job.reason);process.exitCode=1;}}finally{await b.close();}
