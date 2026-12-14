// Exterior wall between the two store doors. Appearance only: the chosen
// stitches are sampled on the original coplanar face, with the original UVs.
export function shadeCiudadelaStoreFront({batch,key,u0,u1,base0,base1,top,xyz,outside,half,detail}){
  const ds=u1-u0,cols=Math.ceil(ds/(detail==='full'?.12:.17)),rows=detail==='full'?22:16;
  const data=[],colors=[];
  const bands=[[.307,.021,.40,.31,4],[.455,.023,.55,.09,9],[.582,.016,.43,.48,15]];
  const vertex=(s,t)=>{
    const u=u0+ds*s,h=base0+(base1-base0)*s;
    const pass=(u1+half-u)/(ds+2*half);
    let dark=0;
    for(const [center,width,strength,bottom,seed] of bands){
      const cross=pass-center-(.0038*Math.sin(t*23+seed)+.0023*Math.sin(t*79-seed));
      const d=Math.exp(-((cross/width)**2));
      const fade=Math.max(0,Math.min(1,(t-bottom)/.16));
      const patch=.84+.12*Math.sin(t*65+seed)+.07*Math.sin(t*38+s*171);
      dark=Math.max(dark,strength*d*fade*patch);
    }
    const edge=Math.min(1,s*24,(1-s)*24);
    return [xyz(u,h+(top-h)*t),1-dark*edge];
  };
  const emit=(a,b,c)=>{for(const pt of [a,b,c]){data.push(...pt[0]);colors.push(pt[1]);}};
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=vertex(i/cols,j/rows),b=vertex((i+1)/cols,j/rows);
    const c=vertex((i+1)/cols,(j+1)/rows),d=vertex(i/cols,(j+1)/rows);
    const A=a[0],B=b[0],C=c[0],crossX=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]);
    const crossZ=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
    if(crossX*outside[0]+crossZ*outside[2]>=0){emit(a,b,c);emit(a,c,d);}
    else{emit(d,c,b);emit(d,b,a);}
  }
  batch.raw(key,data);
  const c=batch.parts.get(key).c,start=c.length-colors.length*3;
  colors.forEach((v,i)=>c.fill(v,start+i*3,start+i*3+3));
}

// Short, irregular blind scar in the end panel to the right of the doors.
// The photographic width and shadow constrain the reading, not its depth.
export function cutCiudadelaStoreScar({emit,batch,key,u0,u1,base0,base1,top,doorBase,xyz,outside,along,quad}){
 const center=u1-1.32,h=doorBase+1.94;
 const stops=[[-.31,-.033,.015],[-.23,-.074,.070],[-.08,-.058,.061],[.095,-.067,.095],[.245,-.039,.044],[.31,-.027,.007]]
  .map(([u,b,t])=>({u:center+u,b:h+b,t:h+t}));
 if(stops[0].u<=u0+.08||stops.at(-1).u>=u1-.13||h+.10>=top)return null;
 const lo=u=>base0+(base1-base0)*(u-u0)/(u1-u0),depth=.092;
 const strip=(a,b,lowerA,lowerB,upperA,upperB)=>emit(quad(xyz(a,lowerA),xyz(b,lowerB),xyz(b,upperB),xyz(a,upperA),outside));
 const first=stops[0],last=stops.at(-1);
 strip(u0,first.u,base0,lo(first.u),top,top);strip(last.u,u1,lo(last.u),base1,top,top);
 const back=[],returns=[];
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1],b=stops[i];
  strip(a.u,b.u,lo(a.u),lo(b.u),a.b,b.b);strip(a.u,b.u,a.t,b.t,top,top);
  const aB=xyz(a.u,a.b,-depth),bB=xyz(b.u,b.b,-depth),aT=xyz(a.u,a.t,-depth),bT=xyz(b.u,b.t,-depth);
  back.push(...quad(aB,bB,bT,aT,outside));
  returns.push(...quad(aB,bB,xyz(b.u,b.b),xyz(a.u,a.b),[0,1,0]));
  returns.push(...quad(aT,bT,xyz(b.u,b.t),xyz(a.u,a.t),[0,-1,0]));
 }
 for(const [p,f] of [[first,1],[last,-1]])returns.push(...quad(xyz(p.u,p.b),xyz(p.u,p.b,-depth),xyz(p.u,p.t,-depth),xyz(p.u,p.t),[along.x*f,0,along.z*f]));
 batch.raw(key,back,.34);batch.raw(key,returns,.63);
 return {center,height:h,width:last.u-first.u,depth,blind:true,absoluteDimensions:'visual approximation'};
}

// The two visible transom faces have different finishes. Subdivide only the
// front of the existing box, using its own corner positions, normals and UVs.
export function finishCiudadelaTransom({batch,key,x,y,z,width,height,depth,yaw,along,outside,left}){
 const start=(batch.parts.get(key)?.p.length??0)/3;
 batch.box(key,x,y,z,width,height,depth,yaw,.92);
 const dst=batch.parts.get(key),which=[];
 for(let i=start;i<dst.p.length/3;i++){
  const n=3*i;
  if(dst.n[n]*outside[0]+dst.n[n+2]*outside[2]>.999){
   const point=dst.p.slice(n,n+3),ax=(point[0]-x)*along.x+(point[2]-z)*along.z;
   which.push({i,points:point,normal:dst.n.slice(n,n+3),uv:dst.uv.slice(i*2,i*2+2),ax});
  }
 }
 if(which.length!==6)return;
 const corner=(s,t)=>which.find(v=>(v.ax>0)===s&&(v.points[1]>y)===t);
 const [a,b,c,d]=[corner(false,false),corner(true,false),corner(true,true),corner(false,true)];
 if(!a||!b||!c||!d)return;
 for(const {i} of which.slice().reverse()){
  for(const name of ['p','n','c'])dst[name].splice(i*3,3);
  dst.uv.splice(i*2,2);
 }
 const mix=(l,r,t)=>l+(r-l)*t;
 function interp(field,j,s,t){return mix(mix(a[field][j],b[field][j],s),mix(d[field][j],c[field][j],s),t);}
 function vertex(s,t){
  const grain=.026*Math.sin(s*211+t*13)+.017*Math.cos(s*78-t*51);
  const lip=Math.min(1,t/.18,(1-t)/.10);
  const spot=(x,y,w,h)=>Math.exp(-(((s-x)/w)**2+((t-y)/h)**2));
  const warmer=left?(spot(.24,.42,.18,.38)+.46*spot(.72,.72,.19,.33)):0;
  const stain=left?spot(.53,.72,.29,.39):spot(.69,.20,.31,.34);
  const grey=(left?.91:1.04)+grain-.073*stain-.065*(1-lip);
  dst.p.push(...[0,1,2].map(j=>interp('points',j,s,t)));
  dst.n.push(...a.normal);
  dst.uv.push(interp('uv',0,s,t),interp('uv',1,s,t));
  dst.c.push(grey+.040*warmer-(left?0:.048),grey+(left?0:.010),grey-.075*warmer+(left?0:.030));
 }
 for(let j=0;j<7;j++)for(let i=0;i<24;i++){
  const u=i/24,v=(i+1)/24,h=j/7,k=(j+1)/7;
  // Face the exterior: positive height cross positive u.
  vertex(u,h);vertex(v,k);vertex(v,h);vertex(u,h);vertex(u,k);vertex(v,k);
 }
}
