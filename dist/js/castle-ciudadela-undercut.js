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
    // The photograph shows a shared apron between and beside the doorways.
    // The source height rises into two tall triangular wedges on coarse cells
    // when clearance is only cut at the door axes. Extend the *upper cap*
    // across the front, anchored to the same two approach samples.
    const side=Math.max(0,-u,u-length)/1.9;
    const front=Math.max(0,v-3.28)/4.3;
    const rear=Math.max(0,-1.28-v)/2.05;
    const margin=Math.hypot(side,front,rear);
    if(margin<1){
      const crossfall=(doors[1].h-doors[0].h)/(doors[1].u-doors[0].u);
      const target=doors[0].h+(u-doors[0].u)*crossfall+.055-.038*Math.max(0,v-1);
      const allowance=margin*margin*3.2/(1.012-margin);
      h=Math.min(h,target+allowance);
    }
    // Inside the two original reveals, coarse terrain triangles could still
    // cut through the vault floor between vertices. Carry a low shoulder
    // behind the facade, leaving the measured .95 m approach anchors intact.
    for(const door of doors){
      const blend=Math.max(0,Math.abs(u-door.u)-3.12,-5.95-v,v-.33);
      const depth=Math.max(0,Math.min(1,(-v-.72)/1.55));
      const allowance=.63*depth*depth*(3-2*depth);
      if(blend<1.49)h=Math.min(h,door.h-.16-allowance+blend*blend*3.2/(1.50-blend));
    }
    if(v>2.6||v< -5.6||u<0||u>length)return h;
    for(const door of doors){
      const d=Math.max(0,Math.abs(u-door.u)-1.97,-4.2-v,v-1.35);
      if(d<1.22)h=Math.min(h,door.h+d*d*3.2/(1.23-d));
    }
    return h;
  };
}
