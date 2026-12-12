// RACONS, D02, units 5.8 and 5.9 (p. 110 of PDF), and D06 CO.01 item 7.
// A render-only representation of nominal grating; not an as-built survey.
export const REAR_GRATING_04B=Object.freeze({
 longitudinal:.070,transverse:.035,spacer:.005,strip:.003,cutoff:.115
});
export const REAR_GRATING_04A=Object.freeze({
 longitudinal:.038,transverse:.034,spacer:.006,strip:.005,cutoff:.170
});
export function rearGratingUV(positions,station,turned=false,s=REAR_GRATING_04B){
 const result=[];
 for(let i=0;i<positions.length;i+=3){
  const {u,v}=station(positions[i],positions[i+2]);
  result.push(turned?v/s.longitudinal:u/s.longitudinal,
              turned?u/s.transverse:v/s.transverse);
 }
 return result;
}
function makeRearGrating(THREE,s,name){
 const N=64,data=new Uint8Array(N*N*4);
 const distance=t=>Math.min(t,1-t);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=(x+.5)/N,v=(y+.5)/N;
  const a=distance(u)<s.spacer/(2*s.longitudinal),b=distance(v)<s.strip/(2*s.transverse);
  // Keep the colour of the fully transparent texels near the bar colour,
  // so the mip chain does not create dark fringes at mobile distances.
  const tone=176+((11*x+19*y)%17);
  data.set([tone,tone+3,tone+1,a||b?255:0],4*(y*N+x));
 }
 const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);
 t.name='Teatro · rejilla galvanizada '+name+' (proyecto)';
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t;
}
export const makeRearGrating04A=THREE=>makeRearGrating(THREE,REAR_GRATING_04A,'04-A');
export const makeRearGrating04B=THREE=>makeRearGrating(THREE,REAR_GRATING_04B,'04-B');
