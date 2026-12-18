// Plan/section for the visitor adaptation show a continuous route to the
// crisol. This is a mesh splice, not a reconstruction of the surveyed edge.
export function hornoDeckJoin({x,z},rampX,rampZ,bridgeX,bridgeZ,rampY,bridgeY,rampHalf=1.3,bridgeHalf=1){
 const turn=rampX*bridgeZ-rampZ*bridgeX;
 if(!Number.isFinite(turn)||Math.abs(turn)<1e-5||Math.abs(rampY-bridgeY)>1e-6)return null;
 const outside=Math.sign(turn),pivot=[x,bridgeY,z];
 const rampEdge=[x+rampZ*rampHalf*outside,bridgeY,z-rampX*rampHalf*outside];
 const bridgeEdge=[x+bridgeZ*bridgeHalf*outside,bridgeY,z-bridgeX*bridgeHalf*outside];
 return {
  vertices:[pivot,...(outside>0?[bridgeEdge,rampEdge]:[rampEdge,bridgeEdge])],
  areaM2:rampHalf*bridgeHalf*Math.abs(turn)/2,
  estimate:'deck mesh join, not surveyed',
 };
}
