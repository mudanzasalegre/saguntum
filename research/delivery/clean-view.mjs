// Verify immersive controls, touch sizes, shortcuts, and direct links.
import {chromium,devices} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://127.0.0.1:8000/?assets=vps&modules=packed';
const out=process.argv[3]||'research/qa-delivery/clean';
const browser=await chromium.launch({args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});
await mkdir(out,{recursive:true});
try{
 for(const [name,opts,hash] of [
  ['desktop',{viewport:{width:1600,height:900}},'plaza-mayor/plaza-soportales'],
  ['phone',devices['iPhone 13'],'santa-maria/santa-maria-capillas'],
  ['tablet',devices['iPad Pro 11 landscape'],'puerto']
 ]){
  const u=new URL(base);u.hash=hash;
  const context=await browser.newContext({...opts,serviceWorkers:'block'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const click=id=>opts.hasTouch?p.tap('#'+id):p.click('#'+id);
  await p.goto(u.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.atlasStatus?.graphics?.triangleCount>0,undefined,{timeout:100000});
  if(name!=='tablet'&&u.searchParams.get('assets')!=='local')
   await p.waitForFunction(()=>window.atlasStatus?.blender?.phase==='ready'&&
    window.atlasStatus.blender.expectedTextures===window.atlasStatus.blender.textures,undefined,{timeout:45000});
  const route=await p.evaluate(()=>location.hash);
  assert.equal(route,'#'+hash);
  await click('layers-button');await click('atlas-hide-ui');
  const restore=p.locator('#atlas-show-ui');
  await restore.waitFor({state:'visible'});
  assert.equal(await p.locator('main').isVisible(),false);
  assert.equal(await p.locator('#world canvas').isVisible(),true);
  const b=await restore.boundingBox();
  assert(b.width>=44&&b.height>=44&&b.x>0&&b.y>0&&b.x+b.width<=p.viewportSize().width+.01);
  await p.waitForTimeout(600);
  await p.screenshot({path:join(out,name+'.jpg'),quality:92,scale:'css'});
  await click('atlas-show-ui');
  assert.equal(await restore.isVisible(),false);
  assert.equal(await p.locator('#layers-button').getAttribute('aria-expanded'),'false');
  await p.keyboard.press('h');await restore.waitFor({state:'visible'});
  await p.keyboard.press('Escape');
  assert.equal(await restore.isVisible(),false);
  assert.equal(await p.evaluate(()=>location.hash),route);
  await click('layers-button');
  await p.locator('#atlas-resolution').focus();
  await p.keyboard.press('h');
  assert.equal(await restore.isVisible(),false);
  await p.keyboard.press('Tab');
  await click('atlas-hide-ui');
  await p.evaluate(()=>{location.hash='atlas'});
  await restore.waitFor({state:'hidden'});
  assert.equal(await p.locator('#layers-button').isVisible(),true);
  assert.deepEqual(errors,[]);
  console.log(name,route,'immersive view, Esc, H, hashchange, touch and keyboard OK');
  await context.close();
 }
}finally{await browser.close()}
