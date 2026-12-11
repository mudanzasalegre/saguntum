import {buildTheatreScene} from './theatre-scene.mjs';
const {theatreWestPassageDesign,theatreWestGround}=await import('../../dist/js/theatre-environs.js');
const {theatre,THREE,terrain}=await buildTheatreScene();
const design=theatreWestPassageDesign(),qa=theatre.userData.environs.qa.westAccess08;
const {base}=theatre.userData.layout;
const meshes={};theatre.traverse(o=>{if(o.isMesh)(meshes[o.userData.component]??=[]).push(o);});
const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),bridge=meshes['entorno-pasarela-oeste'],stone=meshes['entorno-pasarela-oeste-escalera'];
function audit(points,components,profile,epsilon){
 return points.map(([x,z],i)=>{
  const w=theatre.localToWorld(new THREE.Vector3(x,25,z));ray.set(w,down);
  const hits=ray.intersectObjects(components),target=profile[i];
  return {x,z,top:hits[0]?.point.y-base,ground:terrain.meshHeightAt(w.x,w.z)-base,target,
   ok:hits.some(o=>Math.abs(o.point.y-base-target)<epsilon)};
 });
}
const spots=[],ys=[];
for(let i=0;i<70;i++)for(const v of [-.78,-.42,0,.42,.78]){
 const u=design.length*(i+.33)/70;spots.push(design.get(u,v));ys.push(design.datum+design.rise(u));
}
const walk=audit(spots,bridge,ys,.012),risers=qa.stoneSteps.map(v=>v.corners.reduce((r,p)=>[r[0]+p[0]/4,r[1]+p[1]/4],[0,0]));
const stairs=audit(risers,stone,qa.stoneSteps.map(v=>v.top),.012);
const ledge=audit([design.get(-.35,0),design.get(-.05,0),design.get(-.25,.42),design.get(-.25,-.42)],stone,[0,0,0,0].map(()=>design.datum),.045);
const clear=(arr)=>Math.min(...arr.map(x=>Math.min(x.top??-Infinity,x.target)-x.ground));
const check=a=>a.every(x=>x.ok&&x.ground<x.target+.04);
const report={pass:check(walk)&&check(stairs)&&check(ledge),bridge:{count:walk.length,clear:clear(walk),failed:walk.filter(x=>!x.ok||x.ground>x.target+.04)},masonry:stairs,ledge,
 outsideUnchanged:theatreWestGround(-30,9,91,base)===91, poseInvariant:Math.abs(theatreWestGround(-50,8,90+7.25,base+7.25)-theatreWestGround(-50,8,90,base)-7.25)<1e-8,
 warning:'Tests modeled surface in the Atlas; not a certification of a walkable path in the physical venue.'};
console.log(JSON.stringify(report,null,2));
process.exitCode=report.pass&&report.outsideUnchanged&&report.poseInvariant?0:1;
