// Alzado oeste (Grassi–Portaceli) and Fernando Posteguillo's July 2026 view.
// Dimensions are relative fits to the existing model, not an as-built survey.
export const WEST_SCENIC_WALKWAY=Object.freeze({
  zFractionFrom:39/171,zFractionTo:110/171, deckY:10.20,depth:.91,
  railHeight:.91,bracketDrop:1.28,brackets:5
});

export function appendTheatreWestScenicWalkway(THREE,batch,metal,soffit,sideX,centerZ,facadeLength){
  const W=WEST_SCENIC_WALKWAY;
  const z0=centerZ-facadeLength/2+W.zFractionFrom*facadeLength;
  const z1=centerZ-facadeLength/2+W.zFractionTo*facadeLength;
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
export function theatreWestScenicSlot(x,z,w,d){
 const outer=x-w/2,fa=outer+.42,back=outer+1.72;
 const low=z-d/2+d*WEST_SCENIC_WALKWAY.zFractionFrom, high=z-d/2+d*WEST_SCENIC_WALKWAY.zFractionTo;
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
 wall({x:back+.15,z:mid,y0,y1,width:span,depth:.30,yaw:Math.PI/2});
 const returnX=(outer+back)/2;
 batch.box(key,returnX,(y0+y1)/2,left+.12,depth,y1-y0,.24);
 const doors=[{x:.22,width:.64,bottom:WEST_SCENIC_WALKWAY.deckY,height:1.77},{x:.21,width:.66,bottom:y0+1.34,height:1.55}];
 wall({x:returnX,z:right-.12,y0,y1,width:depth,depth:.24,openings:doors});
 for(const o of doors)batch.box(key,returnX+o.x,o.bottom+o.height/2,right-.224,o.width,o.height,.027,0,.57);
 cap(back+.15,mid,.30,span);cap(returnX,right-.12,depth,.24);cap(returnX,left+.12,depth,.24);
 return {...appendTheatreWestScenicWalkway(THREE,batch,metal,soffit,back+.425,(z0+z1)/2,length),
  slot:e,returnReveals:doors.length};
}
