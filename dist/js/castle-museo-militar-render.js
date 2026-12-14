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
export function batchMuseumWallCoat(THREE,batch,key,points,{cross,dMin,dMax,yMin,yMax},tint){
 const g=new THREE.BufferGeometry(),uv=[];
 for(let i=0;i<points.length;i+=3){
  const u=(dMax-cross({x:points[i],z:points[i+2]}))/(dMax-dMin);
  uv.push(sat(u),sat((points[i+1]-yMin)/(yMax-yMin)));
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 g.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();batch.geometry(key,g,new THREE.Matrix4(),tint);g.dispose();
}


// Cylindrical UV strips keep the six shafts from repeating the same chips.
// The 2015 front and the closer 2022 view show more wear lower down.
// This is original, procedural material, not a reconstruction of each mark.
export const MUSEUM_SHAFT_FINISH=Object.freeze({
 key:'museum-portico-shafts',repeat:Object.freeze([1,1]),color:'#fffdf8',bump:.012
});
export function makeMuseumShaftFinish(THREE){
 const N=6,S=96,H=384,W=N*S,data=new Uint8Array(W*H*4);
 const marks=[
  [[.31,.17,.055,.020],[.49,.47,.036,.027],[.76,.28,.044,.020]],
  [[.29,.34,.047,.024],[.43,.13,.063,.029],[.67,.22,.034,.023]],
  [[.28,.25,.041,.019],[.43,.42,.040,.026],[.71,.15,.051,.035]],
  [[.27,.14,.030,.018],[.40,.26,.061,.031],[.74,.35,.035,.021]],
  [[.30,.44,.055,.020],[.49,.29,.039,.020],[.66,.19,.054,.024]],
  [[.30,.27,.030,.018],[.49,.15,.062,.032],[.76,.44,.040,.019]]
 ];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=Math.floor(x/S),u=(x%S)/(S-1),v=y/(H-1),angle=2*Math.PI*u;
  const a=Math.sin(angle),b=Math.cos(angle);
  const surface=10*noise(.5+.18*a,v,6,38+i)+5*noise(.5+.18*b,v,43,134)+8*hash(x,y,7);
  const wash=(1-blend(v/.41))*(8+13*noise(.5+.23*a,v*.14,11,45+i));
  let loss=0;
  for(const [ac,vc,ra,rv] of marks[i]){
   const ud=Math.abs(u-ac),r=Math.hypot(Math.min(ud,1-ud)/ra,(v-vc)/rv);
   const chipped=(1-blend((r-.61+.25*noise(u,v,85,21+i))/.48))*.85;
   loss=Math.max(loss,chipped);
  }
  const shade=surface-wash,at=(y*W+x)*4;
  for(let k=0;k<3;k++)data[at+k]=Math.max(0,Math.min(255,Math.round([195,191,180][k]+shade-loss*[75,83,81][k])));
  data[at+3]=255;
 }
 const tex=new THREE.DataTexture(data,W,H,THREE.RGBAFormat);
 tex.name='Museo Militar: acabado de los fustes';
 tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}
export function batchMuseumShaft(THREE,batch,key,x,y,z,rt,rb,h,segments,column){
 const g=new THREE.CylinderGeometry(rt,rb,h,segments),uv=g.attributes.uv.clone();
 const m=6,margin=1/96;
 for(let i=0;i<uv.count;i++)uv.setX(i,(column+margin+uv.getX(i)*(1-2*margin))/m);
 g.setAttribute('castleSurfaceUv',uv);
 batch.geometry(key,g,new THREE.Matrix4().makeTranslation(x,y,z),.91);g.dispose();
}


// The sheltered porch wall is warmer than the east gable. Delso 2015
// and Toñico5 2022 show a fairly continuous finish with eroded edges.
export const MUSEUM_PORCH_WALL=Object.freeze({
 key:'museum-portico-wall',repeat:Object.freeze([1,1]),color:'#fffdf8',bump:.010
});
export function makeMuseumPorchWall(THREE){
 const W=512,H=256,data=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W,v=(y+.5)/H;
  const wash=noise(u,v,6,68),erosion=noise(u,v,22,17),dust=hash(x,y,36);
  const patches=noise(u,v,13,9),edge=1-blend(Math.min(u,1-u)/.15);
  const base=(1-blend(v/.26))*(.25+.24*Math.sin(u*19)+.2*wash);
  const exposed=blend((edge*.24+base*.56+patches*.68+erosion*.43-.24)/.28);
  const streak=12*noise(u*2.7,v*.34,14,140)*blend((.97-v)*2.1);
  const shade=17*wash+17*patches+13*erosion+10*dust+streak;
  const i=(y*W+x)*4;
  for(let k=0;k<3;k++)data[i+k]=Math.max(0,Math.min(255,Math.round([177,151,117][k]+shade+([-37,-31,-17][k]+[59,50,32][k]*blend((patches+.01)*5))*exposed)));
  data[i+3]=255;
 }
 const tex=new THREE.DataTexture(data,W,H,THREE.RGBAFormat);
 tex.name='Museo Militar: acabado de la pared del pórtico';
 tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}
