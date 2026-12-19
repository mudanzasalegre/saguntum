// Between a territorial silhouette and an interactive visit, show the exterior
// built from that same visit. Only swap buildings with the same parcel owner.
// In particular, the church occupies the plaza-mayor slot. The adjacent houses,
// doctors' gardens and Gerencia blocks have different owners in the two grids.
import {registerFrame} from './territory-heritage-catalog.js';
import {releaseModel} from './territory-heritage-models.js';
import {townOverview} from './atlas-castle-overview.js';

export const exteriorKeys=[
 'castle','theatre','plaza-mayor','calvario','ayuntamiento','salvador','sangre','museo',
 'horno','talleres','museo-industrial','casino','begona'
];

export function placeExterior(mesh,place,project){
 // Heights are already absolute in both data sets. SAG1 has a zero mesh
 // position. SAG2 stores local vertices around its own elevated anchor.
 const frame=registerFrame(place,project),origin=mesh.position;
 const p=frame.world(origin.x,origin.z);
 mesh.matrixAutoUpdate=false;
 mesh.matrix.set(frame.a,0,frame.b,p.x, 0,1,0,origin.y, frame.c,0,frame.d,p.z, 0,0,0,1);
 mesh.matrixWorldNeedsUpdate=true;
}

export function townExteriors({places,project,root,low,mobile,read=townOverview}){
 const candidates=exteriorKeys.filter(k=>low.has(k)).map(key=>({
  key,place:places.find(p=>p.id===(key==='plaza-mayor'?'santa-maria':key))
 })).filter(row=>row.place);
 const tried=new Set(),ready=new Set();
 let waiting=[],active=0,closed=false;
 async function upgrade(key,place){
  const model=await read(place.id,place.name);
  if(!model)return;
  const {mesh}=model,old=low.get(key);
  if(closed||!old||old.parent!==root){releaseModel(mesh);return;}
  placeExterior(mesh,place,project);
  // A visit may have appeared, changed epoch or closed as the file arrived.
  // Read the current visibility at the time of the swap and keep its exact
  // extents and visual claims. These meshes never own walking collisions.
  mesh.visible=old.visible;
  for(const field of ['claims','visualClaimIds','legacyVisualClaimIds']){
   if(old.userData[field])mesh.userData[field]=old.userData[field];
  }
  root.add(mesh);low.set(key,mesh);ready.add(key);
  releaseModel(old);
 }
 function pump(){
  while(!closed&&root.visible&&waiting.length&&active<(mobile?1:2)){
   const {key,place}=waiting.shift();
   if(tried.has(key))continue;
   tried.add(key);active++;
   void upgrade(key,place).catch(error=>console.warn('Vista urbana · '+key,error.message))
    .finally(()=>{active--;pump();});
  }
 }
 return {
  ready,
  update(x,z,range){
   waiting=[];
   if(closed||!root.visible||range>2400||tried.size===candidates.length)return;
   for(const {key,place} of candidates){
    if(tried.has(key))continue;
    const distance=Math.hypot(place.x-x,place.z-z);
    if(distance<=(key==='castle'?1500:1150))waiting.push({key,place,distance});
   }
   waiting.sort((a,b)=>a.distance-b.distance);pump();
  },
  pause(){waiting=[];},
  dispose(){closed=true;waiting=[];}
 };
}
