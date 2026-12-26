// Independent ray tests. Input is either live native geometry or the
// actual arrays returned by the module worker. Local order is irrelevant.
import {T,assert,atlasProject} from './cpu.mjs';
const centre=atlasProject(-.27910948,39.67903398),s=Math.sin(1.173),co=Math.cos(1.173);
const world=(x,z)=>[centre.x+x*co+z*s,centre.z-x*s+z*co];
export function supports(source){
 const row=source.find(o=>o.name==='Pavimento y bordes · sagrario · sett');
 const pillars=source.filter(o=>/^Portada del Mediodía · recinto de piedra y cruz · iron$|^Mediodía · pilonas junto al muro · iron$/.test(o.name));
 assert.equal(pillars.length,2);
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),surface=new T.Mesh(row.geometry,mat);
 function hit(x,z){
  const ray=new T.Raycaster(new T.Vector3(x,110,z),new T.Vector3(0,-1,0));
  const hits=ray.intersectObject(surface,false);
  assert(hits.length,'Gap '+x+' '+z);
  return hits[0].point.y;
 }
 let count=0,min=Infinity,max=0,lowest=Infinity,highest=-Infinity;
 for(const o of pillars){
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i+=72){
   let low=Infinity,high=-Infinity;
   const corners=new Map();
   for(let j=i;j<i+72;j++){low=Math.min(low,p.getY(j));high=Math.max(high,p.getY(j));}
   for(let j=i;j<i+36;j++)if(p.getY(j)===low)corners.set(p.getX(j)+','+p.getZ(j),[p.getX(j),p.getZ(j)]);
   assert.equal(corners.size,4);
   const depths=Array.from(corners.values(),q=>hit(...q)-low);
   min=Math.min(min,...depths);max=Math.max(max,...depths);
   assert(Math.abs(Math.min(...depths)-.004)<.00001);
   const visible=high-low-depths.reduce((a,b)=>a+b)/4;
   lowest=Math.min(lowest,visible);highest=Math.max(highest,visible);
   count++;
  }
 }
 assert.equal(count,9);assert(lowest>.79&&highest<.89);
 let along=0;
 for(const x of [-22.08,-22.29,-22.51,-22.72])for(const z of [-3.06,3.76]){
  hit(...world(x,z));along++;
 }
 for(let z=4.5;z<=12;z+=.10){hit(...world(-22.16,z));along++;}
 for(const [x,z] of [[-21,14],[-18,16],[-15,18],[-10,19],[-5,21],[0,21],[3.75,19]]){
  hit(...world(x,z));along++;
 }
 mat.dispose();
 return {posts:count,corners:count*4,walkingRays:along,sinkM:[min,max],exposedM:[lowest,highest]};
}
