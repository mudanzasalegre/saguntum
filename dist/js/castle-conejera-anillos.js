// Plan evidence only: two pale circular rims and dark centres in the
// 2022, 2024 and 2025 ICV orthophotos. Function, depth and precise height
// are not resolved. No roof or open passage is reconstructed here.
export const CONEJERA_RIMS=[
 {id:'oeste',ll:[-.276692836243,39.6770767409045],radius:.94,inside:.345,height:.24},
 {id:'este',ll:[-.276483335984,39.6771214155811],radius:.84,inside:.306,height:.22}
];
const TAU=Math.PI*2;
export function buildConejeraRims({batch,keyFor,project,heightAt,qa,detail='full'}){
 const edge=[],inner=[],shade=[];
 const n=detail==='full'?28:20;
 const parts=[edge,inner,shade],kinds=['worn-ashlar','east-masonry','conejera-recess'];
 for(const [which,ring] of CONEJERA_RIMS.entries()){
  const p=project(...ring.ll);
  const local=(r,a,lift)=>{
   const irregularity=.018*Math.sin(a*5+which)+.010*Math.cos(a*7);
   const x=p.x+(r+irregularity)*Math.cos(a),z=p.z+(r+irregularity)*Math.sin(a);
   return [x,heightAt(x,z)+lift,z];
  };
  const top=(r,a)=>local(r,a,ring.height+.016*Math.sin(a*4+which*1.7));
  const quad=(out,a,b,c,d,reverse=false)=>out.push(...(reverse?[a,c,b,a,d,c]:[a,b,c,a,c,d]).flat());
  for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+1)/n,r=ring.radius,h=ring.inside;
   const la=local(r,a,-.055),lb=local(r,b,-.055),oa=top(r,a),ob=top(r,b);
   const ia=top(h,a),ib=top(h,b),da=local(h,a,.057),db=local(h,b,.057);
   quad(edge,la,lb,ob,oa,true);
   quad(edge,oa,ob,ib,ia,true);
   quad(inner,ia,ib,db,da,true);
   const u=local(h*.54,a,.069),v=local(h*.54,b,.069);
   quad(shade,da,db,v,u,true);
   shade.push(...[p.x,heightAt(p.x,p.z)+.074,p.z],...v,...u);
  }
 }
 for(const [i,p] of parts.entries())batch.raw(keyFor('conejera','conejera-anillos','unknown',kinds[i]),p,i===0?1.00:i===1?.92:.76);
 qa.conejeraRims={documentedPlane:true,verticalEstimates:true,openCavity:false,rings:CONEJERA_RIMS};
}

export function bindConejeraRims(group,initialHeightAt){
 const items=group.children.filter(o=>o.isMesh&&o.userData.component==='conejera-anillos').map(mesh=>{
  const attr=mesh.geometry.attributes.position,y=[];
  for(let i=0;i<attr.count;i++)y.push(attr.getY(i)-initialHeightAt(attr.getX(i),attr.getZ(i)));
  return{mesh,attr,y};
 });
 return heightAt=>{
  for(const {mesh,attr,y} of items){
   for(let i=0;i<attr.count;i++){
    const h=heightAt(attr.getX(i),attr.getZ(i));
    if(Number.isFinite(h))attr.setY(i,h+y[i]);
   }
   attr.needsUpdate=true;
   mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
  }
 };
}
export function coneJeraClose({T,project,heightAt,target,offset}){
 const a=project(-.276631917961,39.676973065882),b=project(-.276581,39.677102);
 const focus=new T.Vector3(b.x,heightAt(b.x,b.z)+.45,b.z);
 const eye=new T.Vector3(a.x,heightAt(a.x,a.z)+8.7,a.z);
 offset.splice(0,3,...eye.clone().sub(focus).toArray());
 return {closeTarget:focus,closeScale:false,fov:50};
}
