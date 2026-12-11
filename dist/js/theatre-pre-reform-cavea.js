import * as T from '../assets/vendor/three.core.js';
import {legacyCrownGap} from './theatre-pre-reform-crown.js';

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
function ringShape(batch,angles,r0,r1,y0,y1,warp,band){
 const q=(r,y,a)=>[Math.cos(a)*(r+warp(a,r)),y,Math.sin(a)*(r+warp(a,r))];
 const put=(a,b,c,shade)=>{
  batch.p.push(...a,...b,...c);for(let i=0;i<3;i++)batch.c.push(shade,shade,shade);
 };
 const quad=(a,b,c,d,shade)=>{put(a,b,c,shade);put(a,c,d,shade);};
 for(const [a,end]of angles){
  const n=Math.ceil((end-a)/.0625);
  for(let i=0;i<n;i++){
   const h=T.MathUtils.lerp(a,end,i/n),k=T.MathUtils.lerp(a,end,(i+1)/n),j=(a*7+i*19+band*23);
   const v=.88+.094*Math.sin(j)+.025*Math.cos(j*.34);
   quad(q(r0,y1,h),q(r1,y1,h),q(r1,y1,k),q(r0,y1,k),v);
   if(y1>y0+.02)quad(q(r0,y0,h),q(r0,y1,h),q(r0,y1,k),q(r0,y0,k),v*.94);
  }
 }
}
function spans(a,b,breaks){
 const out=[];let x=a;
 for(const [u,v]of breaks.sort((i,j)=>i[0]-j[0])){
  if(v<=a||u>=b)continue;
  if(u>x+.001)out.push([x,Math.min(u,b)]);x=Math.max(x,v);if(x>b)break;
 }
 return x<b-.001?[...out,[x,b]]:out;
}
export function createPreReformTheatreCavea(){
 const mesh=(batch,color,title)=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));geometry.computeVertexNormals();
  const o=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:1,vertexColors:true,side:T.DoubleSide}));
  o.name='Teatro anterior a 1990 · '+title;o.castShadow=true;o.receiveShadow=true;
  o.userData={historicalEra:'before-1990',scope:'profile-test',noPhysicalAccessClaim:true};return o;
 };
 const g=new T.Group();g.name='Teatro anterior a 1990 · perfiles provisionales de cávea';
 const s={p:[],c:[]}, edge={p:[],c:[]},bed={p:[],c:[]};
 const wobble=(a,r)=>r/34*(.15*Math.sin(4*a+.2)+.10*Math.cos(3*a+.26));
 let tread=.055;
 for(let i=1;i<stations.length;i++){
  const r0=stations[i-1],r1=stations[i];
  const low=tread,rise=Math.max(low+.035,preReformCaveaProfile(r0+.38),r0<11?(i-1)*.075:.08);
  tread=rise;
  const a=rad(r0<15?4:r0<25?10:17), b=Math.PI-a;
  const lines=r0<13?[]:r0<17?[90]:r0<23?[42,74,108,140]:[35,63,82,99,120,147];
  const holes=lines.map(deg=>[rad(deg)-.40/r0,rad(deg)+.40/r0]);
  const crownGap=legacyCrownGap(r0);if(crownGap)holes.push(crownGap);
  ringShape(s,spans(a,b,holes),r0,r1,low,rise,wobble,i);
  for(const [u,v]of holes)ringShape(bed,[[Math.max(a,u),Math.min(v,b)]],r0,r1,low-.12,rise-.12,wobble,i);
 }
 const bounds=[[rad(29),rad(57)],[rad(59),rad(86)],[rad(94),rad(131)],[rad(134),rad(154)]];
 ringShape(edge,bounds,33.85,37.18,13.9,14.8,wobble,66);
 ringShape(edge,bounds,37.18,38.40,13.8,16.75,wobble,19);
 g.add(mesh(s,'#a49d88','superficies del graderío sin placas actuales'),
  mesh(edge,'#aea591','anillo alto · límites preliminares'),mesh(bed,'#8e8876','superficie bajo las divisiones radiales'));
 g.userData.seatingStations=stations.length;g.userData.provisional=true;return g;
}
