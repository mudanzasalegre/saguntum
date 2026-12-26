// Run against the local static server or a published release. Optional engine
// and device arguments keep the touch path reproducible on macOS and Windows.
import assert from 'node:assert/strict';
import {chromium,webkit,firefox} from 'playwright';
import {sectors} from '../../dist/js/atlas-sectors.js';
import {sectorIndex} from '../../dist/js/sector-index.js';
const [base='http://127.0.0.1:8000/',engine='chromium',device='mobile',mode='all']=process.argv.slice(2);
const sizes={mobile:[390,844],tablet:[820,1180],desktop:[1440,900],small:[320,568]};
const [width,height]=sizes[device],touch=device!=='desktop';
const options=engine==='chromium'?{args:process.env.SAGUNTUM_HARDWARE?
  ['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {};
const browser=await ({chromium,webkit,firefox})[engine].launch(options);
const errors=[],missing=[];
const seen=[];
try{
 const ctx=await browser.newContext({viewport:{width,height},screen:{width,height},reducedMotion:'reduce',
  hasTouch:touch,isMobile:touch&&engine!=='firefox',deviceScaleFactor:1});
 const page=await ctx.newPage();
 page.setDefaultTimeout(75000);page.setDefaultNavigationTimeout(120000);
 page.on('pageerror',e=>errors.push(String(e).slice(0,200)));
 page.on('response',r=>{if(r.status()>=400)missing.push([new URL(r.url()).pathname,r.status()]);});
 const click=async selector=>{
  const b=page.locator(selector);
  await b.waitFor({state:'visible'});
  await (touch?b.tap():b.click());
 };
 const nav=async hash=>page.goto(new URL(hash,base).href,{waitUntil:'domcontentloaded'});
 const capture=async (label,selector='body')=>{
  await page.waitForTimeout(380);
  const check=await page.locator(selector).evaluate(node=>({
   pageOverflow:document.documentElement.scrollWidth-innerWidth,
   overflow:node.scrollWidth-node.clientWidth,hash:location.hash,
   broken:[...node.querySelectorAll('img')].some(i=>i.complete&&!i.naturalWidth&&!i.hidden&&i.offsetWidth)
  }));
  assert.ok(check.pageOverflow<=1&&check.overflow<=1,label+' '+JSON.stringify(check));
  if(selector!=='body')assert.equal(check.broken,false,label+' image');
  if(process.env.SAGUNTUM_SCREENSHOTS)await page.screenshot({path:process.env.SAGUNTUM_SCREENSHOTS+'/'+device+'-'+engine+'-'+label+'.png',timeout:30000});
  seen.push(label);console.log('PASS',label,check.hash);
 };
 const waitSector=async(id,aerial=false,sim=false)=>{
  await page.waitForFunction(([id,aerial,sim])=>{
   const s=sim?window.territoryStatus:window.atlasStatus;
   return s?.sector===id&&s.sectorAerial===aerial&&s.ready&&(sim||s.graphics?.triangleCount>0);
  },[id,aerial,sim],{timeout:150000});
  await page.locator('#sector-strip').waitFor({state:'visible'});
  assert.equal(await page.locator('#sector-strip .sb-street').isVisible(),id==='carrer-major');
 };
 const photos=async()=>{
  await click('#sector-strip .sb-compare');
  await page.waitForFunction(()=>document.querySelector('.sector-photo[open] img')?.naturalWidth>100);
  await capture('photo','.sector-photo');
  await click('.sector-photo .sb-dismiss');
 };
 if(['all','2d'].includes(mode)){
  await nav('?vista=ligera#sector/santa-anna');
  await page.waitForFunction(()=>window.atlasStatus?.mode==='ortofoto'&&document.querySelector('.sector-ortho img')?.naturalWidth>0);
  assert.equal(await page.locator('main select option').count(),sectors.length+1);
  await page.locator('main select').selectOption('ciudad-dormida');
  await page.waitForFunction(()=>window.atlasStatus?.sector==='ciudad-dormida'&&document.querySelector('.sector-ortho img')?.naturalWidth>0);
  assert.match(await page.locator('.more a').first().getAttribute('href'),/#sector\/ciudad-dormida$/);
  await capture('light');
  await nav('?vista=plano#sector/la-gola');
  await page.locator('canvas.fallback-scene[aria-label*="Ortofoto"]').waitFor();
  await capture('plan');
  await click('#sector-strip [data-pose=high]');
  await page.waitForURL(/#sector\/la-gola\/aerea$/);
  await capture('plan-aerial');
  await nav('?vista=plano#sector/carrer-major/oeste');
  await page.locator('#sector-strip .sb-street').waitFor();
  await click('#sector-strip [data-pose=high]');
  await page.waitForURL(/#sector\/carrer-major\/oeste\/aerea$/);
  await capture('plan-major-west','#sector-strip');
  await nav('?vista=ligera#sector/carrer-major/oeste');
  await page.waitForFunction(()=>window.atlasStatus?.mode==='ortofoto'&&document.querySelector('.sector-ortho img')?.naturalWidth>0);
  assert.match(await page.locator('.more a').first().getAttribute('href'),/#sector\/carrer-major\/oeste$/);
  await capture('light-major-west');
 }
 if(mode!=='2d'){
  if(mode==='street'||mode==='all'){
   await nav('#sector/carrer-major');
   await waitSector('carrer-major');
   await click('#sector-strip .sb-street');
   await page.waitForURL(/#sector\/carrer-major\/oeste$/);
   await waitSector('carrer-major');
   await page.locator('#sector-strip .sb-street').filter({hasText:'45'}).waitFor();
   await capture('major-west','#sector-strip');
   await photos();
   await click('#sector-strip [data-pose=high]');
   await waitSector('carrer-major',true);
   await page.waitForURL(/#sector\/carrer-major\/oeste\/aerea$/);
   await capture('major-west-roof','#sector-strip');
   await click('#sector-strip a');
   await waitSector('carrer-major',true,true);
   await page.waitForURL(/#simulador\/sector\/carrer-major\/oeste\/aerea$/);
   await click('#sector-strip [data-pose=near]');
   await waitSector('carrer-major',false,true);
   await page.waitForURL(/#simulador\/sector\/carrer-major\/oeste$/);
   await capture('major-west-simulator','#sector-strip');
   await click('#sector-strip .sb-street');
   await page.waitForURL(/#simulador\/sector\/carrer-major$/);
   await page.locator('#sector-strip .sb-street').filter({hasText:'Sant Miquel'}).waitFor();
   await capture('major-east-simulator','#sector-strip');
   await click('#sector-strip .sb-street');
   await page.waitForURL(/#simulador\/sector\/carrer-major\/oeste$/);
   await page.locator('#sector-strip .sb-street').filter({hasText:'45'}).waitFor();
   await click('#sector-strip a');
   await waitSector('carrer-major');
   await page.waitForURL(/#sector\/carrer-major\/oeste$/);
   await capture('major-west-back','#sector-strip');
  }
  if(mode==='progressive'){
   await nav('?atlas3d=progresivo#sector/santa-anna');
   await waitSector('santa-anna',false,true);
   await photos();await capture('progressive');
  }else if(mode!=='street'){
   if(mode==='direct')await nav('#sector/ciudad-dormida');
   else{
    await nav('#atlas');
    await page.waitForFunction(()=>window.atlasStatus?.ready&&window.atlasStatus.graphics?.triangleCount>0,null,{timeout:150000});
    assert.equal(await page.title(),'SAGUNTUM · Sagunto y Puerto de Sagunto');
    await capture('atlas');
    await click('#sectors-button');
    await page.waitForFunction(()=>document.querySelector('.sb-card img')?.naturalWidth>100);
    await capture('chooser','#sector-browser');
    if(await page.locator('.sb-mobile').isVisible())await page.locator('.sb-mobile').selectOption('ciudad-dormida');
    else await click('[data-key="ciudad-dormida"]');
    await click('#sector-browser [data-pose=near]');
   }
   await waitSector('ciudad-dormida');
   await capture('near','#sector-strip');
   await photos();
   await click('#sector-strip [data-pose=high]');
   await waitSector('ciudad-dormida',true);
   if(touch)await page.setViewportSize({width:height,height:width});
   await capture('aerial','#sector-strip');
   await click('#sector-strip a');
   await waitSector('ciudad-dormida',true,true);
   await capture('sim','#sector-strip');
   if(touch)await page.setViewportSize({width,height});
   await click('#sector-strip .sb-change');
   await click('#sector-browser [data-tab=grid]');
   assert.equal(await page.locator('.sb-grid select option').count(),Object.keys(sectorIndex).length);
   await page.locator('.sb-grid select').selectOption('5_-2');
   await click('.sb-grid [data-zoom=in]');
   await capture('grid','#sector-browser');
   await click('.sb-grid-open');
   await waitSector('5_-2',false,true);
   await capture('tile','#sector-strip');
   await click('#sector-strip .sb-change');
   await click('#sector-browser [data-tab=views]');
   if(await page.locator('.sb-mobile').isVisible())await page.locator('.sb-mobile').selectOption('santa-anna');
   else await click('[data-key="santa-anna"]');
   await click('#sector-browser [data-pose=near]');
   await waitSector('santa-anna',false,true);
   await click('#sector-strip a');
   await waitSector('santa-anna');
   await capture('back','#sector-strip');
   await click('#sector-strip .sb-exit');
   await page.waitForURL(/#sagunto$/);
   await page.locator('#sector-strip').waitFor({state:'hidden'});
   await capture('region');
  }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 console.log(engine,device,seen.length,'checks passed');
}catch(error){
 console.error('Stopped after',seen.at(-1),errors.slice(0,3),missing.slice(0,3));throw error;
}finally{await browser.close();}
