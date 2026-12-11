import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {REAR_SCENIC_FURNISHING as f,createTheatre} from '../../dist/js/theatre.js';
const ctx=new Proxy({}, {get:(target,key)=>target[key]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const g=createTheatre();g.updateMatrixWorld(true);
const brick=g.children.find(m=>m.userData.component==='escena-posterior'&&m.userData.materialKind==='brick'),
 rail=g.children.find(m=>m.userData.component==='escena-posterior'&&m.userData.materialKind==='metal');
assert(brick&&rail);
const hit=(mesh,x,y)=>{
 const origin=g.localToWorld(new T.Vector3(x,y,-27)),dir=new T.Vector3(0,0,1).transformDirection(g.matrixWorld);
 const hits=new T.Raycaster(origin,dir,.001,8).intersectObject(mesh);
 return hits.length?g.worldToLocal(hits[0].point.clone()).z:Infinity;
};
assert(f.barred.length===4&&f.pockets.length===19);
let pocketProbes=0,cageProbes=0;
for(const x of f.pockets){
 const y=f.pocketY+f.pocketHeight/2;
 assert(Math.abs(hit(brick,x,y)-(f.facadeZ+f.pocketDepth))<.002,'Real recess');
 assert(Math.abs(hit(brick,x+.34,y)-f.facadeZ)<.002,'Neighbours intact');
 pocketProbes+=2;
}
for(const x of f.barred){
 const y=f.openingY+.37;
 assert(hit(brick,x,y)>f.facadeZ+.65,'Opening goes through exterior brick');
 assert(Math.abs(hit(rail,x,y)-(f.facadeZ-f.grilleDepth-.012))<.002,'Projecting front metalwork');
 assert(hit(rail,x+.055,y)>f.facadeZ+.50,'Open grille gap');
 cageProbes+=3;
}
assert(hit(brick,0,4)>f.facadeZ+.65,'Main opening not filled');
assert(g.userData.visit.stats.stops===16);
console.log(JSON.stringify({pass:true,pocketProbes,cageProbes,stops:g.userData.visit.stats.stops,meshes:g.userData.visit.stats.meshes}));
