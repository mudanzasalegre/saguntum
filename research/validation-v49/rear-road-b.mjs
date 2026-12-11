import assert from 'node:assert/strict';
import {buildTheatreScene} from './theatre-scene.mjs';
const {theatre,THREE,terrain,guide}=await buildTheatreScene();
const {rearDeckB:deck,rearPortalB:portal}=theatre.userData.environs.qa;
const {a,b,groundDatumM:datum}=deck;
const diff=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...diff),ux=diff[0]/l,uz=diff[1]/l,nx=-uz,nz=ux;
const point=(u,v)=>[a[0]+u*ux+v*nx,a[1]+u*uz+v*nz];
const down=new THREE.Vector3(0,-1,0),ray=new THREE.Raycaster(),decks=[],arch=[],iron=[];
theatre.traverse(o=>{if(o.isMesh){
 if(o.userData.component==='entorno-pasarela-trasera-b')decks.push(o);
 if(o.userData.component==='entorno-arco-04b')arch.push(o);
 if(o.userData.component==='entorno-arco-04b-verja')iron.push(o);
}});
function sample(u,v,y){
 const [x,z]=point(u,v),p=theatre.localToWorld(new THREE.Vector3(x,38,z));
 ray.set(p,down);ray.far=Number.POSITIVE_INFINITY;
 const hit=ray.intersectObjects(decks)[0];
 const ground=terrain.meshHeightAt(p.x,p.z);
 return {u,v,target:y,seen:hit?.point.y,ground,clearance:y-ground,visible:hit&&Math.abs(hit.point.y-y)<.014};
}
const l0=l*4.28/6.09,leg=deck.streetArmM;
const rays=[];
for(let i=0;i<32;i++)for(const v of[-.38,0,.38]){
 const u=THREE.MathUtils.lerp(.02,l-.02,i/31);
 rays.push(sample(u,v,datum-.36+.51*THREE.MathUtils.clamp(u/l0,0,1)));
}
for(let i=0;i<21;i++)for(const u of[l-1.10,l-.69,l-.28]){
 const v=THREE.MathUtils.lerp(.63,leg-.02,i/20);
 rays.push(sample(u,v,datum+.15*(1-THREE.MathUtils.clamp((v-(leg-1.765))/1.765,0,1))));
}
const walls=[
 {side:0,h:1.75,expect:false},{side:.37,h:1.62,expect:false},{side:-.69,h:1.3,expect:true},
 {side:.68,h:.9,expect:true},{side:0,h:2.22,expect:true},{side:.49,h:.3,expect:false}
].map(x=>{
 const [xx,zz]=point(portal.station-.50,portal.transverse+x.side);
 const p=theatre.localToWorld(new THREE.Vector3(xx,portal.sillModelM-theatre.userData.layout.base+x.h,zz));
 const f=new THREE.Vector3(ux,0,uz).transformDirection(theatre.matrixWorld);
 ray.set(p,f);ray.far=1.0;return {...x,stoneIntersects:!!ray.intersectObjects(arch).length};
});
const missing=rays.filter(p=>!p.visible),below=rays.filter(p=>p.clearance<-.08),mainLower=rays[1],roadFinal=rays.at(-2);
const diag={
 pass:!missing.length&&!below.length&&walls.every(x=>x.expect===x.stoneIntersects)&&Math.abs(mainLower.clearance)<.1&&Math.abs(roadFinal.clearance)<.1&&iron.length>0,
 deckRays:rays.length,missing,below,mainLower,roadFinal,minClear:Math.min(...rays.map(x=>x.clearance)),walls,grille:iron.length,stops:guide.stops.length,
 scope:'Analytical geometry and projected height under the platform. No real access certified.'
};
console.log(JSON.stringify(diag,null,2));
assert(diag.pass,'Unresolved cut, threshold or stone aperture');
