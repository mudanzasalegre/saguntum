// Front facing the patio, north battery of Almenara. Five head stones
// can be matched between Pol Mayer (2010) and Ricsol (published 2022).
// The photos do not provide measured openings, thresholds or access.
const LIGHT_HEADS=Object.freeze([
 [.106,.66,1.14,.161], [.283,.68,1.18,.153], [.464,.66,1.17,.172],
 [.619,.73,1.22,.164], [.825,.71,1.20,.174]
]);
export function almenaraNorthLowFront({batch,key,id,a,b,center,floor}){
 const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length;
 const side=((center.x-a.x)*nx+(center.z-a.z)*nz)>0?-1:1;
 const top=p=>{const t=((p.x-a.x)*dx+(p.z-a.z)*dz)/(length*length);return floor+1.57+.087*Math.sin(Math.PI*t)+.052*Math.cos(t*2*Math.PI);};
 const openings=LIGHT_HEADS.map(([t,width,head])=>({at:t*length,width,sill:0,head}));
 const trim=()=>LIGHT_HEADS.map(([t,width,head,h],i)=>{
  const x=a.x+dx*t,z=a.z+dz*t,y=floor+head+h*.51,depth=.266;
  const meta={center:[x+nx*side*.155,y,z+nz*side*.155],width:width+.24,height:h,depth};
  batch.box(key(id,'worn-ashlar'),...meta.center,meta.width,h,depth,-Math.atan2(dz,dx),.92+(i%3)*.033);
  return meta;
 });
 return {top,openings,trim};
}
