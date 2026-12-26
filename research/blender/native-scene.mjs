// Node 24+, @napi-rs/canvas 0.1.80. Use the same local Three r180 modules,
// constructors, context claims and terrain as the Atlas. No public downloads.
import {readFile,mkdir,writeFile,open} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {atlasPlaceIds} from '../../dist/js/atlas-order.js';
registerThreeTestLoader();
const require=createRequire(process.env.SAGUNTUM_CANVAS_ROOT?
 pathToFileURL(resolve(process.env.SAGUNTUM_CANVAS_ROOT,'index.cjs')):import.meta.url);
const canvas=require('@napi-rs/canvas');
const dist=new URL('../../dist/',import.meta.url);
const digest=b=>createHash('sha256').update(b).digest('hex');
const round=x=>Math.round(x*1000)/1000;
const T=await import('three');
const moduleAt=name=>import(new URL('js/'+name+'.js',dist));
const args=process.argv.slice(2),id=args[0];
const number=atlasPlaceIds.indexOf(id)+1;
assert.ok(number&&args[1],'node research/blender/native-scene.mjs plaza-mayor PRIVATE_FOLDER');
const folder=resolve(args[1]);
assert(!pathToFileURL(folder+'/').href.startsWith(dist.href),'Private exports must stay outside dist.');
await mkdir(folder,{recursive:true});
const inputs=new Map(),pending=new Set();
async function local(path){
 const url=new URL(path,dist);
 assert.ok(url.href.startsWith(dist.href),'Only local files from dist are allowed');
 const data=await readFile(url);
 inputs.set(url.href.slice(dist.href.length),digest(data));
 return data;
}
globalThis.fetch=async input=>{
 try{return new Response(await local(String(input)));}
 catch(error){if(error.code==='ENOENT')return new Response('',{status:404});throw error;}
};
globalThis.matchMedia=()=>({matches:false});
globalThis.createImageBitmap=async blob=>{
 const img=await canvas.loadImage(Buffer.from(await blob.arrayBuffer()));
 const c=canvas.createCanvas(img.width,img.height);
 c.getContext('2d').drawImage(img,0,0);c.close=()=>{};
 return c;
};
globalThis.document={
 createElement(type){if(type==='canvas')return canvas.createCanvas(1,1);throw Error('Elemento no esperado '+type);},
 createElementNS(_,type){
  if(type!=='img')return this.createElement(type);
  const c=canvas.createCanvas(1,1),listeners={};
  c.addEventListener=(event,listener)=>{listeners[event]=listener;};
  c.removeEventListener=event=>{delete listeners[event];};
  Object.defineProperty(c,'src',{set(url){
   const task=local(url).then(buf=>canvas.loadImage(buf)).then(img=>{
    c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);listeners.load?.call(c);
   }).catch(error=>{listeners.error?.call(c,error);console.warn(String(error));}).finally(()=>pending.delete(task));
   pending.add(task);
  }});
  return c;
 },
 querySelector:()=>({checked:true})
};
const {project}=await moduleAt('territory-coordinates');
const {loadElevation,makeSampler}=await moduleAt('territory-ground');
const {loadHeritageCatalog,registerFrame}=await moduleAt('territory-heritage-catalog');
const {buildHeritageModel,modelId,releaseModel}=await moduleAt('territory-heritage-models');
const {reliefDelta}=await moduleAt('territory-heritage-relief');
const world=JSON.parse(await local('assets/territory/world.json'));
const heightAt=makeSampler(await loadElevation(world.terrain)),inventory=await loadHeritageCatalog(project);
assert.deepEqual(inventory.issues,[]);
const place=inventory.places.find(p=>p.id===id);
const key=modelId(id);
const center=[place.x,heightAt(place.x,place.z),place.z];
const main=inventory.places.find(p=>p.id===key)||inventory.places.find(p=>modelId(p.id)===key);
const {a,b,c,d,tx,tz}=registerFrame(main,project);
const out={version:1,id,key,number,title:place.name,crs:'EPSG:25830',
 origin:[center[0]+730000,4395000-center[2],center[1]],center,atlas:{a,b,c,d,tx,tz},
 revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
 geometries:[],images:[],materials:[],objects:[],lights:[],inputs:{}};
const model=await buildHeritageModel(key,{...inventory,heightAt,project,needed:()=>true});
assert.ok(model?.group,'Missing native model');
model.setDensity(0,2,place.x,place.z);
await Promise.all([...pending]);
const objects=new Map();
for(const flag of [1,2]){
 model.setHistorical(flag===2);
 model.group.updateMatrixWorld(true);
 model.group.traverseVisible(o=>{if(o.isMesh||o.isPointLight)objects.set(o,(objects.get(o)||0)|flag);});
}
model.setHistorical(false);
model.group.updateMatrixWorld(true);
const geometryIds=new Map(),imageIds=new Map(),materialIds=new Map();
const stream=await open(join(folder,'mesh.bin'),'w');
let offset=0;
async function raw(view){
 const bytes=Buffer.from(view.buffer,view.byteOffset,view.byteLength);
 const info={offset,bytes:bytes.length,type:view.constructor.name};
 let n=0;
 while(n<bytes.length){
  const {bytesWritten}=await stream.write(bytes,n,bytes.length-n,offset+n);
  assert.ok(bytesWritten);n+=bytesWritten;
 }
 offset+=bytes.length;
 return info;
}
async function imageInfo(t){
 if(!t?.image)return null;
 const src=t.image;
 if(!imageIds.has(src)){
  let png;
  if(src.toBuffer)png=src.toBuffer('image/png');
  else if(src.data instanceof Uint8Array||src.data instanceof Uint8ClampedArray){
   const {width:w,height:h,data}=src;
   const channels=data.length/(w*h);
   if(channels!==4&&channels!==3&&channels!==1)return null;
   const c=canvas.createCanvas(w,h),ctx=c.getContext('2d'),img=ctx.createImageData(w,h);
   if(channels===4)img.data.set(data);
   else for(let j=0;j<w*h;j++){
    for(let k=0;k<3;k++)img.data[4*j+k]=data[j*channels+(channels===1?0:k)];
    img.data[4*j+3]=255;
   }
   ctx.putImageData(img,0,0);png=c.toBuffer('image/png');
  }else return null;
  const sha=digest(png),file='texture-'+sha+'.png';
  let i=out.images.findIndex(x=>x.file===file);
  if(i<0){i=out.images.length;await writeFile(join(folder,file),png);out.images.push({file,width:src.width,height:src.height});}
  imageIds.set(src,i);
 }
 t.updateMatrix();
 return {image:imageIds.get(src),matrix:t.matrix.toArray(),flipY:t.flipY,colorSpace:t.colorSpace,wrap:[t.wrapS,t.wrapT]};
}
async function mat(m){
 if(materialIds.has(m))return materialIds.get(m);
 const data={name:m.name,type:m.type,base:m.color?.toArray(),emissive:m.emissive?.toArray(),
  emission:m.emissiveIntensity,roughness:m.roughness,metalness:m.metalness,alphaTest:m.alphaTest,
  transparent:m.transparent,opacity:m.opacity,vertexColors:m.vertexColors,side:m.side,bumpScale:m.bumpScale,
  normalScale:m.normalScale?.toArray()};
 for(const name of ['map','normalMap','bumpMap','roughnessMap','alphaMap','emissiveMap']){
  if(m[name])data[name]=await imageInfo(m[name]);
 }
 const index=out.materials.length;
 materialIds.set(m,index);out.materials.push(data);return index;
}
async function geometry(g){
 if(geometryIds.has(g))return geometryIds.get(g);
 const data={groups:g.groups,attributes:{}};
 for(const k of ['position','normal','uv','color']){
  const attr=g.attributes[k];if(!attr)continue;
  let a=attr.array;
  if(!(a instanceof Float32Array)||attr.isInterleavedBufferAttribute||attr.normalized){
   a=new Float32Array(attr.count*attr.itemSize);
   for(let i=0;i<attr.count;i++)for(let j=0;j<attr.itemSize;j++)a[i*attr.itemSize+j]=attr.getComponent(i,j);
  }
  data.attributes[k]={...await raw(a),itemSize:attr.itemSize};
 }
 if(g.index)data.index=await raw(g.index.array);
 data.triangles=(g.index?.count??g.attributes.position.count)/3;
 assert(Number.isInteger(data.triangles));
 const index=out.geometries.length;
 out.geometries.push(data);geometryIds.set(g,index);return index;
}
try{
 for(const [obj,phase]of objects){
  const matrix=obj.matrixWorld.toArray(),name=obj.name;
  if(obj.isPointLight){
   out.lights.push({name,phase,matrix,color:obj.color.toArray(),intensity:obj.intensity,distance:obj.distance});
   continue;
  }
  let context=false,owner;
  for(let p=obj;p;p=p.parent){
   if(p===model.contextGroup)context=true;
   owner??=p.userData.territoryPlace;
  }
  const {component,materialKind,readingLayer,period}=obj.userData;
  const materials=[];
  for(const m of Array.isArray(obj.material)?obj.material:[obj.material])materials.push(await mat(m));
  const g=await geometry(obj.geometry);
  const item={name,phase,context,owner,component,materialKind,readingLayer,period,matrix,geometry:g,materials};
  if(obj.isInstancedMesh){
   item.count=obj.count;item.instances=await raw(obj.instanceMatrix.array.subarray(0,obj.count*16));
   if(obj.instanceColor)item.colors=await raw(obj.instanceColor.array.subarray(0,obj.count*3));
  }
  if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox();
  const box=obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld);
  item.bounds=[box.min.toArray().map(round),box.max.toArray().map(round)];
  out.objects.push(item);
 }
 // A separate reference layer, never exported as a second public ground.
 // Use each original orthophoto in its own UTM grid, without resampling it.
 const sheets=JSON.parse(await local('assets/territory/surface-photo/index.json'));
 const span=sheets.sheetMetres;
 const radius=number>=35?720:number===16||number===32?520:220;
 const resolution=radius>300?2:1,regions=[];
 const x0=Math.floor(place.x)-radius,z0=Math.floor(place.z)-radius;
 const x1=x0+2*radius,z1=z0+2*radius;
 for(let gx=Math.floor(x0/span);gx<=Math.floor(x1/span);gx++)
 for(let gz=Math.floor(z0/span);gz<=Math.floor(z1/span);gz++){
  const key=gx+'_'+gz;
  const left=Math.max(x0,span*gx),right=Math.min(x1,span*(gx+1));
  const top=Math.max(z0,span*gz),bottom=Math.min(z1,span*(gz+1));
  if(right<=left||bottom<=top)continue;
  const width=1+Math.ceil((right-left)/resolution),height=1+Math.ceil((bottom-top)/resolution);
  const data=new Float32Array(width*height);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const x=left+i*(right-left)/(width-1),z=top+j*(bottom-top)/(height-1);
   data[j*width+i]=heightAt(x,z)+reliefDelta(model.relief,x,z);
  }
  const sheet={key,left,top,right,bottom,width,height,heights:await raw(data)};
  if(sheets.sheets[key]){
   sheet.image='assets/territory/surface-photo/'+key+'.webp';
   await local(sheet.image);
  }
  regions.push(sheet);
 }
 out.reference={span,regions,credit:sheets.credit,source:sheets.source};
}finally{await stream.close();}
out.inputs=Object.fromEntries([...inputs].sort());
out.bytes=offset;out.context=model.contextStats;
out.triangles=out.objects.filter(o=>o.phase&1).reduce((s,o)=>s+(o.count??1)*out.geometries[o.geometry].triangles,0);
await writeFile(join(folder,'native.json'),JSON.stringify(out));
console.log(JSON.stringify({id,key,objects:out.objects.length,triangles:out.triangles,materials:out.materials.length,images:out.images.length,bytes:offset,center}));
model.disposeVisit?.();releaseModel(model.group);
