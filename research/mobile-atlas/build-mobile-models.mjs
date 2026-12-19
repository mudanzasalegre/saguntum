// Bake bounded, coloured meshes from the same authored geometry as the Simulator.
// Node 24. Run from the repository root. No original geometry is modified.
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {MeshoptSimplifier}=createRequire(import.meta.url)('meshoptimizer');
await MeshoptSimplifier.ready;
import path from 'node:path';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {loadHeritageCatalog}=await import('../../dist/js/territory-heritage-catalog.js');
const {project,gridSampler}=await import('../../dist/js/territory-coordinates.js');
const {buildHeritageModel,modelId}=await import('../../dist/js/territory-heritage-models.js');
const read=file=>fs.readFileSync(path.join('dist',file));
const json=file=>JSON.parse(read(file));
const out='dist/assets/mobile';
fs.mkdirSync(out,{recursive:true});
const gradient={addColorStop(){}};
const ctx=new Proxy({measureText:s=>({width:String(s).length*8}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx}),querySelector:()=>({checked:true})};
globalThis.fetch=async url=>{
 const resource=String(url).split('/assets/').pop();
 return new Response(read('assets/'+resource));
};
const inventory=await loadHeritageCatalog(project);
const terrain=json('assets/territory/world.json').terrain;
const buffer=read('assets/territory/'+terrain.detail.heights);
const fine=gridSampler(terrain.detail,new Int16Array(buffer.buffer,buffer.byteOffset,buffer.length/2));
const coarseBytes=read('assets/territory/'+terrain.heights);
const coarse=gridSampler(terrain,new Int16Array(coarseBytes.buffer,coarseBytes.byteOffset,coarseBytes.length/2));
const [left,top,right,bottom]=terrain.detail.bounds;
const heightAt=(x,z)=> x>=left&&x<=right&&z>=top&&z<=bottom?fine(x,z):coarse(x,z);
const args=process.argv.slice(2);
const preserveRadii=args.includes('--preserve-radii');
const specific=args.filter(a=>a!=='--preserve-radii');
if(preserveRadii&&!specific.length)throw Error('--preserve-radii requires specific visit IDs');
const places=inventory.places;
const guides=json('assets/territory/visit-stops.json');
const previous=new Map(json('assets/mobile/places.json').map(p=>[p.id,p]));
for(const place of places)if(place.scene)guides[place.id]=inventory.records[place.id].guide;
// A whole-castle fallback spans seven enclosures. Local sheets give the
// same bounded triangle budget to the individual precinct the visitor chose.
const castleSheets={
 'puerta-san-fernando':{coordinate:[-.27816,39.67591],radius:32},
 'torre-moneda':{coordinate:[-.27844,39.67573],radius:38},
 'san-fernando':{coordinate:[-.28065,39.67580],radius:125},
 ciudadela:{coordinate:guides.castle.stops.find(s=>s.id==='ciudadela').coordinate,radius:66}
};
function visitRadius(p){
 const prior=previous.get(p.id)?.radius;
 if(preserveRadii&&Number.isFinite(prior)&&prior>0)return prior;
 const modelRadius=p.scene?.factory==='createNorthVisit'?inventory.records[p.id].radius:35;
 return Math.ceil(Math.max(35,modelRadius,...guides[p.id].stops.map(s=>{
  const pos=project(...s.coordinate);return Math.hypot(pos.x-p.x,pos.z-p.z)*1.1;
 })));
}
const index=places.map(p=>{
 if(specific.length&&!specific.includes(p.id)&&previous.has(p.id))return previous.get(p.id);
 const file=({'barrio-obrero':'barrio','grau-vell':'grau'})[p.id]||p.id;
 const guide='assets/data/'+file+'-visit.json';
 const hasGuide=fs.existsSync('dist/'+guide);
 if(!hasGuide){
  const data={...guides[p.id],sources:p.sources};
  fs.writeFileSync(out+'/'+p.id+'.json',JSON.stringify(data));
 }
 return {id:p.id,name:p.name,region:p.region,coordinate:[p.lon,p.lat],radius:visitRadius(p),
  description:inventory.records[p.id].description||guides[p.id].stops[0].intro,
  guide:hasGuide?guide:'assets/mobile/'+p.id+'.json',...(p.id==='castle'?{sheets:castleSheets}:previous.get(p.id)?.sheets?{sheets:previous.get(p.id).sheets,sheetByStop:previous.get(p.id).sheetByStop,sheetViews:previous.get(p.id).sheetViews}:{})};
});
const v=new T.Vector3(),m=new T.Matrix4(),inst=new T.Matrix4();
function simplify(group,anchor,radius,groundAt,vertexColors=false,interiorSheet=false){
 group.updateMatrixWorld(true);
 // Bound vertex density before building the coarser visit mesh.
 const source=[],indices=[],stable=[],ids=new Map(),colors=[];
 const originY=groundAt(anchor.x,anchor.z);
 group.traverseVisible(mesh=>{
  if(!mesh.isMesh||!mesh.geometry.attributes.position)return;
  const g=mesh.geometry,pos=g.attributes.position,idx=g.index,materials=[].concat(mesh.material);
  const keep=mesh.userData.mobileKeep===true;
  const ranges=g.groups.length&&Array.isArray(mesh.material)?g.groups:[{start:0,count:idx?.count||pos.count,materialIndex:0}];
  for(let instance=0;instance<(mesh.isInstancedMesh?mesh.count:1);instance++){
   m.copy(mesh.matrixWorld);if(mesh.isInstancedMesh){mesh.getMatrixAt(instance,inst);m.multiply(inst);}
   const points=new Float32Array(pos.count*3);
   for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(m);points.set([v.x-anchor.x,v.y-originY,v.z-anchor.z],3*i);}
   for(const range of ranges){
    const material=materials[range.materialIndex]||materials[0];if(!material?.visible||material.opacity<.25)continue;
    const color=material.userData.bakeColor??material.color?.getHex()??0xc3ae92;
    for(let j=range.start;j<Math.min(range.start+range.count,idx?.count??pos.count);j+=3){
     const a=(idx?idx.getX(j):j)*3,b=(idx?idx.getX(j+1):j+1)*3,c=(idx?idx.getX(j+2):j+2)*3;
     const x=(points[a]+points[b]+points[c])/3,z=(points[a+2]+points[b+2]+points[c+2])/3;
     if(Math.abs(x)>radius||Math.abs(z)>radius)continue;
     for(const index of [a,b,c]){
      const xyz=[0,1,2].map(k=>Math.round(points[index+k]/radius*8192));
      const key=xyz.join(',')+(keep?'|detail':'');
      if(!ids.has(key)){
       ids.set(key,source.length/3);
       source.push(...xyz.map(n=>n*radius/8192));
       const tones=g.attributes.color;
       if(vertexColors&&material.vertexColors&&tones){
        const tint=new T.Color().fromBufferAttribute(tones,index/3);
        if(material.color)tint.multiply(material.color);
        colors.push(tint.getHex());
       }else colors.push(color);
      }
      (keep?stable:indices).push(ids.get(key));
     }
    }
   }
  }
 });
 const positions=new Float32Array(source),input=new Uint32Array(indices);
 const budget=(interiorSheet?4000:radius>350?1050:850)*3;
 if(stable.length>=budget)throw Error('Preserved mobile geometry exceeds the triangle budget');
 const target=budget-stable.length;
 let simplified=input;
 if(input.length>target){
  [simplified]=MeshoptSimplifier.simplify(input,positions,3,target,1,['Permissive']);
  if(simplified.length>target){
   const [sloppy]=MeshoptSimplifier.simplifySloppy(simplified,positions,3,null,target,1);
   if(sloppy.length>=target*.55&&sloppy.length<=target)simplified=sloppy;
   else{
    // Disconnected walls and narrow roofs can disappear in a single sloppy
    // pass. Coarsen their shared indices while keeping representative source vertices.
    const detailed=simplified;
    let step=radius/300;
    do{
     const cells=new Map(),remap=new Uint32Array(positions.length/3);
     for(let i=0;i<remap.length;i++){
      const cell=[Math.round(positions[3*i]/step),Math.round(positions[3*i+1]/(step*.55)),Math.round(positions[3*i+2]/step)].join(',');
      if(!cells.has(cell))cells.set(cell,i);remap[i]=cells.get(cell);
     }
     const kept=[],seen=new Set();
     for(let t=0;t<detailed.length;t+=3){
      const a=remap[detailed[t]],b=remap[detailed[t+1]],c=remap[detailed[t+2]];
      if(a===b||b===c||a===c)continue;
      const key=[a,b,c].sort((a,b)=>a-b).join(',');
      if(!seen.has(key)){seen.add(key);kept.push(a,b,c);}
     }
     simplified=new Uint32Array(kept);step*=1.18;
    }while(simplified.length>target);
   }
  }
 }
 if(stable.length){const finalIndices=new Uint32Array(simplified.length+stable.length);finalIndices.set(simplified);finalIndices.set(stable,simplified.length);simplified=finalIndices;}
 const faces=[];
 for(let i=0;i<simplified.length;i+=3){
  const tri=Array.from(simplified.subarray(i,i+3));
  faces.push({color:colors[tri[0]],vertices:tri.flatMap(k=>source.slice(3*k,3*k+3))});
 }
 const vertices=[],vertexIds=new Map(),facesBuffer=Buffer.alloc(faces.length*9);
 faces.forEach((face,i)=>{
  for(let corner=0;corner<3;corner++){
   const xyz=face.vertices.slice(3*corner,3*corner+3).map(n=>Math.max(-32767,Math.min(32767,Math.round(n/radius*8192))));
   const key=xyz.join(',');
   if(!vertexIds.has(key)){vertexIds.set(key,vertices.length/3);vertices.push(...xyz);}
   facesBuffer.writeUInt16LE(vertexIds.get(key),9*i+2*corner);
  }
  facesBuffer.writeUIntBE(face.color,9*i+6,3);
 });
 const meta=Buffer.alloc(8);
 meta.writeFloatLE(radius);meta.writeUInt16LE(vertices.length/3,4);meta.writeUInt16LE(faces.length,6);
 const xyz=Buffer.alloc(vertices.length*2);vertices.forEach((n,i)=>xyz.writeInt16LE(n,i*2));
 const ground=Buffer.alloc(17*17*2);
 for(let j=0;j<17;j++)for(let i=0;i<17;i++){
  const h=groundAt(anchor.x+(i/8-1)*radius,anchor.z+(j/8-1)*radius)-originY;
  ground.writeInt16LE(Math.round(h*10),2*(j*17+i));
 }
 return Buffer.concat([meta,xyz,facesBuffer,ground]);
}
for(const place of places.filter(p=>!specific.length||specific.includes(p.id))){
 const stops=guides[place.id].stops;
 const historicalStop=stops.find(s=>s.id==='circo-historica');
 let terrainHeight=heightAt;
 if(place.id==='castle'||place.scene){
  const {loadElevation,makeSampler}=await import('../../dist/js/territory-ground.js');
  terrainHeight=makeSampler(await loadElevation(terrain));
 }
 if(place.scene){
  const {instantiateAtlasVisit}=await import('../../dist/js/territory-heritage-registry.js');
  const {exportRegisteredVisit}=await import('./registered-visit.mjs');
  const renderer=place.scene.factory==='createNorthVisit'?{northPortable:true}:undefined;
  const built=await instantiateAtlasVisit(inventory.records[place.id],{project,heightAt:terrainHeight,renderer});
  const entry=index.find(row=>row.id===place.id);
  const bake=(group,key,anchor,radius,ground,interiorSheet=false)=>{
   const data=simplify(group,anchor,radius,ground,true,interiorSheet);
   fs.writeFileSync(out+'/'+key+'.mesh',data);
   console.log(key,data.readUInt16LE(6),'triangles');
  };
  bake(built.group,place.id,place,entry.radius,terrainHeight);
  await exportRegisteredVisit({place,entry,built,guide:guides[place.id],project,heightAt:terrainHeight,bake});
  if(place.scene.factory==='createNorthVisit'){
   entry.exteriorViews=Object.fromEntries(stops.map(stop=>{
    const f=built.site.focuses[stop.id];
    return [stop.id,{yaw:+Math.atan2(f.offset[0],f.offset[2]).toFixed(4),
     pitch:Math.max(.18,Math.min(.9,+Math.atan2(f.offset[1],Math.hypot(f.offset[0],f.offset[2])).toFixed(4))),
     zoom:stop.id==='conjunto'?1.1:1.55}];
   }));
  }
  continue;
 }
 const model=await buildHeritageModel(modelId(place.id),{...inventory,heightAt:terrainHeight,project,needed:()=>true,bindVisit:({model,sites})=>{model.bakedSites=sites;}});
 const root=model.bakedSites?.[place.id]?.group||model.group;
 model.group.updateMatrixWorld(true);
 const radius=visitRadius(place);
 const {reliefDelta}=await import('../../dist/js/territory-heritage-relief.js');
 const groundAt=place.id==='castle'?(x,z)=>terrainHeight(x,z)+reliefDelta(model.relief,x,z):terrainHeight;
 function write(group,suffix='',center=place,extent=radius){
  const body=simplify(group,center,extent,groundAt);

  fs.writeFileSync(out+'/'+place.id+suffix+'.mesh',body);
  console.log(place.id+suffix,body.readUInt16LE(6),'triangles');
 }
 if(place.id==='salvador'){
  const {salvadorExteriorLite}=await import('./salvador-exterior-lite.mjs');
  write(salvadorExteriorLite(T,model.bakedSites?.salvador));
 }else write(root);
 if(place.id==='castle')for(const [key,sheet] of Object.entries(castleSheets)){
  write(root,'-'+key,project(...sheet.coordinate),sheet.radius);
 }
 if(historicalStop){const site=model.bakedSites.circo;site.setPresentation?.({mode:'historical',selected:true,opening:0,hypotheses:false,roofOpen:false});write(root,'-historica');}
}

fs.writeFileSync(out+'/places.json',JSON.stringify(index));
