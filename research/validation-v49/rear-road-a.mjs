import assert from 'node:assert/strict';
import {buildTheatreScene} from './theatre-scene.mjs';
const {theatre,THREE,terrain}=await buildTheatreScene();
const {rearDeckA:deck,rearRimA:wall}=theatre.userData.environs.qa,base=theatre.userData.layout.base;
const dir=new THREE.Vector3(0,-1,0),ray=new THREE.Raycaster(),surfaces=[];
theatre.traverse(o=>{if(o.isMesh&&['entorno-murete-04a','entorno-pasarela-trasera-a'].includes(o.userData.component))surfaces.push(o)});
function probe(x,z){
 const point=theatre.localToWorld(new THREE.Vector3(x,38,z));
 ray.set(point,dir);
 const hits=ray.intersectObjects(surfaces);
 return {hit:hits.find(v=>v.object.visible),grade:terrain.meshHeightAt(point.x,point.z),world:point};
}
const d=[deck.b[0]-deck.a[0],deck.b[1]-deck.a[1]],l=Math.hypot(...d),nx=-d[1]/l,nz=d[0]/l;
const world=(u,v)=>[deck.a[0]+u*d[0]/l+v*nx,deck.a[1]+u*d[1]/l+v*nz];
const y=(u)=>{const j=Math.max(1,deck.stations.findIndex(x=>x>=u)),a=deck.stations[j-1],b=deck.stations[j];return base+deck.datum+THREE.MathUtils.lerp(deck.relative[j-1],deck.relative[j],(u-a)/(b-a));};
const rays=[];
for(let i=0;i<42;i++)for(const v of[-.39,0,.39]){
 const u=THREE.MathUtils.lerp(.02,l-.02,i/41),p=probe(...world(u,v));
 rays.push({u,v,expected:y(u),seen:p.hit?.point.y,name:p.hit?.object.userData.component,grade:p.grade,clearance:y(u)-p.grade});
}
const failures=rays.filter(p=>Math.abs(p.seen-p.expected)>.014||p.name!=='entorno-pasarela-trasera-a'||p.clearance<-.06);
const [a,b,c]=wall.plan;
const checks=[];
for(const [A,B] of [[a,b],[b,c]])for(const t of [.125,.50,.875]){
 const p=probe(THREE.MathUtils.lerp(A[0],B[0],t),THREE.MathUtils.lerp(A[1],B[1],t));
 checks.push({t,name:p.hit?.object.userData.component,kind:p.hit?.object.userData.materialKind,top:p.hit?.point.y,grade:p.grade});
}
const minClear=Math.min(...rays.map(x=>x.clearance)),ends=[rays[1],rays.at(-2)].map(s=>({seen:s.seen,grade:s.grade,clearance:s.clearance}));
const report={
 pass:failures.length===0&&checks.every(s=>s.name==='entorno-murete-04a'&&s.kind==='limestone')&&ends.every(e=>Math.abs(e.clearance)<.1),rays:rays.length,minClear,ends,wallChecks:checks,failures,
 caveat:'Only local browser geometry and the model ground are measured. No site survey, accessibility certificate or navigation extension.'
};
console.log(JSON.stringify(report,null,2));
assert(report.pass,'Rear path/edge clearance unresolved in the model');
