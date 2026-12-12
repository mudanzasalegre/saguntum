// Plan evidence only: two pale circular rims and dark centres in the
// 2022, 2024 and 2025 ICV orthophotos. Function, depth and precise height
// are not resolved. No roof or open passage is reconstructed here.
export const CONEJERA_RIMS=[
 {id:'oeste',ll:[-.276692836243,39.6770767409045],radius:.94,inside:.345,height:.24},
 {id:'este',ll:[-.276483335984,39.6771214155811],radius:.84,inside:.306,height:.22}
];
// Pale exposed band on the crown of the interior slope. Plan traced
// on the 0.25 m PNOA tiles 6_-1/7_-1 and checked on the ICV 2025
// layer as served at 0.5 m. No photographed shadow becomes geometry.
export const CONEJERA_ROCK_LINE=Object.freeze([
 Object.freeze([-0.27683820139,39.67670765451,0.65]),
 Object.freeze([-0.27682174895,39.67677032728,0.77]),
 Object.freeze([-0.27678119117,39.67682342598,0.89]),
 Object.freeze([-0.27673946861,39.67687649734,1.00]),
 Object.freeze([-0.27669075769,39.67692940467,1.02]),
 Object.freeze([-0.27662260022,39.67697284721,1.12]),
 Object.freeze([-0.27655515015,39.67699828950,0.79]),
 Object.freeze([-0.27651392517,39.67700903293,0.57])
]);
const TAU=Math.PI*2;
function rockBand({batch,keyFor,project,heightAt,qa,detail}){
 const axis=CONEJERA_ROCK_LINE.map(([lon,lat,width])=>({...project(lon,lat),width}));
 const across=[-1,-.60,-.16,.33,.68,1],shape=[.028,.105,.165,.135,.074,.028];
 const out=[];
 let length=0;
 const levels=[];
 for(let i=0;i<axis.length-1;i++){
  const a=axis[i],b=axis[i+1],dx=b.x-a.x,dz=b.z-a.z,run=Math.hypot(dx,dz);
  if(run<.001)continue;
  const count=Math.ceil(run/(detail==='full'?.73:1.55));
  const norm=(u,v)=>{const l=Math.hypot(v.x-u.x,v.z-u.z)||1;return [-(v.z-u.z)/l,(v.x-u.x)/l];};
  const u=norm(axis[Math.max(0,i-1)],b),v=norm(a,axis[Math.min(axis.length-1,i+2)]);
  for(let n=(i?1:0);n<=count;n++){
   const t=n/count,k=length+run*t,x=a.x+dx*t,z=a.z+dz*t;
   const wx=u[0]+(v[0]-u[0])*t,wz=u[1]+(v[1]-u[1])*t,w=Math.hypot(wx,wz)||1;
   const width=(a.width+(b.width-a.width)*t)*(.93+.13*Math.sin(k*1.35)+.035*Math.cos(k*3.1));
   const centerFade=Math.min(1,.24+k*.38,i===axis.length-2?.24+(1-t)*run*.36:1);
   levels.push(across.map((j,m)=>{
    const uneven=.025*Math.sin(k*2.7+m*3.91);
    const s=j*width,px=x+wx/w*s,pz=z+wz/w*s;
    const h=Math.max(.020,(shape[m]+uneven)*centerFade);
    return [px,heightAt(px,pz)+h,pz];
   }));
  }
  length+=run;
 }
 for(let i=1;i<levels.length;i++){
  const a=levels[i-1],b=levels[i];
  for(let j=1;j<across.length;j++){
   const k=j-1,pts=[a[k],b[k],b[j],a[j]];
   const tri=(u,v,w)=>{const n=(v[2]-u[2])*(w[0]-u[0])-(v[0]-u[0])*(w[2]-u[2]);out.push(...u,...(n>=0?v:w),...(n>=0?w:v));};
   tri(pts[0],pts[1],pts[2]);tri(pts[0],pts[2],pts[3]);
  }
 }
 if(out.length)batch.raw(keyFor('conejera','conejera-afloramiento','unknown','east-rock'),out,.99);
 qa.conejeraExposedRock={planSupported:true,source:'PNOA 0.25 m and Atlas ICV 2025 0.5 m',lengthM:length,
  facetedSurface:true,reliefMeasured:false,terrainCut:false,walkable:false};
}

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
 rockBand({batch,keyFor,project,heightAt,qa,detail});
}

export function bindConejeraRims(group,initialHeightAt){
 const items=group.children.filter(o=>o.isMesh&&['conejera-anillos','conejera-afloramiento'].includes(o.userData.component)).map(mesh=>{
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
