import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Serve the checkout's dist from localhost, then pass the origin to this test.
const base = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
assert(['127.0.0.1','localhost','[::1]'].includes(base.hostname),
  'Use a local server for the Atlas checkout.');
const spec = process.env.PLAYWRIGHT_MODULE;
const {webkit} = await import(spec ? (spec.startsWith('/') ? pathToFileURL(resolve(spec)).href : spec) : 'playwright');
const executablePath = process.env.PLAYWRIGHT_WEBKIT;
const route = hash => { const url=new URL('index.html',base);url.searchParams.set('vista','plano');url.hash=hash;return url.href; };
const prior=process.argv.includes('--prior');
const sel='#theatre-panel', asset='img[src$="/preobra-museo-vuelos-historicos.webp"]';
const dismiss=async page=>page.evaluate(()=>{const e=document.getElementById('fallback-dismiss');if(e?.checkVisibility())e.click();});
(async()=>{const browser=await webkit.launch(executablePath?{executablePath}:{});
try{
for(const width of (prior?[390]:[390,950])){
 const page=await browser.newPage({viewport:{width,height:820},deviceScaleFactor:1});
 const errors=[],requested=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(req.url().includes('preobra-museo-vuelos-historicos.webp'))requested.push(req.url());});
 await page.goto(route('theatre'),{waitUntil:'domcontentloaded'});
 const hist=page.locator(sel+' button[data-visit-presentation=historical]');
 const current=page.locator(sel+' button[data-visit-presentation=current]');
 await hist.waitFor({state:'visible',timeout:45000});
 await page.waitForFunction(()=>window.atlasStatus?.mode==='2d',{}, {timeout:30000});
 await dismiss(page);
 assert.equal(await page.locator(asset).count(),0);
 assert.equal(await page.locator(sel+' .castle-stats >div:nth-child(3) strong').innerText(),'0/16');
 const hash=await page.evaluate(()=>location.hash);
 await page.evaluate(s=>document.querySelector(s+' button[data-visit-presentation=historical]').click(),sel);
 await page.waitForFunction(()=>document.querySelector('#theatre-panel button[data-visit-presentation=historical]')?.getAttribute('aria-pressed')==='true');
 const img=page.locator(sel+' '+asset);
 const album=page.locator(sel+' .castle-overview details.visit-photo-collection');
 const prompt=album.getByText('Imágenes del Teatro antes de la reforma',{exact:true});
 if(prior){
  assert.equal(await img.count(),0);assert.equal(await prompt.count(),0);
  assert.equal(await page.getByText('Fotos y planos del Teatro antes de las obras',{exact:true}).count(),1);
  console.log('Reproduced prior Atlas 390: links but no inline historical overview album');
  await page.close();continue;
 }
 assert.equal(await img.count(),1);
 assert.equal(await album.getAttribute('open'),null);
 assert.equal(await prompt.count(),1);
 assert.deepEqual(requested,[],'Do not start loading the overview photo while the album is closed');
 if(width===390&&process.env.R282_CAPTURE)await page.locator(sel+' .castle-overview').screenshot({path:'atlas-390-closed.png',timeout:15000});
 await album.locator('summary').evaluate(e=>e.click());
 assert(await album.evaluate(el=>el.open));
 const decoded=await img.evaluate(async e=>{e.loading='eager';await e.decode();return [e.naturalWidth,e.naturalHeight];});
 assert.deepEqual(decoded,[1120,473]);
 assert.equal(await img.locator('..').getAttribute('target'),'_blank');
 assert.equal(await page.evaluate(()=>location.hash),hash);
 assert.equal(await page.locator(sel+' .castle-stats >div:nth-child(3) strong').innerText(),'0/16');
 if(width===390&&process.env.R282_CAPTURE){await img.scrollIntoViewIfNeeded();await page.screenshot({path:'atlas-390-open.png',timeout:15000});}
 const chronology=page.locator(sel+' [data-castle-tab=timeline]');
 const routeTab=page.locator(sel+' [data-castle-tab=visit]');
 await page.evaluate(s=>document.querySelector(s+' [data-castle-tab=timeline]').click(),sel);
 assert.equal(await chronology.getAttribute('aria-selected'),'true');assert.equal(await img.count(),0);
 await page.evaluate(s=>document.querySelector(s+' [data-castle-tab=visit]').click(),sel);
 assert.equal(await routeTab.getAttribute('aria-selected'),'true');
 assert.equal(await album.getAttribute('open'),null);
 assert.equal(await img.count(),1);
 await page.evaluate(s=>document.querySelector(s+' [data-castle-start]').click(),sel);
 await page.locator(sel+' .castle-current').waitFor({state:'visible',timeout:16000});
 assert.equal(await album.count(),0);
 assert.equal(await img.count(),1);
 await page.evaluate(s=>document.querySelector(s+' .castle-current button.small[data-castle-next]').click(),sel);
 await img.waitFor({state:'detached',timeout:12000});
 await page.evaluate(s=>document.querySelector(s+' button[data-visit-presentation=current]').click(),sel);
 assert.equal(await current.getAttribute('aria-pressed'),'true');assert.equal(await img.count(),0);
 await page.evaluate(()=>{location.hash='#castle'});
 await page.locator('#castle-panel .castle-overview').waitFor({state:'visible',timeout:15000});
 assert.equal(await page.getByText('Imágenes del Teatro antes de la reforma',{exact:true}).count(),0);
 assert.deepEqual(errors,[]);
 console.log('Atlas',width,'álbum histórico sin paradas visitadas; pestañas, siguiente y vuelta a Actual/Castillo verificados.');
 await page.close();
}
if(!prior){
 const page=await browser.newPage({viewport:{width:390,height:820},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(route('simulador/theatre'),{waitUntil:'domcontentloaded'});
 const btn=page.locator('#sim-theatre-earlier');await btn.waitFor({state:'visible',timeout:45000});
 assert.equal(await page.locator('#sim-theatre-photos '+asset).count(),0);
 await page.evaluate(()=>document.querySelector('#sim-theatre-earlier').click());
 const simPhoto=page.locator('#sim-theatre-photos '+asset);await simPhoto.waitFor({state:'attached',timeout:15000});
 assert.deepEqual(await simPhoto.evaluate(async e=>{e.closest('details').open=true;e.loading='eager';await e.decode();return [e.naturalWidth,e.naturalHeight];}),[1120,473]);
 assert.equal(await page.evaluate(()=>window.territoryStatus.stop),null);
 await page.evaluate(()=>document.querySelector('#sim-theatre-current').click());
 await simPhoto.waitFor({state:'detached',timeout:15000});
 assert.deepEqual(errors,[]);
 console.log('Simulador 390 conserva álbum histórico sin activar parada.');
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
