import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const base = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
if (!['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)) throw new Error('Use a local build.');
const action = process.argv[3] || 'sim';
assert(['sim','atlas','plano'].includes(action));
const webkitModule=process.env.PLAYWRIGHT_MODULE;
const {webkit}=await import(webkitModule ? (webkitModule.startsWith('/') ? pathToFileURL(resolve(webkitModule)).href : webkitModule) : 'playwright');
const browser=await webkit.launch(process.env.PLAYWRIGHT_WEBKIT?{executablePath:process.env.PLAYWRIGHT_WEBKIT}:{});
const page=await browser.newPage({viewport:action==='plano'?{width:390,height:704}:{width:920,height:642}});
page.setDefaultTimeout(24000);
const errors=[];
page.on('pageerror',err=>errors.push(err.message));
const sim=action!=='atlas',plano=action==='plano';
const route=new URL('./index.html',base);
route.hash=sim?'simulador/theatre/teatro-conjunto':'theatre/teatro-conjunto';
if(plano)route.searchParams.set('vista','plano');
await page.addInitScript(()=>localStorage.setItem('saguntum-renderer-v4','webgl2'));
if(action==='sim'&&process.env.SAGUNTUM_LOW==='1')await page.addInitScript(()=>{
 sessionStorage.setItem('saguntum-territorial-visit',JSON.stringify({quality:'0',terrain:'natural',flags:{buildings:false,people:false,cars:false,labels:false}}));
});
const button=async(sel)=>page.evaluate(sel=>{
 const el=document.querySelector(sel);
 if(!el||el.hidden||el.disabled)return false;
 el.click();return true;
},sel).then(ok=>assert(ok,'Unavailable: '+sel));
const wait=(f,a)=>page.waitForFunction(f,a,{timeout:60000,polling:250});
const navigation=()=>page.evaluate(()=>{const n=window.territoryStatus.navigation;return {eye:n.eye,target:n.target,fov:n.fov,mode:n.mode};});
const trace=(...a)=>{if(process.env.SAGUNTUM_TRACE)console.error(...a);};
const near=(a,b)=>a.fov===b.fov&&a.mode===b.mode&&['eye','target'].every(k=>a[k].every((e,i)=>Math.abs(e-b[k][i])<.06));
const proof=async tag=>{if(process.env.SAGUNTUM_CAPTURE)await page.screenshot({path:process.env.SAGUNTUM_CAPTURE+'/'+tag+'.png',timeout:20000});};
try {
 await page.goto(route.href,{waitUntil:'domcontentloaded'});
 if(sim){
  await wait(()=>window.territoryStatus?.ready&&window.territoryStatus.stop==='teatro-conjunto');
  trace('ready',await page.evaluate(()=>window.territoryStatus.mode));
  const mouse='#sim-theatre-museum';
  const unavailable=()=>page.locator(mouse).evaluate(b=>b.hidden);
  assert(await unavailable());
  await button('#sim-theatre-earlier');
  await wait(()=>window.territoryStatus?.theatreEra==='historical');
  trace('era historical');
  assert.equal(await page.evaluate(()=>location.hash),'#simulador/theatre');
  assert.equal(await page.evaluate(()=>window.territoryStatus.stop),null);
  if(plano){
   assert(await unavailable());
   const img='#sim-theatre-photos img[src*="preobra-museo-recerco-dintel-visores"]';
   const size=await page.locator(img).evaluate(async el=>{el.closest('details').open=true;el.loading='eager';await el.decode();return [el.naturalWidth,el.naturalHeight];});
   assert.deepEqual(size,[1072,650]);
   await button('#sim-theatre-current');
   await wait(()=>window.territoryStatus?.theatreEra==='current');
  } else {
   const overview=await navigation();
   await button(mouse);
   await wait(()=>window.territoryStatus?.theatreDetail==='museum');
   const close=await navigation();trace('museum camera',close);
   assert.equal(close.mode,'orbit');assert.equal(close.fov,48);assert(!near(close,overview));
   assert.equal(await page.locator(mouse).getAttribute('aria-pressed'),'true');
   assert.match(await page.locator('#sim-era').textContent(),/No se recrea el interior/);
   assert(await page.locator('#sim-theatre-presentation').evaluate(group=>{
    const b=group.getBoundingClientRect();
    return [...group.querySelectorAll('button:not([hidden])')].every(button=>{
     const r=button.getBoundingClientRect();
     return r.x>=b.x-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1;
    });
   }),'Historical controls must fit within the panel');
   await proof('sim-museo');trace('museum proved');
   await button(mouse);
   assert(near(await navigation(),overview),'Museum → overview must restore camera');trace('restored');
   await button('#sim-theatre-west-aditus');
   await wait(()=>window.territoryStatus?.theatreDetail==='west');
   await button(mouse);
   await wait(()=>window.territoryStatus?.theatreDetail==='museum');
   assert(near(await navigation(),close),'Same camera after switching close-ups');
   await button('#sim-theatre-cross-section');
   await wait(()=>window.territoryStatus?.theatreSectionD===true);
   assert.equal(await page.locator(mouse).getAttribute('aria-pressed'),'false');
   await button(mouse);
   await wait(()=>window.territoryStatus?.theatreDetail==='museum'&&!window.territoryStatus?.theatreSectionD);
   await button('#sim-theatre-current');
   await wait(()=>window.territoryStatus?.theatreEra==='current');
   assert(await unavailable());
   assert(near(await navigation(),overview),'Museum → current era must restore exterior overview');
  }
 } else {
  await wait(()=>window.atlasStatus?.ready&&window.atlasStatus?.theatre?.selected==='teatro-conjunto');
  await button('#theatre-panel [data-visit-presentation=historical]');
  await wait(()=>window.atlasStatus?.theatre?.presentationMode==='historical'&&document.querySelector('#theatre-panel [data-era-focus=museum]'));
  await button('#theatre-panel [data-era-focus=museum]');
  assert.equal(await page.evaluate(()=>window.atlasStatus.theatre.presentationMode),'historical');
  assert(await page.evaluate(()=>window.atlasStatus.theatre.earlierGroundTriangles>0));
  await proof('atlas-museo');
  await button('#theatre-panel [data-visit-presentation=current]');
  await wait(()=>window.atlasStatus?.theatre?.presentationMode==='current');
 }
 assert.deepEqual(errors,[]);
 console.log({action,pass:true,errors});
} finally {await browser.close();}
