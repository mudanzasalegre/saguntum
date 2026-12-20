// Visual regression in the *regional* scene. Only the test browser gets a
// camera handle. Visiting an individual place would rebuild its model and
// conceal the v75 bug. Run with the same viewport and GPU for both builds.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {atlasPlaceIds} from '../../dist/js/atlas-order.js';

const [base='http://127.0.0.1:8000/',out,profile='desktop',filter='']=process.argv.slice(2);
assert(out,'Pass a directory for the screenshots after the site URL');
const places=JSON.parse(await readFile(new URL('../../dist/assets/mobile/places.json',import.meta.url)));
assert.deepEqual(places.map(p=>p.id),[...atlasPlaceIds]);
const phone=profile==='phone';
assert(phone||profile==='desktop');
const viewport=phone?{width:844,height:390}:{width:1070,height:680};

// Target height, camera offsets (east, south, height above target ground)
// and vertical field of view. A final pair overrides the place centroid.
const poses={
 'santa-maria':[12,-46,-57,58,43],
 'plaza-mayor':[5,32,-40,48,54],
 juderia:[6,42,-61,86,52],
 calvario:[4,-42,-67,55,43],
 berenguer:[5,-18,19,29,53],
 sangre:[8,24,-33,33,45],
 salvador:[9,-38,27,42,49],
 museo:[5,-15,21,24,52],
 portic:[5,64,43,59,48],
 domus:[6,-35,31,37,48],
 circo:[0,-4,12,25,48],
 'forum-plaza':[1,27,-16,42,55],
 diana:[3.03,4.3,-2.42,2.81,76,-.27885088388312446,39.67860276679842],
 necropolis:[1,20,-21,38,53],
 theatre:[12,-46,-98,61,48],
 castle:[8,105,-128,108,52],
 glorieta:[1,18,-65,78,54],
 ayuntamiento:[7,-18,-31,30,51],
 'trinquet-municipal':[5,-43,44,47,50],
 'ermita-sant-cristofol':[4,19,-28,24,48],
 'alqueria-aigua-fresca':[5,41,-44,38,48],
 horno:[30,46,-65,58,49],
 talleres:[12,88,89,112,54],
 'museo-industrial':[9,-54,49,46,49],
 gerencia:[6,107,-143,160,52],
 casino:[8,-36,38,41,49],
 begona:[11,-38,59,49,49],
 economato:[6,38,40,43,51],
 'barrio-obrero':[5,87,-111,129,54],
 sanatorio:[7,76,-93,98,51],
 'pantalan-paseo':[4,-92,119,71,55],
 'pantalan-maritimo':[4,-93,136,82,52],
 'grau-vell':[7,-36,45,38,51],
 'puerto-antiguo':[1,21,32,28,49],
 'marjal-moros':[3,16,24,17,50,-.2568743,39.6189302],
 'dunas-almarda':[1,36,26,28,54,-.19618,39.70625],
 'rio-palancia':[3,-100,135,118,54,-.277,39.6831]
};
assert.deepEqual(Object.keys(poses).sort(),[...atlasPlaceIds].sort());
const regions=[...new Set(places.map(p=>p.region))];
const wanted=filter?filter.split(','):regions;
for(const name of wanted)assert(regions.includes(name),name);
const hook=`
window.__freeZoom=([lon,lat,height,east,south,above,fov])=>{
 const p=project(lon,lat),floor=cameraFloor(p.x,p.z);
 animation=null;controls.autoRotate=false;viewLook?.reset();
 controls.target.set(p.x,floor+height,p.z);
 camera.position.set(p.x+east,floor+above,p.z+south);
 camera.fov=fov;camera.updateProjectionMatrix();controls.update();
 camera.clearViewOffset();camera.updateProjectionMatrix();setShadowFraming();
};`;
const errors=[],samples=[];
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows']});
try{
 const page=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400||/\/mobile\/[^/]+\.mesh(\?|$)/.test(r.url()))errors.push(r.url())});
 await page.route('**/js/app.js*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:await response.text()+hook});
 });
 // The camera hook above uses the original module bindings. Sites and
 // ?modules=packed would otherwise skip it and wait for an absent handle.
 const start=new URL(base);
 start.searchParams.set('modules','source');
 start.hash=wanted[0]==='sagunto'?'atlas':wanted[0];
 await page.goto(start.href,{waitUntil:'domcontentloaded',timeout:120000});
 await page.addStyleTag({content:`
 body div:not(:has(canvas)), #map-card,body::after,body::before,main::after,main::before{display:none!important}
 body *:not(:has(canvas)):not(canvas){visibility:hidden!important}
 aside,.map-card,#map-open,.minimap-wrap,canvas:not(:first-child){opacity:0!important}`});
 for(const region of wanted){
  const group=places.filter(p=>p.region===region),hash=region==='sagunto'?'atlas':region;
  if(region!==wanted[0])await page.evaluate(h=>location.hash=h,hash);
  await page.waitForFunction(([region,count])=>{
   const a=window.atlasStatus;
   return window.__freeZoom&&a?.ready&&a.activeRegion===region&&a.selected==='overview'&&
    a.loadedRegions.includes(region)&&a.graphics?.triangleCount>0&&document.querySelector('#loading.loaded')&&
    (a.nativePlaces.length+(a.streetPlaces?.length||0))>=count;
  },[region,group.length],{timeout:240000});
  if(new URL(base).searchParams.get('luz')==='noche'){
   await page.waitForFunction(()=>atlasStatus.illumination?.ready&&atlasStatus.illumination.receivers>0);
   assert.deepEqual(await page.evaluate(()=>[atlasStatus.lighting,atlasStatus.illumination.amount,atlasStatus.illumination.error]),['night',1,null]);
  }
  for(const {id,coordinate} of group){
   const [height,dx,dz,dy,angle,lon=coordinate[0],lat=coordinate[1]]=poses[id];
   const params=[lon,lat,height,dx,dz,dy,angle];
   await page.evaluate(p=>window.__freeZoom(p),params);
   await page.waitForTimeout(750);
   const v=await page.evaluate(()=>{
    const a=window.atlasStatus;
    return {hash:location.hash,selected:a.selected,native:a.nativePlaces,street:a.streetPlaces||[],triangles:a.graphics.triangleCount};
   });
   assert.equal(v.hash,'#'+hash);
   assert.equal(v.selected,'overview');
   assert(v.triangles>0);
   assert.deepEqual([...v.native,...v.street].sort(),group.map(p=>p.id).sort());
   if(!phone)assert(v.native.includes(id),id);
   await page.screenshot({path:join(out,id+'.jpg'),quality:90,timeout:60000});
   samples.push({id,params,...v});
  }
  console.log(profile,region,group.length,'free views');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS',profile,samples.length,'free views');
}finally{
 await writeFile(join(out,'free-zoom.json'),JSON.stringify({profile,viewport,samples,errors},null,2));
 await browser.close();
}
