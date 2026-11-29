// Eastern front of the two covered stores. The measured DTM sees the earthen
// terrace above them. Cut a short recess behind each doorway; the architectural
// roof closes it from above. This is not a reconstruction of the full chambers.
export const MAGAZINE_FRONT=[[-.2818461,39.6765253],[-.2818969,39.6763722]];
export function createMagazineUndercut(project,sampleUncut){
  const [a,b]=MAGAZINE_FRONT.map(p=>project(...p));
  const length=Math.hypot(b.x-a.x,b.z-a.z);
  const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
  const doors=[.30,.70].map(f=>{
    const u=f*length,px=a.x+u*dx,pz=a.z+u*dz;
    // Sample the approach outside the support band; these anchors remain
    // unchanged if the input is the already-prepared Atlas mesh.
    return {u,h:sampleUncut(px+dz*3.2,pz-dx*3.2)-.14};
  });
  return (x,z,h)=>{
    const ox=x-a.x,oz=z-a.z,u=ox*dx+oz*dz,v=ox*dz-oz*dx;
    if(v>2.6||v< -5.6||u<0||u>length)return h;
    for(const door of doors){
      const d=Math.max(0,Math.abs(u-door.u)-1.97,-4.2-v,v-1.35);
      if(d<1.22)h=Math.min(h,door.h+d*d*3.2/(1.23-d));
    }
    return h;
  };
}
