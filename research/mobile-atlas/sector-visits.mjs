// The sector sheets remain research inputs. These tests guard the public
// UI, old bookmarks, map controls, folded state and keyboard access.
import assert from 'node:assert/strict';
import {chromium,webkit,firefox} from 'playwright';
import fs from 'node:fs/promises';
import {sectors,readSector} from '../../dist/js/atlas-sectors.js';
const [base='http://127.0.0.1:8000/',engine='chromium',device='mobile',mode='all']=process.argv.slice(2);
const sizes={mobile:[390,844],tablet:[820,1180],desktop:[1280,974],small:[320,568],landscape:[812,375],short:[568,320],wide:[1440,900]};
const [width,height]=sizes[device],touch=!['desktop','wide'].includes(device);
const options=engine==='chromium'?{args:process.env.SAGUNTUM_HARDWARE?
  ['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {};
const browser=await ({chromium,webkit,firefox})[engine].launch(options);
const errors=[],missing=[],out=process.env.SAGUNTUM_SCREENSHOTS;
if(out)await fs.mkdir(out,{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width,height},screen:{width,height},reducedMotion:'reduce',
  hasTouch:touch,isMobile:touch&&engine!=='firefox',deviceScaleFactor:1,serviceWorkers:'block'});
 const page=await ctx.newPage();
 page.setDefaultTimeout(25000);page.setDefaultNavigationTimeout(120000);
 page.on('pageerror',e=>errors.push(String(e).slice(0,200)));
 page.on('response',r=>{if(r.status()>=400)missing.push([new URL(r.url()).pathname,r.status()]);});
 const click=async selector=>{
  const b=page.locator(selector);
  await b.waitFor({state:'visible'});
  await (touch?b.tap():b.click());
 };
 const nav=async(hash,params={})=>{
  const u=new URL(base);u.hash=hash;
  for(const [k,v]of Object.entries(params))u.searchParams.set(k,v);
  await page.goto(u.href,{waitUntil:'domcontentloaded'});
 };
 async function check(name){
  await page.waitForTimeout(330);
  const state=await page.evaluate(()=>({
   legacy:!!document.querySelector('#sectors-button,#sector-browser,#sector-strip,.sb-tabs,.sector-ortho,[aria-label="Sectores y ortofotos"]'),
   tags:[...document.querySelectorAll('option,a,button')].map(e=>e.textContent.trim()).filter(t=>/^(Explorar )?Sectores( y ortofotos.*)?$/i.test(t)),
   overflow:document.documentElement.scrollWidth-innerWidth,hash:location.hash,
   pending:performance.getEntriesByType('resource').map(e=>e.name).some(u=>/sector-browser\.js|sector-photo\.js|sectors\.css/.test(u))
  }));
  if(out)await page.screenshot({path:out+'/'+device+'-'+engine+'-'+name+'.png',timeout:30000});
  assert.equal(state.legacy,false);assert.deepEqual(state.tags,[]);assert(!state.pending);
  assert(state.overflow<=1,name+' '+JSON.stringify(state));
  console.log('PASS',name,state.hash);
 }
 async function toggle(sim,label){
  const button=sim?'#sim-map-toggle':'#map-toggle',box=sim?'#sim-map-box':'#map-card',canvas=sim?'#sim-map':'#minimap';
  const btn=page.locator(button),card=page.locator(box);
  await btn.waitFor({state:'visible'});
  const clearPanel=async()=>{
   if(await page.locator('#fallback-dismiss').isVisible())await click('#fallback-dismiss');
   if(await page.locator('#catalog-close').isVisible())await click('#catalog-close');
  };
  if(!sim)await clearPanel();
  assert.equal(await btn.getAttribute('aria-expanded'),'true');
  await check(label);
  const a=await btn.boundingBox();
  assert(a.width>=44&&a.height>=44&&a.x>=0&&a.y>=0&&a.x+a.width<=width+.01&&a.y+a.height<=height+.01,JSON.stringify(a));
  const overlap=await card.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return [...document.querySelectorAll('.sim-tools button,.sim-bottom,.view-toolbar,#start-tour,.right-tools button[id],.right-tools summary,.right-tools details[open] button')].filter(o=>{
    const b=o.getBoundingClientRect();
    return b.width&&b.height&&getComputedStyle(o).visibility==='visible'&&
     Math.min(b.right,r.right)-Math.max(b.left,r.left)>1&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>1;
   }).map(o=>o.id||o.className);
  });
  assert.deepEqual(overlap,[],label+' control overlaps '+overlap);
  await click(button);
  await check(label+'-folded');
  assert.equal(await page.locator(canvas).isVisible(),false);
  assert.equal(await btn.getAttribute('aria-expanded'),'false');
  assert.equal(await btn.getAttribute('aria-label'),'Mostrar minimapa');
  const b=await card.boundingBox();
  assert(b.width<=48&&b.height<=48&&b.x>=0&&b.y>=0&&b.x+b.width<=width+.01&&b.y+b.height<=height+.01,JSON.stringify(b));
  if(touch)await click(button);
  else{await btn.focus();await page.keyboard.press('Enter');}
  assert.equal(await page.locator(canvas).isVisible(),true);
  assert.equal(await btn.getAttribute('aria-expanded'),'true');
  if(sim){
   await click('#sim-expand');
   assert.equal(await btn.isVisible(),false);
   assert.equal(await page.locator('#sim-expand').getAttribute('aria-expanded'),'true');
   await click('#sim-expand');await btn.waitFor({state:'visible'});
  }else{
   await click('#map-open');
   await page.locator('#info-dialog[open]').waitFor();await page.keyboard.press('Escape');
   await page.locator('#info-dialog[open]').waitFor({state:'hidden'});
   await click(button);await page.reload({waitUntil:'domcontentloaded'});
   await btn.waitFor({state:'visible'});
   assert.equal(await btn.getAttribute('aria-expanded'),'false');
   await page.locator('.loading.loaded').waitFor({state:'attached',timeout:85000});
   await clearPanel();
   await click(button);
  }
 }
 if(mode!=='3d'){
  for(const s of sectors)assert.equal(readSector('#sector/'+s.id).region,s.region);
  for(const [old,to]of [['ciudad-dormida','puerto'],['carrer-major/oeste/aerea','sagunto'],['frares','marjal-moros/ceacv'],['invalido','atlas']]){
   await nav('sector/'+old,{vista:'ligera'});
   await page.waitForFunction(()=>window.atlasStatus?.mode&&location.hash.indexOf('sector/')===-1);
   assert.equal(new URL(page.url()).hash,'#'+to);await check('legacy-'+to.split('/')[0]);
  }
  await nav('atlas',{vista:'plano'});await page.waitForFunction(()=>window.atlasStatus?.mode==='2d',null,{timeout:85000});
  await toggle(false,'atlas-2d');
 }
 if(mode!=='2d'){
  await nav('atlas');
  await page.waitForFunction(()=>window.atlasStatus?.graphics?.triangleCount>0,null,{timeout:120000});
  await toggle(false,'atlas');
  for(const [name,hash,query]of [['sim','simulador',{}],['progressive','puerto',{atlas3d:'progresivo'}]]){
   await nav(hash,query);
   await page.waitForFunction(()=>window.territoryStatus?.ready&&window.territoryStatus?.triangles>0,null,{timeout:120000});
   await toggle(true,name);
  }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
} catch(e){console.error(errors,missing);throw e;}finally{await browser.close()}
