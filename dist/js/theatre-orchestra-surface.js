// Original, periodical material for the present-day orchestra. The photos
// support a fine, mottled finish, not a regular grid of square slabs.
// No source pixels or absolute reflectance measurements are used.
export function makeTheatreOrchestraSurface(THREE){
 const size=256,data=new Uint8Array(size*size*4);
 const wrap=(v,m)=>(v%m+m)%m;
 const jitter=(x,z,seed)=>{
  let h=(Math.imul(x+113,0x1f123bb5)^Math.imul(z+307,0x5f356495)^Math.imul(seed+31,0x27d4eb2f))>>>0;
  h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967295-.5;
 };
 const lerp=(a,b,t)=>a+(b-a)*t,s=t=>t*t*(3-2*t);
 function tile(u,v,n,seed){
  const px=u*n,pz=v*n,x=Math.floor(px),z=Math.floor(pz);
  const a=wrap(x,n),b=wrap(x+1,n),c=wrap(z,n),d=wrap(z+1,n),sx=s(px-x),sz=s(pz-z);
  return lerp(lerp(jitter(a,c,seed),jitter(b,c,seed),sx),lerp(jitter(a,d,seed),jitter(b,d,seed),sx),sz);
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=i/size,v=j/size;
  const du=.018*tile(u,v,8,2),dv=.019*tile(u,v,7,3),x=u+du,z=v+dv;
  const broad=tile(x,z,4,29),medium=tile(x,z,11,7),cloud=tile(x,z,26,10);
  const grit=tile(x,z,61,103),grain=jitter(i,j,211);
  const stain=Math.max(0,medium+.6*cloud-.18);
  const value=Math.min(.99,Math.max(.56,.857+.102*broad+.178*medium+.175*cloud+.177*grit+.178*grain-.16*stain));
  const p=(j*size+i)*4;
  data[p]=Math.round(255*value);
  data[p+1]=Math.round(255*value*.996);
  data[p+2]=Math.round(255*value*.982);
  data[p+3]=255;
 }
 const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 tex.name='Teatro · firme mineral de la orchestra';
 tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.needsUpdate=true;
 return tex;
}

