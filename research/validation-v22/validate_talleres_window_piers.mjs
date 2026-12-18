import fs from 'node:fs';
import {registerHooks} from 'node:module';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
if(process.env.TALLERES_BASELINE){
 const source=fs.readFileSync(process.env.TALLERES_BASELINE,'utf8');
 registerHooks({load(url,ctx,next){if(url.endsWith('/dist/js/talleres.js'))return {format:'module',source,shortCircuit:true};return next(url,ctx);}});
}
const THREE=await import('three');
const {createTalleres}=await import('../../dist/js/talleres.js');
const {createCanvas}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.document={createElement:()=>createCanvas(128,128)};
const model=createTalleres();
try{
 const world=(x,y,z)=>model.group.localToWorld(new THREE.Vector3(x,y,z));
 const z0=-60.05,z1=60.60,step=(z1-z0)/16, ray=new THREE.Raycaster(),walls=[],jambs=[];
 model.group.traverse(o=>{
  if(o.isMesh&&o.userData.component==='arcos-laterales')jambs.push(o);
  if(o.isMesh&&o.userData.component==='muros-laterales')walls.push(o);
 });
 model.group.updateMatrixWorld(true);
 const cast=(meshes,x,side,z)=>{
  const origin=world(x+side*2,4.7,z),target=world(x-side*.15,4.7,z);
  ray.set(origin,target.clone().sub(origin).normalize());ray.far=origin.distanceTo(target);
  return ray.intersectObjects(meshes,false)[0];
 };
 let pairs=0,piers=0,originalOpenings=0,originalWalls=0;
 for(const [side,x] of [[-1,-40.65],[1,39.2]])for(let i=0;i<16;i++){
  const z=z0+(i+.5)*step;pairs++;
  if(cast(jambs,x,side,z))piers++;
  if(cast(walls,x,side,z))originalWalls++;
  for(const dz of [-1.18,1.18])if(!cast([...walls,...jambs],x,side,z+dz))originalOpenings++;
 }
 const result={pass:pairs===32&&originalWalls===32&&originalOpenings===64&&piers===(process.env.TALLERES_BASELINE?0:32),
   architecture:pairs,continuousBrickPiers:piers,unchangedMasonryBehind:originalWalls,unchangedOpenings:originalOpenings};
 console.log(JSON.stringify(result,null,2));
 if(!result.pass)process.exitCode=1;
}finally{for(const bank of Object.values(model.group.userData.ownedResources))for(const item of bank)item.dispose();}
