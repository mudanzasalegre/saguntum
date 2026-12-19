import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();

const dist=process.argv[2]?pathToFileURL(resolve(process.argv[2],'dist')+'/'):new URL('../dist/',import.meta.url);
const read=name=>readFile(new URL('assets/'+name,dist)).then(b=>JSON.parse(b));
globalThis.fetch=async input=>{
 const file=typeof input==='string'?new URL(input,dist):input;
 try{return new Response(await readFile(file));}catch(error){if(error.code!=='ENOENT')throw error;return new Response('',{status:404});}
};
const [{createMarjalInlandPreview,attachMarjalInlandPreview,decodeMarjalPilotStyle,MARJAL_PILOT_ID},{createLandscapeWaterMask,createLandscapeWaterGeometry},{loadElevation,makeSampler},{project},{registerFrame},THREE,world,data,inventory,style]=await Promise.all([
 import('../dist/js/territory-marjal-water.js'),import('../dist/js/landscape-environment.js'),
 import(new URL('js/territory-ground.js',dist)),import(new URL('js/territory-coordinates.js',dist)),import(new URL('js/territory-heritage-catalog.js',dist)),import('three'),
 read('territory/world.json'),read('data/marjal-water.json'),read('data/landscape-marjal.json'),
 readFile(new URL('../dist/assets/data/marjal-water-pilot-style.json',import.meta.url)).then(JSON.parse),
]);
const heightAt=makeSampler(await loadElevation(world.terrain));
const mesh=createMarjalInlandPreview({data,style,project,heightAt});
const chosen=data.surfaces.find(s=>s.id===MARJAL_PILOT_ID);
assert.ok(mesh?.isMesh);
assert.equal(mesh.userData.surfaceId,chosen.id);
assert.equal(mesh.position.y,chosen.levelM,'Se conserva la cota editorial exacta');
assert.equal(mesh.material.depthTest,true,'El terreno puede tapar la lámina');
assert.equal(mesh.material.depthWrite,false,'La transparencia no borra el depth buffer de terreno y vegetación');
assert.equal(mesh.material.transparent,true);
assert.equal(mesh.material.opacity,.34);
assert.ok(mesh.material.alphaMap?.isDataTexture);
assert.equal(mesh.material.alphaMap.flipY,false,'Norte = primera fila; UV lo tiene en cuenta');
assert.equal(world.water.length,1,'El mar común sigue siendo único');
assert.equal(createMarjalInlandPreview({data,style,project,heightAt:()=>2}),null,'Sin contacto con el modelo, la capa se omite; no se sube su cota');
assert.equal(createMarjalInlandPreview({data,style,project,heightAt:()=>NaN}),null);
assert.equal(createMarjalInlandPreview({style,data:{...data,region:'almarda'},project,heightAt}),null);
assert.equal(createMarjalInlandPreview({style,data:{...data,surfaces:[{...chosen,intermittent:true}]},project,heightAt}),null);
const surfaces=createLandscapeWaterMask({surfaces:[chosen]},project).surfaces;
const [selected]=surfaces;
assert.equal(createMarjalInlandPreview({data,project,heightAt}),null,'Sin estilo nunca queda la V2 opaca');
assert.equal(createMarjalInlandPreview({data,style:{...style,id:'osm-1134806026-0'},project,heightAt}),null);
for(const malformed of [
 {...style,width:1000},
 {...style,rle4:'A'},
 {...style,rle4:btoa(String.fromCharCode(0,7))},
 {...style,rle4:btoa(String.fromCharCode(1,21))},
 {...style,rle4:style.rle4.slice(0,-12)},
 {...style,bounds:[style.bounds[0]-1,...style.bounds.slice(1)]},
 {...style,maximumOpacity:1},
]){
 assert.equal(decodeMarjalPilotStyle(malformed,selected),null,JSON.stringify(malformed).slice(0,160));
}
const dz=decodeMarjalPilotStyle(style,selected);
const alpha=dz.texels.filter((_,i)=>i%4===1);
assert.deepEqual(dz.texels,mesh.material.alphaMap.image.data);
assert.equal(alpha.length,128*128);
assert.equal(alpha.filter(v=>v>0).length,5924,'Campo editorial del mismo recorte RGBI');
assert.equal(Math.max(...alpha),255,'La opacidad máxima la impone el material; el mapa sólo pondera');
let minCoreAlpha=255,shoreWeight=0,shoreSamples=0;
function regionEdge(x,z){
 return [selected.outer,...selected.holes].reduce((best,ring)=>ring.reduce((min,a,i)=>{
  const b=ring[(i+1)%ring.length],dx=b.x-a.x,dz=b.z-a.z;
  const f=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.min(min,Math.hypot(x-a.x-f*dx,z-a.z-f*dz));
 },best),Infinity);
}
let outside=0,coreCount=0;
for(let row=1;row<dz.height-1;row++)for(let col=1;col<dz.width-1;col++){
 const value=alpha[row*dz.width+col], x=selected.minX+(selected.maxX-selected.minX)*col/(dz.width-1),
   z=selected.minZ+(selected.maxZ-selected.minZ)*row/(dz.height-1);
 const edgeDistance=regionEdge(x,z);
 if(!selected.contains(x,z)&&edgeDistance>1.5)outside+=Number(value>0);
 if(!selected.contains(x,z))continue;
 if(edgeDistance<2){shoreWeight+=value/255;shoreSamples++;}
 if(edgeDistance>5){coreCount++;minCoreAlpha=Math.min(minCoreAlpha,value);}
}
assert.equal(outside,0,'No pintar fuera del contorno cartográfico');
assert.ok(coreCount>3500&&shoreSamples>500&&shoreWeight/shoreSamples*.34<.02,'La transición conserva la foto en la mayor parte del borde');
const registeredUV=mesh.geometry.attributes.uv;
const positions=mesh.geometry.attributes.position;
const [west,north,east,south]=dz.bounds;
for(let i=0;i<positions.count;i++){
 const u=(positions.getX(i)-west)/(east-west),v=(-positions.getY(i)-north)/(south-north);
 assert.ok(Math.abs((u*(dz.width-1)+.5)/dz.width-registeredUV.getX(i))<1e-6);
 assert.ok(Math.abs((v*(dz.height-1)+.5)/dz.height-registeredUV.getY(i))<1e-6);
}
let released=0;
mesh.material.alphaMap.addEventListener('dispose',()=>released++);
const {releaseModel}=await import(new URL('js/territory-heritage-models.js',dist));
const scratch=new THREE.Group(), disposable=createMarjalInlandPreview({data,style,project,heightAt});
disposable.material.alphaMap.addEventListener('dispose',()=>released++);
scratch.add(disposable);
releaseModel(scratch);
assert.equal(released,1,'El cierre de visita libera sólo la textura que montó');

assert.deepEqual(mesh.geometry.attributes.position.array,createLandscapeWaterGeometry(surfaces).attributes.position.array,'Geometría cenital idéntica a la lámina clásica');
const [lon,lat]=inventory.sites.find(s=>s.id==='marjal-moros').coordinate;
const {a,b,c,d,tx,tz}=registerFrame({lon,lat,...project(lon,lat)},project);
const frames=[
 ['nativo',new THREE.Matrix4().set(a,0,b,tx,0,1,0,0,c,0,d,tz,0,0,0,1)],
 ['geometría serializada del worker',new THREE.Matrix4()],
 ['afín inclinado',new THREE.Matrix4().set(1,.01,.001,225,0,1,.022,.23,-.001,0,1,-130,0,0,0,1)],
];
const registration=[];
for(const [name,frame] of frames){
 const sample=createMarjalInlandPreview({data,style,project,heightAt});
 const scene=new THREE.Scene(),root=new THREE.Group(),parent=new THREE.Group();
 scene.add(root);
 parent.matrixAutoUpdate=false;parent.matrix.copy(frame);
 const position=sample.geometry.attributes.position;
 const verts=Array.from({length:position.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(position,i));
 const expected=verts.map(v=>sample.localToWorld(v.clone()));
 attachMarjalInlandPreview(parent,sample);
 // schedule() only adds the finished object to heritage.group afterwards.
 root.add(parent);scene.updateMatrixWorld(true);
 const actual=verts.map(v=>sample.localToWorld(v.clone()));
 const maxError=Math.max(...actual.map((v,i)=>v.distanceTo(expected[i])));
 const heights={min:Math.min(...actual.map(v=>v.y)),max:Math.max(...actual.map(v=>v.y))};
 assert.ok(maxError<1e-5,`${name}: primer vértice=${actual[0].y}; cotas=${heights.min}–${heights.max}; deriva=${maxError}m`);
 assert.ok(actual.every(v=>Math.abs(v.y-chosen.levelM)<1e-8),`${name}: lámina horizontal a cota editorial`);
 assert.equal(parent.children.length,1);
 registration.push({name,firstY:+actual[0].y.toFixed(7),maxErrorM:+maxError.toFixed(9)});
 parent.removeFromParent();sample.geometry.dispose();sample.material.dispose();
}

// Sample visibility through the unchanged terrain. A continuous majority
// is not sufficient if the dry band creates floating or disconnected pools.
const percent=(n,d)=>+(n*100/d).toFixed(2);
const step=.5, points=new Map(), nx=Math.ceil((selected.maxX-selected.minX)/step);
let covered=0, hidden=0;
for(let j=0;j<Math.ceil((selected.maxZ-selected.minZ)/step);j++)for(let i=0;i<nx;i++){
 const x=selected.minX+(i+.5)*step,z=selected.minZ+(j+.5)*step;
 if(!selected.contains(x,z))continue;
 covered++;
 if(heightAt(x,z)>=selected.levelM){hidden++;continue;}
 points.set(i+j*nx,[i,j]);
}
const wet=new Map(points);
const components=[];
while(points.size){
 const [key,ij]=points.entries().next().value;
 const q=[ij];points.delete(key);
 for(let h=0;h<q.length;h++){
  const [i,j]=q[h];
  for(const [x,z]of[[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
   if(x<0||x>=nx)continue;
   const k=x+z*nx, val=points.get(k);
   if(val){points.delete(k);q.push(val);}
  }
 }
 components.push(q.length);
}
components.sort((a,b)=>b-a);
assert.ok(percent(components[0],covered)>97,'El interior visible debe ser continuo');
assert.equal(components.filter(c=>c*step*step>=1).length,1,'No se aceptan charcos artificiales de más de 1 m²');
const edge={total:0,occluded:0,longestOccludedM:0,maxLandAboveM:0,maxWaterAboveM:0};
const retreat=[],edgeSpots=[];
for(const ring of [selected.outer,...selected.holes]){
 const values=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],length=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(length/step));
  for(let k=0;k<n;k++){
   const t=k/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,delta=heightAt(x,z)-selected.levelM;
   edge.total++;
   if(delta>=0){
    edge.occluded++;
    edgeSpots.push([x,z]);
    const cx=Math.floor((x-selected.minX)/step),cz=Math.floor((z-selected.minZ)/step);
    let distance=Infinity;
    for(let dz=-18;dz<=18;dz++)for(let dx=-18;dx<=18;dx++){
     const ix=cx+dx,iz=cz+dz;
     if(ix<0||ix>=nx||!wet.has(ix+iz*nx))continue;
     distance=Math.min(distance,Math.hypot(selected.minX+(ix+.5)*step-x,selected.minZ+(iz+.5)*step-z));
    }
    retreat.push(distance);
   }
   edge.maxLandAboveM=Math.max(edge.maxLandAboveM,delta);edge.maxWaterAboveM=Math.max(edge.maxWaterAboveM,-delta);
   values.push({hidden:delta>=0,m:length/n});
  }
 }
 const first=values.findIndex(v=>!v.hidden);
 let run=0;
 for(let k=0;k<values.length;k++){
  const v=values[(k+Math.max(0,first))%values.length];
  if(v.hidden){run+=v.m;edge.longestOccludedM=Math.max(run,edge.longestOccludedM);}else run=0;
 }
}
assert.ok(edge.maxWaterAboveM<=.13,'Límite de separación vertical en el contorno visible');
retreat.sort((a,b)=>a-b);
assert.ok(retreat.at(-1)<9,'No se acepta una pérdida extensa hacia el centro de la lámina');
if(process.argv[3]){
 const {writeFile}=await import('node:fs/promises');
 await writeFile(process.argv[3],JSON.stringify({ring:selected.outer,wet:[...wet.values()],edgeSpots,step,origin:[selected.minX,selected.minZ]}));
}
console.log(JSON.stringify({registration,style:{pixels:alpha.length,nonZero:alpha.filter(v=>v>0).length,shoreMeanOpacity:+(shoreWeight/shoreSamples*.34).toFixed(4),coreSamples:coreCount,minimumCoreOpacity:minCoreAlpha/255*.34,maxOpacity:.34,textureRelease:released===1},footprintM2:+selected.areaM2.toFixed(2),meshTriangles:mesh.geometry.index.count/3,
 visiblePct:percent(covered-hidden,covered),largestComponentPct:percent(components[0],covered),
 interiorSamples:covered,componentAreas:components.slice(0,6).map(c=>c*step*step),
 edge:{samples:edge.total,occludedPct:percent(edge.occluded,edge.total),longestOccludedM:+edge.longestOccludedM.toFixed(2),maxLandAboveM:+edge.maxLandAboveM.toFixed(3),maxWaterAboveM:+edge.maxWaterAboveM.toFixed(3),retreatMedianM:+retreat[Math.floor(retreat.length/2)].toFixed(2),retreatMaxM:+retreat.at(-1).toFixed(2)}},null,2));
