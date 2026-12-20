// Compare two builds using the very same browser and device profile. Includes
// off-camera meshes, hidden interiors, indices, world matrices and instances.
// The scene handle exists only in the intercepted response in this test.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const [base,out,region='atlas',device='desktop',control]=process.argv.slice(2);
assert(base && out,'Usage: node geometry-snapshot.mjs URL report.json [atlas|puerto|coast] [desktop|phone|tablet] [baseline.json]');
const [width,height]={desktop:[1440,900],phone:[390,844],tablet:[1024,768]}[device];
const touch=device!=='desktop',errors=[];
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400||/\/mobile\/[^/]+\.mesh(\?|$)/.test(r.url()))errors.push(r.url())});
 await page.route(/\/js\/(?:app|atlas-packed)\.js(?:\?.*)?$/,async route=>{
  const response=await route.fetch(),src=await response.text();
  let body=src;
  if(route.request().url().includes('atlas-packed.js')){
   // Match the one region registration, independent of minified symbol names.
   const pattern=/\.add\(([\w$]+)\),([\w$]+)\.set\(\1,([\w$]+)\),[\w$]+\.set\(\1,performance\.now/g;
   assert.equal([...src.matchAll(pattern)].length,1,'expected one region registration');
   body=src.replace(pattern,(line,region,roots,list)=>line.replace('.set('+region+','+list+')','.set('+region+',(window.__snapshotRoots=()=>'+list+','+list+'))'));
  }else body+='\nwindow.__snapshotRoots=()=>regionRoots.get(activeRegion);';
  await route.fulfill({response,body});
 });
 await page.goto(base+'#'+region,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__snapshotRoots?.()?.length&&window.atlasStatus?.ready&&atlasStatus.graphics?.triangleCount&&document.querySelector('#loading.loaded'),null,{timeout:240000});
 await page.waitForTimeout(1000);
 const raw=await page.evaluate(async()=>{
  const roots=window.__snapshotRoots(),meshes=[],seen=new Map(),parts=[],textures=[],maps=new Set();
  function attr(a){
   if(!a)return null;
   const bytes=a.isInterleavedBufferAttribute?a.data.array:a.array;
   if(!seen.has(bytes))seen.set(bytes,parts.push(bytes)-1);
   return [seen.get(bytes),a.count,a.itemSize,a.normalized,bytes.constructor.name];
  }
  for(const [index,root] of roots.entries()){
   root.updateMatrixWorld(true);
   root.traverse(o=>{
    const g=o.geometry;if(!g?.attributes.position)return;
    const names=[];for(let p=o;p&&p!==root;p=p.parent)if(p.name)names.unshift(p.name);
    const id=[index,root.name,...names].join('/');
    const map=o.material?.map;
    if((o.userData.castleFabric||o.userData.theatreFabric)&&map?.isDataTexture&&!maps.has(map)){
     maps.add(map);
     const {name,wrapS,wrapT,magFilter,minFilter,colorSpace,anisotropy,flipY,generateMipmaps,image}=map;
     textures.push({name,wrapS,wrapT,magFilter,minFilter,colorSpace,anisotropy,flipY,generateMipmaps,
      width:image.width,height:image.height,pixels:attr({array:image.data})});
    }
    const attributes=Object.fromEntries(Object.keys(g.attributes).sort().map(k=>[k,attr(g.attributes[k])]));
    meshes.push({id,attributes,indices:attr(g.index),instances:attr(o.instanceMatrix),colors:attr(o.instanceColor),count:o.count,
     transform:o.matrixWorld.toArray(),range:g.drawRange,groups:g.groups});
   });
  }
  // Limit copies entering WebCrypto simultaneously on a large desktop scene.
  const sums=[];
  for(let i=0;i<parts.length;i+=48){
   sums.push(...await Promise.all(parts.slice(i,i+48).map(async p=>{
    const data=await crypto.subtle.digest('SHA-256',p);
    return Array.from(new Uint8Array(data),b=>b.toString(16).padStart(2,'0')).join('');
   })));
  }
  return {native:atlasStatus.nativePlaces,street:atlasStatus.streetPlaces,meshes,sums,textures};
 });
 // Use the same JSON representation as the saved reference (infinite
 // draw ranges become null and unset optional properties are omitted).
 const report=JSON.parse(JSON.stringify(raw));
 assert.deepEqual(errors,[]);
 assert(report.meshes.length>0);
 await writeFile(out,JSON.stringify(report));
 console.log(region,device,report.native.length,'native',report.meshes.length,'meshes',report.sums.length,'buffers');
 if(control){
  const prev=JSON.parse(await readFile(control,'utf8'));
  const changed=report.sums.flatMap((x,i)=>x===prev.sums[i]?[]:[i]);
  if(changed.length)console.log('First changed buffers',changed.slice(0,12));
  assert.equal(changed.length,0);
  assert.equal(prev.sums.length,report.sums.length);
  assert.equal(prev.meshes.length,report.meshes.length);
  for(let i=0;i<prev.meshes.length;i++)assert.deepEqual(report.meshes[i],prev.meshes[i],prev.meshes[i].id);
  assert.deepEqual(report.native,prev.native);
  assert.deepEqual(report.street,prev.street);
  assert.deepEqual(report.textures,prev.textures);
  console.log('Identical geometry and placement');
 }
}finally{await browser.close()}
