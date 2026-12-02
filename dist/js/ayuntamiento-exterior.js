// Measured parcel edges (INSPIRE Catastro, 3559301YJ3935H). Coordinates are lon, lat.
// The façade rhythm and finishes follow Joanbanjo's 2011 Commons photography.
import * as THREE from 'three';

export const AYUNTAMIENTO_FOOTPRINT = [
 [-.2784997,39.6798931],[-.2783866,39.6801348],[-.2785812,39.6801915],[-.2786908,39.6799426]
];
export const AYUNTAMIENTO_BUILDING_IDS = Array.from({length:9},(_,i)=>'cat-3559301YJ3935H_part'+(i+1)+'-0');
const threshold=[-.27844315,39.68001395];

export function createAyuntamientoFrame(project,heightAt,base){
 const a=project(...AYUNTAMIENTO_FOOTPRINT[0]),b=project(...AYUNTAMIENTO_FOOTPRINT[1]),p=project(...threshold);
 const width=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/width,uz=(b.z-a.z)/width;
 const ground=Number.isFinite(base)?base:heightAt(p.x,p.z);
 const origin=new THREE.Vector3(p.x,ground,p.z);
 const point=(u,y,v)=>new THREE.Vector3(p.x+u*ux-v*uz,ground+y,p.z+u*uz+v*ux);
 return {origin,position:origin.clone(),width,depth:17.63,floorHeight:5.8,yaw:Math.atan2(-uz,ux),point};
}

const palette={
 render:'#e9e3ce',reveal:'#c5bda9',cornice:'#cfc3a7',stone:'#b99a7c',lightStone:'#d9bfa0',
 wood:'#694333',shutter:'#884a33',glass:'#4d5a5a',iron:'#403f3c',brass:'#978677',
 roof:'#b38370',recess:'#645645'
};

// Positions are batched by finish, so the balusters, shutters and ironwork keep
// their shape at short range without an individual draw call for every piece.
function drawing(){
 const batches=new Map(), tint=new THREE.Color();
 function tri(kind,a,b,c,shade){
  let s=batches.get(kind);
  if(!s){s={position:[],color:[]};batches.set(kind,s);}
  s.position.push(...a,...b,...c);
  tint.set(shade||palette[kind]||kind);
  for(let i=0;i<3;i++)s.color.push(tint.r,tint.g,tint.b);
 }
 function quad(k,a,b,c,d,shade){tri(k,a,b,c,shade);tri(k,a,c,d,shade);}
 const bake=()=>{
  const g=new THREE.Group();
  for(const [kind,b] of batches){
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(b.position,3));
   geo.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
   geo.computeVertexNormals();geo.computeBoundingSphere();
   const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,
    roughness:kind==='glass'?.32:.87,metalness:kind==='iron'?.28:0});
   material.name='Ayuntamiento · '+kind;
   const mesh=new THREE.Mesh(geo,material);mesh.name='Casa Consistorial · '+kind;
   mesh.castShadow=kind!=='glass';mesh.receiveShadow=true;g.add(mesh);
  }
  return g;
 };
 return {tri,quad,bake};
}

// A façade basis maps distance along the façade and normal distance outwards.
function face(d,map){
 function box(k,x0,x1,y0,y1,z0,z1,col){
  if(x1<=x0||y1<=y0||z1<=z0)return;
  const near=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(p=>map(...p));
  const far=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]].map(p=>map(...p));
  d.quad(k,...near,col);d.quad(k,far[3],far[2],far[1],far[0],col);
  for(let i=0;i<4;i++){const j=(i+1)%4;d.quad(k,far[i],far[j],near[j],near[i],col);}
 }
 function plate(k,xy,back,front,col){
  const frontPts=xy.map(([x,y])=>map(x,y,front)),rear=xy.map(([x,y])=>map(x,y,back));
  const faces=THREE.ShapeUtils.triangulateShape(xy.map(([x,y])=>new THREE.Vector2(x,y)),[]);
  for(const [a,b,c] of faces){d.tri(k,frontPts[a],frontPts[b],frontPts[c],col);d.tri(k,rear[c],rear[b],rear[a],col);}
  for(let i=0;i<xy.length;i++){const j=(i+1)%xy.length;d.quad(k,frontPts[i],frontPts[j],rear[j],rear[i],col);}
 }
 function rod(k,a,b,r,col,sides=5){
  const A=new THREE.Vector3(...map(...a)),B=new THREE.Vector3(...map(...b)),axis=B.clone().sub(A);
  if(axis.lengthSq()<1e-10)return;
  axis.normalize();
  const ex=axis.clone().cross(Math.abs(axis.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0)).normalize().multiplyScalar(r);
  const ey=axis.clone().cross(ex).normalize().multiplyScalar(r);
  const ring=(p,i)=>p.clone().addScaledVector(ex,Math.cos(i*2*Math.PI/sides)).addScaledVector(ey,Math.sin(i*2*Math.PI/sides)).toArray();
  for(let i=0;i<sides;i++)d.quad(k,ring(A,i),ring(A,i+1),ring(B,i+1),ring(B,i),col);
 }
 function profile(k,x,y,z,levels,col,sides=8){
  for(let j=1;j<levels.length;j++){
   const circle=(i,row)=>{const a=i*2*Math.PI/sides;return map(x+Math.cos(a)*row[1],y+row[0],z+Math.sin(a)*row[1]);};
   for(let i=0;i<sides;i++)d.quad(k,circle(i,levels[j-1]),circle(i+1,levels[j-1]),circle(i+1,levels[j]),circle(i,levels[j]),col);
  }
 }
 function ring(k,x,y,a,b,from,to,back,front,col,n=24){
  for(let i=0;i<n;i++){
   const lo=from+(to-from)*i/n,hi=from+(to-from)*(i+1)/n;
   const point=(r,t)=>[x+r*Math.cos(t),y+r*Math.sin(t)];
   plate(k,[point(a,lo),point(b,lo),point(b,hi),point(a,hi)],back,front,col);
  }
 }
 return {map,box,plate,rod,profile,ring};
}

function pierStone(f,lo,hi){
 f.box('render',lo,hi,-.50,5.87,-.57,.00);
 // Dressed rectangular blocks reach the impost. Fine joints remain legible on the piers.
 const tints=['#cbb193','#d1b99d','#d5bda1','#c4a98d','#cdb499'];
 for(let row=0;row<5;row++){
  let a=lo,i=0;
  while(a<hi-.02){
   const b=Math.min(hi,a+(i===0&&row%2?.59:1.26));
   f.box('stone',a+.008,b-.008,-.15+row*.68,.516+row*.68,.001,.04,tints[(row*7+i*2+Math.floor(lo+40))%5]);
   a=b;i++;
  }
 }
}
function medallion(f,u,y){
 f.ring('stone',u,y,.295,.355,0,2*Math.PI,.02,.10,'#b3987b',20);
 const pts=Array.from({length:20},(_,i)=>[u+.296*Math.cos(i*Math.PI/10),y+.296*Math.sin(i*Math.PI/10)]);
 f.plate('stone',pts,.02,.085,'#c6af92');
 // Shallow bosses suggest the round stone medallions. Their motifs are unresolved.
 f.ring('stone',u,y,.192,.210,0,2*Math.PI,.086,.102,'#ad977c',16);
}
function archivolt(f,u,center){
 const r=1.65,spring=3.10,outer=r+.24;
 f.ring('stone',u,spring,r,outer,0,Math.PI,-.28,.13);
 for(const side of [-1,1]){
  const x=u+side*(r+.12);f.box('stone',x-.115,x+.115,-.24,spring,-.28,.13);
 }
 // The arched head has a deep soffit. The frame and bars sit back from the face.
 const gap=.001;const steps=30;
 for(let j=0;j<steps;j++){
  const a=Math.PI*j/steps,b=Math.PI*(j+1)/steps;
  const A=[u+outer*Math.cos(a),spring+outer*Math.sin(a)],B=[u+outer*Math.cos(b),spring+outer*Math.sin(b)];
  f.plate('render',[A,B,[B[0],5.87],[A[0],5.87]],-.52,.003);
  const inner=t=>[u+(r-gap)*Math.cos(t),spring+(r-gap)*Math.sin(t)];
  const p=inner(a),q=inner(b);
  f.plate('reveal',[p,q,[q[0],spring-.005],[p[0],spring-.005]],-.53,-.51,center?'#374543':'#47524d');
 }
 const tone=center?'#515956':'#614b3b';
 f.box(center?'glass':'wood',u-r,u+r,.025,spring-.008,-.55,-.49,tone);
 f.box('wood',u-r,u+r,spring-.045,spring+.075,-.48,-.38);
 for(let i=-1;i<=1;i++)f.box('wood',u+i*r*.86-.043,u+i*r*.86+.043,.015,spring-.03,-.48,-.39);
 if(!center){
  for(let k=0;k<4;k++){
   const x=u-r+.14+k*.80;
   f.box('glass',x,x+.61,.89,spring-.17,-.488,-.475,'#6b6154');
  }
  // Slim exterior grilles follow the arch; an iron fan fills the transom.
  for(let i=-7;i<=7;i++){const x=i*.213;
   f.rod('iron',[u+x,.10,-.24],[u+x,spring+Math.sqrt(Math.max(0,r*r-x*x))-.06,-.24],.021);
  }
  for(const y of [.63,2.1,spring-.16])f.box('iron',u-r,u+r,y,y+.045,-.26,-.21);
  for(let j=1;j<8;j++){
   const t=Math.PI*j/8;
   f.rod('iron',[u,spring,-.25],[u+(r-.07)*Math.cos(t),spring+(r-.07)*Math.sin(t),-.25],.022);
  }
  f.plate('lightStone',[[u-.17,spring+r-.09],[u+.17,spring+r-.09],[u+.255,spring+r+.55],[u-.255,spring+r+.55]],.105,.18);
 }else{
  f.box('glass',u-r+.04,u+r-.04,.12,spring-.28,-.48,-.465,'#50615f');
  for(const y of [.18,1.98,2.19,spring-.33])f.box('iron',u-r+.04,u+r-.04,y,y+.06,-.46,-.38);
  for(const x of [u-r+.10,u-.02,u+r-.10])f.box('iron',x-.025,x+.025,.1,2.0,-.46,-.37);
  f.box('brass',u-r+.015,u+r-.015,spring-.28,spring+.08,-.39,-.31,'#827c69');
 }
}
function railing(f,u,span,y,projection){
 const lo=u-span/2,hi=u+span/2;
 f.box('cornice',lo-.13,hi+.13,y-.16,y,0,projection+.06);
 for(const above of [.11,.75,.88])f.box('iron',lo,hi,y+above,y+above+.036,projection-.028,projection+.03);
 const n=Math.ceil(span/.175);
 for(let i=0;i<=n;i++){const x=lo+(hi-lo)*i/n,th=i%4===0?.025:.014;
  f.box('iron',x-th,x+th,y+.025,y+.93,projection-.024,projection+.027);
 }
 for(const x of [lo,hi]){
  f.box('iron',x-.032,x+.032,y+.88,y+.925,0,projection);
  for(let j=1;j<=3;j++)f.box('iron',x-.016,x+.016,y+.10,y+.89,j*projection/4-.016,j*projection/4+.016);
 }
}
function balconyDoor(f,u,index){
 const k=1.06,base=6.15,top=10.16;
 f.box('recess',u-k-.13,u+k+.13,base-.01,top+.10,.006,.064);
 f.box('wood',u-k,u+k,base,top,.061,.096);
 for(const side of [-1,1]){
  f.box('stone',u+side*(k+.12)-.11,u+side*(k+.12)+.11,base-.02,top+.22,.06,.22);
  const s=u+side*k*.53;
  f.box('glass',s-.44,s+.44,base+.43,top-.47,.097,.103);
  f.box('wood',s-.48,s+.48,base+1.00,base+1.06,.105,.15);
  // Seen from the street, alternate leaves are open, exposing the glazed door.
  if((index+(side>0?1:0))%3!==0){
   const w=.43,x=u+side*(k-w/2);
   f.box('shutter',x-w/2,x+w/2,base+.05,top-.46,.123,.192);
   for(let j=0;j<21;j++)f.box('wood',x-w/2+.033,x+w/2-.033,base+.25+j*.135,base+.279+j*.135,.192,.225,'#774732');
  }
 }
 f.box('wood',u-.047,u+.047,base,top,.105,.154);
 f.box('wood',u-k,u+k,top-.48,top-.41,.105,.15);
 f.box('stone',u-k-.29,u+k+.29,top+.10,top+.35,.045,.30);
 f.box('lightStone',u-k-.43,u+k+.43,top+.35,top+.53,.055,.43);
 for(const s of [-1,1])f.plate('stone',[[u+s*(k+.31),top+.35],[u+s*(k+.04),top+.35],[u+s*(k+.1),top-.09],[u+s*(k+.24),top-.16]],.13,.37);
}
function attic(f,u,index){
 for(const [k,s] of [-1,1].entries()){
  const x=u+s*.81;
  f.box('reveal',x-.48,x+.48,11.67,13.50,.005,.054);
  f.box('glass',x-.400,x+.40,11.74,13.42,.054,.062,'#434c45');
  f.box('wood',x-.023,x+.024,11.74,13.41,.063,.078);
  f.box('wood',x-.4,x+.4,12.58,12.625,.063,.079);
  const drop=.07+((index+k)%4)*.125;
  f.box('wood',x-.398,x+.398,13.41-drop,13.42,.070,.10,'#596650');
 }
}
function parapet(f,lo,hi,open=true){
 f.box('cornice',lo,hi,14.01,14.13,-.39,.14);
 f.box('reveal',lo-.08,hi+.08,14.13,14.29,-.45,.31);
 f.box('lightStone',lo-.13,hi+.13,14.28,14.43,-.45,.38);
 f.box('cornice',lo,hi,14.43,14.65,-.50,.14);
 f.box('cornice',lo,hi,15.46,15.62,-.50,.15);
 if(!open){f.box('render',lo,hi,14.62,15.47,-.42,.06);return;}
 const n=Math.max(2,Math.round((hi-lo)/.42));
 for(let i=0;i<n;i++)f.profile('lightStone',lo+(i+.5)*(hi-lo)/n,14.62,-.18,
  [[0,.105],[.14,.085],[.30,.16],[.49,.104],[.7,.07],[.86,.13]],null,8);
}
function finial(f,u){
 f.box('cornice',u-.36,u+.36,15.5,15.72,-.48,.21);
 f.profile('lightStone',u,15.71,-.14,[[0,.20],[.10,.23],[.21,.14],[.32,.21],[.51,.255],[.66,.19],[.77,.09],[.86,.12],[.99,.018]],null,12);
}
function frontOrSide(f,length,front){
 const bays=front?5:3,pitch=length/bays,lo=-length/2,hi=length/2;
 f.box('render',lo,hi,5.82,14.06,-.52,0);
 f.box('cornice',lo-.07,hi+.07,5.74,5.90,-.55,.18);
 f.box('lightStone',lo-.08,hi+.08,5.90,6.03,-.56,.27);
 f.box('cornice',lo-.04,hi+.04,6.02,6.13,-.48,.12);
 f.box('lightStone',lo,hi,10.81,10.96,-.38,.092);
 f.box('cornice',lo,hi,11.02,11.14,-.38,.12);
 let previous=lo;
 for(let i=0;i<bays;i++){
  const u=lo+pitch*(i+.5);
  if(front){
   pierStone(f,previous,u-1.89);archivolt(f,u,i===2);previous=u+1.89;
  }else{
   f.box('render',lo+i*pitch,lo+(i+1)*pitch,-.63,5.82,-.5,.00);
   for(const [y,h] of [[.25,2.30],[3.36,2.06]]){
    f.box('stone',u-.8,u+.8,y-.10,y+h+.09,.007,.08);
    f.box('glass',u-.66,u+.66,y,y+h,.081,.09,'#504c44');
    for(let k=-3;k<=3;k++)f.box('iron',u+k*.18-.016,u+k*.18+.016,y+.03,y+h-.02,.090,.13);
   }
   f.box('stone',lo+i*pitch,lo+(i+1)*pitch,2.89,3.16,0,.082);
   f.box('stone',lo+i*pitch,lo+(i+1)*pitch,-.37,.1,0,.082);
  }
  balconyDoor(f,u,i);attic(f,u,i);
  if(!front||i===0||i===bays-1)railing(f,u,2.60,6.12,.73);
  if(i===2&&front)railing(f,0,pitch*2+2.60,6.12,.82);
  // Fluted strips are confined to the attic, between its paired windows.
  if(i>0){
   const pil=lo+i*pitch;
   f.box('render',pil-.26,pil+.26,11.16,13.91,.004,.058);
   for(const dx of [-.13,0,.13])f.box('reveal',pil+dx-.022,pil+dx+.022,11.44,13.40,.058,.068,'#c9c4b1');
  }
 }
 if(front){
  pierStone(f,previous,hi);
  for(let i=0;i<=bays;i++)medallion(f,lo+(i===0?.4:i===bays?-.4:0)+pitch*i,4.12);
 }
 const divisions=front?[lo,lo+pitch,-pitch*.70,pitch*.70,hi-pitch,hi]:[lo,-2.62,2.62,hi];
 for(let i=1;i<divisions.length;i++){
  const a=divisions[i-1],b=divisions[i];
  parapet(f,a,b,Math.abs((a+b)/2)>1);
 }
 for(const x of divisions.slice(1,-1)){
  f.box('render',x-.26,x+.26,14.6,15.58,-.50,.12);f.box('cornice',x-.30,x+.30,15.54,15.68,-.52,.16);
 }
}

function lantern(f,u){
 const y=3.70,z=.82;
 f.box('iron',u-.08,u+.08,y-.55,y+.90,.08,.23);
 // The photographed bracket curls above the lamp and returns to the wall below.
 let prev=[u,y+.70,.17];
 for(let i=1;i<=16;i++){
  const t=i/16,pt=[u,y+.70+.64*Math.sin(t*Math.PI)-.08*t,.17+t*.70];
  f.rod('iron',prev,pt,.035);prev=pt;
 }
 f.rod('iron',[u,y-.53,.18],[u,y-.18,z],.05);
 f.profile('iron',u,y,z,[[-.38,.025],[-.26,.08],[-.18,.19],[-.11,.22]],null,8);
 f.profile('glass',u,y,z,[[-.1,.19],[.48,.21],[.64,.15]],'#9ba298',8);
 f.profile('iron',u,y,z,[[.46,.225],[.53,.237],[.59,.18],[.68,.125],[.74,.045]],null,8);
 for(let i=0;i<8;i++){
  const t=i*Math.PI/4;
  f.rod('iron',[u+.197*Math.cos(t),y-.11,z+.197*Math.sin(t)],[u+.213*Math.cos(t),y+.51,z+.213*Math.sin(t)],.015);
 }
}
function waves(f,lo,hi){
 // The low shoulders continue into the shallow curved crown above the dial.
 const n=28,top=x=>16.18+.82*(1+Math.cos(Math.PI*Math.min(1,Math.abs(x)/2.70)))/2;
 for(let i=0;i<n;i++){
  const a=lo+(hi-lo)*i/n,b=lo+(hi-lo)*(i+1)/n,ya=top(a),yb=top(b);
  f.plate('render',[[a,14.48],[b,14.48],[b,yb],[a,ya]],-.60,.08);
  f.plate('cornice',[[a,ya],[b,yb],[b,yb+.14],[a,ya+.14]],-.68,.18);
 }
}
const digits={
 0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg'
};
function dialDigits(f,u,y,n){
 const s=String(n),seg={a:[-.34,1,.34,1],b:[.36,.98,.30,.54],c:[.30,.49,.25,.04],d:[-.41,.02,.23,.02],e:[-.42,.03,-.37,.47],f:[-.37,.52,-.30,.98],g:[-.33,.50,.29,.50]};
 for(let j=0;j<s.length;j++){
  const x=u+(j-(s.length-1)/2)*.066;
  for(const name of digits[s[j]]){
   const [x0,y0,x1,y1]=seg[name];
   f.rod('iron',[x+x0*.07,y+(y0-.5)*.136,.193],[x+x1*.07,y+(y1-.5)*.136,.193],.009,null,5);
  }
 }
}
function pediment(f){
 waves(f,-3.75,3.75);
 const y=15.23,r=.72;
 const pts=Array.from({length:48},(_,i)=>[r*Math.cos(i*Math.PI/24),y+r*Math.sin(i*Math.PI/24)]);
 f.plate('render',pts,.10,.176,'#dad9c9');
 for(const [a,b,z,col] of [[r,r+.070,.20,'#675d50'],[r+.07,r+.16,.17,'#b3a087']])f.ring('stone',0,y,a,b,0,Math.PI*2,.065,z,col,42);
 for(let i=0;i<60;i++){
  const t=i*Math.PI/30,l=i%5===0?.077:.027;
  f.rod('iron',[(r-.027)*Math.sin(t),y+(r-.027)*Math.cos(t),.189],[(r-.027-l)*Math.sin(t),y+(r-.027-l)*Math.cos(t),.189],i%5===0?.012:.006,null,4);
 }
 for(let i=1;i<=12;i++){const t=i*Math.PI/6;dialDigits(f,.53*Math.sin(t),y+.53*Math.cos(t),i);}
 f.rod('iron',[.045,y-.045,.204],[-.29,y+.36,.204],.028);
 f.rod('iron',[.04,y-.03,.211],[-.39,y-.32,.211],.020);
}
function flags(f,d){
 // Three poles fan outward from the central balcony.
 for(const [i,s] of [-1,0,1].entries()){
  const x=.33*s,topX=s*.88,y=6.57,y2=9.09,z=.94,z2=1.68;
  f.rod('brass',[x,y,z],[topX,y2,z2],.026);
  const stripes=i===1?['#a5312a','#d2ad54','#d2ad54','#a5312a']:Array.from({length:9},(_,j)=>j%2?'#a8392b':'#d7ad56');
  const sail=(h,n)=>{
   const k=(y2-h)/(y2-y);
   return f.map(topX+(x-topX)*k+n*(i===0?-.44:.50),h-.23*n+.07*Math.sin(n*4+i),z2+(z-z2)*k+.12*Math.sin(n*6+i)*n);
  };
  for(let b=0;b<stripes.length;b++){
   const h0=y2-.12-b*1.14/stripes.length,h1=h0-1.14/stripes.length;
   for(let j=0;j<7;j++){
    const a=j/7,bn=(j+1)/7;
    d.quad('render',sail(h1,a),sail(h1,bn),sail(h0,bn),sail(h0,a),i===0&&j<2?'#375e8b':stripes[b]);
   }
  }
 }
}
function reliefFallback(f){
 // Crown, lozenge and branches form the low-resolution silhouette. A licensed
 // cut-out of the actual carving overlays this mesh in the full browser view.
 const y=5.1;
 f.plate('stone',[[-1.28,y+.14],[-.87,y+.42],[-.33,y+.55],[.34,y+.55],[.87,y+.42],[1.28,y+.14],[1.03,y-.12],[.45,y-.02],[0,y-.14],[-.45,y-.02],[-1.03,y-.12]],.092,.17,'#bc9d78');
 f.plate('lightStone',[[0,y+.34],[.24,y+.11],[0,y-.13],[-.24,y+.11]],.17,.196);
 for(const side of [-1,1]){
  f.rod('stone',[side*.21,y,.184],[side*.98,y+.35,.184],.038);
  for(let k=0;k<4;k++)f.plate('stone',[[side*(.29+k*.16),y+.02+k*.07],[side*(.28+k*.16),y+.15+k*.07],[side*(.39+k*.16),y+.13+k*.07]],.172,.198);
 }
}
function photoRelief(group){
 // There is no DOM in the mesh exporter and some worker modes. The sculpted
 // silhouette remains available to both. The texture requires no remote host.
 if(typeof document==='undefined'||typeof Image==='undefined')return;
 const geo=new THREE.PlaneGeometry(2.74,1.02);
 const mat=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.16,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:true});
 const mesh=new THREE.Mesh(geo,mat);mesh.name='Clave del arco · fotografía Joanbanjo, CC BY-SA 3.0';
 mesh.position.set(0,5.13,.205);mesh.visible=false;
 group.add(mesh);
 const path=new URL('../assets/ayuntamiento/clave-relieve.webp',import.meta.url).href;
 const map=new THREE.TextureLoader().load(path,()=>{mat.needsUpdate=true;mesh.visible=true;},undefined,()=>{mesh.visible=false;});
 map.colorSpace=THREE.SRGBColorSpace;mat.map=map;
}
function labelledDoor(group){
 if(typeof document==='undefined'||typeof document.createElement!=='function')return;
 const canvas=document.createElement('canvas');
 if(!canvas?.getContext)return;
 canvas.width=640;canvas.height=72;
 const ctx=canvas.getContext('2d');if(!ctx?.fillText)return;
 ctx.fillStyle='#827c6b';ctx.fillRect(0,0,640,72);
 ctx.font='500 37px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#3f3d37';
 ctx.fillText('AJUNTAMENT DE SAGUNT',320,37,600);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.8});
 const label=new THREE.Mesh(new THREE.PlaneGeometry(3.12,.315),mat);label.name='Rótulo de la entrada';
 label.position.set(0,3.006,-.304);group.add(label);
}
function terrace(f,d,half,depth){
 f.box('roof',-half,half,14.02,14.16,-depth,0);
 // PNOA shows a terracotta terrace with a rectangular lightwell/roof lantern
 // set parallel to the façade. It is not a continuous tiled pitched roof.
 for(let i=1;i<20;i++){
  const x=-half+2*half*i/20;f.box('roof',x-.012,x+.012,14.162,14.174,-depth,0,'#a98070');
 }
 for(let j=1;j<12;j++){
  const z=-depth+j*depth/12;f.box('roof',-half,half,14.16,14.173,z-.012,z+.012,'#aa8472');
 }
 const cx=-.26,cz=-9.22,w=3.04,h=3.26,ridge=15.45,eave=14.75;
 f.box('reveal',cx-w-.10,cx+w+.10,14.12,eave,cz-h-.1,cz+h+.1);
 for(const sign of [-1,1]){
  const panel=(x,z)=>[x,eave+(1-Math.abs(z-cz)/h)*(ridge-eave),z];
  for(let j=0;j<8;j++){
   const a=cx-w+2*w*j/8,b=a+2*w/8;
   d.quad('glass',panel(a,cz+sign*h),panel(b,cz+sign*h),panel(b,cz),panel(a,cz),j%3===0?'#adaea6':'#b9b9ae');
   const p=panel(a,cz+sign*h),q=panel(a,cz);
   f.rod('brass',p,q,.032,'#928f81',5);
  }
  f.rod('brass',panel(cx+w,cz+sign*h),panel(cx+w,cz),.035);
 }
 f.rod('brass',[cx-w,ridge+.025,cz],[cx+w,ridge+.025,cz],.047);
}
function plainRear(f,length){
 // The rear is largely enclosed by adjoining buildings. Its windows are
 // an interpretation of the service elevation, without ceremonial ornament.
 const lo=-length/2,hi=length/2;
 f.box('render',lo,hi,-.8,14.05,-.4,0,'#d7cdb5');
 for(const y of [2.4,6.45,11.38])for(let i=0;i<5;i++){
  const x=lo+(i+.5)*(length/5);
  f.box('reveal',x-.59,x+.59,y-.08,y+1.64,.0,.042);
  f.box('glass',x-.47,x+.47,y,y+1.52,.04,.055,'#615f54');
  f.box('wood',x-.027,x+.027,y,y+1.52,.055,.084);
 }
 parapet(f,lo,hi,false);
}

export function createAyuntamientoExterior({project,heightAt,base}){
 const frame=createAyuntamientoFrame(project,heightAt,base),width=frame.width,half=width/2,depth=frame.depth;
 const d=drawing(),front=face(d,(u,y,v)=>[u,y,v]);
 const north=face(d,(u,y,v)=>[half+v,y,-depth/2-u]);
 const south=face(d,(u,y,v)=>[-half-v,y,-depth/2+u]);
 const rear=face(d,(u,y,v)=>[-u,y,-depth-v]);
 frontOrSide(front,width,true);frontOrSide(north,depth,false);
 // Use a restrained elevation on the narrow return until an equivalent measured
 // survey of it is available. The upper cornices turn the visible corner.
 plainRear(south,depth);plainRear(rear,width);terrace(front,d,half,depth);
 for(const p of [-half+.27,half-.27,-5.84,5.84])finial(front,p);
 for(const side of [-1,1])finial(rear,side*(half-.27));
 pediment(front);reliefFallback(front);
 lantern(front,-2.36);lantern(front,2.36);flags(front,d);
 const group=d.bake();group.name='Ayuntamiento · fachadas y terraza';photoRelief(group);labelledDoor(group);
 group.rotation.y=frame.yaw;group.position.copy(frame.origin);
 group.userData.buildingIds=AYUNTAMIENTO_BUILDING_IDS.slice();
 group.userData.exterior=true;
 return {group,frame};
}
