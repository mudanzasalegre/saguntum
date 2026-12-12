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
