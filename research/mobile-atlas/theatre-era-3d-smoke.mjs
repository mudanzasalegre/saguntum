// Local integration test. Serve the branch's dist directory; no production writes.
// npm install --no-save playwright && npx playwright install webkit chromium
// node research/mobile-atlas/theatre-era-3d-smoke.mjs http://127.0.0.1:8000/ [webkit|chromium]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require=createRequire(import.meta.url);
const {webkit,chromium,devices}=require(process.env.SAGUNTUM_PLAYWRIGHT_MODULE||'playwright');
const origin=new URL(process.argv[2]||'http://127.0.0.1:8000/');
assert.equal(origin.search,'','Use the default renderer.');
assert.equal(origin.hash,'');
const mobile=process.argv[3]!=='chromium', engine=mobile?webkit:chromium;
const executablePath=mobile?process.env.SAGUNTUM_WEBKIT_EXECUTABLE:process.env.SAGUNTUM_CHROMIUM_EXECUTABLE;
const browser=await engine.launch({headless:true,...(executablePath?{executablePath}:{}),...(mobile?{}:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})});
const page=await browser.newPage(mobile?{...devices['iPhone 13 Mini']}:{viewport:{width:1280,height:850}});
page.setDefaultTimeout(45000);
const errors=[],warnings=[],responses=[];
page.on('pageerror',error=>errors.push(String(error)));
page.on('console',message=>{if(['warning','error'].includes(message.type()))warnings.push(message.text());});
page.on('response',response=>{if(response.status()>=400)responses.push([response.status(),new URL(response.url()).pathname]);});
await page.addInitScript(()=>{
 window.eraProbe={documentId:Math.random().toString(36),contexts:0,lost:0};
 const get=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(name,...args){
  const c=get.call(this,name,...args);
  if(/^webgl/i.test(name)&&c){
   this.dataset.testWebgl=name;window.eraProbe.contexts++;
   this.addEventListener('webglcontextlost',()=>window.eraProbe.lost++,{once:true});
  }
  return c;
 };
});
const stop='teatro-frons-scaenae', recent='escena-puerta-central-visores.webp', past='preobra-muro-alto-dinteles-visores.webp';
const atlasPanel='#theatre-panel', simPanel='#sim-theatre-photos';
async function state(tag){
 const value=await page.evaluate(tag=>{
  const a=window.atlasStatus,s=window.territoryStatus,p=window.eraProbe;
  return {tag,url:location.hash,probe:p,selected:s?.selected??a?.selected,stop:s?.stop??a?.theatre?.selected??a?.stop,mode:s?.mode??a?.mode,triangles:s?.triangles??a?.graphics?.triangleCount,statusEra:s?.theatreEra??a?.theatre?.presentationMode,detail:s?.theatreDetail??a?.theatre?.view,viewport:[innerWidth,innerHeight],gl:!!document.querySelector('canvas[data-test-webgl]')};
 },tag);
 assert.ok(value.gl&&value.triangles>0&&value.probe.lost===0,JSON.stringify(value));
 console.log(JSON.stringify(value));return value;
}
async function atlas(selected='theatre'){
 await page.waitForFunction(selected=>window.atlasStatus?.ready&&atlasStatus.selected===selected&&atlasStatus.mode==='3d'&&atlasStatus.graphics?.triangleCount>0&&document.querySelector('#fallback')?.hidden&&document.querySelector('#world canvas[data-test-webgl]'),selected,{timeout:100000});
}
async function sim(){
 await page.waitForFunction(()=>window.territoryStatus?.ready&&territoryStatus.selected==='theatre'&&territoryStatus.triangles>0&&territoryStatus.mode!=='mapa 2D'&&document.querySelector('canvas[data-test-webgl]'),undefined,{timeout:100000});
}
async function image(panel,file){
 const photo=page.locator(panel+' img[src$="/'+file+'"]');
 await photo.waitFor({state:'attached'});
 const dims=await photo.evaluate(async node=>{node.closest('details').open=true;node.loading='eager';await node.decode();return [node.naturalWidth,node.naturalHeight]});
 assert.deepEqual(dims,[1240,694]);return photo;
}
async function activate(button){
 if(mobile)await button.tap();else await button.click();
}
async function pressAndWait(button){
 await activate(button);
 await page.waitForFunction(id=>document.querySelector(id)?.getAttribute('aria-pressed')==='true', '#'+await button.getAttribute('id'));
}
async function capture(name){
 const output=process.env.SAGUNTUM_ERA_CAPTURE_DIR;
 if(output)await page.screenshot({path:join(output,(mobile?'mini':'desktop')+'-'+name+'.png'),timeout:22000,animations:'disabled'});
}
try {
 console.log(JSON.stringify({profile:mobile?'iPhone 13 Mini emulation':'desktop Chromium',engine:browser.version()}));
 await page.goto(origin.href,{waitUntil:'domcontentloaded'});
 await atlas('overview');
 await page.evaluate(id=>location.hash='#theatre/'+id,stop);
 await atlas();const now=await state('atlas-current');assert.equal(now.stop,stop);
 const photo=await image(atlasPanel,recent);
 await capture('current');
 const historical=page.locator(atlasPanel+' button[data-visit-presentation=historical]');
 await activate(historical);
 await photo.waitFor({state:'detached'});
 await atlas();
 const archival=await image(atlasPanel,past);
 const then=await state('atlas-historical');assert.equal(now.probe.documentId,then.probe.documentId);
 const current=page.locator(atlasPanel+' button[data-visit-presentation=present]');
 const alternative=page.locator(atlasPanel+' button[data-visit-presentation=current]');
 await activate(await current.count()?current:alternative);
 await archival.waitFor({state:'detached'});
 await page.evaluate(id=>location.hash='#theatre/'+id,stop);
 await atlas();await image(atlasPanel,recent);
 const back=await state('atlas-current-again');assert.equal(back.probe.documentId,now.probe.documentId);
 await page.locator('a.simulator-entry').first().click();
 await sim();const simNow=await state('sim-current');assert.equal(simNow.stop,stop);
 const simPhoto=await image(simPanel,recent);
 await pressAndWait(page.locator('#sim-theatre-earlier'));await simPhoto.waitFor({state:'detached'});
 assert.equal((await state('sim-historical')).statusEra,'historical');
 await image(simPanel,past);
 await pressAndWait(page.locator('#sim-theatre-cross-section'));assert.equal((await state('sim-section')).statusEra,'historical');
 await capture('historical');
 await pressAndWait(page.locator('#sim-theatre-current'));assert.equal((await state('sim-current-again')).statusEra,'current');
 await page.getByRole('link',{name:'Volver al Atlas',exact:true}).click();
 await atlas('overview');await state('atlas-returned');
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({errors,warnings,responses}));
} catch(error){
 console.log(JSON.stringify({failure:String(error),errors,warnings,responses,route:page.url(),status:await page.evaluate(()=>({mode:window.atlasStatus?.mode,stop:window.atlasStatus?.stop,sim:window.territoryStatus?.mode,triangles:window.territoryStatus?.triangles,era:window.territoryStatus?.theatreEra})).catch(()=>null)}));
 await capture('failure').catch(()=>{});throw error;
} finally { await browser.close(); }
