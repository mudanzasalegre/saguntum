// Re-sample the authored lamp lenses after a model edit. Browser hooks are
// injected only in the local test response and are never served to visitors.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const [base='http://127.0.0.1:8249/']=process.argv.slice(2);
const url=new URL(base);
if(!['localhost','127.0.0.1'].includes(url.hostname))throw Error('Use a local Atlas');
url.searchParams.set('modules','source');
const browser=await chromium.launch({channel:process.env.CHROMIUM_CHANNEL||undefined,args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const rows={};
try{
 for(const region of ['atlas','puerto','dunas-almarda']){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.route(/\/js\/app\.js(?:\?.*)?$/,async route=>{
     const response=await route.fetch();
     const body=await response.text()+'\nwindow.readLightingStudy=()=>regionRoots.get(activeRegion);';
     await route.fulfill({response,body});
   });
   url.hash=region;
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.readLightingStudy?.()?.length&&window.atlasStatus?.ready&&atlasStatus.graphics?.triangleCount&&document.querySelector('#loading.loaded'),null,{timeout:210000});
   const lamps=await page.evaluate(async()=>{
     const T=await import('three'),p=new T.Vector3(),instance=new T.Matrix4(),result={};
     function visit(o){
       const g=o.geometry,tag=o.name;
       if(!g||!(/(vidrioFarol|lanternGlass|iluminacion · white|lampLens|entorno · lamp( · horno-entorno)?|presbOpal|stairOpal|lentes-luz · light|balizas-rasantes · light|museografia · light|lamparas · lamp|luminarias · lamp|lamparas-vidrio · paper|Bru i Vidal y Llueca · light|Torres Torres y Sant Cristòfol · light|Glorieta · light|difusores de farola)$/.test(tag)))return;
       const lens=result[tag]??=[];
       if(o.isInstancedMesh){
         for(let j=0;j<o.count;j++){
           o.getMatrixAt(j,instance);
           lens.push([...p.setFromMatrixPosition(instance).applyMatrix4(o.matrixWorld).toArray(),1]);
         }
         return;
       }
       const a=g.attributes.position;
       for(let j=0;j<a.count;j++){
         p.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld);
         const row=lens.find(q=>Math.hypot(q[0]-p.x,q[1]-p.y,q[2]-p.z)<.65);
         if(!row){lens.push([...p.toArray(),1]);continue;}
         const n=++row[3];
         row[0]+=(p.x-row[0])/n;row[1]+=(p.y-row[1])/n;row[2]+=(p.z-row[2])/n;
       }
     }
     for(const root of window.readLightingStudy()){
       root.updateMatrixWorld(true);root.traverse(visit);
     }
     if(atlasStatus.harbour?.lamps)result['Torres de la dársena · UTM']=atlasStatus.harbour.lamps.map(([x,z,y])=>[x,y,z,1]);
     for(const [k,v]of Object.entries(result))result[k]=v.map(r=>r.slice(0,3).map(x=>+x.toFixed(3)));
     return result;
   });
   if(errors.length)throw Error(errors.join('\n'));
   Object.assign(rows,lamps);
   console.log(region,Object.fromEntries(Object.entries(lamps).map(([k,a])=>[k,a.length])));
   await page.close();
 }
 if(Object.keys(rows).length<14)throw Error('Incomplete collection');
 const sorted=Object.fromEntries(Object.keys(rows).sort().map(k=>[k,rows[k]]));
 await writeFile(new URL('./fixtures.json',import.meta.url),'{\n'+Object.entries(sorted)
  .map(([k,v])=>'  '+JSON.stringify(k)+': '+JSON.stringify(v)).join(',\n')+'\n}\n');
}finally{await browser.close();}
