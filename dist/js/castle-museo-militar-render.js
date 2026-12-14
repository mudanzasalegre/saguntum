// East-facing render only. A procedural reading of the surviving finish
// in the 2014 photographs and the view in Molina Soria 2020, not photo pixels.
export const MUSEUM_EAST_COAT=Object.freeze({
 key:'museum-east-coat',repeat:Object.freeze([1,1]),color:'#fffdf8',bump:.009
});
const sat=t=>Math.max(0,Math.min(1,t));
const blend=t=>{t=sat(t);return t*t*(3-2*t);};
const hash=(x,y,n)=>{
 let h=(Math.imul(x+151,1597334677)^Math.imul(y+109,3812015801)^Math.imul(n+43,1103515245))>>>0;
 h=Math.imul(h^(h>>>16),2246822519);return ((h^(h>>>13))>>>0)/4294967295-.5;
};
function noise(u,v,n,s){
 const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=blend(x-i),b=blend(y-j);
 const r=hash(i,j,s)*(1-a)+hash(i+1,j,s)*a,t=hash(i,j+1,s)*(1-a)+hash(i+1,j+1,s)*a;
 return r*(1-b)+t*b;
}
export function makeMuseumEastCoat(THREE){
 const W=512,H=384,data=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W,v=(y+.5)/H;
  const broad=noise(u,v,5,21),patch=noise(u,v,12,16),fray=noise(u,v,28,140),grain=hash(x,y,95);
  const left=.145+.15*broad+.125*patch+.043*fray;
  const right=.894+.10*broad+.165*patch+.068*fray;
  const foot=.12+.08*Math.sin(u*19)+.13*patch+.10*fray;
  const top=.81+.12*broad+.09*patch;
  const bare=1-blend((u-left+.045)/.09)*blend((right-u+.035)/.082)*blend((v-foot+.04)/.092);
  const islands=blend((noise(u,v,14,39)+.36*fray-.262)/.22);
  const exposed=sat(bare+islands*.42);
  const streak=12*noise(u*2.15,v*.38,19,66)*blend((.98-v)*2.5);
  const granular=1-blend(v/.19);
  const lowFleck=exposed*(5*noise(u,v,89,82)+grain*7);
  const rough=16*broad+13*patch+15*fray+grain*(9+6*granular)+lowFleck+streak;
  const channel=(a,b)=>Math.max(0,Math.min(255,Math.round(a+(b-a)*exposed+rough)));
  const dest=(y*W+x)*4;
  data[dest]=channel(173,162);
  data[dest+1]=channel(174,142);
  data[dest+2]=channel(168,122);
  const grime=blend((v-top)*15)*3+granular*11;
  for(let i=0;i<3;i++)data[dest+i]=Math.max(0,data[dest+i]-grime);
  data[dest+3]=255;
 }
 const tex=new THREE.DataTexture(data,W,H,THREE.RGBAFormat);
 tex.name='Museo Militar · enlucido oriental';
 tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}
export function batchMuseumEastCoat(THREE,batch,key,points,{cross,dMin,dMax,yMin,yMax},tint){
 const g=new THREE.BufferGeometry(),uv=[];
 for(let i=0;i<points.length;i+=3){
  const u=(dMax-cross({x:points[i],z:points[i+2]}))/(dMax-dMin);
  uv.push(sat(u),sat((points[i+1]-yMin)/(yMax-yMin)));
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 g.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();batch.geometry(key,g,new THREE.Matrix4(),tint);g.dispose();
}
