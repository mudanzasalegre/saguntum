import * as T from '../assets/vendor/three.core.js';
import {appendLegacyOuterWall,refineLegacyOuterWallMap,LEGACY_OUTER_WALL} from './theatre-pre-reform-outer-wall.js';
import {legacyCrownGap} from './theatre-pre-reform-crown.js';
import {createLegacyMidMouths} from './theatre-pre-reform-mid-mouths.js';
import {createLegacyPassageUprights} from './theatre-pre-reform-passage-uprights.js';

// Dominant plan lines of Almagro AA-013_02 across 16–166 degrees, in metres.
// They are not a count of original Roman seats. The source also shows
// interventions, junctions and worn edges, not all of them preserved rows.
const stations=[8.78,9.88,11.03,11.85,12.78,13.53,14.15,14.95,15.65,17.03,18.48,19.28,20.0,20.8,21.63,22.3,23.15,24.43,25.83,26.7,27.43,28.15,28.88,29.63,30.28,30.98,31.65,32.73,33.85];
const profiles=[[-4.79,0.0041],[-4.76,0.0041],[1.04,0.0041],[3.05,0.0264],[8.4,0.0859],[10.24,0.1814],[10.77,0.2618],[11.46,0.4865],[13.3,1.4127],[13.67,1.6106],[15.3,2.5187],[16.17,2.9858],[17.34,3.5398],[18.7,4.2923],[19.39,4.7406],[21.23,5.6748],[21.27,5.6984],[22.82,7.193],[23.69,7.604],[24.29,7.9213],[25.89,9.4235],[25.92,9.4506],[27.8,10.8374],[28.02,10.9819],[30.17,12.3905],[30.39,12.5397],[31.64,13.5189],[32.03,13.7982],[32.87,14.3672],[33.41,14.6065],[34.4,14.8439],[36.44,14.9485],[36.79,14.9799],[37.69,15.0338],[37.83,15.0771],[39.81,15.9148],[39.95,15.9726],[41.85,16.7939],[42.08,16.8388]];
export const preReformCaveaProfile=z=>{
 let i=1;while(i<profiles.length-1&&z>profiles[i][0])i++;
 const [a,y]=profiles[i-1],[b,v]=profiles[i];
 return T.MathUtils.lerp(y,v,T.MathUtils.clamp((z-a)/(b-a),0,1));
};
const rad=x=>x*Math.PI/180;
// Four legible breaks on AA-013_02, upper cavea, coordinates in the sheet
// frame (paper-right is geographical west). The photographic record shows
// worn/fragmentary stairs, not four complete identical flights. Readings are
// band-limited; the broader crooked head of the fourth break is unmodelled.
const surveyedOuterAisles=[
 {side:120,id:'paper-left',start:26.05,end:32.73,inner:[116.9,119.1],outer:[117.3,119.1]},
 {side:99,id:'paper-left-centre',start:25.48,end:31.10,inner:[97.8,100.1],outer:[97.8,99.4]},
 {side:82,id:'paper-right-centre',start:25.45,end:30.39,inner:[79.4,82.2],outer:[80.2,82.8]},
 {side:63,id:'paper-right-stem',start:26.18,end:28.90,inner:[60.9,63.3],outer:[61.0,62.9]}
];
// Two short runs have transverse lines on Plants 1 and 2 (AA-013_02/03).
// Radial positions sampled from Plant 1; where the cuts give no tread
// elevations, interpolate a monotonic join to the existing modelled bed.
// Do not turn the rest of these dividers into restored flights.
const tracedStairHeads={
 'paper-left-centre':[29.55,29.81,30.08,30.42,30.74,31.08],
 'paper-right-centre':[28.95,29.29,29.69,30.08,30.35]
};
export const LEGACY_CAVEA_STAIR_HEADS=Object.freeze({
 reference:'AA-013_02/03 · Almagro / 1979',physicalAccess:false,
 runs:Object.freeze(Object.entries(tracedStairHeads).map(([id,r])=>Object.freeze({id,treads:r.length-1,radialM:Object.freeze(r.slice())})))
});
const surveyBounds=[25.40,33.85];
const surveyCuts=[...new Set([...surveyBounds,...surveyedOuterAisles.flatMap(v=>[v.start,v.end])])].sort((a,b)=>a-b);
function surveyedGap(v,r){
 const t=T.MathUtils.clamp((r-v.start)/(v.end-v.start),0,1);
 return v.inner.map((a,i)=>rad(T.MathUtils.lerp(a,v.outer[i],t)));
}
export const LEGACY_OUTER_AISLE_SURVEY=Object.freeze({
 reference:'AA-013_02 · Almagro / 1979',datum:'paper-right is west',
 widthsAndEnds:'plan reading; levels interpolated, no count of surviving risers',
 lanes:Object.freeze(surveyedOuterAisles.map(v=>Object.freeze({id:v.id,radialM:Object.freeze([v.start,v.end])})))
});
const NOISE=(i,j,s)=>{const a=Math.sin(i*81.19+j*47.83+s*71.37)*41837.594;return a-Math.floor(a);};
// Small periodic value-noise tiles. Smooth across the horizontal UV seam
// without the directional waves that made the seat treads look chequered.
function legacyTreadNoise(nx,ny,seed){
 const nodes=Float32Array.from({length:nx*(ny+1)},(_,i)=>NOISE(i%nx,Math.floor(i/nx),seed));
 const smooth=f=>f*f*(3-2*f);
 return (s,v)=>{
  const u=s*nx,t=v*ny,x=Math.floor(u),y=Math.floor(t),a=smooth(u-x),b=smooth(t-y);
  const x1=(x+1)%nx,j=y*nx,k=j+nx;
  const lo=nodes[j+x]+a*(nodes[j+x1]-nodes[j+x]),hi=nodes[k+x]+a*(nodes[k+x1]-nodes[k+x]);
  return lo+b*(hi-lo);
 };
}
// Interpretative irregular masonry for the documented pre-rehabilitation
// state. No stone is traced from the 1969 or 1989 photographs.
export const LEGACY_CAVEA_FINISH=Object.freeze({
 width:2.56,depth:1.75,bump:.010,era:'before-1990',
 nosing:'broken pale leading edge; qualitative reading of photos, not a measured profile',
 evidence:'Almagro 1979, plates III–IV, and García Garrabella postcard circulated by 1976; no measured stone schedule'
});
function legacyCaveaStone(weatheredFront=false){
 if(typeof document==='undefined')return null;
 const n=512,half=n/2,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(n,n);
 const clamp=T.MathUtils.clamp,fract=t=>t-Math.floor(t);
 const tau=2*Math.PI,courses=[0,.14,.302,.47,.657,.81,1];
 // The recorded faces have irregular horizontal bedding rather than a
 // tessellation of strong polygon joints. Treads read as worn, porous
 // stone and aggregate. Both halves are generated, never photographed.
 const rows=courses.slice(1).map((_,r)=>{
  const widths=Array.from({length:9},(_,i)=>.54+NOISE(i,r,60)*.96);
  const sum=widths.reduce((x,v)=>x+v,0);let t=0;
  return {cuts:[0,...widths.map(v=>t+=v/sum)],offset:NOISE(r,4,82)};
 });
 // HJPD (May 1979) shows irregular exposed chips on the horizontal seats,
 // not regular diagonals. The riser half and outer wall use the old map.
 const tread=weatheredFront?[legacyTreadNoise(11,8,121),legacyTreadNoise(29,17,125),legacyTreadNoise(73,51,128)]:null;
 for(let row=0;row<n;row++)for(let col=0;col<n;col++){
  const front=row>=half,s=(col+.5)/n,v=((row%half)+.5)/half;
  const fine=16*(NOISE(col,row,97)-.5)+9*(NOISE(col>>1,row>>1,13)-.5);
  const speck=NOISE(col>>1,row>>1,42);
  const drift=Math.sin(tau*(s*3+v*7))+.8*Math.sin(tau*(s*8-v*2));
  let tone,tint;
  if(front){
   // The archived faces read as worn, with pale chips on the blocks and
   // pockets of shadow at the joints. Move only texels, not the seat profile.
   const irregular=weatheredFront?.021*Math.sin(tau*(s*7+v*.5))+.010*Math.sin(tau*(s*19-v*3)):0;
   const t=clamp(v+.013*Math.sin(tau*(s*5+v))+.0065*Math.sin(tau*(s*14+v*4))+irregular,0,.999999);
   let k=0;while(t>courses[k+1])k++;
   const {cuts,offset}=rows[k],p=fract(s+offset+.014*Math.sin(tau*(v*7+s*2)));
   let m=0;while(m<cuts.length-2&&p>cuts[m+1])m++;
   const jointY=Math.min(t-courses[k],courses[k+1]-t)*half;
   const jointX=Math.min(p-cuts[m],cuts[m+1]-p)*n;
   const chip=(NOISE(col>>2,row>>2,25)-.5)*1.8;
   const rim=clamp((Math.min(jointY,jointX)+chip-.28)/3.2,0,1);
   const variation=NOISE(m,k,17);
   tone=203+rim*(23+18*variation)+fine+4*drift-(speck>.91?9:0);
   tint=NOISE(m,k,33);
   if(weatheredFront){
    const uStone=(p-cuts[m])/(cuts[m+1]-cuts[m]),vStone=(t-courses[k])/(courses[k+1]-courses[k]);
    const grain=.52+.27*Math.sin(tau*(s*31+v*17))+.21*Math.cos(tau*(s*57-v*23));
    const wear=clamp((grain-.43)*2.5,0,1)*clamp((.55-vStone)*2.8,0,1);
    const coarse=13*Math.sin(tau*(vStone*.84+uStone*1.1+tint))+18*(NOISE(m,k,56)-.5);
    const pits=clamp((.36-grain)*4,0,1);
    tone+=rim*(30*wear+coarse-18*pits)-(1-rim)*26;
   }
  }else if(tread){
   const broad=tread[0](s,v),grit=tread[1](s,v),chips=tread[2](s,v);
   const reach=.090+.168*tread[0](s,.13);
   const broken=clamp((tread[1](s,.065)*.71+tread[2](s,.032)*.29-.17)*1.8,.12,1);
   const lip=clamp(1-v/reach,0,1)*broken;
   tone=221+43*(broad-.5)+24*(grit-.5)+23*(chips-.5)+fine*(1-.25*lip)+23*lip-(speck>.87?10+10*speck:0);
   tint=.52+.30*(grit-.5)+.13*(broad-.5);
  }else{
   const worn=.55*Math.sin(tau*(s*6+v*3))+.29*Math.sin(tau*(s*19-v*11))+.16*Math.cos(tau*(s*43+v*17));
   // Broken streaks and random aggregate, not a fully paved grid.
   // Lighter exposed lips are interrupted, not a continuous painted line.
   const reach=.145+.038*Math.sin(tau*s*7)+.028*Math.cos(tau*s*17);
   const patch=clamp(.65+.26*Math.sin(tau*(s*11+.07))+.22*Math.cos(tau*(s*27+.18)),.20,1);
   const lip=clamp(1-v/reach,0,1)*patch;
   tone=220+12*worn+fine*(1-.32*lip)+6*drift+22*lip-(speck>.87?10+10*speck:0);
   tint=.52+.28*Math.sin(tau*(s*2+v*5));
  }
  const i=4*(row*n+col);
  im.data[i]=tone;im.data[i+1]=tone-4+4*tint;im.data[i+2]=tone-13+7*tint;im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;
 t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=4;return t;
}
// Almagro, lámina III (1979), and Nel·lo Pellicer, El Temps p. 49
// (published 1989), show the rims of the first two treads separating
// the matte orchestra from the broken seating behind. Only existing
// vertices receive a more legible edge. The photographs give no colour survey.
export function legacyOrchestraSeatTint(r0,r1,angle,riser,localV){
 const i=Math.abs(r0-8.78)<.001&&Math.abs(r1-9.88)<.001?1:
  Math.abs(r0-9.88)<.001&&Math.abs(r1-11.03)<.001?2:0;
 if(!i)return [1,1,1];
 const presence=T.MathUtils.smoothstep(Math.min(angle,Math.PI-angle),.06,.27);
 const grain=.52+.26*Math.sin(angle*12.2+i*.71)+.22*Math.cos(angle*27.3+.81);
 const atLip=(1-T.MathUtils.smoothstep(localV,.06,.65));
 const tone=riser?.035+.071*grain:.052+.081*atLip+.049*grain;
 const f=(i===1?1:.71)*presence;
 return [1+f*(tone-.004),1+f*tone,1+f*(tone+.012)];
}
// The lowest documented treads are visually flatter and their exposed
// leading stone is more uneven in brightness than a continuous pale rim.
// Use coarse, broken patches only in the first seats, not a reconstruction
// of their precise repaired sections or a measured colour survey.
export function legacyLowerSeatTint(r0,r1,angle,riser,localV){
 if(r0<11.03||r1>15.65001)return [1,1,1];
 const distance=Math.abs(angle-Math.PI/2);
 const weight=1-T.MathUtils.smoothstep(distance,.45,.95);
 if(!weight)return [1,1,1];
 const phase=angle*11+r0*.52;
 const joint=.5+.3*Math.sin(phase*1.78)+.2*Math.sin(phase*4.29+.6);
 const patches=T.MathUtils.smoothstep(joint,.34,.72);
 const lip=(1-T.MathUtils.smoothstep(localV,.07,.45))*.06;
 const tone=riser?(.87+.16*patches):(.91+.15*patches+lip*patches);
 // Keep neutral rather than assigning a stone quarry or a historic paint.
 return [1+weight*(tone-.012-1),1+weight*(tone+.012-1),1+weight*(tone+.033-1)];
}
// HJPD, May 1979: worn treads in the middle register show a pale,
// broken leading edge, while the faces below read as a darker mixture.
// The photos constrain contrast, not the exact position of each patch.
export function legacyMiddleSeatTint(r0,r1,angle,riser,localV){
 if(r0<17.03||r1>25.83001)return [1,1,1];
 const at=(r0+r1)*.5;
 const band=T.MathUtils.smoothstep(at,17.1,18.5)*(1-T.MathUtils.smoothstep(at,24.5,26.0));
 const phase=angle*17+r0*.74;
 const grain=.52+.27*Math.sin(phase*1.52)+.21*Math.cos(phase*3.13+r0*.51);
 const breakInEdge=T.MathUtils.smoothstep(grain,.23,.69);
 const atLip=(1-T.MathUtils.smoothstep(localV,.08,.72))*breakInEdge;
 const face=riser?.85+.125*grain:.94+.075*grain+.12*atLip;
 return [1+band*(face+.008-1),1+band*(face-1),1+band*(face-.027*(1-breakInEdge)-1)];
}
// The broader tread at the low/middle break reads as a paler, less jointed
// circulation band in HJPD (May 1979), and as the separated interval in
// Almagro AA-013_02. This affects the horizontal face alone, not the posts,
// levels, perimeter or the adjacent seat fronts.
export function legacyPassageTreadTint(r0,r1,angle,riser,localV){
 if(riser||Math.abs(r0-15.65)>.001||Math.abs(r1-17.03)>.001)return [1,1,1];
 const end=T.MathUtils.smoothstep(Math.min(angle,Math.PI-angle),.12,.28);
 const patch=.54+.29*Math.sin(angle*43+.8)+.17*Math.cos(angle*97+.4);
 const edge=(1-T.MathUtils.smoothstep(localV,.08,.66))*(.035+.078*patch);
 const light=end*(.105+.056*patch+edge);
 return [1+.91*light,1+light,1+1.14*light];
}
// Stone wear reads as diffuse, irregular patches in the 1979 photos, not
// alternating angular panels. Use position for a continuous base tint on
// shared vertices; keep all documented band and leading-edge accents below.
function legacySeatBaseTint(x,z){
 return .88+.037*Math.sin(.71*x+.29*z+.63)
  +.023*Math.cos(.16*x-.83*z+.41)+.010*Math.sin(1.37*x+.69*z);
}
// Only the beds/shoulders between the pre-reform seating sectors. The
// photographed chips do not describe individual stones or a restored stair.
function legacyAisleAggregate(){
 const n=128,grid=17,rgba=new Uint8Array(n*n*4);
 const wrap=i=>((i%grid)+grid)%grid;
 const sites=Array.from({length:grid*grid},(_,i)=>[
  .17+NOISE(i,9,119)*.66,.17+NOISE(i,12,119)*.66,NOISE(i,21,119)
 ]);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)*grid/n,v=(j+.5)*grid/n,x=Math.floor(u),y=Math.floor(v);
  let nearest=Infinity,next=Infinity,tone=.5;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const a=x+dx,b=y+dy,[du,dv,t]=sites[wrap(b)*grid+wrap(a)];
   const d=(u-a-du)**2+(v-b-dv)**2;
   if(d<nearest){next=nearest;nearest=d;tone=t;}else if(d<next)next=d;
  }
  const granule=1.6*NOISE(i,j,7)-.8,chip=T.MathUtils.smoothstep(next-nearest+granule*.075,.055,.25);
  const c=173+granule*12+chip*(27+tone*36),k=(j*n+i)*4;
  rgba[k]=c;rgba[k+1]=c-2;rgba[k+2]=c-5;rgba[k+3]=255;
 }
 const m=new T.DataTexture(rgba,n,n);m.name='Miga pétrea interpretativa de las divisiones radiales';
 m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;
 m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;
 return m;
}
function ringShape(batch,angles,r0,r1,y0,y1,warp,band,{rise=true,edges=false,edgeHeight=y1+.12,tone=1,seatBand=null}={}){
 const q=(r,y,a)=>[Math.cos(a)*(r+warp(a,r)),y,Math.sin(a)*(r+warp(a,r))];
 const put=(a,b,c,shade,riser)=>{
  batch.p.push(...a,...b,...c);
  for(const [x,y,z]of[a,b,c]){
   let k=[1,1,1];
   if(batch.aisleUv){
    // Project in metres onto the bed, with Y on the near-vertical faces.
    batch.aisleUv.push((riser?.81*x+.58*z:x)/1.62,(riser?y:z)/1.62);
   }
   if(batch.u){
    const depth=riser?y-y0:Math.hypot(x,z)-r0,span=LEGACY_CAVEA_FINISH.depth;
    const width=riser?y1-y0:r1-r0+.26;
    const phase=NOISE(band,riser?1:0,32)*Math.max(0,span-width-.08);
    const angle=Math.atan2(z,x);
    // Keep the existing UVs and the rough outer wall unaffected. The lip
    // tint is keyed to the actual tread before the split at aisle ends.
    const top=!riser&&seatBand;
    const start=top?seatBand[0]:r0;
    const distance=top?Math.hypot(x,z)/(1+warp(angle,1))-start:depth+phase;
    const height=top?seatBand[1]-start:span;
    const v=T.MathUtils.clamp(distance/height,0,1);
    batch.u.push(angle*start/LEGACY_CAVEA_FINISH.width+band*.271,
     (riser?.018:.518)+v*.464);
    if(seatBand){
     const [a,b]=seatBand;
     k=a<11.03?legacyOrchestraSeatTint(a,b,angle,riser,v):a>=17.03?legacyMiddleSeatTint(a,b,angle,riser,v):a>=15.65?legacyPassageTreadTint(a,b,angle,riser,v):legacyLowerSeatTint(a,b,angle,riser,v);
    }
   }
   const base=seatBand?tone*legacySeatBaseTint(x,z)*(riser?.94:1):shade;
   batch.c.push(...k.map(n=>n*base));
  }
 };
 const quad=(a,b,c,d,shade,riser=false)=>{put(a,b,c,shade,riser);put(a,c,d,shade,riser);};
 for(const [a,end,outerA=a,outerEnd=end]of angles){
  const n=Math.ceil(Math.max(end-a,outerEnd-outerA)/.0625);
  for(let i=0;i<n;i++){
   const h=T.MathUtils.lerp(a,end,i/n),k=T.MathUtils.lerp(a,end,(i+1)/n),j=(a*7+i*19+band*23);
   const v=tone*(.88+.094*Math.sin(j)+.025*Math.cos(j*.34));
   const outerH=T.MathUtils.lerp(outerA,outerEnd,i/n),outerK=T.MathUtils.lerp(outerA,outerEnd,(i+1)/n);
   quad(q(r0,y1,h),q(r1,y1,outerH),q(r1,y1,outerK),q(r0,y1,k),v);
   if(rise&&y1>y0+.02)quad(q(r0,y0,h),q(r0,y1,h),q(r0,y1,k),q(r0,y0,k),v*.94,true);
  }
  if(edges&&Math.abs(edgeHeight-y1)>.001){
   // Weathered shoulders between the visible bed and the adjoining seating
   // caps; the graphical section does not fix a distinct stair per row.
   for(const [f,g]of [[a,outerA],[end,outerEnd]])
    quad(q(r0,y1,f),q(r1,y1,g),q(r1,edgeHeight,g),q(r0,edgeHeight,f),.79,true);
  }
 }
}
export function createPreReformTheatreCavea(){
 const mesh=(batch,color,title,providedMap=null)=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));geometry.computeVertexNormals();
  const map=batch.u?(providedMap||legacyCaveaStone()):null;
  if(batch.u)geometry.setAttribute('uv',new T.Float32BufferAttribute(batch.u,2));
  const o=new T.Mesh(geometry,new T.MeshStandardMaterial({color:map?'#b4ac9a':color,roughness:1,map,bumpMap:map,bumpScale:map?LEGACY_CAVEA_FINISH.bump:0,vertexColors:true,side:T.DoubleSide}));
  o.name='Teatro anterior a 1990 · '+title;o.castShadow=true;o.receiveShadow=true;
  o.userData={historicalEra:'before-1990',scope:'profile-test',noPhysicalAccessClaim:true};return o;
 };
 const g=new T.Group();g.name='Teatro anterior a 1990 · perfiles provisionales de cávea';
 const s={p:[],c:[],u:[]}, edge={p:[],c:[]},bed={p:[],c:[],aisleUv:[]};
 const wobble=(a,r)=>r/34*(.15*Math.sin(4*a+.2)+.10*Math.cos(3*a+.26));
 let tread=.055;
 const bands=stations.slice(1).map((r1,j)=>{
  const i=j+1,r0=stations[j],low=tread;
  const rise=Math.max(low+.035,preReformCaveaProfile(r0+.38),r0<11?(i-1)*.075:.08);
  tread=rise;return {r0,r1,low,rise,i};
 });
 const bedY=r=>(bands.find(x=>r<x.r1)?.rise??bands.at(-1).rise)-.12;
 const heads=Object.fromEntries(Object.entries(tracedStairHeads).map(([id,cuts])=>{
  const lo=bedY(cuts[0]-.0001),hi=bedY(cuts.at(-1)+.0001);
  const levels=cuts.slice(1).map((_,i)=>T.MathUtils.lerp(lo,hi,(i+1)/cuts.length));
  return [id,{cuts,levels,lo,hi}];
 }));
 function layBed(lane,p,q,low,rise,wobble,i,startsBand){
  const head=heads[lane.id],regular=rise-.12;
  if(!head||p>=head.cuts.at(-1)+.00001||q<=head.cuts[0]+.00001){
   ringShape(bed,[lane.span],p,q,low-.12,regular,wobble,i,{rise:startsBand,edges:lane.surveyed});return;
  }
  const [a,b,c,d]=lane.span;
  const bounds=[p,...head.cuts.filter(x=>x>p+.00001&&x<q-.00001),q];
  const span=(u,v)=>[T.MathUtils.lerp(a,c,(u-p)/(q-p)),T.MathUtils.lerp(b,d,(u-p)/(q-p)),
   T.MathUtils.lerp(a,c,(v-p)/(q-p)),T.MathUtils.lerp(b,d,(v-p)/(q-p))];
  for(let j=1;j<bounds.length;j++){
   const u=bounds[j-1],v=bounds[j],sector=head.cuts.findIndex(r=>r>(u+v)/2)-1;
   const inFlight=sector>=0,atStart=startsBand&&j===1;
   const after=head.cuts.at(-1);
   const atLine=head.cuts.some(x=>Math.abs(x-u)<.00001);
   const base=inFlight?(sector?head.levels[sector-1]:head.lo):
    Math.abs(u-after)<.00001?head.levels.at(-1):atStart?low-.12:regular;
   const cap=inFlight?head.levels[sector]:regular;
   // Vertical shoulders close against the unchanged seating, even when a
   // documented line is inside an existing seat band rather than on its rim.
   ringShape(bed,[span(u,v)],u,v,base,cap,wobble,i,
    {rise:inFlight?atLine:atStart||atLine,edges:true,edgeHeight:rise,tone:inFlight?.96+sector*.013:1});
  }
 }
 for(const {r0,r1,low,rise,i}of bands){
  const a=rad(r0<15?4:r0<25?10:17), b=Math.PI-a;
  const lines=r0<13?[]:r0<17?[90]:r0<23?[42,74,108,140]:[35,63,82,99,120,147];
  const crownGap=legacyCrownGap(r0);
  // Split only at observed aisle ends. Both halves keep the same tread
  // level and the original riser at r0; artificial splits add no risers.
  const breaks=[r0,...surveyCuts.filter(r=>r>r0+.0001&&r<r1-.0001),r1];
  for(let k=1;k<breaks.length;k++){
   const p=breaks[k-1],q=breaks[k],mid=(p+q)/2;
   const inSurvey=mid>=surveyBounds[0]&&mid<surveyBounds[1];
   const holes=lines.filter(deg=>!inSurvey||!surveyedOuterAisles.some(v=>v.side===deg))
    .map(deg=>({at:()=>[rad(deg)-.40/r0,rad(deg)+.40/r0]}));
   if(inSurvey)for(const v of surveyedOuterAisles)if(mid>v.start&&mid<v.end)
    holes.push({at:r=>surveyedGap(v,r),surveyed:true,id:v.id});
   if(crownGap)holes.push({at:()=>crownGap});
   holes.sort((u,v)=>u.at(mid)[0]-v.at(mid)[0]);
   // Keep the two boundaries of each gap together while both angles
   // follow the registered sides. All gaps are separated and inside the
   // seating arc; a clamped boundary protects the older flank logic.
   const seating=[],beds=[];
   const cap=e=>e.map(n=>T.MathUtils.clamp(n,a,b));
   let lowA=a,lowB=a;
   for(const h of holes){
    const [u,v]=cap(h.at(p)),[s,t]=cap(h.at(q));
    if(u>lowA+.001&&s>lowB+.001)seating.push([lowA,u,lowB,s]);
    if(v>u+.001&&t>s+.001)beds.push({span:[u,v,s,t],surveyed:h.surveyed,id:h.id});
    lowA=Math.max(lowA,v);lowB=Math.max(lowB,t);
   }
   if(b>lowA+.001&&b>lowB+.001)seating.push([lowA,b,lowB,b]);
   ringShape(s,seating,p,q,low,rise,wobble,i,{rise:k===1,seatBand:[r0,r1]});
   for(const lane of beds)layBed(lane,p,q,low,rise,wobble,i,k===1);
  }
 }
 const bounds=[[rad(29),rad(57)],[rad(59),rad(86)],[rad(94),rad(131)],[rad(134),rad(154)]];
 ringShape(edge,bounds,33.85,37.18,13.9,14.8,wobble,66);
 const outer={p:[],c:[],u:[]},lintels={p:[],c:[]};
 appendLegacyOuterWall(outer,wobble,lintels);
 // Keep the coping band; use small masonry only on the wall's vertical band.
 const seating=mesh(s,'#a49d88','superficies del graderío sin placas actuales',legacyCaveaStone(true));
 const aisle=mesh(bed,'#b3a68a','superficie bajo las divisiones radiales');
 const aggregate=legacyAisleAggregate();
 aisle.geometry.setAttribute('uv',new T.Float32BufferAttribute(bed.aisleUv,2));
 aisle.material.map=aggregate;aisle.material.roughness=1;
 aisle.userData.photoFinish={photo:'HJPD · mayo de 1979',materialInterpretation:true,physicalAccess:false};
 const annularLanding=mesh(edge,'#aea591','plataforma baja del anillo alto');
 // Only authored surfaces with observed traces own ground clearance.
 // The crown, wall tops, stairways and jambs are not clearance masks.
 seating.userData.historicalGroundContact='seating';
 aisle.userData.historicalGroundContact='radial-infill';
 annularLanding.userData.historicalGroundContact='annular-landing';
 g.add(seating,annularLanding,aisle,
  mesh(outer,'#a69b85','muro alto · cinco huecos documentados',refineLegacyOuterWallMap(legacyCaveaStone())));
 g.children[3].userData.apertures=LEGACY_OUTER_WALL;
 g.add(createLegacyMidMouths(bedY));
 if(lintels.p.length)g.add(mesh(lintels,'#a9a69c','caras claras de dos dinteles del muro alto'));
 const passage=bands.find(b=>b.r0===15.65&&b.r1===17.03);
 if(passage)g.add(createLegacyPassageUprights(passage.rise,wobble));
 const finishTextures=[seating.material.map,g.children[3].material.map,aggregate].filter(Boolean);
 if(finishTextures.length)g.userData.ownedResources={textures:[...new Set(finishTextures)]};
 g.userData.seatingStations=stations.length;g.userData.provisional=true;g.userData.outerAisles=LEGACY_OUTER_AISLE_SURVEY;g.userData.stairHeads=LEGACY_CAVEA_STAIR_HEADS;g.userData.surfaceFinish=LEGACY_CAVEA_FINISH;return g;
}
