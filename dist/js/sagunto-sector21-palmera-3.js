// North-facing front at No. 3, at the entry to the Atzucac de la Palmera.
// Position from the cadastral footprint; visual details from the 2014 photo.
export const PALMERA_3_PART='cat-3459221YJ3935G_part1-0';
const face=(min,max,u0,u1)=>Object.freeze({key:'palmera3',min,max,u0,u1});
// The eastern 1.72 m of the Atlas edge is a party wall behind parcel 22.
const fronts={atlas:{2:face(4.10,4.45,-.676,1)},territory:{9:face(2.42,2.69,0,1)}};
export function palmera3Front(id,edge,viewer){
 return id===PALMERA_3_PART?(fronts[viewer]?.[edge]??null):null;
}
export function emitPalmera3Front({front,a,b,sign,roofAt,groundAt,emit}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||length<front.min||length>front.max)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 if(nz>-.95||nx<.11||nx>.25)return 0;
 const [e,w]=a.x>b.x?[a,b]:[b,a],{u0,u1}=front;
 const xy=u=>{const f=(u-u0)/(u1-u0);return [e.x+(w.x-e.x)*f,e.z+(w.z-e.z)*f];};
 const lo=Math.max(0,u0),hi=Math.min(1,u1);
 const ground=u=>groundAt(...xy(u)),cap=u=>roofAt(...xy(u))-ground(u);
 if(![lo,(lo+hi)/2,hi].every(u=>Number.isFinite(cap(u))&&cap(u)>5.29))return 0;
 const at=([u,h,d])=>{const [x,z]=xy(u);return [x+nx*d,ground(u)+h,z+nz*d];};
 let count=0;
 const poly=(ps,color)=>{
  const low=Math.min(...ps.map(p=>p[0])),high=Math.max(...ps.map(p=>p[0]));
  if(high<lo||low>hi||high>low&&(high===lo||low===hi))return;
  for(const [x,inside] of [[lo,p=>p[0]>=lo],[hi,p=>p[0]<=hi]]){
   const out=[];
   for(let j=0;j<ps.length;j++){
    const p=ps[j],q=ps[(j+1)%ps.length];
    if(inside(p))out.push(p);
    if(inside(p)!==inside(q)){
     const t=(x-p[0])/(q[0]-p[0]);
     out.push([x,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]);
    }
   }
   ps=out;
  }
  if(ps.length>=3){emit(ps.map(at),color);count++;}
 };
 const rect=(l,r,b,t,c,d=.029)=>poly([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);
 for(let i=0;i<5;i++){
  const l=lo+(hi-lo)*i/5,r=lo+(hi-lo)*(i+1)/5;
  poly([[l,-.15,.023],[r,-.15,.023],[r,cap(r)-.020,.023],[l,cap(l)-.020,.023]],'#c5b493');
 }
 rect(.001,.998,-.16,.36,'#918777',.030);
 // Timber, shallow jamb and lower trim from Catastro; not a usable opening.
 rect(.157,.846,-.035,2.51,'#aa9674',.041);
 rect(.179,.824,-.032,2.398,'#453a2d',.051);
 rect(.192,.810,-.026,2.363,'#765739',.065);
 for(let i=0;i<19;i++){
  const l=.196+i*.032;
  rect(l,l+.026,.052,2.341,['#775738','#826140','#715036','#8a6747'][i%4],.069);
 }
 rect(.495,.508,.038,2.34,'#483426',.081);
 for(const [l,r] of [[.205,.486],[.517,.798]]){
  rect(l,r,.096,.156,'#664933',.081);
  rect(l,r,1.80,1.938,'#684d33',.081);
  rect(l,r,2.17,2.242,'#9b7954',.081);
 }
 rect(.508,.526,1.08,1.13,'#43372b',.092);
 // Small enamel house number, built as strokes so it remains visible in both renderers.
 rect(.457,.541,2.56,2.758,'#302f30',.038);
 for(const [x1,x2,y1,y2] of [[.476,.515,2.704,2.728],[.477,.511,2.648,2.669],[.474,.515,2.592,2.617],[.506,.520,2.669,2.718],[.506,.520,2.604,2.664]])
  rect(x1,x2,y1,y2,'#dcd3b9',.045);
 // First-floor shutter and wrought iron; shutter remains closed in this view.
 rect(.271,.733,2.988,5.06,'#99896e',.052);
 rect(.295,.709,3.027,4.995,'#c7c1af',.061);
 for(let h=3.06;h<4.96;h+=.067)rect(.301,.704,h,h+.012,'#a8a394',.067);
 const l=.183,r=.809,bottom=2.848,top=2.973,depth=.34,rail='#383635';
 poly([[l,top,.033],[r,top,.033],[r,top,depth],[l,top,depth]],'#c5b39a');
 rect(l,r,bottom,top,'#a89274',depth);
 for(const u of [l,r]){
  poly([[u,bottom,.031],[u,bottom,depth],[u,top,depth],[u,top,.031]],'#9b876f');
  poly([[u,3.716,.072],[u,3.716,depth],[u,3.747,depth],[u,3.747,.072]],rail);
 }
 rect(l,r,3.716,3.747,rail,depth+.003);
 rect(l,r,3.024,3.055,rail,depth+.003);
 for(let i=0;i<12;i++){
  const u=l+.014+i*(r-l-.028)/11;
  rect(u-.0035,u+.0035,3.047,3.724,rail,depth+.010);
  if(i%2===0)rect(u-.009,u+.009,3.527,3.579,'#48403a',depth+.014);
 }
 return count;
}
