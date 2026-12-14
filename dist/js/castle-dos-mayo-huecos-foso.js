// The two low square mouths on the east-facing side of the transverse
// Dos de Mayo wall. Relative positions from two independent ground views;
// the depth is visual only, not a reconstruction of what lies behind.
export const DITCH_MOUTHS=Object.freeze([[.153,.209],[.687,.743]].map(Object.freeze));
export const DITCH_DEPTH=.28;
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const opposite=a=>a.map(v=>-v);
function clip(p,axis,k,dir){
  if(!p.length)return p;
  const out=[];
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],da=dir*(a[axis]-k),db=dir*(b[axis]-k);
    if(da>=0)out.push(a);
    if((da<0&&db>0)||(da>0&&db<0))out.push(mix(a,b,da/(da-db)));
  }
  return out;
}
export function appendDitchMouthFace(add,quad,u,v,normal,start,end,kind){
  const hit=DITCH_MOUTHS.find(([l,r])=>r>start&&l<end);
  if(!hit)return false;
  const [l,r]=hit,lo=Math.max(start,l),hi=Math.min(end,r);
  // The foot of the wall vanishes farther under the sampled slope toward
  // the southwest. Keep both mouths low, but visible above that contact.
  const [low,high]=hit===DITCH_MOUTHS[0]?[.29,.63]:[.16,.47];
  const corners=[v.bi,u.bi,u.i,v.i], params=[[end,0],[start,0],[start,1],[end,1]];
  // Flat original triangles, each with its own barycentric map. Clip in
  // parameter space to retain the exact masonry plane around the mouths.
  const source=quad(...corners,normal);
  const order=[0,3,6,9,12,15].map(i=>corners.findIndex(p=>p.every((e,k)=>e===source[i+k])));
  const point=([x,h])=>{
    const f=(x-start)/(end-start), diag=order[0]===0;
    if(diag){
      if(h<=1-f)return corners[1].map((e,k)=>e+f*(corners[0][k]-e)+h*(corners[2][k]-e));
      return corners[3].map((e,k)=>e+(1-f)*(corners[2][k]-e)+(1-h)*(corners[0][k]-e));
    }
    if(h<=f)return corners[0].map((e,k)=>e+(1-f)*(corners[1][k]-e)+h*(corners[3][k]-e));
    return corners[2].map((e,k)=>e+f*(corners[3][k]-e)+(1-h)*(corners[1][k]-e));
  };
  // Two views distinguish a single light, straight lintel by the path.
  // Partition only its visible face; do not infer a beam inside the wall.
  const pathLintel=hit===DITCH_MOUTHS[1], head=high+.09;
  const left=Math.max(start,l-.008),right=Math.min(end,r+.008),pale='worn-ashlar';
  const shoulder=(a,b)=>[[a,b,0,high,kind],[a,b,high,head,pale],[a,b,head,1,kind]];
  const rects=pathLintel?[
    [start,left,0,1,kind],...shoulder(left,lo),[lo,hi,0,low,kind],
    [lo,hi,high,head,pale],[lo,hi,head,1,kind],...shoulder(hi,right),[right,end,0,1,kind]
  ]:[[start,lo,0,1,kind],[hi,end,0,1,kind],[lo,hi,0,low,kind],[lo,hi,high,1,kind]];
  for(let i=0;i<6;i+=3)for(const [a,b,c,d,material] of rects){
    if(b-a<1e-8)continue;
    const poly=clip(clip(clip(clip(order.slice(i,i+3).map(j=>params[j]),0,a,1),0,b,-1),1,c,1),1,d,-1);
    for(let n=1;n+1<poly.length;n++){
      const [x,y,z]=[poly[0],poly[n],poly[n+1]],area=(y[0]-x[0])*(z[1]-x[1])-(y[1]-x[1])*(z[0]-x[0]);
      if(Math.abs(area)>1e-10)add(material,[x,y,z].flatMap(point));
    }
  }
  const back=p=>p.map((e,i)=>e-normal[i]*DITCH_DEPTH), along=[-normal[2],0,normal[0]];
  const strip=(y,up)=>{
    const at=x=>point([x,y]),boundary=start+(end-start)*(order[0]===0?1-y:y);
    const cuts=boundary>lo+1e-8&&boundary<hi-1e-8?[lo,boundary,hi]:[lo,hi];
    for(let i=1;i<cuts.length;i++){
      const a=at(cuts[i-1]),b=at(cuts[i]);add(kind,quad(a,b,back(b),back(a),[0,up,0]));
    }
  };
  strip(low,1);strip(high,-1);
  function jamb(x,dir){
    const t=(x-start)/(end-start),h=order[0]===0?1-t:t;
    const cuts=h>low&&h<high?[low,h,high]:[low,high];
    for(let i=1;i<cuts.length;i++){
      const p=point([x,cuts[i-1]]),q=point([x,cuts[i]]);add(kind,quad(p,q,back(q),back(p),dir));
    }
  }
  if(lo===l)jamb(lo,opposite(along));
  if(hi===r)jamb(hi,along);
  // Close the recess using the matching clipped triangles translated aft.
  // Never open a corridor, drain or traversal through the wall.
  for(let i=0;i<6;i+=3){
    const poly=clip(clip(clip(clip(order.slice(i,i+3).map(j=>params[j]),0,lo,1),0,hi,-1),1,low,1),1,high,-1);
    for(let n=1;n+1<poly.length;n++){
      const [p,q,s]=[poly[0],poly[n],poly[n+1]],area=(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]);
      if(Math.abs(area)>1e-10)add('east-recess',[p,q,s].flatMap(p=>back(point(p))));
    }
  }
  return true;
}
