// Carrer Major / Sant Miquel. Plan and sources in docs/edificios/sant-miquel.md.
// The same street building in both viewers. No place, stop or marker registration.
import * as T from 'three';

export const santMiquelPart='cat-3758309YJ3935H_part1-0';
const origin=[3618.93,-678.94],width=Math.hypot(7,3.3),half=width/2;
const u=7/width,v=3.3/width;
const tau=Math.PI*2;
const lime=0xf2e5ce,stone=0xb6a28d,oxide=0x8e3927,iron=0x393735,lead=0x474342;
const painted=[0xeab45f,0xeab362,0xedb96a,0xe6af63,0xeab566];
const tiles=[0xa75735,0xa6603c,0x985434,0xbf7651,0x915338,0xbc683d,0xb87b58];
const blend=(a,b,t)=>a.map((value,i)=>value+(b[i]-value)*t);
const move=(a,x,y,d)=>[a[0]+x,a[1]+y,a[2]+d];

// Local coordinates are right as seen from the street, up, then depth.
// Project only three points. This preserves the local axes in either metre grid.
export function santMiquelFrame(projectUtm,heightAt){
 const p=projectUtm(...origin),r=projectUtm(origin[0]-u,origin[1]-v),s=projectUtm(origin[0]-v,origin[1]+u);
 function at(x,d){
  return [p.x+(r.x-p.x)*x+(s.x-p.x)*d,p.z+(r.z-p.z)*x+(s.z-p.z)*d];
 }
 const level=heightAt(...at(0,-.7))+.13,floor=(x,d)=>heightAt(...at(x,d))-level;
 return {at,level,floor};
}

// The two flank walls are unequal. Their ends meet the curved ashlar back.
const left=[-2.85,5.89],right=[3.69,4.76];
const flank=(sign,t)=>blend([sign*half,0],sign<0?left:right,t);
const rear=t=>{
 const angle=Math.PI*(1-t);
 const x=.42+3.27*Math.cos(angle);
 const d=5.89-1.13*t+2.55*Math.sin(angle);
 return [x,d];
};

export function createSantMiquel({projectUtm,heightAt,compact=false,pavedStreet=false}){
 // Each viewer lays its street surface at a different offset from the DTM.
 const grade=pavedStreet?(x,z)=>heightAt(x,z)+.235:heightAt;
 const {at,level,floor}=santMiquelFrame(projectUtm,grade);
 const positions=[],colors=[],uv=[],palette=new Map(),parts={};
 let begin=0;
 function section(key){
  const n=positions.length/9;
  parts[key]=n-begin;begin=n;
 }
 function face(color,...points){
  if(!palette.has(color))palette.set(color,new T.Color(color).toArray());
  const tint=palette.get(color);
  for(let i=2;i<points.length;i++){
   for(const [x,y,d] of [points[0],points[i-1],points[i]]){
    const [X,Z]=at(x,d);
    positions.push(X,level+y,Z);colors.push(...tint);
    uv.push(x*.56+d*.47,y*.73+d*.27);
   }
  }
 }
 function rect(c,x0,x1,y0,y1,d){
  face(c,[x0,y0,d],[x1,y0,d],[x1,y1,d],[x0,y1,d]);
 }
 function box(c,x0,x1,y0,y1,d0,d1){
  const ring=[[x0,d0],[x1,d0],[x1,d1],[x0,d1]];
  for(let i=0;i<4;i++){
   const [x,d]=ring[i],[X,D]=ring[(i+1)%4];
   face(c,[x,y0,d],[X,y0,D],[X,y1,D],[x,y1,d]);
  }
  face(c,...ring.map(([x,d])=>[x,y1,d]));
  face(c,...ring.map(([x,d])=>[x,y0,d]));
 }
 function rod(c,a,b,r){
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
  const axis=new T.Vector3().crossVectors(dir,Math.abs(dir.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(r);
  const other=new T.Vector3().crossVectors(dir,axis);
  const square=[axis,other,axis.clone().negate(),other.clone().negate()];
  const corner=(p,i)=>move(p,...square[i%4].toArray());
  for(let i=0;i<4;i++)face(c,corner(a,i),corner(b,i),corner(b,i+1),corner(a,i+1));
 }
 function lathe(c,x,y,d,profile,count=compact?10:16){
  function node([h,r],i){return [x+r*Math.cos(i*tau/count),y+h,d+r*Math.sin(i*tau/count)];}
  for(let i=0;i<count;i++)for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j];
   const vertices=[node(a,i),node(b,i)];
   if(b[1])vertices.push(node(b,i+1));
   if(a[1])vertices.push(node(a,i+1));
   face(c,...vertices);
  }
 }
 function ball(c,x,y,d,r){
  lathe(c,x,y,d,[[0,0],[.18*r,.64*r],[.62*r,.95*r],[r,r],[1.54*r,.84*r],[1.85*r,.55*r],[2*r,0]],10);
 }
 function panels(x0,x1,y0,y1,rows,cols,d,swatches){
  const h=(y1-y0)/rows,w=(x1-x0)/cols;
  rect(lime,x0,x1,y0,y1,d+.009);
  for(let row=0;row<rows;row++){
   const y=y0+row*h;
   for(let i=0;i<=cols;i++){
    const x=x0+(i-(row%2)*.5)*w,a=Math.max(x,x0)+.014,b=Math.min(x+w,x1)-.014;
    if(b<=a)continue;
    rect(swatches[(i+3*row)%swatches.length],a,b,y+.014,y+h-.014,d);
   }
  }
 }
 // The front remains planar despite the climb on either side. A round
 // reveal and the stepped portal are recessed into the wall, not decals.
 const base=1.53,top=6.35,door=.83,lintel=3.31;
 const eye=4.185,radius=.398,square=.425;
 const holes=[[-1,lintel+.45,-door,door],[lintel+.45,eye+square,-square,square]];
 function surface(c,x0,x1,y0,y1,d){
  let y=y0;
  for(const [a,b,xl,xr] of holes){
   if(b<=y||a>=y1)continue;
   if(a>y)rect(c,x0,x1,y,a,d);
   if(x0<xl)rect(c,x0,Math.min(xl,x1),Math.max(y,a),Math.min(y1,b),d);
   if(x1>xr)rect(c,Math.max(x0,xr),x1,Math.max(y,a),Math.min(y1,b),d);
   y=Math.min(y1,b);
  }
  if(y1>y)rect(c,x0,x1,y,y1,d);
 }
 surface(lime,-half,half,-1,top,.009);
 for(let i=0;i<8;i++){
  const x=-half+width*i/8;
  surface([0x77736d,0x807d76,0x85817c][i%3],x+.011,x+width/8-.011,-1,base,-.015);
 }
 for(let j=0;j<12;j++){
  const h=(top-base)/12,y=base+j*h,w=width/8;
  for(let i=0;i<=8;i++){
   const x=-half+(i-(j%2)*.5)*w,x0=Math.max(-half,x)+.019,x1=Math.min(half,x+w)-.019;
   if(x0>=x1)continue;
   surface(0xb2793d,x0-.006,x1+.007,y+.011,y+h-.012,-.003);
   surface(painted[(i+3*j)%5],x0,x1,y+.018,y+h-.018,-.012);
  }
 }
 const circle=(a,r,d)=>[r*Math.cos(a),eye+r*Math.sin(a),d];
 const edge=a=>circle(a,square/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),-.014);
 for(let i=0;i<32;i++){
  const a=i*tau/32,b=(i+1)*tau/32;
  face(painted[1],edge(a),edge(b),circle(b,radius+.026,-.014),circle(a,radius+.026,-.014));
  face(lime,circle(a,radius+.026,-.014),circle(b,radius+.026,-.014),circle(b,radius,-.025),circle(a,radius,-.025));
  face(stone,circle(a,radius,-.025),circle(b,radius,-.025),circle(b,radius,.23),circle(a,radius,.23));
  face(lead,circle(a,radius,.23),circle(b,radius,.23),[0,eye,.23]);
 }
 rect(iron,-.182,-.159,3.8,4.49,.215);
 section('fachada');
 // Ascending stone steps, deep flared jambs and studded timber leaves.
 for(let i=0;i<4;i++){
  const w=1.55-i*.22,z=-1.05+i*.29,y=.165*(i+1);
  box([0x968673,0xa3937f,0x9b8e7c,0xb0a18a][i],-w,w,Math.min(-.24,floor(0,z)-.1),y,z,.32);
  box(stone,-w-.01,w+.01,y-.043,y,z-.017,z+.035);
 }
 for(const s of [-1,1]){
  const x=s*door;
  for(const [y,Y,c] of [[.66,base,0x87827c],[base,lintel,lime]]){
   face(c,[x,y,-.021],[x,Y,-.021],[s*.715,Y,.33],[s*.715,y,.33]);
  }
 }
 box(0x937666,-.85,.85,lintel,lintel+.46,-.057,.36);
 box(0x856958,-.87,.87,lintel-.034,lintel+.026,-.066,.36);
 rect(0x43281c,-.74,.74,.62,lintel,.33);
 for(let i=0;i<12;i++){
  const x=-.72+i*.12;
  rect([0x734127,0x7d492d,0x6a3620,0x754028,0x824e35][i%5],x+.004,x+.116,.67,lintel,.318);
  if(!compact&&i%2===0)for(let j=0;j<7;j++)box(iron,x+.043,x+.078,.81+.373*j,.845+.373*j,.287,.32);
 }
 box(0x542a19,-.026,.026,.66,lintel,.29,.32);
 box(0x462719,-.59,-.19,1.32,1.84,.26,.32);
 rect(0x1e1e1c,-.55,-.23,1.36,1.8,.251);
 for(let i=0;i<5;i++)rect(lead,-.54+.074*i,-.525+.074*i,1.36,1.8,.243);
 box(iron,.105,.2,1.59,1.79,.27,.32);
 ball(0xc29d5d,.15,1.63,.24,.05);
 // Ceramic dedication and street plaque beside the entrance.
 for(const x of [2.16,2.52])rect(0x404c60,x-.169,x+.169,3.04,3.38,-.036);
 rod(0x88877c,[-3,.0,-.18],[-3,2.54,-.18],.035);
 box(0x969da0,-3.49,-2.51,2.34,2.61,-.204,-.154);
 rect(0x394550,-3.485,-2.515,2.34,2.46,-.209);
 section('acceso');
 // The simulator already has the continuous stone street, kerbs and drains.
 if(!pavedStreet){
  // Short forecourt between the three street axes. Follow the local grade
  // rather than extending a horizontal step over either sloping road.
  const cobbles=[0xbab1a0,0xafa695,0xb7af9c,0xc0b8a9,0xc6bba7,0xb5ab9e,0xb0a899];
  const step=compact?.33:.215,columns=compact?17:25;
  const ground=(x,d,h)=>{
   const y=floor(x,d)+.115;
    const near=Math.max(0,Math.min(1,2.4-Math.abs(x),d+2.35,1.15-d));
   return [x,y*(1-near)+h,d];
  };
  for(let row=0;row*step<4.2;row++){
   const d=.12-row*step,D=d-step;
    const a=-4.5+.62*d,b=5.1-.035*d;
   // Subdivide mortar along the same grid so no long triangle spans the slope.
   const span=(b-a)/columns;
   for(let col=0;col<=columns;col++){
    const x=a+(col-.5*(row%2))*span;
    const i=Math.max(x,a)+.008,j=Math.min(x+span,b)-.008;
    if(i>=j)continue;
    face(0x847c72,ground(i-.009,d,0),ground(j+.009,d,0),ground(j+.009,D-.003,0),ground(i-.009,D-.003,0));
    face(cobbles[(row*3+col+row*col)%7],ground(i,d-.006,.008),ground(j,d-.006,.008),
      ground(j,D+.006,.008),ground(i,D+.006,.008));
   }
  }
  // Paved passage around the corner and along the neighbouring building.
  // Its front follows the kink of the next parcel, not the axis of the nave.
  const strip=(x,d,X,D,n,w)=>{
   const l=Math.hypot(X-x,D-d),u=(X-x)/l,v=(D-d)/l;
   const point=(k,r,h)=>ground(x+u*k-v*r,d+v*k+u*r,h);
   for(let i=0;i<n;i++){
    const a=i*l/n,b=(i+1)*l/n;
    face(stone,point(a,0,.002),point(b,0,.002),point(b,w,.002),point(a,w,.002));
    const rows=Math.ceil(w/.43);
    for(let j=0;j<rows;j++){
     const r=w*j/rows+.006,R=w*(j+1)/rows-.006;
     face(cobbles[(i+3*j)%7],point(a+.008,r,.013),point(b-.008,r,.013),
       point(b-.008,R,.013),point(a+.008,R,.013));
    }
   }
  };
  strip(6.26,0,5.75,7.5,compact?12:19,2.68);
  strip(17.1,2.2,6.1,1.53,compact?18:28,3.98);
  strip(6.06,-4.42,6.18,1.5,compact?10:15,1.14);
  // A narrow drainage course follows the rear wall, under the eaves.
  for(let i=0;i<36;i++){
   const p=(j,r,y)=>{
    const a=Math.PI*(1-j/36),[x,d]=rear(j/36);
    return ground(x+r*Math.cos(a),d+r*Math.sin(a),y);
   };
   face(cobbles[i%7],p(i,-.06,.02),p(i,.8,.02),p(i+1,.8,.02),p(i+1,-.06,.02));
   face(stone,p(i,.8,.03),p(i,.95,.03),p(i+1,.95,.03),p(i+1,.8,.03));
  }
 }
 section('pavimento');
 // The left flank faces the uphill street. Model the recessed slots and
 // the dial in the inclined plane of the wall, above the level red plinth.
 for(const sign of [-1,1]){
  const panel=(t,y,offset=0)=>{
   const [x,d]=flank(sign,t);
   return [x+sign*offset,y,d];
  };
  const wall=(color,a,b,y,Y,off=0)=>face(color,panel(a,y,off),panel(b,y,off),panel(b,Y,off),panel(a,Y,off));
  wall(oxide,0,1,-1,base,.01);
  const slit=(a,b,y,Y)=>{
   wall(lime,a,b,base,y);wall(lime,a,b,Y,top);
   const p=[[a,y],[b,y],[b,Y],[a,Y]],front=p.map(i=>panel(...i)),back=p.map(i=>panel(...i,-.41));
   for(let i=0;i<4;i++)face(0xd0bda0,front[i],front[(i+1)%4],back[(i+1)%4],back[i]);
   face(0x413b30,...back);
   for(const t of [(3*a+b)*.25,(a+b)*.5,(a+3*b)*.25])rod(iron,panel(t,y,-.35),panel(t,Y,-.35),.014);
  };
  wall(lime,0,.32,base,top);slit(.32,.43,3.33,4.16);
  wall(lime,.43,.70,base,top);slit(.7,.82,4.98,5.88);wall(lime,.82,1,base,top);
  if(sign<0){
   wall(0x9a6944,.035,.28,4.72,6.17,.016);
   wall(0xecdcbf,.045,.27,4.79,6.1,.022);
   const root=panel(.119,6.01,.037);
   rod(lead,root,move(root,-.32,-.57,.14),.012);
   wall(0x4d565f,.14,.245,3.18,3.49,.018);
   wall(lime,.148,.237,3.22,3.45,.025);
  }
 }
 const arcSteps=compact?18:36;
 const onRear=(t,h,r=0)=>{
  const [x,d]=rear(t),a=Math.PI*(1-t);
  return [x+r*Math.cos(a),h,d+r*Math.sin(a)];
 };
 function curve(c,a,b,y,Y,r){
  face(c,onRear(a,y,r),onRear(b,y,r),onRear(b,Y,r),onRear(a,Y,r));
 }
 for(let i=0;i<arcSteps;i++){
  const a=i/arcSteps,b=(i+1)/arcSteps;
  curve(oxide,a,b,-1,base,.004);
  curve(0xcaa88b,a,b,base,top,0);
  for(let j=0;j<12;j++){
   const h=(top-base)/12,y=base+j*h;
   curve([0xe3c4a4,0xe8caaa,0xe5c6a9][(i+j)%3],a,b,y,y+h-.024,.012);
   if((i+(j%2)*(compact?1:2))%(compact?2:4)===0)curve(oxide,a,a+.0025,y,y+h-.024,.021);
   curve(oxide,a,b,y+h-.024,y+h,.014);
  }
 }
 section('muros');
 // Continuous mouldings around the flanks and the curved back. The two
 // shoulder lengths and the apex are independent of the building's street grade.
 const perimeter=[],div=compact?12:24;
 for(let i=0;i<div;i++)perimeter.push(blend([half,0],[-half,0],i/div));
 for(let i=0;i<div*.75;i++)perimeter.push(flank(-1,i/(div*.75)));
 for(let i=0;i<arcSteps;i++)perimeter.push(rear(i/arcSteps));
 for(let i=0;i<div*.75;i++)perimeter.push(flank(1,1-i/(div*.75)));
 const center=[.2,3.97];
 const radial=(point,scale,y)=>{
  const [x,d]=blend(center,point,scale);return [x,y,d];
 };
 const profile=[[.998,6.30],[1.021,6.34],[1.024,6.42],[1.045,6.47],[1.049,6.56],[1.057,6.59],[1.057,6.66],[.94,6.66]];
 for(let i=0;i<perimeter.length;i++){
  const a=perimeter[i],b=perimeter[(i+1)%perimeter.length];
  for(let j=1;j<profile.length;j++){
   const low=profile[j-1],high=profile[j];
   face(i<div?lime:j%2?oxide:0xaa5030,radial(a,...low),radial(b,...low),radial(b,...high),radial(a,...high));
  }
 }
 // Radial courses rise to the ceramic crown. Ridge tiles are raised and
 // follow the curvature, including the overhanging white mouths at the eaves.
 const rings=compact?8:14;
 function roof(point,j,h=0){
  const angle=j/rings*1.53;
  const p=radial(point,1.052*Math.cos(angle),6.66+2.42*Math.sin(angle)+h);
  if(Math.abs(p[0])<2.1&&p[2]<.18)p[2]=.04;
  return p;
 }
 for(let i=0;i<perimeter.length;i++){
  const a=perimeter[i],b=perimeter[(i+1)%perimeter.length];
  const count=2;
  for(let k=0;k<count;k++){
   const l=blend(a,b,k/count),r=blend(a,b,(k+1)/count),m=blend(l,r,.5);
   const ridge=(k===0&&(i===0||i===div||i===div+div*.75||i===perimeter.length-div*.75));
   const rise=ridge?.095:.055;
   for(let j=0;j<rings;j++){
    const tone=tiles[(i*3+j*5+k+(i*j%11))%tiles.length],color=ridge?0x625e61:tone;
    const leading=roof(m,j,rise),end=roof(m,j+1,rise);
    face(color,roof(l,j),leading,end,roof(l,j+1));
    face(ridge?0x616678:tiles[(i*5+j*3+k)%tiles.length],leading,roof(r,j),roof(r,j+1),end);
   }
   face(0xe4ccb0,roof(l,0),roof(r,0),roof(m,0,rise));
  }
  face(oxide,roof(a,rings),roof(b,rings),[center[0],9.1,center[1]]);
 }
 lathe(lime,center[0],9,center[1],[[0,0],[0,.24],[.14,.24],[.22,.13],[.45,.13],[.59,.23],[.69,.2],[.74,0]]);
 const cross=(x,y,d)=>{
  rod(iron,[x,y,d],[x,y+1.18,d],.025);
  rod(iron,[x-.35,y+.78,d],[x+.35,y+.78,d],.024);
  for(const [x0,h] of [[x,.33],[x-.35,.78],[x+.35,.78],[x,1.18]])ball(iron,x0,y+h-.037,d,.04);
  for(const s of [-1,1]){
   const point=a=>[x+s*(.1+.1*Math.cos(a)),y+.16+.095*Math.sin(a),d];
   for(let i=0;i<12;i++)rod(iron,point(i*tau/12),point((i+1)*tau/12),.018);
  }
 };
 cross(center[0],9.69,center[1]);
 section('cupula');
 // Stepped single-arch bell gable with an open span, hung bronze bell,
 // timber headstock and five round finials. Keep the sky visible through it.
 for(const [w,y,Y] of [[1.82,6.62,6.94],[1.37,6.94,7.53]]){
  box(lime,-w,w,y,Y,-.068,.43);
  panels(-w,w,y,Y,w<1.6?2:1,w<1.6?4:6,-.083,painted);
 }
 for(const s of [-1,1]){
  const x=s*.75;
  box(lime,x-.35,x+.35,7.53,8.82,-.075,.45);
  panels(x-.29,x+.29,7.54,8.82,3,1,-.087,painted);
  box(lime,x-.41,x+.41,8.81,8.94,-.13,.51);
  box(lime,x-.45,x+.45,8.94,9.01,-.16,.54);
  ball(lime,s*1.65,6.94,.13,.115);ball(lime,s*.9,9.01,.13,.11);
 }
 for(let i=0;i<20;i++){
  const at=(k,r,d)=>[r*Math.cos(k*Math.PI/20),8.54+r*Math.sin(k*Math.PI/20),d];
  for(const d of [-.085,.46])face(lime,at(i,.4,d),at(i+1,.4,d),at(i+1,.65,d),at(i,.65,d));
  for(const r of [.4,.65])face(lime,at(i,r,-.085),at(i+1,r,-.085),at(i+1,r,.46),at(i,r,.46));
  face(0xdbcdb8,at(i,.56,-.11),at(i+1,.56,-.11),at(i+1,.62,-.11),at(i,.62,-.11));
 }
 ball(lime,0,9.18,.18,.12);
 box(iron,-.48,.48,8.12,8.17,.10,.19);
 box(0x674832,-.26,.26,8.12,8.26,.064,.24);
 for(const x of [-.13,.13])box(lead,x-.026,x+.026,8.03,8.3,.05,.255);
 lathe(0x75563a,0,7.71,.16,[[0,.208],[.045,.21],[.082,.175],[.19,.145],[.315,.12],[.36,.05],[.36,0]]);
 lathe(0x483a2b,0,7.71,.16,[[0,.21],[.026,.155],[.055,0]]);
 ball(iron,0,7.64,.16,.046);
 section('espadaña');
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({roughness:.89,map:renderTexture(),vertexColors:true,side:T.DoubleSide}));
 mesh.name='Carrer Major · Ermita de Sant Miquel';
 mesh.userData={building:santMiquelPart,parts,level,compact};
 mesh.castShadow=mesh.receiveShadow=true;
 const details=paintedDetails(at,level);
 if(details)mesh.add(details);
 mesh.userData.ownedResources={textures:[mesh.material.map,...(details?[details.material.map]:[])]};
 return mesh;
}

// Fine surface variation from a deterministic tile, independent of the
// lighting and of the aerial photography used on surrounding roofs.
function renderTexture(){
 const size=128,rgb=new Uint8Array(size*size*4);
 let state=587;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  const idx=4*(y*size+x);
  const a=tau*x/size,b=tau*y/size;
  const wash=Math.cos(a*3+Math.sin(b*5))+Math.cos(a-b*3)+.5*Math.sin(b*9+2*a);
  const c=Math.min(255,235+5*wash+((state>>>24)-128)*.18);
  rgb[idx]=rgb[idx+1]=rgb[idx+2]=c;rgb[idx+3]=255;
 }
 const texture=new T.DataTexture(rgb,size,size);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
 texture.generateMipmaps=true;texture.needsUpdate=true;
 return texture;
}

// Redrawn details on a shared atlas. Only the gnomon projects from the dial.
function paintedDetails(at,level){
 if(typeof document==='undefined')return;
 const sheet=document.createElement('canvas');
 sheet.width=sheet.height=768;
 const ctx=sheet.getContext('2d');
 if(!ctx?.fillText)return;
 const xyz=[],uv=[];
 function stamp(x,y,w,h,topLeft,topRight,bottomRight,bottomLeft){
  const vertices=[topLeft,topRight,bottomRight,bottomLeft];
  const pixels=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  for(const k of [0,2,1,0,3,2]){
   const [u,v,d]=vertices[k],[X,Z]=at(u,d);
   xyz.push(X,level+v,Z);uv.push(pixels[k][0]/768,1-pixels[k][1]/768);
  }
 }
 const text=(s,x,y,px,color='#402e21',family='serif',w=680)=>{
  ctx.font=px+'px '+family;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=color;ctx.fillText(s,x,y,w);
 };
 const line=(x,y,X,Y,tint='#41322c',width=2)=>{
  ctx.strokeStyle=tint;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
 };
 // Sun dial, on the façade facing the uphill lane. The surviving original
 // has an asymmetric fan of hours from 5 in the morning to 1 after noon.
 ctx.fillStyle='#efe2cc';ctx.fillRect(0,0,518,519);
 ctx.strokeStyle='#794530';ctx.lineWidth=6;ctx.strokeRect(10,9,493,494);
 ctx.strokeStyle='#b17732';ctx.lineWidth=9;ctx.strokeRect(22,21,468,471);
 ctx.strokeStyle='#362f30';ctx.lineWidth=3;ctx.strokeRect(51,58,418,387);
 const root=[336,63],ends=[[70,244],[114,293],[166,331],[207,346],[237,352],[278,359],[318,362],[350,360],[429,339]];
 ctx.beginPath();ctx.moveTo(52,249);ctx.bezierCurveTo(151,393,347,412,470,349);ctx.stroke();
 for(const [i,[x,y]] of ends.entries()){
  line(...root,x+(root[0]-x)*.086,y+(root[1]-y)*.086);
  text(String(i===8?1:i+5),x,y,25);
 }
 text('✠',336,62,70);text('❧',205,72,92,'#ae6321');text('❧',419,113,70,'#ae6321');
 text('1794',260,417,34,'#714734');line(52,386,469,386,'#6a362d',3);
 line(118,419,213,419,'#b2742c',2);line(307,419,403,419,'#b2742c',2);
 function point(t,y){const [x,d]=flank(-1,t);return [x-.026,y,d];}
 stamp(3,3,506,507,point(.28,6.17),point(.035,6.17),point(.035,4.72),point(.28,4.72));
 // Two small glazed plaques, with the second ornament as a simplified motif.
 for(const i of [0,1]){
  const X=529,Y=10+220*i;
  ctx.fillStyle='#eee2c9';ctx.fillRect(X,Y,208,208);
  ctx.strokeStyle='#57483b';ctx.lineWidth=4;ctx.strokeRect(X+5,Y+5,198,198);
  ctx.strokeStyle='#b57433';ctx.lineWidth=3;ctx.strokeRect(X+14,Y+14,180,180);
  for(let k=0;k<4;k++)text('✤',X+26+156*(k%2),Y+26+156*Math.floor(k/2),30,'#40627b');
  if(i)text('❦',X+104,Y+107,100,'#577057');
  else ['ERMITA','DE SANT','MIQUEL'].forEach((s,j)=>text(s,X+104,Y+70+39*j,31,'#334e69'));
  const x=2.16+i*.36;
  stamp(X+1,Y+1,206,206,[x-.15,3.36,-.043],[x+.15,3.36,-.043],[x+.15,3.06,-.043],[x-.15,3.06,-.043]);
 }
 // The street sign is separate from the glazed dedication on the façade.
 ctx.fillStyle='#cec9b6';ctx.fillRect(530,444,208,69);
 ctx.fillStyle='#26404c';ctx.fillRect(530,479,208,34);
 text('Ermita de Sant Miquel',634,464,21,'#293c47','sans-serif',190);
 text('Segle XVIII',634,496,19,'#fff9e6','sans-serif',190);
 stamp(532,446,204,65,[-3.48,2.605,-.215],[-2.52,2.605,-.215],[-2.52,2.345,-.215],[-3.48,2.345,-.215]);
 // The inscription is represented in normalised lettering, including its date.
 ctx.fillStyle='#a5897b';ctx.fillRect(0,528,768,240);
 for(const [i,s] of ['DESTA PUERTA LOS UMBRALES','NO PUEDE PASAR LUZBEL','PORQUE DENTRO ESTÁ MIGUEL','1746'].entries()){
  const y=571+48*i;
  text(s,384,y+3,45,'#c6af99');text(s,384,y,45,'#765c54');
 }
 stamp(4,534,760,220,[-.82,3.76,-.063],[.82,3.76,-.063],[.82,3.34,-.063],[-.82,3.34,-.063]);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const details=new T.Mesh(geometry,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.92}));
 details.name='Sant Miquel · reloj de sol, cerámica y dintel';
 details.receiveShadow=true;
 return details;
}
