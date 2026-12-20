// Run against the local dist server or the published URL. Verify the visible
// selection first, then a real stop rather than only testing the place list.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {atlasPlaceIds} from '../../dist/js/atlas-order.js';
const [base='http://127.0.0.1:8000/',dir='',profile='desktop',only='']=process.argv.slice(2);
const sizes={desktop:[1440,900],tablet:[1024,768],phone:[390,844],small:[320,568],landscape:[844,390]};
const [width,height]=sizes[profile],touch=profile!=='desktop';
const aliases={'santa-maria':'plaza-mayor',diana:'berenguer','pantalan-paseo':'pantalan','pantalan-maritimo':'pantalan'};
const browser=await chromium.launch({args:process.env.SAGUNTUM_HARDWARE?
 ['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],samples=[];
if(dir)await mkdir(dir,{recursive:true});
try{
 const page=await browser.newPage({viewport:{width,height},screen:{width,height},deviceScaleFactor:1,
   reducedMotion:'reduce',isMobile:touch,hasTouch:touch});
 page.setDefaultTimeout(90000);
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error'||/WebGL.*(CONTEXT_LOST|INVALID_|out of memory)/.test(m.text()))errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
 let first=true;
 for(const id of (only?only.split(','):atlasPlaceIds)){
  assert.ok(atlasPlaceIds.includes(id));
  const model=aliases[id]||id,start=Date.now();
  if(first){await page.goto(new URL('#simulador/'+id,base).href,{waitUntil:'domcontentloaded',timeout:120000});first=false;}
  else await page.evaluate(id=>location.hash='#simulador/'+id,id);
  await page.waitForFunction(id=>{
   const s=window.territoryStatus;
   return s?.ready&&s.selected===id&&s.triangles>0;
  },id,{timeout:120000});
  const stop=await page.locator('#sim-stop').evaluate(el=>Array.from(el.options).find(v=>v.value)?.value);
  if(stop)await page.evaluate(hash=>location.hash=hash,'#simulador/'+id+'/'+stop);
  try{
   await page.waitForFunction(([id,model,stop])=>{
    const s=window.territoryStatus,h=s?.heritage;
    return s?.selected===id&&s.triangles>0&&h?.levels?.[model]&&(!stop||(s.stop===stop&&h.levels[model]==='patrimonial'));
   },[id,model,stop],{timeout:60000});
  }catch{
   errors.push([id,stop,await page.evaluate(()=>{const s=window.territoryStatus;return [s.selected,s.stop,s.heritage?.levels,s.heritage?.failures];})]);
  }
  await page.waitForFunction(()=>window.territoryStatus.framing===false,undefined,{timeout:60000});
  await page.waitForTimeout(580);
  if(new URL(base).searchParams.get('luz')==='noche'){
   await page.waitForFunction(()=>territoryStatus.illumination?.ready&&territoryStatus.illumination.receivers>0);
   const state=await page.evaluate(()=>[territoryStatus.night,territoryStatus.illumination.amount,territoryStatus.illumination.error]);
   assert.deepEqual(state,[true,1,null],id+' · alumbrado');
  }
  const sample=await page.evaluate(model=>{
   const s=window.territoryStatus;
   const panels=[...document.querySelectorAll('#sim-location,.sim-bottom,.sim-tools,.sim-map')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
   const pins=[...document.querySelectorAll('.sim-stop-marker:not([hidden])')].map(e=>e.getBoundingClientRect());
   const covered=pins.some(p=>panels.some(r=>p.right>r.left&&p.left<r.right&&p.top<r.bottom&&p.bottom>r.top));
   return {id:s.selected,hash:location.hash,level:s.heritage?.levels?.[model],stop:s.stop,places:s.places,pins:pins.length,covered,
    triangles:s.triangles,overflow:document.documentElement.scrollWidth-innerWidth,failures:s.heritage?.failures,
    exteriors:s.heritage?.exteriors,loaded:s.heritage?.loaded,renderer:s.graphics?.active,frameMs:s.frameMs,
    frameMaxMs:s.frameMaxMs,heapMiB:s.heapMiB,preparation:s.heritage?.lastPreparation};
  },model);
  if(sample.overflow>1||sample.places!==37||sample.covered||sample.pins>(stop?0:touch?2:4)||Object.keys(sample.failures||{}).length)errors.push(sample);
  assert.ok(Array.isArray(sample.exteriors)&&!sample.exteriors.some(k=>sample.loaded.includes(k)),id+' duplicate exterior');
  if(dir)await page.screenshot({path:join(dir,id+'.jpg'),type:'jpeg',quality:90,timeout:60000});
  if(!samples.length&&stop){
   const toggle=page.locator('#sim-title');
   await toggle.click();
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');
   assert.equal(await page.locator('#sim-stop').isVisible(),false);
   assert.equal(await page.evaluate(()=>location.hash),sample.hash);
   await page.waitForTimeout(400);
   if(dir)await page.screenshot({path:join(dir,id+'-folded.jpg'),type:'jpeg',quality:90});
   await toggle.press('Enter');
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   assert.equal(await page.locator('#sim-stop').inputValue(),stop);
  }
  samples.push({...sample,ms:Date.now()-start});
  console.log(id,sample.level,sample.stop,sample.triangles,'triangles',Date.now()-start,'ms',errors.length);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS simulator',profile,samples.length,'places');
}finally{
 if(dir)await writeFile(join(dir,'report.json'),JSON.stringify({profile,samples,errors},null,2));
 await browser.close();
}
