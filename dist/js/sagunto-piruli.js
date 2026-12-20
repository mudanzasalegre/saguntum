import * as T from 'three';
import {streetBuilding} from './street-building.js';
import {pavingTexture} from './street-materials.js';
import {grove} from './planted-grove.js';
import {leafPrint} from './context-trees.js';

// Isolated letterforms and marks as small strokes on the four planes.
// These are drawings at viewing distance, not an epigraphic transcription.
const strokes={
 S:'87 69 29 08 06 24 74 92 81 60 20 02',
 A:'00 49 90 /24 74/00 20/70 90',
 G:'88 69 29 07 02 20 70 82 84 54/74 94',
 V:'09 40 99/09 29/69 99',
 N:'00 09 90 99/00 20/09 19/79 99',
 T:'07 09 99 97/49 40/30 60',
 M:'00 09 44 99 90/00 10/80 90',
 O:'30 12 05 17 39 69 88 95 81 60 30',
 R:'00 09 79 98 96 75 05/45 90/00 20/80 90',
 E:'90 00 09 99 97/05 75/92 90',
 D:'00 09 49 78 96 93 71 50 00',
 // Arse and the wheel under the Latin name.
 a:'00 09 95 00',r:'90 99 05 90',s:'99 06 93 00',e:'00 09/03 96/06 99',
 // West and east faces.
 m:'00 17 09 29 36 58 79 98 90 60/17 29',
 b:'09 89 98 90 00/88 81',h:'09 99 90/04 00',d:'09 99/79 70',v:'09 89 98 90',
 f:'00 06 36 48 78 86 83 63 36',
 g:'97 95 63 30 10 01',i:'96 94 32 12 03 05/40 50',
 j:'99 68 55 74 94 91 60 30 11 03 15/30 40/60 70',k:'97 94 62 22 03 05/47 57/77 87'
};
const origin=[2966.12,-1226.25],bearing=-.212,red=0x9d3e2d;
const bronze=0x69634d,cream=0xeed6aa,iron=0x4a4741,silver=0xaaa79f;
function shaft({face,section,box}){
 const height=21.14,foot=.46;
 const at=(u,y,v)=>[u-.26*y/height,y,v-1.42*y/height];
 const half=y=>1.078-.0259*y;
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  const local=(u,y,v=0)=>at(c*u+s*(half(y)+v),y,c*(half(y)+v)-s*u);
  const corner=(sign,y)=>local(sign*half(y),y);
  const top=(sign)=>{
   const [x,y,z]=corner(sign,height);return [x,y+.16*x+.16*(z+1.42),z];
  };
  face(cream,corner(-1,foot),corner(1,foot),top(1),top(-1));
  face(0xe3c9a1,top(-1),top(1),at(0,height,0));
  const line=(points,w=.066,col=red)=>{
   for(let j=1;j<points.length;j++){
    const [x,y]=points[j-1],[u,v]=points[j],r=w*.5/Math.max(.00001,Math.hypot(u-x,v-y));
    const dx=(v-y)*r,dy=(x-u)*r;
    face(col,local(x+dx+.78*dy,y+dy-.78*dx,.012),local(u+dx-.78*dy,v+dy+.78*dx,.012),
     local(u-dx-.78*dy,v-dy+.78*dx,.012),local(x-dx+.78*dy,y-dy-.78*dx,.012));
   }
  };
  const arc=(y,r,n,start=0,end=Math.PI*2,x=0)=>Array.from({length:n+1},(_,i)=>{
   const angle=start+(end-start)*i/n;return [x+Math.cos(angle)*r,y+Math.sin(angle)*r];
  });
  const letters=(seq,y,pitch,w,h,thickness)=>{
   for(const letter of seq){
    for(const run of strokes[letter].split('/'))line(run.trim().split(' ').map(uv=>[(+uv[0]/9-.5)*w,y+(+uv[1]/9-.5)*h]),thickness);
    y-=pitch;
   }
  };
  if(side%2===0)line([[0,20.72],[0,20.63]],.128,0x3e3730);
  if(side===0){
   line([[-.17,18.3],[.03,18.76],[.22,18.31],[-.2,18.56],[.19,18.65],[-.17,18.3]],.045);
   letters('SAGVNTVM',17.27,.862,.586,.594,.062);
   line(arc(9.9,.358,22),.05);
   for(let i=0;i<8;i++)line([[0,9.9],arc(9.9,.358,8)[i]],.051);
   letters('arse',8.62,1.34,.62,.86,.075);
   line([[-.368,2.88],[.368,2.88]],.635,bronze);
   for(let j=0;j<4;j++)line([[-.279,3.019-.08*j],[.28-.041*j,3.019-.08*j]],.021,0xd4b885);
   line([[0,2.36],[0,2.19]],.207,0xf5ebd6);
  }else if(side===1){
   line(arc(18.57,.287,14,1.01,5.63),.092);
   letters('fgijkg',16.12,2.09,.711,.803,.116);
  }else if(side===2){
   line([[0,18.5],[0,19.37]],.086);line([[-.305,19.11],[.305,19.11]],.078);
   letters('MORVEDRE',17.54,1.41,.648,.933,.096);
   line([[-.52,5.74],[.52,5.74],[.49,4.95],[0,4.57],[-.49,4.95],[-.52,5.74]],.097);
   for(let i=0;i<4;i++){const u=(i-1.5)*.212;line([[u,5.69],[u,4.68+Math.abs(u)*.7]],.079);}
  }else{
   for(const sign of [-1,1])line(arc(18.71,.394,3,sign*Math.PI*.5,sign*Math.PI*.5+2*Math.PI),.039);
   letters('mvbdvh',16.15,2.06,.688,.857,.137);
  }
  section(['sagvntvm','este','morvedre','oeste'][side]);
 }
 // A rising cut across the plinth. The northern facets are stepped.
 const ring=[[-4.8,-3.6],[-3.29,-5.27],[3.04,-4.99],[5.06,-2.61],[4.36,2.15],[.69,5.88],[-4.34,2.98]];
 const ramp=(i,rise,t)=>[ring[i][0]*t,rise,ring[i][1]*t];
 const slope=i=>Math.max(0,Math.min(1,.49-ring[i][1]*.156));
 for(let i=0;i<ring.length;i++){
  const j=(i+1)%ring.length,base=.19;
  face(cream,ramp(i,-.91,1),ramp(j,-.91,1),ramp(j,base,1),ramp(i,base,1));
  for(let k=0;k<3;k++){
   const outer=1-k*.081,inner=outer-.081;
   const low=p=>ramp(p,base+.186*k*slope(p),outer);
   const innerA=p=>ramp(p,base+.186*k*slope(p),inner);
   const innerB=p=>ramp(p,base+.186*(k+1)*slope(p),inner);
   face(0xf0e3c9,low(i),innerA(i),innerA(j),low(j));
   if(!slope(i))face(0xcab794,innerA(i),innerB(j),innerA(j));
   else if(!slope(j))face(0xcab794,innerA(i),innerB(i),innerA(j));
   else face(0xcab794,innerA(i),innerB(i),innerB(j),innerA(j));
  }
  const corner=p=>ramp(p,base+.558*slope(p),.757);
  face(0xdac6a9,corner(i),[0,.49,0],corner(j));
 }
 box(0,.419,-.013,2.59,.188,2.58,0xdfc9a6);
 section('peana');
}
function streetRing(b,compact){
 const {face,tube,ground,section}=b;
 const start=.156,end=Math.PI-start,delta=(end-start)/52;
 const leaves=grove(),colours=['#6c753d','#87894c','#576332','#858246'];
 for(let side=0;side<2;side++){
  const t0=start+Math.PI*side;
  const edge=(t,r,h)=>{
   const x=r*Math.sin(t),z=r*Math.cos(t);
   return [x,ground(x,z)+h,z];
  };
  for(let i=0;i<52;i++){
   const t=t0+delta*i,a=t+delta;
   const p=(r,h)=>edge(t,r,h),q=(r,h)=>edge(a,r,h);
   face(0xc4ad8e,p(14.55,-.34),p(14.2,.49),q(14.2,.49),q(14.55,-.34));
   face(cream,p(14.2,.49),p(13.13,.53),q(13.13,.53),q(14.2,.49));
   face(0xb79c82,p(13.13,.53),p(13.02,-.25),q(13.02,-.25),q(13.13,.53));
   face(0x687039,p(14.08,.54),q(14.08,.54),q(13.18,.54),p(13.18,.54));
   if(!i||i===51){
    const j=i?q:p;
    face(cream,j(14.55,-.34),j(14.2,.49),j(13.13,.53),j(13.02,-.25));
   }
   const [x,y,z]=edge(t+delta*.5,13.68,.744);
   leaves.shrub({x,y,z,rx:.626,ry:.282,rz:.629,count:compact?6:9,seed:i+52*side,colours});
   for(let k=0;k<(compact?9:17);k++){
    const [x,y,z]=edge(t+delta*((k*.38)%1),13.673+.571*Math.cos(21.33*k+i),.992+.081*Math.sin(5.96*k-i));
    const tint=i%12<8?k%2?0xfcc85b:0xec9734:k%2?0xf2dda4:0xf2ede2,r=k%3?.076:.058;
    face(tint,[x-r,y-.05,z-r],[x-r,y+.076,z+r],[x+r,y+.062,z+r],[x+r,y-.03,z-r]);
   }
  }
  for(const t of [t0+.059,t0+end-start-.059]){
   const [x,y,z]=edge(t,12.41,0);
   tube([x,y-.35,z],[x,y+2.67,z],.21,0xc0ad99,.18,12);
   tube([x,y+2.66,z],[x,y+3.72,z],.058,silver);
   for(const h of [3.05,3.49]){
    const p=(u,v)=>[x-u*Math.sin(t),y+h+v,z-u*Math.cos(t)];
    tube(p(0,0),p(.21,0),.044,iron);
    tube(p(.19,0),p(.46,.104),.098,silver,.193,10);
    tube(p(.46,.104),p(.497,.12),.171,0xffedc9,.17,10);
   }
  }
  for(let j=0;j<4;j++){
   const t=(.68+j*.596)+Math.PI*side,c=Math.cos(t),s=Math.sin(t);
   const [x,y,z]=edge(t,12.21,0),a=(u,h,d)=>[x+u*c+s*d,y+h,z-u*s+c*d];
   for(let k=0;k<5;k++){
    const d=(k-2)*.111;
    face(0x74503a,a(-1.43,.57,d-.046),a(1.43,.57,d-.046),a(1.43,.57,d+.046),a(-1.43,.57,d+.046));
   }
   for(const d of [-.235,.235])tube(a(-1.43,.523,d),a(1.43,.523,d),.052,0x6d4933,.052,4);
   for(const u of [-1.03,1.03])for(const d of [-.166,.166])tube(a(u,-.19,d),a(u,.56,d),.052,iron,.052,4);
  }
 }
 section('jardineras');
 const foliage=leaves.geometry().foliage;
 // The ground follows the native scene, the foliage is drawn in the same
 // local metric axes as the edging, including on the Atlas grid.
 const [x,z]=b.at(0,0),[u,v]=b.at(1,0),[w,q]=b.at(0,1);
 foliage.applyMatrix4(new T.Matrix4().set(u-x,0,w-x,x,0,1,0,b.level,v-z,0,q-z,z,0,0,0,1));
 const m=new T.Mesh(foliage,new T.MeshStandardMaterial({map:leafPrint(),color:0xffffff,
   side:T.DoubleSide,roughness:.93,alphaTest:.33,vertexColors:true}));
 m.name='Pirulí · seto y flor';m.castShadow=true;m.receiveShadow=true;
 return m;
}
export function piruli(options){
 const b=streetBuilding({...options,origin,bearing}),group=new T.Group();
 group.name='El Pirulí · Avinguda Agermanats';
 shaft(b);
 const stone=b.mesh('El Pirulí · piedra e inscripciones',pavingTexture('aggregate'));
 const flowers=streetRing(b,options.compact);
 group.add(stone,b.mesh('El Pirulí · bancos, focos y jardineras'),flowers);
 group.userData.level=b.level;
 return group;
}
