// Alzado oeste (Grassi–Portaceli) and Fernando Posteguillo's July 2026 view.
// Dimensions are relative fits to the existing model, not an as-built survey.
export const WEST_SCENIC_WALKWAY=Object.freeze({
  zFractionFrom:39/171,zFractionTo:110/171, deckY:10.20,depth:.91,
  railHeight:.91,bracketDrop:1.28,brackets:5
});

export function appendTheatreWestScenicWalkway(THREE,batch,metal,soffit,sideX,centerZ,facadeLength,slot=null){
  const W=WEST_SCENIC_WALKWAY;
  const z0=slot?.right??centerZ-facadeLength/2+W.zFractionFrom*facadeLength;
  const z1=slot?.left??centerZ-facadeLength/2+W.zFractionTo*facadeLength;
  const face=sideX-.425,outer=face-W.depth,y=W.deckY,L=z1-z0,zc=(z0+z1)/2;
  const box=(key,x,yy,z,dx,dy,dz,tint)=>batch.box(key,x,yy,z,dx,dy,dz,0,tint);
  const beam=(a,b,w,d,tint)=>{
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);
    const m=new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()),
      new THREE.Vector3(w,v.length(),d));
    batch.geometry(metal,batch.boxGeo,m,tint);
  };
  // Match the narrow pale underside in the photograph, bounded by dark steel.
  box(soffit,(face+outer)/2+.008,y-.049,zc,W.depth+.016,.098,L,.81);
  box(metal,outer+.018,y-.064,zc,.052,.155,L,.80);
  box(metal,outer+.023,y+W.railHeight-.019,zc,.037,.038,L,.88);
  box(metal,outer+.023,y+.080,zc,.032,.029,L,.82);
  const postGaps=5;
  for(let i=0;i<=postGaps;i++){
    const z=z0+.032+i*(L-.064)/postGaps;
    box(metal,outer+.023,y+W.railHeight/2,z,.031,W.railHeight,.033,.88);
  }
  for(let i=0;i<postGaps;i++)for(let j=1;j<=7;j++){
    const z=z0+.032+(i+j/8)*(L-.064)/postGaps;
    box(metal,outer+.023,y+.48,z,.014,.79,.014,.90);
  }
  const bracketZs=[];
  for(let i=0;i<W.brackets;i++){
    const z=z0+(i+.66)*L/(W.brackets+.31);bracketZs.push(z);
    box(metal,(outer+face)/2,y-.133,z,W.depth+.018,.070,.062,.76);
    box(metal,face-.012,y-W.bracketDrop+.015,z,.037,.245,.097,.74);
    beam([face-.025,y-W.bracketDrop,z],[outer+.057,y-.141,z],.052,.061,.75);
  }
  return {faceX:face,outerX:outer,z0,z1,deckLevel:y,depth:W.depth,bracketZs,
    source:'Alzado Oeste, contrastado con foto de 2026',dimensionsEstimated:true,
    addedAccess:false};
}

// The walkway is recessed between the two tall masonry returns visible in
// the east-looking 2026 photo. Its five brackets remain the earlier fit;
// return depths and door outlines are interpretive and not navigable.
export function theatreWestScenicSlot(x,z,w,d,wing){
 const outer=x-w/2,fa=outer+.42,back=outer+(wing?.slotDepth??1.72);
 const low=wing?.slotBack??z-d/2+d*WEST_SCENIC_WALKWAY.zFractionFrom, high=wing?.slotFront??z-d/2+d*WEST_SCENIC_WALKWAY.zFractionTo;
 return {side:'west',outer,fa,back,left:high,right:low,ends:[z-d/2,z+d/2],depthMeasured:false,physicalAccess:false};
}
export function splitWestScenicHorizontal(e,x,z,width,depth,visit){
 const x0=x-width/2,x1=x+width/2,z0=z-depth/2,z1=z+depth/2;
 // Terminate floor faces inside the brick backing, not on its visible plane.
 const cutX=Math.max(x0,Math.min(x1,e.back+.18));
 const low=Math.max(z0,e.right-.12),high=Math.min(z1,e.left+.12);
 if(high<=low||cutX<=x0){visit(x,z,width,depth);return;}
 const piece=(a,b,c,d)=>{if(b-a>.001&&d-c>.001)visit((a+b)/2,(c+d)/2,b-a,d-c);};
 piece(cutX,x1,z0,z1);piece(x0,cutX,z0,low);piece(x0,cutX,high,z1);
}
// The July 2026 view shows narrow brown-grey marks below the five
// brackets. These are colour on the existing brick plane, not pipes,
// additional surfaces, or evidence of any particular cause.
export function shadeWestWalkwayBacking(part,start,end,faceX,walk){
 if(!part)return 0;
 const {p,n,u,c}=part,keep=[];
 for(let i=start;i<end;i+=9)if([0,3,6].every(j=>Math.abs(p[i+j]-faceX)<1e-5&&n[i+j]<-.999))keep.push(i);
 if(keep.length!==2)return 0;
 const samples=keep.flatMap(i=>[0,3,6].map(j=>{
  const k=i+j,v=k/3*2;return {x:p[k],y:p[k+1],z:p[k+2],u:u[v],v:u[v+1],c:c.slice(k,k+3)};
 }));
 const any=samples[0],Y0=Math.min(...samples.map(v=>v.y)),Y1=Math.max(...samples.map(v=>v.y));
 const Z0=Math.min(...samples.map(v=>v.z)),Z1=Math.max(...samples.map(v=>v.z));
 const x=any.x,span=Z1-Z0,high=Y1-Y0;
 if(span<=0||high<=0||!samples.every(v=>v.c.every((r,i)=>Math.abs(r-any.c[i])<1e-5)))return 0;
 const minZ=samples.find(v=>Math.abs(v.z-Z0)<1e-7),maxZ=samples.find(v=>Math.abs(v.z-Z1)<1e-7);
 const minY=samples.find(v=>Math.abs(v.y-Y0)<1e-7),maxY=samples.find(v=>Math.abs(v.y-Y1)<1e-7);
 const U=(maxZ.u-minZ.u)/span,V=(maxY.v-minY.v)/high;
 const uv=(y,z)=>[any.u+(z-any.z)*U,any.v+(y-any.y)*V];
 if(!samples.every(v=>uv(v.y,v.z).every((a,i)=>Math.abs(a-(i?v.v:v.u))<1e-5)))return 0;
 const zGrid=new Set([Z0,Z1]),yGrid=new Set([Y0,Y1]),streaks=[];
 const crown=walk.deckLevel-.12;
 if(crown-3.85<=Y0||crown>=Y1)return 0;
 for(const [i,z] of walk.bracketZs.entries()){
  const w=[.22,.25,.23,.275,.21][i],d=[2.6,3.8,3.15,3.45,2.85][i];
  if(z-2*w<=Z0||z+2*w>=Z1||crown-d<=Y0||crown>=Y1)continue;
  const drift=[.085,-.075,.07,-.04,.080][i];
  streaks.push({z,w,d,drift,weight:[.19,.25,.15,.23,.18][i]});
  for(let j=-3;j<=3;j++)zGrid.add(z+j*w*.49);
 }
 if(streaks.length!==walk.bracketZs.length)return 0;
 for(let j=0;j<=24;j++)yGrid.add(crown-3.85*j/24);
 const ys=[...yGrid].sort((a,b)=>a-b),zs=[...zGrid].sort((a,b)=>a-b);
 const blend=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
 const tint=(y,z)=>{
  const drop=crown-y;
  let darkness=0;
  for(const s of streaks){
   const f=drop/s.d;if(f<=0||f>=1)continue;
   const shift=s.drift*f+.025*Math.sin(f*13+s.z);
   const v=Math.abs(z-s.z-shift)/(s.w*(.76+.35*f));
   if(v>1)continue;
   darkness+=s.weight*blend(drop/.28)*blend((1-f)/.31)*(1-blend(v))*(.92+.08*Math.sin(y*31+z*13));
  }
  return [.65,.93,1.15].map((k,i)=>any.c[i]*(1-darkness*k));
 };
 // Replace only the original outward face. Exact plane, rectangular extent,
 // outward normal and brick UVs stay the same; no overlay to z-fight.
 for(const i of keep.slice().reverse()){p.splice(i,9);n.splice(i,9);c.splice(i,9);u.splice(i/3*2,6);}
 const emit=(y,z)=>{p.push(x,y,z);n.push(-1,0,0);u.push(...uv(y,z));c.push(...tint(y,z));};
 for(let i=1;i<ys.length;i++)for(let j=1;j<zs.length;j++){
  const a=ys[i-1],b=ys[i],s=zs[j-1],t=zs[j];
  emit(a,s);emit(a,t);emit(b,t);emit(a,s);emit(b,t);emit(b,s);
 }
 return streaks.length;
}

export function appendWestScenicSlot(THREE,batch,{slot:e,key,metal,soffit,y0,y1,wall,cap}){
 const {fa,back,outer,left,right,ends:[z0,z1]}=e;
 const length=z1-z0,mid=(left+right)/2,depth=back-outer,span=left-right;
 const k0={z:z1-length*.28,width:.85,bottom:9.8,height:1.2};
 const k1={z:z1-length*.70,width:.75,bottom:15.8,height:.85};
 // Keep the earlier small side openings outside this intervention. Do not
 // transfer the old window in the removed strip onto the documented recess.
 for(const [a,b] of [[z0,right],[left,z1]]){
  const z=(a+b)/2;
  wall({x:fa,z,y0,y1,width:b-a,depth:.85,yaw:Math.PI/2,openings:[k0,k1].filter(o=>o.z>a&&o.z<b).map(o=>({...o,x:z-o.z}))});
  cap(fa,z,.85,b-a);
 }
 const backingStart=batch.parts?.get(key)?.p.length??0;
 wall({x:back+.15,z:mid,y0,y1,width:span,depth:.30,yaw:Math.PI/2});
 const backingEnd=batch.parts?.get(key)?.p.length??0;
 const returnX=(outer+back)/2;
 batch.box(key,returnX,(y0+y1)/2,left+.12,depth,y1-y0,.24);
 const doors=[{x:.22,width:.64,bottom:WEST_SCENIC_WALKWAY.deckY,height:1.77},{x:.21,width:.66,bottom:y0+1.34,height:1.55}];
 wall({x:returnX,z:right-.12,y0,y1,width:depth,depth:.24,openings:doors});
 for(const o of doors)batch.box(key,returnX+o.x,o.bottom+o.height/2,right-.224,o.width,o.height,.027,0,.57);
 cap(back+.15,mid,.30,span);cap(returnX,right-.12,depth,.24);cap(returnX,left+.12,depth,.24);
 const walk=appendTheatreWestScenicWalkway(THREE,batch,metal,soffit,back+.425,(z0+z1)/2,length,e);
 const surfaceMarks=shadeWestWalkwayBacking(batch.parts?.get(key),backingStart,backingEnd,back,walk);
 return {...walk,slot:e,returnReveals:doors.length,surfaceMarks};
}
