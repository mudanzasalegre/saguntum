import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three'),base='b11d0f01c98cfd7c5cac14f803dd96fe7a5a071d',repo=process.argv[2]||new URL('..',import.meta.url).pathname;
const nativeFetch=globalThis.fetch;
globalThis.fetch=async (input,init)=>{const file=input instanceof URL?input:new URL(String(input),new URL('../dist/',import.meta.url));if(file.protocol!=='file:')return nativeFetch(input,init);try{return new Response(await readFile(file));}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404});}};
const read=async n=>JSON.parse(await readFile(new URL('../dist/assets/'+n+'.json',import.meta.url)));
const imp=n=>import('../dist/js/'+n+'.js');
const id='marjal-moros',sid='panoramica',timber='Carpintería y detalles del humedal';
const data=await read('data/marjal-cartography'),dem=await read('data/marjal-elevation'),entry=await read('data/landscape-marjal'),world=await read('territory/world'),allFrames=await read('territory/visit-cameras'),guide=await read('data/marjal-visit');
const [{atlasProject,loadHeritageCatalog,registerFrame},{createHeightSampler},{project},{loadElevation,makeSampler},{createLandscapeHeritage,registerLandscapes},{buildHeritageModel},{stopCamera}]=await Promise.all([
 imp('territory-heritage-catalog'),imp('terrain'),imp('territory-coordinates'),imp('territory-ground'),imp('landscapes'),imp('territory-heritage-models'),imp('territory-visit-frames') ]);
const {stores,places,records:catalogRecords,...catalog}=await loadHeritageCatalog(project);
const grids=await loadElevation(world.terrain),ht=makeSampler(grids),hc=createHeightSampler(dem),records=registerLandscapes([entry],[],{},[]);
const atlas=createLandscapeHeritage('marjal',{heightAt:hc,project:atlasProject,records,data});
const native=await buildHeritageModel(id,{...catalog,places,records:catalogRecords,project,heightAt:ht,needed:()=>true});
const classic=atlas.sites[id].focuses[sid],tframe=allFrames[id][sid],stop=guide.stops.find(s=>s.id===sid),place=places.find(s=>s.id===id),reg=registerFrame(place,project);
for(const [f,v]of Object.entries({'dist/assets/data/landscape-marjal.json':entry,'dist/assets/data/marjal-visit.json':guide,'dist/assets/territory/visit-cameras.json':allFrames})){
 const archived=JSON.parse(execFileSync('git',['-C',repo,'show',base+':'+f],{maxBuffer:12*1024*1024}));
 assert.deepEqual(v,archived,f+' matches requested SHA');
}
const survey=records[id].survey.panorama,P=atlasProject(...survey.panelCoordinate),line=survey.fence.map(c=>atlasProject(...c));
const d=[line[2].x-line[0].x,line[2].z-line[0].z],n=Math.hypot(...d),along=d.map(v=>v/n),out=[-along[1],along[0]];
const offset=(u,v)=>[P.x+along[0]*u+out[0]*v,P.z+along[1]*u+out[1]*v];
const poly=survey.polygon.map(c=>atlasProject(...c));
const inside=(x,z)=>poly.some(()=>true)&&poly.reduce((i,a,j)=>{if(j===poly.length-1)return i;const b=poly[j+1];return (a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x?!i:i},false);
const bearing=(x,z)=>(Math.atan2(x,-z)*180/Math.PI+360)%360;
const f=v=>+v.toFixed(5);
const q={base,outline:survey.id,table:survey.panelCoordinate,planOutBearing:f(bearing(...out)),entry:[],candidate:[]};
for(const [k,site,h,tx]of [['classic',atlas.group,hc,(x,z)=>({x,z})],['territorial',native.group,ht,(x,z)=>reg.world(x,z)]]){
 site.updateMatrixWorld(true);
 const pos=(u,v,Y)=>{
  const [x,z]=offset(u,v),p=tx(x,z);
  return new THREE.Vector3(p.x,Y,p.z);
 };
 const pp=tx(P.x,P.z),gy=h(pp.x,pp.z),S=pos(0,0,gy+1);
 // The crest heights are authored, not inferred from the current orthophoto.
 const corners=[[-.86,-.42],[-.86,.42],[.86,.42],[.86,-.42]].map(([u,v])=>pos(u,v,gy+1+v*.37));
 const wood=site.getObjectByName(timber),table=wood.children.find(m=>m.name.endsWith('panelMap'));
 assert.ok(table);
 const probes=Array.from({length:5},(_,i)=>[-.65+i*.325,-.34]).flatMap(([u])=>Array.from({length:4},(_,j)=>[u,-.34+j*.193]));
 function evaluate(eye,target,fov,W,H){
  const cam=new THREE.PerspectiveCamera(fov,W/H,.1,25000);cam.position.copy(eye);cam.lookAt(target);cam.updateMatrixWorld(true);
  const pts=corners.map(v=>v.clone().project(cam));const spread=(key,S)=>f((Math.max(...pts.map(v=>v[key]))-Math.min(...pts.map(v=>v[key])))*S/2);
  const worldOut=pos(0,1,0).sub(pos(0,0,0)).normalize(),eyeSide=eye.clone().sub(S).dot(worldOut),aim=target.clone().sub(eye);
  const tableRays=probes.reduce((n,[u,v])=>{
   const V=pos(u,v,gy+1+v*.37),d=V.clone().sub(eye),len=d.length();
   const hit=new THREE.Raycaster(eye,d.normalize(),.005,len+.03).intersectObject(wood,true)[0];
   return n+(hit?.object===table&&hit.point.distanceTo(V)<.03?1:0);
  },0);
  const fence=survey.fence.map(g=>{const p=tx(...Object.values(atlasProject(...g)).slice(0,2));return new THREE.Vector3(p.x,h(p.x,p.z)+.88,p.z).project(cam);});
  return {eye:eye.toArray().map(f),target:target.toArray().map(f),FOV:fov,eyeSideM:f(eyeSide),distance:f(eye.distanceTo(target)),lookBearing:f(bearing(aim.x,aim.z)),
   tablePx:[spread('x',W),spread('y',H)],tableFrustum:pts.every(p=>Math.max(Math.abs(p.x),Math.abs(p.y))<1),tableRays:[tableRays,probes.length],
   tableScreenMaxY:f(Math.max(...pts.map(p=>p.y))),tableScreenMinY:f(Math.min(...pts.map(p=>p.y))),
   fenceScreenMaxY:f(Math.max(...fence.map(p=>p.y))),fenceScreenMinY:f(Math.min(...fence.map(p=>p.y))),
  };
 }
 for(const [layout,W,H]of[['wide',1440,900],['phone',390,844]]){
  const aspect=W/H;
  const C=k==='classic'
   ?{target:classic.point,eye:classic.point.clone().addScaledVector(new THREE.Vector3(...classic.offset),Math.max(1,1/aspect)),fov:38}
   :stopCamera(stop,place,{heightAt:h,project,aspect,frame:tframe});
  q.entry.push({viewer:k,layout,...evaluate(C.eye,C.target,C.fov,W,H)});
  // Diagnostic observation, no change to the user's preset. Keep behind the
  // same rail; screen depth far beyond rail is only a target for direction.
  for(const [code,u,v,D,dy,F]of[['A',-.12,-3.3,36,-2.5,53],['B',-.14,-4.6,36,-3.0,57],['C',-.15,-5.7,38,-3.5,58]]){
   const [x,z]=offset(u,v),e=tx(x,z),g=h(e.x,e.z),eye=pos(u,v,g+1.65),target=pos(0,D,g+1.65+dy);
   const coords=[x,z];
   const groundClear5pts=[0,.25,.5,.75,1].map(t=>{const zq=eye.clone().lerp(S,t);return f(zq.y-h(zq.x,zq.z));});
   q.candidate.push({viewer:k,layout,code,insidePlaza:inside(...coords),classicXZ:coords.map(f),groundClear5pts,...evaluate(eye,target,F,W,H)});
  }
 }
}
console.log(JSON.stringify(q,null,2));
