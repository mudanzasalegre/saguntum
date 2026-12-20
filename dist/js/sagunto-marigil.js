import {streetBuilding} from './street-building.js';
import {pavingTexture} from './street-materials.js';

// Plaça Arse. The hall, stepped side galleries and the changing rooms are
// adjacent buildings, not part of the Trinquet visit. The swimming pools
// already have traced DGC contours in the shared street layer.
export const marigilParts=new Set([1,2].map(n=>'cat-3565901YJ3936N_part'+n+'-0'));
const origin=[3448.4,-1367.8],bearing=Math.atan2(26.3,50.7);
const iron=0x5c6464,charcoal=0x444949,metal=0xa4a69e,white=0xe0ded2,
 grey=0x9d9990,stone=0xbcb2a2,smoke=0x739196,brick=0xb47c65,
 screen=0x426876,glass=0x475c63,alum=0xc4cbc4;
const padel=[[24.9,-44.92,0],[37.11,-44.92,0],[54,-35.58,1],[54.42,-23.43,1]];
export function sportsBoundary(x,z,r){
 if(Math.abs(x-origin[0])>90+r||Math.abs(z-origin[1])>75+r)return false;
 const c=Math.cos(bearing),s=Math.sin(bearing);
 const u=(x-origin[0])*c+(z-origin[1])*s,v=(z-origin[1])*c-(x-origin[0])*s;
 return padel.some(([a,b,turn])=>Math.abs(u-a)<(turn?10:5)+r&&Math.abs(v-b)<(turn?5:10)+r);
}

function hall(b,small){
 const {face,box,section,ground}=b;
 const skirt=Math.min(...[[0,0],[0,57],[40,56],[39,6]].map(p=>ground(...p)))-.72;
 const level=ground(16,28)+.15;
 const slab=(x,z,r,v,lo,hi,color)=>box((x+r)/2,level+(lo+hi)/2,(z+v)/2,r-x,hi-lo,v-z,color);
 const floor=skirt-level;
 // From west to east the height raster reads approx. 12 / 7 / 4 m.
 slab(.38,9,31.12,56.99,floor,3.54,stone);
 slab(.18,8.85,31.4,57.02,3.54,11.86,0x646c6f);
 slab(-.021,8.74,31.5,57.12,11.76,12.05,metal);
 // Resolve standing seams as strips in the roof surface. Tall thin
 // bars here alias into wide black crescents at a low camera angle.
 const panel=(l,r,tint)=>face(tint,[l,level+12.085,9.034],[l,level+12.085,56.854],
  [r,level+12.085,56.854],[r,level+12.085,9.034]);
 for(const z of [8.78,57.07]){
  slab(-.17,z-.12,31.66,z+.12,floor,3.54,grey);
  slab(-.17,z-.12,31.66,z+.12,3.54,12.04,charcoal);
  slab(-.17,z-.12,31.66,z+.12,12.04,12.34,grey);
 }
 for(const x of [.03,31.35])slab(x-.053,8.88,x+.053,56.93,11.91,12.17,white);
 for(const x of [.04,30.85])for(const z of [9.05,56.69])slab(x-.172,z-.18,x+.34,z+.18,floor,12.29,stone);
 // Tall seams with subtly different weathering on the folded metal.
 for(let i=0;i<36;i++){
  const x=.27+.86*i;
  const col=i%4===0?0x62686c:i%3===0?0x5f666a:0x686f72;
  face(col,[x,level+3.46,57.209],[x+.846,level+3.46,57.209],
   [x+.846,level+11.87,57.209],[x,level+11.87,57.209]);
  panel(x,x+.061,0x7f847e);
  panel(x+.061,x+.86,i%3===0?0x9ca09b:0xa2a39b);
 }
 slab(.28,57.186,30.74,57.26,3.11,3.49,0x8e8f83);
 slab(.42,57.21,30.893,57.253,floor,3.17,stone);
 for(let i=0;i<9;i++){
  const x=1.56+i*3.4;
  slab(x,57.244,x+.038,57.282,.14,3.04,0x857f74);
 }
 for(const x of [3.21,24.5]){
  slab(x,57.23,x+1.23,57.31,.1,2.38,0x80807a);
  slab(x-.055,57.28,x+1.285,57.376,2.38,2.445,metal);
  slab(x+.44,57.25,x+.84,57.665,4.1,4.36,charcoal);
 }
 section('nave');
 // Broad translucent clerestory over a shaded strip of glazing facing
 // the car park. Express the structure at both levels, at different depths.
 for(let i=0;i<9;i++){
  const z=9.39+5.23*i;
  slab(.051,z,.218,z+5.221,9.02,11.68,i%3===1?0x87a3a6:0x90a7a5);
  slab(.07,z,.41,z+5.2,.12,3.282,i===1||i===6?0x39464a:glass);
  slab(-.052,z,.28,z+.198,floor,3.641,grey);
  for(let j=0;j<4;j++){
   const a=z+1.31*j;
   slab(.004,a,.092,a+.042,8.91,11.72,alum);
   slab(-.014,a,.14,a+.076,.063,3.31,charcoal);
   if(!small){
    slab(.037,a+.14,.06,a+1.21,.171,2.56,j%3===2?0x536768:0x3b4e56);
    slab(.133,a,.213,a+.025,3.62,8.91,iron);
   }
  }
  slab(-.312,z+.34,.07,z+.61,3.85,4.056,iron);
 }
 for(const y of [0,2.53,3.3,8.96,11.68])slab(-.064,9.06,.269,56.87,y,y+.092,iron);
 slab(.01,9.1,.38,56.85,floor,.148,grey);
 slab(-.425,9.04,.36,56.87,3.24,3.46,grey);
 section('claraboya');
 for(const [x,z,r,v,h]of [[0,.09,27.7,8.79,3.48],[30.97,5.75,35.04,56.58,6.78],[34.91,5.82,39.83,56.64,3.76]]){
  slab(x,z,r,v,floor,h-.134,stone);
  slab(x-.079,z-.09,r+.081,v+.028,h-.162,h+.135,grey);
  slab(x+.12,z+.075,r-.12,v-.124,h+.13,h+.161,0xbfb8ab);
  for(let u=z+.41;u<v-.6;u+=2.8){
   slab(r-.054,u,r+.031,u+2.42,h-1.42,h-.17,smoke);
   slab(r+.03,u,r+.09,u+.053,h-1.43,h-.18,white);
  }
  for(const u of [z+.28,v-.61])slab(r-.38,u,r+.129,u+.26,floor,h+.128,stone);
 }
 slab(25.24,4.22,30.98,9.31,floor,7.27,0xa79e94);
 slab(25.17,4.15,31.1,9.35,7.22,7.44,white);
 // Recessed entrance beyond the open connection between the two wings.
 slab(30.2,56.57,39.51,56.82,.12,3.21,screen);
 for(let j=0;j<8;j++){
  const x=30.2+j*1.31;
  slab(x,56.54,x+.08,56.95,.04,3.31,alum);
 }
 slab(30.26,56.69,39.88,59.37,3.2,3.47,grey);
 for(const x of [30.61,38.48])slab(x,58.56,x+.32,58.91,floor,3.28,stone);
 section('acceso');
 // Low independent strip on the north side and the covered terrace.
 slab(-4.42,-9.41,46.84,-4.36,floor,3.02,brick);
 slab(32.62,-14.66,46.69,-9.36,floor,3.04,brick);
 for(const [x,z,r,v] of [[-4.5,-9.55,32.72,-4.24],[32.6,-14.74,46.94,-4.26]]){
  slab(x,z,r,v,3,3.24,0xb0a594);
  slab(x+.13,z+.16,r-.12,v-.21,3.23,3.272,0xc0b4a1);
  for(let u=x+.3;u<r-1.2;u+=2.27)slab(u,v-.22,u+1.85,v-.011,1.53,2.61,glass);
 }
 for(let x=32.78;x<46.7;x+=1.54){
  slab(x,-14.35,x+.083,-9.68,3.63,3.8,white);
  slab(x,-14.21,x+.075,-14.09,3.1,3.67,iron);
 }
 section('vestuarios');
}

function enclosures(b,small){
 const {face,box,tube,ground,section}=b;
 const y=(x,z)=>ground(x,z)+.183;
 function fence(a,d,h,s,low=0){
  const n=Math.max(1,Math.round(Math.hypot(a[0]-d[0],a[1]-d[1])/s));
  let last;
  for(let i=0;i<=n;i++){
   const x=a[0]+(d[0]-a[0])*i/n,z=a[1]+(d[1]-a[1])*i/n;
   const f=y(x,z),axis=t=>[x,f+t,z],here=axis(0);
   box(x,f+(h+low)*.5-.16,z,.092,h-low+.34,.092,iron);
   if(last){
    const from=t=>[last[0],last[1]+t,last[2]];
    const rows=small?4:9;
    for(let j=0;j<=rows;j++){
     const a=low+(h-low)*j/rows,w=j===0||j===rows?.07:.022;
     face(j===rows?iron:0x727d7b,from(a),axis(a),axis(a+w),from(a+w));
    }
    const cols=small?2:6;
    for(let j=1;j<=cols;j++){
     const k=j/(cols+1),off=o=>[last[0]+(x-last[0])*(k+o),last[1]+(f-last[1])*k,last[2]+(z-last[2])*(k+o)];
     const p=off(-.005),q=off(.005);
     face(iron,[p[0],p[1]+low,p[2]],[q[0],q[1]+low,q[2]],[q[0],q[1]+h,q[2]],[p[0],p[1]+h,p[2]]);
    }
   }
   last=here;
  }
 }
 for(const [x,z,turn] of padel){
  const pt=(u,v)=>turn?[x+v,z-u]:[x+u,z+v],link=(p,q,h=3.12,s=2.5,l=.04)=>fence(pt(...p),pt(...q),h,s,l);
  for(const a of [-1,1]){
   link([-5,10*a],[5,10*a],3.97,2);
   for(const t of [-1,1]){
    link([5*a,t*.97],[5*a,10*t],3.01,2.14);
    const [u,v]=pt(5.036*a,4.729*t),g=y(u,v);
    box(u,g+2.99,v,.099,6.14,.097,iron);
    const [l,r]=pt(4.831*a,4.729*t);
    box(l,g+6.03,r,turn?.36:.52,.39,turn?.52:.36,charcoal);
    box(l,g+5.838,r,turn?.35:.51,.021,turn?.51:.35,white);
   }
  }
  link([-5,0],[5,0],.913,5,.05);
  const a=pt(-5,0),d=pt(5,0);
  tube([a[0],y(...a)+.95,a[1]],[d[0],y(...d)+.95,d[1]],.034,white,.034,4);
 }
 section('padel');
 // Backboards and hoops at both ends of each transverse court.
 for(const z of [-43.58,-24.86])for(const x of [-6.48,18.06]){
  const t=x<0?1:-1,u=x-.56*t,f=y(u,z);
  box(u,f+1.54,z,.195,3.54,.192,iron);
  tube([u,f+3.26,z],[x+1.042*t,f+3.37,z],.081,iron);
  tube([u,f+2.31,z],[x+.876*t,f+3.35,z],.058,iron);
  box(x+1.041*t,f+3.49,z,.124,1.12,1.78,white);
  box(x+1.112*t,f+3.34,z,.027,.49,.61,brick);
  box(x+1.134*t,f+3.34,z,.025,.401,.506,white);
  const hoop=(i,r,h)=>[x+(1.434+Math.cos(i*Math.PI/6)*r)*t,f+h,z+Math.sin(i*Math.PI/6)*r];
  for(let i=0;i<12;i++){
   face(0xb24b28,hoop(i,.228,3.051),hoop(i+1,.228,3.051),hoop(i+1,.228,3.095),hoop(i,.228,3.095));
   face(white,hoop(i,.219,3.049),hoop(i+.26,.219,3.049),hoop(i+.32,.114,2.69),hoop(i+.02,.114,2.69));
  }
 }
 for(const [a,d] of [[[-7.58,-54.5],[-7.58,-13.68]],[[19.14,-54.5],[19.14,-13.68]],[[-7.58,-54.5],[19.14,-54.5]]])
  fence(a,d,3.49,3.42);
 section('canastas');
 for(const [a,d]of [[[45.5,60.87],[94,51.58]],[[94,51.58],[105,42.85]],[[105,42.85],[77,-6.6]],[[77,-6.6],[47,-6.42]]])
  fence(a,d,2.23,3.25);
 section('piscinas');
 // Equipment facing the arcade. Bar and pedal positions are schematic.
 const yellow=0xf6c840,red=0xc6432f;
 for(const [x,z,rotary]of [[79.93,87.74,0],[64.11,90.16,1],[42.25,92.89,0]]){
  const level=y(x,z),base=(u,h,d=0)=>[x+u,level+h,z+d];
  const strut=(a,d,r,t=yellow)=>tube(base(...a),base(...d),r,t,r,small?5:7);
  strut([0,-.21],[0,1.52],.102,red);
  strut([0,.021],[0,.18],.157,iron);
  strut([0,1.46],[0,1.57],.116,yellow);
  for(const s of [-1,1]){
   const u=s*.62;
   strut([0,1.23],[u,1.23],.039);
   if(rotary){
    const wheel=i=>[u+.338*Math.cos(i*Math.PI/6),1.23+.338*Math.sin(i*Math.PI/6),.21];
    strut([u,1.23],[u,1.23,.23],.061,red);
    for(let i=0;i<12;i++){
     strut(wheel(i),wheel(i+1),.029);
     if(i%4===0)strut([u,1.23,.21],wheel(i),.021,metal);
    }
   }else{
    strut([u,1.23],[u,.61],.033);
    strut([u,.61],[u,.24,.18],.032);
    strut([u,.61],[u,.24,-.18],.032);
    strut([u,1.13,-.29],[u,1.13,.29],.034,iron);
    box(x+u,level+.195,z,.51,.064,.43,red);
   }
  }
 }
 section('ejercicio');
}

export function createMarigil(options){
 const b=streetBuilding({...options,origin,bearing});
 hall(b,options.compact);
 enclosures(b,options.compact);
 const mesh=b.mesh('Pavelló René Marigil · Plaça Arse',pavingTexture('grass'));
 mesh.userData.buildings=[...marigilParts];
 return mesh;
}
