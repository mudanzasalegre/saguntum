// End-to-end test of a registered indoor study in both renderers.
import {chromium,devices} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const [base='http://127.0.0.1:8000/?assets=vps&modules=packed',out='research/qa-delivery/room',profile='desktop',types='atlas,sim',sites='juderia,calvario']=process.argv.slice(2);
const sizes={desktop:{viewport:{width:1366,height:840}},phone:{...devices['iPhone 13'],deviceScaleFactor:1.75},
 tablet:{...devices['iPad Pro 11 landscape'],deviceScaleFactor:1.5}};
const data={
 juderia:{stop:'juderia-antigons',triangles:7230},
 calvario:{stop:'calvario-portada',triangles:15424}
};
const browser=await chromium.launch({args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});
await fs.mkdir(out,{recursive:true});
try{
 for(const view of types.split(','))for(const id of sites.split(',')){
  const tags=[profile,view,id].join('-'),errors=[],warnings=[];
  const cfg=data[id];
  const u=new URL(base);
  if(view==='prog')u.searchParams.set('atlas3d','progresivo');
  u.hash=(view==='sim'?'simulador/':'')+id+'/'+cfg.stop;
  const page=await browser.newPage({...sizes[profile],serviceWorkers:'block',reducedMotion:'reduce'});
  page.setDefaultTimeout(25000);
  const shot=async label=>page.screenshot({path:out+'/'+tags+'-'+label+'.jpg',quality:90,scale:'css'});
  const read=async()=>page.evaluate(id=>{
   const t=window.territoryStatus,a=window.atlasStatus,s=t||a;
   const b=t?t?.heritage?.blender?.[id]:a?.blender;
   return {id:s?.selected,mode:s?.mode,stop:s?.stop,f:t?.heritage?.failures,b,active:!!document.querySelector('#visit-room[open]')};
  },id);
  page.on('pageerror',e=>errors.push(String(e.stack||e).slice(0,320)));
  page.on('console',m=>{if(m.type()==='error'||/Vista interior|Interior de la visita/i.test(m.text()))warnings.push(m.text().slice(0,200));});
  try{
   await page.goto(u.href,{waitUntil:'domcontentloaded',timeout:110000});
   await page.waitForFunction(key=>{
    const t=window.territoryStatus,a=window.atlasStatus,b=t?t?.heritage?.blender?.[key]:a?.blender;
    return ['ready','native'].includes(b?.phase)||a?.mode==='2d';
   },id,{timeout:108000});
   const before=await read();
   console.log(tags,'start',JSON.stringify(before));
   assert.equal(before.b?.phase,'ready');
   assert.equal(before.stop,cfg.stop);
   const button=page.locator('.visit-room-entry:visible');
   await button.waitFor({state:'visible'});
   await button.scrollIntoViewIfNeeded();
   await page.waitForTimeout(720);await shot('before');
   const click=locator=>profile==='desktop'?locator.click():locator.tap();
   await click(button);
   const dialog=page.locator('#visit-room[open]');
   await dialog.waitFor();
   await page.waitForFunction(id=>{
    const t=window.territoryStatus,b=t?t.heritage?.blender?.[id]:window.atlasStatus?.blender;
    return b?.interior?.triangles>0&&b.expectedTextures>=2&&b.expectedTextures===b.textures;
   },id,{timeout:42000});
   await page.waitForTimeout(580);await shot('entry');
   const s=(await read()).b.interior;
   // The cord behind the visitor is outside the initial camera frustum.
   assert.equal(s.total,cfg.triangles,JSON.stringify(s));
   assert(s.triangles>0&&s.triangles<=s.total,JSON.stringify(s));
   const control=name=>dialog.locator('[data-room="'+name+'"]');
   await click(control('zoom'));
   await page.waitForFunction(([id,fov])=>{
    const t=window.territoryStatus,b=t?t.heritage?.blender?.[id]:window.atlasStatus?.blender;
    return b.interior.fov<fov;
   },[id,s.fov]);
   assert((await read()).b.interior.fov<s.fov);
   await page.keyboard.down('w');await page.waitForTimeout(470);await page.keyboard.up('w');
   const moved=(await read()).b.interior;
   assert(Math.hypot(...moved.eye.map((v,i)=>v-s.eye[i]))>.01,'walking blocked');
   const {width:w,height:h}=page.viewportSize();
   await page.mouse.move(.3*w,.5*h);await page.mouse.down();await page.mouse.move(.65*w,.55*h,{steps:5});await page.mouse.up();
   await page.waitForTimeout(160);
   assert.notEqual((await read()).b.interior.yaw,s.yaw);
   await shot('walk');
   await click(control('reset'));
   await page.waitForTimeout(150);
   assert.deepEqual((await read()).b.interior.eye,s.eye);
   if(profile!=='desktop'){
    await control('forward').tap();
    await page.waitForTimeout(200);
    const stepped=(await read()).b.interior;
    assert(Math.hypot(...stepped.eye.map((v,i)=>v-s.eye[i]))>.05,'single touch step');
    await control('reset').tap();
   }
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'hidden'});await click(button);
   await dialog.waitFor();await click(control('leave'));
   await dialog.waitFor({state:'hidden'});await page.waitForTimeout(440);
   assert.equal(new URL(page.url()).hash,u.hash);
   assert.equal((await read()).b.interior,undefined);
   assert.equal((await read()).b.mode,before.b.mode);
   assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
   console.log(tags,'PASS',s.triangles,'triangles',s.calls,'draws');
  }catch(e){
   console.error(tags,JSON.stringify(await read()),errors,warnings);
   await shot('error').catch(()=>{});throw e;
  }finally{await page.close();}
 }
}finally{await browser.close();}
