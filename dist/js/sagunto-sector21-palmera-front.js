// North-facing end wall of the cul-de-sac, photographed from the street on 2018-04-09.
// Geometry from parcel 34, not the roofs of Arcediano Andreu 8 or 14.
// Length guards refer to the unmodified outer ring per viewer.
export const PALMERA_END_PART='cat-3459234YJ3935G_part1-0';
const face=(min,max,u0,u1)=>Object.freeze({key:'palmeraEnd',min,max,u0,u1});
const fronts={
 atlas:{7:face(4.36,4.52,0,1.63)},
 territory:{5:face(1.05,1.20,0,.423),6:face(1.49,1.70,.423,1)}
};
export function palmeraEndFront(id,edge,viewer){
 return id===PALMERA_END_PART?(fronts[viewer]?.[edge]??null):null;
}
export function emitPalmeraEndFront({front,a,b,sign,roofAt,groundAt,emit}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||length<front.min||length>front.max)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 if(nz>-.95)return 0;
 // Facing the wall from north, east is left. Split the same 2.7 m elevation
 // across the Simulator's collinear vertices; the Atlas edge continues behind
 // the neighbour, so we clip it to the street-facing portion.
 const [start,end]=a.x>b.x?[a,b]:[b,a],span=front.u1-front.u0;
 const at=(u,level,d)=>{
  const t=(u-front.u0)/span;
  const x=start.x+t*(end.x-start.x),z=start.z+t*(end.z-start.z);
  return [x+nx*d,groundAt(x,z)+level,z+nz*d];
 };
 const last=Math.min(1,front.u1);
 if(![front.u0,(front.u0+last)*.5,last].every(u=>{
  const [x,y,z]=at(u,0,0),cap=roofAt(x,z);
  return Number.isFinite(y+cap)&&cap-y>5.2;
 }))return 0;
 let count=0;
 const poly=(corners,tint,d)=>{
  // Clip in façade-aligned coordinates. Contiguous 3D shell is untouched.
  let pts=corners;
  for(const [cut,inside] of [[front.u0,p=>p[0]>=front.u0],[last,p=>p[0]<=last]]){
   const uncut=pts;pts=[];
   for(let j=0;j<uncut.length;j++){
    const p=uncut[j],q=uncut[(j+1)%uncut.length];
    if(inside(p))pts.push(p);
    if(inside(p)!==inside(q)){
     const t=(cut-p[0])/(q[0]-p[0]);
     pts.push([cut,p[1]+t*(q[1]-p[1])]);
    }
   }
  }
  pts=pts.filter((p,i)=>!i||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>1e-7);
  if(pts.length<3||Math.abs(pts.reduce((aa,[u,h],i)=>{
    const [v,k]=pts[(i+1)%pts.length];return aa+u*k-v*h;
  },0))<1e-7)return;
  emit(pts.map(([u,h])=>at(u,h,d)),tint);count++;
 };
 const rect=(l,r,b,t,c,d=.029)=>poly([[l,b],[r,b],[r,t],[l,t]],c,d);
 // Approximate height proportions read from the photograph, not measurements.
 rect(.001,.999,-.15,1.95,'#a78e57');
 rect(.002,.998,-.14,.47,'#646463',.034);
 rect(.001,.999,1.94,3.98,'#8e8279',.03);
 const shade=['#736d67','#968a80','#857870','#9a8f85','#77716c','#aa9b90','#8d8380','#8c7c75'];
 for(let row=0;row<14;row++){
  const y=1.96+row*.144;
  for(let col=0;col<=16;col++){
   const x=(col+(row%2?0:.46))/17;
   const cell=((row*1597+col*733+row*col*29)%401)/400;
   const w=.047+cell*.009,top=y+.107+(1-cell)*.027;
   const l=x+.002,r=Math.min(.997,x+w);
   if(r-l<.012)continue;
   poly([[l,y+.022],[l+.014,y+.003],[r-.009,y+.011],[r,y+.048],[r-.013,top],[l+.009,top-.009]],
    shade[(row*7+col*5+row*col)%shade.length],.036);
  }
 }
 rect(.002,.998,3.95,4.045,'#6e594e',.060);
 // The photographed upper brick starts above the stone band; the roof
 // and unphotographed upper façade stay as they were.
 rect(.002,.998,4.045,5.15,'#a18c80',.026);
 for(let row=0;row<13;row++){
  const y=4.048+row*.084;
  for(let col=-1;col<14;col++){
   const l=Math.max(.004,(col+(row%2)*.5)/14+.002),r=Math.min(.996,(col+1+(row%2)*.5)/14-.002);
   if(r>l)rect(l,r,y+.009,Math.min(5.15,y+.078),['#a38c7f','#a99286','#988476','#aa9589'][(row*5+col*7+35)%4],.032);
  }
 }
 // The two-leaf timber door and small adjoining panel are façade details,
 // not usable portals or openings in the collision mesh.
 rect(.135,.659,-.006,1.64,'#473a30',.052);
 rect(.151,.646,.008,1.582,'#625047',.058);
 for(let j=0;j<15;j++){
  const u=.159+j*.032;rect(u,u+.003,.015,1.571,'#504039',.061);
 }
 rect(.389,.402,.008,1.581,'#352f2d',.062);
 rect(.151,.646,.012,.12,'#716359',.063);
 rect(.753,.933,.008,1.276,'#8f794f',.045);
 rect(.773,.913,.822,1.201,'#75664e',.051);
 for(let col=0;col<6;col++){
  const u=.78+col*.021;rect(u,u+.004,.825,1.197,'#a08a60',.054);
 }
 for(let row=0;row<6;row++){
  const y=.851+row*.050;rect(.778,.905,y,y+.011,'#a08a60',.057);
 }
 return count;
}
