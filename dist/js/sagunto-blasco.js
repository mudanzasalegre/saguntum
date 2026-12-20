import {streetBuilding,sign} from './street-building.js';

// Blasco Estellés • DGC 3663301YJ3936S, ICV 2025 and 2015 nDSM.
// Use a level base under the playground. The smoothed terrain falls
// through the back wall towards the river before the real retaining edge.
export const infantSchoolParts=new Set([1,2,3,4,5,6].map(n=>'cat-3663301YJ3936S_part'+n+'-0'));
const origin=[3462.9,-1209.4],bearing=Math.atan2(2.2,43.8);
const white=0xefe9d8,trim=0xc9c3b4,sand=0xcfbd9f,teal=0x3c878b,sky=0x5782b4,
 glass=0x526d7b,blue=0x274876,grey=0x747e81,alum=0xc5c7bf,red=0xc85b43,sun=0xe3b343;
export function infantSchoolBoundary(x,z,r){
 if(Math.abs(x-3484)>49+r||Math.abs(z+1201)>23+r)return false;
 const a=x-origin[0],b=z-origin[1],u=a*Math.cos(bearing)+b*Math.sin(bearing),v=b*Math.cos(bearing)-a*Math.sin(bearing);
 return u>=-13.35-r&&u<66+r&&v>=-4.52-r&&v<19.94+r&&u<56+(v+4.52)*.525+1.5*r;
}
export function createInfantSchool(options){
 const b=streetBuilding({...options,origin,bearing}),{box,face,section,mesh}=b;
 const slab=(x,z,u,v,lo,hi,col)=>box((x+u)*.5,(lo+hi)*.5,(z+v)*.5,u-x,hi-lo,v-z,col);
 const compact=options.compact;
 const perimeter=[[-13.35,-4.52],[56,-4.52],[66,14.57],[66,19.94],[-13.35,19.94]];
 // Continuous plinth and the resilient coloured play surface either side.
 for(let i=0;i<perimeter.length;i++){
   const [x,z]=perimeter[i],[u,v]=perimeter[(i+1)%perimeter.length];
   if(i!==0){
    face(trim,[x,-2.8,z],[u,-2.8,v],[u,1.52,v],[x,1.52,z]);
    const dx=(v-z)*.142/Math.hypot(u-x,v-z),dz=(x-u)*.142/Math.hypot(u-x,v-z);
    face(white,[x,1.52,z],[u,1.52,v],[u+dx,1.52,v+dz],[x+dx,1.52,z+dz]);
   }
   face(0x637b58,[x,.04,z],[26,.04,5],[u,.04,v]);
 }
 slab(-4,-4.49,49,19.88,-1.7,.095,sand);
 slab(-12.72,-3.9,-4.13,15.2,.047,.085,0x45736b);
 slab(39,7.23,54.89,18.64,.12,.15,teal);
 slab(-13.31,16.26,-7.55,19.89,-1.73,2.52,trim);
 // Main wing and lower open loggia. Each elevation has a continuous
 // overhang, a line of aluminium frames and small upper lights.
 slab(0,0,43.83,15.93,-1.45,3.98,white);
 slab(37.72,7.75,43.75,16.81,-1.45,3.76,trim);
 for(const dir of [-1,1]){
  const z=dir<0?0:15.93,count=dir<0?11:10;
  for(let i=0;i<count;i++){
   const u=2.24+i*3.71;
   const shade=i%3===0?0x4a6975:i%3===1?glass:0x728889;
   box(u,1.76,z+dir*.04,3.17,2.35,.109,shade);
   box(u,2.44,z+dir*.11,3.24,.088,.084,alum);
   box(u,.54,z+dir*.119,3.32,.092,.271,trim);
   for(const du of [-1.57,-.52,.52,1.57])box(u+du,1.76,z+dir*.109,.062,2.39,.097,alum);
   if(dir>0&&i%3!==0)box(u,3.18,z+.46,3.41,.156,1.22,[red,teal,sun,sky][i%4]);
  }
 }
 for(const v of [3.2,7.93,12.55]){
  box(-.04,1.8,v,.14,2,3.86,glass);
  box(-.11,1.8,v,.106,2,.073,white);
 }
 section('aulas');
 slab(-.92,-1.32,44.88,17.41,3.95,4.27,white);
 slab(-.36,-.38,44.28,16.53,4.27,4.52,0xcac1b2);
 for(const v of [-.38,16.53])box(21.96,4.82,v,44.76,.66,.184,white);
 for(const x of [-.36,44.28])box(x,4.82,8.05,.196,.66,16.83,white);
 for(let i=0;i<8;i++){
  const u=22.52+i*1.73;
  box(u,4.68,6.52,1.72,.3,1.35,alum);
  box(u,4.846,6.52,1.59,.03,1.21,0x65727a);
  if(!compact)box(u,4.88,6.52,.051,.035,1.29,white);
 }
 for(let i=0;i<6;i++){
  const u=12.41+i*1.62;
  box(u,4.95,6.25,1.52,.81,2.31,0xb8b3a5);
  for(const z of [5.66,6.86])b.tube([u,5.344,z],[u,5.412,z],.41,grey,.41,9);
  if(!compact)for(let k=0;k<6;k++)box(u,4.65+.096*k,7.422,1.33,.047,.041,grey);
 }
 for(const u of [3.23,4.67,6.11])box(u,5.06,5.88,1.28,1.02,1.94,grey);
 for(const u of [3.54,8.16,18.75,34,41])b.tube([u,4.51,13.8],[u,5.21,13.8],.147,alum);
 for(const v of [-.38,16.53]){
  for(let j=0;j<=22;j++)box(j*1.99,5.559,v,.065,.918,.064,alum);
  for(const h of [5.5,5.976])box(21.95,h,v,44.58,.063,.071,alum);
 }
 section('cubierta');
 // A projecting canopy and a blue framed vestibule, seen from the north.
 slab(13.13,-3.36,34.53,.1,3.43,3.68,white);
 slab(19.93,-3.38,26.86,.02,.1,3.46,blue);
 slab(21.54,-3.54,25.25,-3.38,.14,3.12,glass);
 for(const u of [21.54,22.26,23.39,24.53,25.25])box(u,1.64,-3.62,.079,2.95,.104,white);
 for(const h of [.19,2.56,3.1])box(23.395,h,-3.63,3.75,.084,.093,alum);
 for(const u of [14.03,20.06,26.69,33.85])box(u,1.87,-3.08,.14,3.59,.18,blue);
 for(const u of [16.82,30.23]){
  // Blue cylindrical sunshades over the approach, with pale end ribs.
  const point=(i,x,r)=>[u+x,1.87+r*Math.sin(i*Math.PI/14),-1.42-r*Math.cos(i*Math.PI/14)];
  for(let i=0;i<7;i++){
   face(i>=5?0xabc4d8:sky,point(i,-3.07,.931),point(i+1,-3.07,.931),point(i+1,3.07,.931),point(i,3.07,.931));
   for(const du of [-3.04,3.04])face(white,point(i,du-.043,.947),point(i+1,du-.043,.947),
     point(i+1,du+.043,.947),point(i,du+.043,.947));
  }
  box(u,1.501,-2.36,6.14,.795,.05,sky);
 }
 // All sign and wall motifs here are procedural, including the painted
 // band. The words identify this elevation only.
 sign((t,...points)=>face(t,...points.map(([x,y,z])=>[46.79-x,y,z])),'INFANTIL  CAMARENA SAGUNTO',23.395,5.55,-.56,13.16,.517,blue);
 section('portico');
 for(const [a,d]of [[-13.35,21.64],[25.16,56]]){
  const n=Math.ceil((d-a)/2.28),dx=(d-a)/n,z=-4.41;
  box((a+d)/2,.144,z,d-a,1.54,.214,white);
  for(const h of [.941,1.53,2.11,2.79])box((a+d)/2,h,z,d-a,.033,.038,alum);
  for(let j=0;j<=n;j++){
   const x=a+dx*j;
   box(x,1.884,z,.066,1.977,.068,white);
   if(j===n)continue;
   const tint=[red,teal,blue,sun,sky][j%5];
   const y=.53+.13*Math.cos(j*2.7),v=z-.114;
   face(teal,[x,.096,v],[x+dx,.096,v],[x+dx,.315+.08*Math.sin(j+1),v],[x,.315+.08*Math.sin(j),v]);
   for(let i=0;i<3;i++){
    const u=x+.46+i*.571,angle=(i*2.48+j)*.58;
    const r=i===1?.26:.129;
    face(i===1?tint:[teal,red,sun][(j+i)%3],
     ...Array.from({length:7},(_,k)=>[u+r*Math.cos(angle+k*.898),y+r*Math.sin(angle+k*.898),v-.008]));
   }
   const bars=compact?6:15;
   for(let i=1;i<bars;i++){
    const u=x+i*dx/bars,w=compact?.019:.014;
    face(white,[u-w*.5,.92,z],[u+w*.5,.92,z],[u+w*.5,2.79,z],[u-w*.5,2.79,z]);
   }
  }
 }
 for(const u of [20.84,25.96])box(u,1.31,-4.41,1.57,2.99,.28,sky);
 section('vallado');
 const school=mesh('Escuela infantil · Blasco Estellés');
 school.userData.buildings=[...infantSchoolParts];
 return school;
}
