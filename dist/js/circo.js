import * as THREE from 'three';

// V53 · Puerta conservada y restitución documentada del circo de Saguntum.
// The surviving gate and excavated remains follow the published measurements
// and photographs. Registration within the present enclosure is approximate.
// The whole circus is a separate, explicitly interpretive archaeological view:
// its west closure, timber seating, elevations and turning posts are uncertain.
const PI = Math.PI;
const UP = new THREE.Vector3(0, 1, 0);
const IDENTITY = new THREE.Matrix4();
const LON = 111320 * Math.cos(39.679 * PI / 180);
const projectDefault = (lon, lat) => ({x:(lon + .278) * LON, z:(39.679 - lat) * 111320});
const geo = p => [-.278 + p.x / LON, 39.679 - p.z / 111320];
const noise = n => { const v = Math.sin(n * 127.13 + 34.19) * 43758.5453; return v - Math.floor(v); };

export const circoPeriods = [
  {id:'fabrica', label:'La puerta conservada', color:'#d5b77d'},
  {id:'excavacion', label:'Estructuras y estratos', color:'#b8a1bf'},
  {id:'espectaculo', label:'El edificio de espectáculos', color:'#ad685d'},
  {id:'interpretacion', label:'Restitución e hipótesis', color:'#7db9ba'},
  {id:'contemporanea', label:'Recinto y ciudad actual', color:'#86a7b1'}
];

const MATERIALS = {
  limestone:{color:'#b6b1a1', roughness:.98, texture:'limestone'},
  limestoneWarm:{color:'#b9ab91', roughness:1, texture:'limestone'},
  gateLimestone:{color:'#b1aca0', roughness:.98, texture:'limestone'},
  gateStained:{color:'#b4a08b', roughness:1, texture:'limestone'},
  gateWorn:{color:'#a29b90', roughness:1, texture:'limestone'},
  gateCornice:{color:'#b7b0a7', roughness:.98, texture:'limestone'},
  mortar:{color:'#918675', roughness:1, texture:'earth'},
  rubble:{color:'#b7a68d', roughness:1, texture:'rubble'},
  cobble:{color:'#a49f8e', roughness:1, texture:'rubble'},
  earth:{color:'#9d8667', roughness:1, texture:'earth'},
  clay:{color:'#aa9576', roughness:1, texture:'earth'},
  silt:{color:'#c3b59a', roughness:1, texture:'earth'},
  gravel:{color:'#bdad8c', roughness:1, texture:'gravel'},
  sand:{color:'#c8b894', roughness:1, texture:'sand'},
  concrete:{color:'#b7b7a9', roughness:.98, texture:'concrete'},
  coping:{color:'#c9c6b7', roughness:.94, texture:'concrete'},
  wood:{color:'#88725b', roughness:.91, texture:'wood'},
  woodDark:{color:'#514b40', roughness:.94, texture:'wood'},
  steel:{color:'#8b9697', roughness:.59, metalness:.5},
  blueMetal:{color:'#315d74', roughness:.64, metalness:.35},
  fenceBlue:{color:'#265897', roughness:.68, metalness:.19},
  fenceWire:{color:'#5d6468', roughness:.78, metalness:.20},
  fenceShoe:{color:'#6e7170', roughness:.78, metalness:.18},
  stratBed:{color:'#897663',roughness:1,texture:'earth'},
  stratGravel:{color:'#a59a86',roughness:1,texture:'gravel'},
  stratSilt:{color:'#b8a78d',roughness:1,texture:'earth'},
  stratClay:{color:'#9c8872',roughness:1,texture:'earth'},
  stratMixed:{color:'#988b7a',roughness:1,texture:'rubble'},
  stratSlab:{color:'#b3ab9e',roughness:.99,texture:'limestone'},
  podiumBinder:{color:'#a79d8d',roughness:.99,texture:'concrete'},
  podiumBroken:{color:'#8d8170',roughness:1,texture:'rubble'},
  podiumFooting:{color:'#a29785',roughness:1,texture:'rubble'},
  glass:{color:'#b8d5d5', roughness:.12, metalness:.08, opacity:.14},
  dark:{color:'#393c35', roughness:1},
  label:{color:'#dbd1b6', roughness:.92},
  hypothesis:{color:'#7bb8b9', roughness:.8, opacity:.34},
  water:{color:'#7eaaa7', roughness:.22, metalness:.08, opacity:.48}
};

function makeTexture(kind) {
  if (typeof document === 'undefined') {
    const t = new THREE.DataTexture(new Uint8Array([222,219,209,255]),1,1);
    t.needsUpdate = true; t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = kind === 'wood' ? '#d7c4a8' : '#e1dcd1'; ctx.fillRect(0,0,256,256);
  if (kind === 'wood') {
    for (let i=0;i<100;i++) {
      ctx.beginPath(); ctx.moveTo(i*2.7,0);
      for (let y=0;y<=256;y+=8) ctx.lineTo(i*2.7+Math.sin(y*.032+i*.76)*1.6,y);
      ctx.strokeStyle = 'rgba(62,40,21,'+(.035+noise(i)*.19)+')'; ctx.lineWidth=.3+noise(i+20)*.9; ctx.stroke();
    }
  }
  for (let i=0;i<7000;i++) {
    const n=noise(i+9), light=i%3===0;
    ctx.fillStyle=(light?'rgba(255,251,235,':'rgba(50,43,28,')+(.015+n*(kind==='limestone'?.09:.13))+')';
    const r=(kind==='gravel'||kind==='rubble'?1.1:kind==='sand'?.35:.6)+noise(i+21)*1.45;
    ctx.fillRect(noise(i)*256,noise(i+411)*256,r,r*.73);
  }
  if (kind==='limestone') for(let i=0;i<24;i++) {
    ctx.beginPath(); const x=noise(i+7)*256,y=noise(i+80)*256;ctx.moveTo(x,y);ctx.lineTo(x+7+noise(i)*18,y-3+noise(i+1)*7);
    ctx.strokeStyle='rgba(65,62,47,.09)';ctx.lineWidth=.45;ctx.stroke();
  }
  if(kind==='rubble'||kind==='gravel') for(let i=0;i<180;i++) {
    const x=noise(i+1)*256,y=noise(i+6)*256,r=1+noise(i+10)*5;
    ctx.beginPath();ctx.ellipse(x,y,r,r*.7,noise(i)*PI,0,PI*2);ctx.fillStyle=i%2?'rgba(250,242,220,.15)':'rgba(62,55,40,.11)';ctx.fill();
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}

class Batch {
  constructor() { this.parts=new Map(); const g=new THREE.BoxGeometry(1,1,1); this.cube=g.toNonIndexed();g.dispose(); }
  geom(key,geometry,matrix=IDENTITY,tint=1) {
    const g=geometry.index?geometry.toNonIndexed():geometry;if(!g.attributes.normal)g.computeVertexNormals();
    let a=this.parts.get(key);if(!a){a={p:[],n:[],u:[],c:[]};this.parts.set(key,a);}
    const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(matrix),kind=key.split('|')[2],scale=kind==='wood'||kind==='woodDark'?2.2:kind==='limestone'?1.7:3.0;
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(matrix);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();
      a.p.push(v.x,v.y,v.z);a.n.push(nv.x,nv.y,nv.z);
      const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z);
      a.u.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale,(ay>ax&&ay>az?v.z:v.y)/scale);a.c.push(tint,tint,tint);
    }
    if(g!==geometry)g.dispose();
  }
  box(key,x,y,z,w,h,d,yaw=0,tint=1) {
    if(w<=0||h<=0||d<=0)return;
    this.geom(key,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);
  }
  raw(key,points,tint=1) {if(!points.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.computeVertexNormals();this.geom(key,g,IDENTITY,tint);g.dispose();}
  cylinder(key,p,rt,rb,h,n=12,tint=1) {const g=new THREE.CylinderGeometry(rt,rb,h,n);this.geom(key,g,new THREE.Matrix4().makeTranslation(...p),tint);g.dispose();}
  beam(key,a,b,r=.025,n=6) {const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p);if(v.length()<.001)return;const g=new THREE.CylinderGeometry(r,r,v.length(),n);this.geom(key,g,new THREE.Matrix4().compose(p.add(q).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1)));g.dispose();}
  finish(group,resources,textures) {
    for(const[key,a]of this.parts) {
      const[component,period,kind]=key.split('|'),def=MATERIALS[kind];
      const mat=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map:def.texture?textures[def.texture]:null,vertexColors:true,side:THREE.DoubleSide,transparent:def.opacity!==undefined,opacity:def.opacity??1,depthWrite:def.opacity===undefined});
      if(def.texture){mat.bumpMap=textures[def.texture];mat.bumpScale=kind==='limestone'?.025:kind==='rubble'?.032:.012;}
      const g=new THREE.BufferGeometry();for(const[name,values,size]of[['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));g.computeBoundingBox();g.computeBoundingSphere();
      const mesh=new THREE.Mesh(g,mat);mesh.name='Circo · '+component+' · '+kind;mesh.castShadow=!['glass','hypothesis','water'].includes(kind);mesh.receiveShadow=true;
      mesh.userData={circoFabric:true,component,period,materialKind:kind,publicWalkingSurface:component==='arena'&&kind==='sand'||component==='trazado'&&kind==='earth',baseColor:mat.color.clone(),baseMap:mat.map,baseBumpMap:mat.bumpMap,baseOpacity:mat.opacity};
      group.add(mesh);resources.materials.push(mat);resources.geometries.push(g);
    }
    this.cube.dispose();
  }
}

function frame(x,z,yaw=0) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {x,z,yaw,p:(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c],world:(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c}),box:(b,k,u,y,v,w,h,d,angle=0,tint=1)=>b.box(k,x+u*c+v*s,y,z-u*s+v*c,w,h,d,yaw+angle,tint)};
}
const key=(component,period='fabrica')=>kind=>[component,period,kind].join('|');
const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
const rect=(f,x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].map(p=>f.world(...p));
function clean(points,project) {const a=points.map(p=>Array.isArray(p)?project(...p):p);if(a.length>2&&Math.hypot(a[0].x-a.at(-1).x,a[0].z-a.at(-1).z)<.03)a.pop();return a;}
function flat(b,k,poly,y,tint=1,holes=[]) {
  const triangles=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p.x,-p.z)),holes.map(h=>h.map(p=>new THREE.Vector2(p.x,-p.z)))),all=[...poly,...holes.flat()],v=[];
  for(const t of triangles)v.push(...t.flatMap(i=>[all[i].x,y,all[i].z]));b.raw(k,v,tint);
}
function slab(b,k,poly,top,depth=.2,tint=1) {flat(b,k,poly,top,tint);const v=[];for(let i=0;i<poly.length;i++){const a=poly[i],c=poly[(i+1)%poly.length];quad(v,[a.x,top,a.z],[c.x,top,c.z],[c.x,top-depth,c.z],[a.x,top-depth,a.z]);}b.raw(k,v,tint*.96);}
function wall(b,k,a,c,base,top,width=.3,tint=1) {const dx=c.x-a.x,dz=c.z-a.z;b.box(k,(a.x+c.x)/2,(base+top)/2,(a.z+c.z)/2,Math.hypot(dx,dz),top-base,width,-Math.atan2(dz,dx),tint);}
function inside(p,poly) {let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)yes=!yes;}return yes;}
function block(b,k,f,x,y,z,w,h,d,seed=0,rotation=0,rough=.025,tone=1) {
  const c=Math.cos(rotation),s=Math.sin(rotation),cut=Math.min(.07,Math.min(w,d)*.16),outline=[[-w/2+cut,-d/2],[w/2-cut*.7,-d/2],[w/2,-d/2+cut],[w/2,d/2-cut*.8],[w/2-cut,d/2],[-w/2+cut*.8,d/2],[-w/2,d/2-cut],[-w/2,-d/2+cut]],p=[];
  const at=(q,yy)=>f.p(x+q[0]*c+q[1]*s,yy,z-q[0]*s+q[1]*c),bottom=outline.map(q=>at(q,y)),top=outline.map((q,i)=>at(q,y+h-noise(seed+i)*rough));
  for(let i=1;i<top.length-1;i++)p.push(...top[0],...top[i],...top[i+1]);for(let i=0;i<top.length;i++)quad(p,bottom[i],bottom[(i+1)%top.length],top[(i+1)%top.length],top[i]);b.raw(k,p,(.89+noise(seed)*.18)*tone);
}
function pebble(b,k,p,r,seed=0) {const g=new THREE.IcosahedronGeometry(1,0);g.scale(r[0],r[1],r[2]);g.rotateY(noise(seed)*PI);b.geom(k,g,new THREE.Matrix4().makeTranslation(...p),.86+noise(seed+8)*.23);g.dispose();}
function rubbleWall(b,K,f,a,c,y,height,width=.6,seed=0,footing=true) {
  const dx=c[0]-a[0],dz=c[1]-a[1],length=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx),p=f.world((a[0]+c[0])/2,(a[1]+c[1])/2),wf=frame(p.x,p.z,f.yaw+angle),rows=Math.max(2,Math.ceil(height/.24)),n=Math.ceil(length/.55);
  wf.box(b,K('mortar'),0,y+height*.43,0,length,height*.86,width*.86);
  if(footing) {
    const points=[],at=(x,yy,z)=>wf.p(x,yy,z),lower=.50,upper=width/2;
    quad(points,at(-length/2,y-.28,-lower),at(length/2,y-.28,-lower),at(length/2,y+.12,-upper),at(-length/2,y+.12,-upper));
    quad(points,at(length/2,y-.28,lower),at(-length/2,y-.28,lower),at(-length/2,y+.12,upper),at(length/2,y+.12,upper));b.raw(K('mortar'),points,.94);
    for(let i=0;i<Math.ceil(length/.24);i++)for(const side of[-1,1])pebble(b,K('cobble'),wf.p(-length/2+(i+.5)*length/Math.ceil(length/.24),y-.03+noise(seed+i)*.09,side*.39),[.12,.10,.11],seed+i);
  }
  for(let row=0;row<rows;row++)for(let i=0;i<n;i++) {
    const h=height/rows*(.84+noise(seed+row*37+i)*.17),x=-length/2+(i+.5)*length/n;
    block(b,K('rubble'),wf,x,y+row*height/rows,0,length/n-.025,h,width*(.91+noise(seed+11+i)*.06),seed+row*53+i,0,.045);
  }
}
function podiumCore(b,K,f,row,y,seed){
 // Formed Roman opus caementicium, not evenly course-laid ashlar. The
 // report distinguishes a continuous core from the battered foundation
 // of river cobbles, gravel and mortar. Only the visible cut is indicated.
 const [a,c]=[row.a,row.b],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),p=f.world((a[0]+c[0])/2,(a[1]+c[1])/2);
 const wf=frame(p.x,p.z,f.yaw-Math.atan2(dz,dx)),n=Math.max(9,Math.ceil(L/.45)),W=row.width*.5;
 const at=(i,h,t)=>wf.p(-L/2+L*i/n,y+h,t);
 const top=i=>row.height-(.020+noise(seed+i)*.047);
 const zc=(i,s)=>s*(W-.018+noise(seed+i*11+23)*.014);
 for(let i=0;i<n;i++){
  const j=i+1,v=[];
  for(const s of [-1,1]){
   const t=zc(i,s),tt=zc(j,s);
   const p=[at(i,0,t),at(j,0,tt),at(j,top(j),tt),at(i,top(i),t)];
   quad(v,...(s===1?p:[...p].reverse()));
   const base=[at(i,-.31,s*.46),at(j,-.31,s*.46),at(j,.083,s*(W-.02)),at(i,.083,s*(W-.02))],p2=[];
   quad(p2,...(s===1?base:[...base].reverse()));
   b.raw(K('podiumFooting'),p2,.91+noise(seed+i*17)*.13);
  }
  quad(v,at(i,top(i),zc(i,-1)),at(i,top(i),zc(i,1)),at(j,top(j),zc(j,1)),at(j,top(j),zc(j,-1)));
  if(i===0)quad(v,at(i,0,zc(i,-1)),at(i,0,zc(i,1)),at(i,top(i),zc(i,1)),at(i,top(i),zc(i,-1)));
  if(j===n)quad(v,at(j,0,zc(j,1)),at(j,0,zc(j,-1)),at(j,top(j),zc(j,-1)),at(j,top(j),zc(j,1)));
  b.raw(K('podiumBinder'),v,.94+noise(seed+i*18)*.12);
  for(const side of [-1,1]){
   const u=-L/2+L*(i+.48)/n;
   // Rounded particles only in the battered footing; weathered broken
   // faces of the core get smaller inclusions at varied heights.
   for(let j=0;j<4;j++){
    const s=seed+i*41+j*16,hh=-.25+noise(s+5)*.24,r=.031+noise(s+8)*.047;
    const v=side*(W+.018+(1-(hh+.31)/.393)*.128);
    pebble(b,K('cobble'),wf.p(u+(noise(s+7)-.5)*.25,y+hh,v),[r,.58*r,.61*r],s);
   }
   for(let j=0;j<3;j++){
    const s=seed+i*62+j*13+719,hh=.14+noise(s+5)*(row.height-.26),r=.017+noise(s+2)*.037;
    pebble(b,K('podiumBroken'),wf.p(u+(noise(s+9)-.5)*.29,y+hh,side*(W-.010)),[r,.58*r,.21*r],s);
   }
  }
 }
}
function glassRail(b,K,a,c,y,height=1.04) {
  const length=Math.hypot(c.x-a.x,c.z-a.z),f=frame((a.x+c.x)/2,(a.z+c.z)/2,-Math.atan2(c.z-a.z,c.x-a.x)),n=Math.max(1,Math.ceil(length/1.45));
  f.box(b,K('steel'),0,y+height,0,length,.033,.042);
  for(let i=0;i<=n;i++){f.box(b,K('steel'),-length/2+i*length/n,y+height/2,0,.037,height,.047);f.box(b,K('steel'),-length/2+i*length/n,y+.04,0,.13,.08,.13);}
  for(let i=0;i<n;i++)f.box(b,K('glass'),-length/2+(i+.5)*length/n,y+height*.50,0,length/n-.065,height-.15,.018);
}
function meshFence(b,K,a,c,y,height=1.72) {
  const length=Math.hypot(c.x-a.x,c.z-a.z);
  if(length<.12)return;
  const f=frame((a.x+c.x)/2,(a.z+c.z)/2,-Math.atan2(c.z-a.z,c.x-a.x)),n=Math.max(1,Math.ceil(length/1.82)),bay=length/n;
  // Roll-out of individual blue frames with finer neutral wire infill.
  // Existing enclosure coordinates and height remain the design datum.
  for(let i=0;i<n;i++){
    const u=-length/2+(i+.5)*bay,gap=Math.min(.045,bay*.11),w=bay-gap;
    const border=Math.min(.039,w*.18),limit=Math.max(.025,w/2-border),t=.034,y0=y+.052,y1=y+height-.022;
    for(const s of [-1,1]){
      const x=u+s*(w/2-border/2);f.box(b,K('fenceBlue'),x,y+(height+.015)/2,0,border,height-.015,t);
      f.box(b,K('fenceShoe'),x,y+.035,0,Math.min(.10,w*.25),.036,.075);
    }
    for(const h of [y0,y1])f.box(b,K('fenceBlue'),u,h,0,w,.031,t);
    const det=[];
    const wires=Math.max(2,Math.ceil(limit*2/.079));
    for(let i=1;i<wires;i++){
      const x=u-limit+2*limit*i/wires;
      // Welded infill is two narrow strips, not dozens of solid blue bars.
      quad(det,f.p(x-.00225,y0,.0),f.p(x+.00225,y0,.0),f.p(x+.00225,y1,.0),f.p(x-.00225,y1,.0));
      quad(det,f.p(x,y0,-.002),f.p(x,y0,.002),f.p(x,y1,.002),f.p(x,y1,-.002));
    }
    const rows=Math.max(2,Math.round((y1-y0)/.248));
    for(let i=1;i<rows;i++){
      const h=y0+(y1-y0)*i/rows;
      quad(det,f.p(u-limit,h-.002,.001),f.p(u+limit,h-.002,.001),f.p(u+limit,h+.002,.001),f.p(u-limit,h+.002,.001));
      quad(det,f.p(u-limit,h,-.0017),f.p(u+limit,h,-.0017),f.p(u+limit,h,.0017),f.p(u-limit,h,.0017));
    }
    b.raw(K('fenceWire'),det,.93+noise(i+290)*.14);
    if(i>0)for(const h of [y+.33,y+height-.29])f.box(b,K('fenceShoe'),u-bay/2,h,0,gap+.036,.038,.03);
  }
}
function stadium(f,left,arc,radius,segments=48,depth=radius) {const p=[f.world(left,-radius),f.world(arc,-radius)];for(let i=1;i<=segments;i++){const a=-PI/2+i*PI/segments;p.push(f.world(arc+Math.cos(a)*depth,Math.sin(a)*radius));}p.push(f.world(left,radius));return p;}
function arcWall(b,K,f,arc,radius,y,h,width,start=-PI/2,end=PI/2,n=40,depth=radius) {for(let i=0;i<n;i++){const a=start+(end-start)*i/n,c=start+(end-start)*(i+1)/n;wall(b,K,f.world(arc+Math.cos(a)*depth,Math.sin(a)*radius),f.world(arc+Math.cos(c)*depth,Math.sin(c)*radius),y,y+h,width,.95+noise(i)*.09);}}
function boundsFrom(poly,bottom,top) {return new THREE.Box3().setFromPoints(poly.flatMap(p=>[new THREE.Vector3(p.x,bottom,p.z),new THREE.Vector3(p.x,top,p.z)]));}

export function createCirco({record,project=projectDefault,heightAt=()=>30,visitData={},contextData={}}={}) {
  const registration=contextData.registration||{},coordinate=registration.modelCoordinate||registration.coordinate||registration.anchor||record?.coordinate||[-.275518,39.681049];
  const origin=project(...coordinate),yaw=registration.modelYaw??registration.yawRadians??registration.yaw??-.307,surface=heightAt(origin.x,origin.z),base=surface-(registration.baseDepthM??registration.baseDepth??2.25),deckY=base+.48,f=frame(origin.x,origin.z,yaw),cs=Math.cos(yaw),sn=Math.sin(yaw),rotate=o=>[o[0]*cs+o[2]*sn,o[1],-o[0]*sn+o[2]*cs];
  const local=p=>({x:(p.x-origin.x)*cs-(p.z-origin.z)*sn,z:(p.x-origin.x)*sn+(p.z-origin.z)*cs});
  const resources={materials:[],geometries:[],textures:[]},textures={};for(const type of new Set(Object.values(MATERIALS).map(q=>q.texture).filter(Boolean))){textures[type]=makeTexture(type);resources.textures.push(textures[type]);}
  const group=new THREE.Group(),remains=new THREE.Group(),reconstruction=new THREE.Group(),hypotheses=new THREE.Group(),modern=new THREE.Group(),retention=new THREE.Group(),protection=new THREE.Group(),sectionEvidence=new THREE.Group();
  group.name='Circo romano · puerta, recinto y trazado';remains.name='Circo · restos conservados';reconstruction.name='Circo · lectura histórica del edificio';hypotheses.name='Circo · restituciones opcionales';modern.name='Circo · acondicionamiento contemporáneo';retention.name='Circo · contención actual';protection.name='Circo · tarima y protección';sectionEvidence.name='Circo · lectura de estratos';group.add(remains,reconstruction,hypotheses,modern,sectionEvidence);modern.add(retention,protection);
  const a=new Batch(),r=new Batch(),h=new Batch(),m=new Batch(),ret=new Batch(),sec=new Batch();
  const fallbackLocal=[[-8.288,-4.286],[-8.253,2.885],[-1.810,2.851],[-1.806,3.714],[7.328,3.668],[7.289,-4.366]],outline=contextData.coreOutline?clean(contextData.coreOutline,project):fallbackLocal.map(p=>f.world(...p));
  const gatePosition=registration.gateCenterLocalXZ||registration.gateLocal||[-4.25,1.3],gx=gatePosition[0],gz=gatePosition[1],gateWidth=6.21,gateDepth=2.07,gateHeight=4.10,openingX=gx-.11,openingWidth=1.20,thresholdY=base+.25,openingTop=thresholdY+2.20;

  // Excavated ground is bounded by the actual irregular urban enclosure.
  slab(a,key('recinto','excavacion')('earth'),outline,base-.17,.34);
  flat(a,key('recinto','excavacion')('sand'),outline,base-.045,.98);
  const gateBounds=rect(f,gx,gz,gateWidth,gateDepth);

  // Quarried limestone courses. Left and right bonds intentionally differ,
  // matching the recorded construction asymmetry, not a regular modern grid.
  const sides=[{x0:gx-gateWidth/2,x1:openingX-openingWidth/2,levels:[.03,.47,.89,1.34,1.79,2.25,2.45],seed:83},{x0:openingX+openingWidth/2,x1:gx+gateWidth/2,levels:[.02,.57,1.03,1.46,1.91,2.45],seed:211}];
  function stoneCourse(x0,x1,bottom,top,seed,component='puerta',depth=gateDepth,z=gz) {
    const length=x1-x0,n=Math.max(1,Math.round(length/(.83+noise(seed)*.30))),weights=Array.from({length:n},(_,i)=>.7+noise(seed+i)*.65),sum=weights.reduce((s,n)=>s+n,0);let x=x0;
    for(let i=0;i<n;i++){
      const width=length*weights[i]/sum,q=seed+i,patina=noise(q+707),t=bottom<1.38?.62:.20;
      const mat=patina<t?'gateStained':patina>.81?'gateWorn':'gateLimestone';
      // Subtle variations in joints and the exposed arrises are local to
      // the gate; the excavated walls retain their original meshes.
      const recess=.013+noise(q+79)*.021,beaten=.018+noise(q+94)*.025;
      block(a,key(component)(mat),f,x+width/2,base+bottom,z+(noise(q+43)-.5)*.052,width-recess,top-bottom-.017,
        depth+(noise(q+40)-.5)*.081,q,0,beaten,.95+noise(q+16)*.08);
      x+=width;
    }
  }
  for(const q of sides)for(let i=0;i<q.levels.length-1;i++)stoneCourse(q.x0,q.x1,q.levels[i],q.levels[i+1],q.seed+i*23);
  // A real rectangular passage remains open through the full 2.07 m depth.
  // The broad lower lintel and irregular adjoining blocks are not an arch.
  stoneCourse(gx-gateWidth/2,openingX-.84,2.45,2.88,310,'vano');
  block(a,key('vano')('gateLimestone'),f,openingX,openingTop,gz,1.69,.415,gateDepth+.05,378,0,.012);
  stoneCourse(openingX+.86,gx+gateWidth/2,2.45,2.88,347,'vano');
  stoneCourse(gx-gateWidth/2,gx+gateWidth/2,2.88,3.28,401);
  stoneCourse(gx-gateWidth/2+.05,gx+gateWidth/2,3.28,3.64,456,'coronacion');
  // The two visible terminal stones are separate, unequal remnants. Thin
  // rebates and the projecting ledge are modelled in limestone, not with
  // a mirroring of the wider remnant. The photo does not supply a survey
  // of the profile or its phase, so the existing total height is retained.
  function remate(u,wid,low,top,seed){
    const thickness=top-low;
    const rings=[[0,1.10],[.15,1.16],[.27,1.13],[.38,1.03],[.52,.99],[.62,1.03],[.84,1.015],[1,1.00]];
    const v=[],W=wid*.5,d=gateDepth*.5;
    const at=(s,t,h)=>f.p(u+s*W,base+low+h*thickness,gz+t*d);
    for(let i=1;i<rings.length;i++){
     const [a0,b0]=rings[i-1],[a1,b1]=rings[i];
     const l0=at(-1,-b0,a0),r0=at(1,-b0,a0),l1=at(-1,-b1,a1),r1=at(1,-b1,a1);
     const lb0=at(-1,.98,a0),rb0=at(1,.98,a0),lb1=at(-1,.98,a1),rb1=at(1,.98,a1);
     quad(v,r0,l0,l1,r1);quad(v,lb0,rb0,rb1,lb1);
     quad(v,l0,lb0,lb1,l1);quad(v,rb0,r0,r1,rb1);
    }
    const p0=at(-1,-1,1),p1=at(-1,.98,1),p2=at(1,.98,1),p3=at(1,-1,1);quad(v,p0,p1,p2,p3);
    a.raw(key('coronacion')('gateCornice'),v,.92+noise(seed)*.13);
    // Recessed bed joint stops short of the broken corners.
    f.box(a,key('coronacion')('gateWorn'),u,base+low+thickness*.63,gz-d*1.03,wid-.07,.012,.013);
  }
  remate(gx-2.18,1.67,3.55,4.10,529);
  remate(gx+2.46,1.05,3.53,3.99,553);
  // Projecting ledge fragments are interrupted through the centre.
  for(const[x,w,yy,depth]of[[gx-2.10,1.85,3.19,2.31],[gx+2.35,1.06,3.34,2.20]])
    block(a,key('coronacion')('gateStained'),f,x,base+yy,gz-.08,w,.14,depth,600+Math.round(yy*20),0,.025);
  // White limestone floor slabs through the gate. The documented pivot socket
  // belongs to the separate podium threshold below, not to this opening.
  // Wheel ruts belong to the lost eastern triumphal access, a different gate.
  block(a,key('umbral')('limestone'),f,openingX,base+.02,gz,1.16,.23,gateDepth+.13,721,0,.018);
  for(let i=0;i<3;i++)block(a,key('umbral')('limestoneWarm'),f,openingX,base+.03,gz-gateDepth/2-.35-i*.43,1.15,.13,.40,751+i,0,.025);

  // Excavation: perimeter wall, interrupted inner wall, a filled department
  // interpreted as tribunal support, and the BOX of the stair (no Roman steps).
  const podiumZ=gz-3.60,passLeft=openingX-.60,passRight=openingX+.60,tribuneX0=passRight+.14,tribuneX1=tribuneX0+4.00,tribuneZ0=podiumZ+.30,tribuneZ1=gz-gateDepth/2;
  const wallSegments=[
    {id:'muros',a:[-7.78,podiumZ],b:[passLeft,podiumZ],height:1.04,width:.60},
    {id:'muros',a:[passRight,podiumZ],b:[tribuneX1+.30,podiumZ],height:1.28,width:.60},
    {id:'tribuna',a:[tribuneX1+.30,podiumZ],b:[tribuneX1+.30,gz],height:1.02,width:.60},
    {id:'tribuna',a:[gx+gateWidth/2,gz],b:[tribuneX1+.30,gz],height:.86,width:.58},
    {id:'tribuna',a:[tribuneX0-.18,podiumZ+.35],b:[tribuneX0-.18,gz-gateDepth/2],height:.91,width:.34},
    {id:'muros',a:[tribuneX1+.56,gz],b:[6.65,gz],height:.58,width:.63},
    {id:'fases',a:[4.40,gz-.1],b:[4.40,-1.25],height:.44,width:.43},
    {id:'fases',a:[4.40,-1.25],b:[6.48,-1.25],height:.35,width:.43}
  ];
  for(let i=0;i<wallSegments.length;i++){
    const w=wallSegments[i],K=key(w.id,'excavacion');
    if(i<2)podiumCore(a,K,f,w,base+.03,900+i*71);
    else rubbleWall(a,K,f,w.a,w.b,base+.03,w.height,w.width,900+i*71,w.id!=='fases');
  }
  const tribunePoly=rect(f,(tribuneX0+tribuneX1)/2,(tribuneZ0+tribuneZ1)/2,tribuneX1-tribuneX0,tribuneZ1-tribuneZ0);
  slab(a,key('tribuna','excavacion')('earth'),tribunePoly,base+.89,.92,.93);
  for(let i=0;i<18;i++)pebble(a,key('tribuna','excavacion')('rubble'),f.p(tribuneX0+.2+noise(i+20)*(tribuneX1-tribuneX0-.4),base+.91,tribuneZ0+.14+noise(i+23)*(tribuneZ1-tribuneZ0-.3)),[.07+noise(i)*.06,.04,.07],1400+i);
  const stairBox={x:tribuneX1+1.21,z:-.18,w:1.18,d:2.12};
  for(const x of[stairBox.x-stairBox.w/2,stairBox.x+stairBox.w/2])rubbleWall(a,key('escaleras','excavacion'),f,[x,stairBox.z-stairBox.d/2],[x,stairBox.z+stairBox.d/2],base+.025,.43,.27,1800+Math.round(x*30),false);
  rubbleWall(a,key('escaleras','excavacion'),f,[stairBox.x-stairBox.w/2,stairBox.z-stairBox.d/2],[stairBox.x+stairBox.w/2,stairBox.z-stairBox.d/2],base+.025,.40,.27,1860,false);
  // The second passage turns west; its one-metre width is recorded.
  slab(a,key('interior','excavacion')('sand'),rect(f,openingX-.70,podiumZ+.64,2.25,1.00),base+.035,.08);
  block(a,key('umbral')('limestone'),f,openingX,base+.05,podiumZ,1.18,.20,.63,1920);
  a.cylinder(key('umbral')('dark'),f.p(openingX+.41,base+.255,podiumZ-.18),.06,.06,.008,14);
  // UC 211, observed during excavation, not open to the public today.
  // ARSE 51 p.112 (fig.6): 1.10 x .80 m exposed; dolomitic limestone .20 m
  // thick, laid on cobble-rich clay UE 210 and continuing under the profile.
  const oldPaving={x:5.73,z:-2.18,w:1.10,d:.80};
  const pavementK=key('estratos','excavacion'),pavementTop=base+.097,pavementUnder=pavementTop-.20;
  const slabs=[
   [[-.54,-.055],[-.50,-.34],[-.28,-.40],[-.12,-.38],[-.05,-.265],[-.105,-.145],[-.02,-.085],[-.08,-.035],[-.32,-.035]],
   [[-.056,-.39],[.27,-.395],[.47,-.35],[.53,-.195],[.42,-.141],[.20,-.163],[.09,-.119],[-.028,-.149],[-.082,-.263]],
   [[-.539,.10],[-.48,-.012],[-.22,-.010],[-.091,.055],[-.137,.20],[-.082,.302],[-.23,.389],[-.50,.364]],
   [[-.065,.031],[.12,-.093],[.356,-.114],[.524,-.092],[.55,.098],[.47,.347],[.29,.403],[.191,.32],[.169,.146],[.068,.15]],
  ];
  const qp=(u,v)=>f.world(oldPaving.x+u,oldPaving.z+v);
  const slabOutline=[[-.55,-.39],[.36,-.40],[.55,-.28],[.55,.30],[.38,.40],[-.43,.40],[-.55,.28]];
  slab(sec,pavementK('stratBed'),slabOutline.map(p=>qp(...p)),pavementUnder,.116);
  // The cut shows the real thickness geometrically, but most edges remain
  // bedded in sediment instead of standing as disconnected 20 cm blocks.
  const exposedBed=pavementTop-.030;
  slab(sec,pavementK('stratClay'),slabOutline.map(p=>qp(...p)),exposedBed,.17,.98);

  for(const [i,p] of slabs.entries()){
    const poly=p.map(v=>qp(...v)),yy=pavementTop-(i%3)*.008;
    flat(sec,pavementK('stratSlab'),poly,yy,.94+noise(i+90)*.18);
    const v=[];
    for(let j=0;j<poly.length;j++){const a=poly[j],c=poly[(j+1)%poly.length];
      quad(v,[a.x,yy,a.z],[c.x,yy,c.z],[c.x,pavementUnder,c.z],[a.x,pavementUnder,a.z]);
    }
    sec.raw(pavementK('stratSlab'),v,.86+noise(i+132)*.11);
  }
  const inPlate=(u,v)=>slabs.some(poly=>inside({x:u,z:v},poly.map(([x,z])=>({x,z}))));
  for(let i=0;i<84;i++){
   const u=(noise(i+910)-.5)*1.12,v=(noise(i+1224)-.5)*.81;
   if(inPlate(u,v)||!inside({x:u,z:v},slabOutline.map(([x,z])=>({x,z}))))continue;
   const q=qp(u,v),r=.018+noise(i+2051)*.025;
   pebble(sec,pavementK(i%3?'stratGravel':'cobble'),[q.x,exposedBed+r*.42,q.z],[r,.014+noise(i+71)*.016,r*.72],i+2050);
  }
  for(let i=0;i<38;i++){const x=-7.6+noise(i+18)*14.1,z=-2.8+noise(i+71)*5.6;if(!inside(f.world(x,z),outline)||Math.abs(x-openingX)<.8||inside(f.world(x,z),gateBounds)||inside(f.world(x,z),tribunePoly)||Math.abs(x-stairBox.x)<.95)continue;pebble(a,key('recinto','excavacion')('cobble'),f.p(x,base+.025,z),[.04+noise(i)*.10,.035,.04+noise(i+5)*.08],2200+i);}

  // Current enclosure: pale retaining concrete, blue permeable fence, timber
  // visitor deck, glass panels and a contemporary stair on its west end.
  const localOutline=outline.map(local);
  for(let i=0;i<outline.length;i++){
    const p=outline[i],q=outline[(i+1)%outline.length],south=(localOutline[i].z+localOutline[(i+1)%outline.length].z)/2>2.5;
    wall(ret,key('contencion','contemporanea')('concrete'),p,q,base-.20,surface-.08,.30,south?.94:1);
    wall(ret,key('contencion','contemporanea')('coping'),p,q,surface-.08,surface+.06,.36);
    // No rail is invented along the west party wall; entry is at its north end.
    if(i!==0)meshFence(m,key('cerramiento','contemporanea'),p,q,surface+.07,1.72);
  }
  const deck={x:.80,z:-3.58,w:11.8,d:1.12};
  const deckPoly=rect(f,deck.x,deck.z,deck.w,deck.d);slab(m,key('pasarela','contemporanea')('woodDark'),deckPoly,deckY-.075,.11);
  for(let i=0;i<Math.ceil(deck.w/.17);i++){const xx=deck.x-deck.w/2+(i+.5)*deck.w/Math.ceil(deck.w/.17);f.box(m,key('pasarela','contemporanea')('wood'),xx,deckY-.025,deck.z,deck.w/Math.ceil(deck.w/.17)-.011,.055,deck.d,0,.87+noise(i+20)*.20);}
  for(let x=-4.8;x<6.6;x+=1.8)for(const z of[deck.z-.40,deck.z+.40])f.box(m,key('pasarela','contemporanea')('steel'),x,(base+deckY)/2,z,.045,deckY-base,.055);
  glassRail(m,key('pasarela','contemporanea'),f.world(-5.10,deck.z+.57),f.world(6.70,deck.z+.57),deckY);
  glassRail(m,key('pasarela','contemporanea'),f.world(6.70,deck.z-.53),f.world(6.70,deck.z+.57),deckY);
  const stair={x0:-5.12,x1:-7.66,z:deck.z,width:1.02,steps:10},rise=(surface-deckY)/stair.steps,run=(stair.x0-stair.x1)/stair.steps;
  for(let i=0;i<stair.steps;i++){const x=stair.x0-(i+.5)*run,top=deckY+(i+1)*rise;f.box(m,key('acceso','contemporanea')('wood'),x,top-.033,stair.z,run-.012,.066,stair.width,0,.90+noise(i)*.14);}
  for(const z of[stair.z-stair.width/2,stair.z+stair.width/2]){
    m.beam(key('acceso','contemporanea')('steel'),f.p(stair.x0,deckY-.10,z),f.p(stair.x1,surface-.10,z),.045,8);
    m.beam(key('acceso','contemporanea')('steel'),f.p(stair.x0,deckY+1.00,z),f.p(stair.x1,surface+1.00,z),.025,8);
    for(let i=0;i<=5;i++){const t=i/5,x=stair.x0+(stair.x1-stair.x0)*t,y=deckY+(surface-deckY)*t;f.box(m,key('acceso','contemporanea')('steel'),x,y+.48,z,.034,1.04,.034);}
  }
  for(const x of[-3.7,4.8]){f.box(m,key('pasarela','contemporanea')('steel'),x,deckY+.53,deck.z+.39,.035,1.06,.035);f.box(m,key('pasarela','contemporanea')('label'),x,deckY+1.06,deck.z+.39,.52,.25,.028);}

  // Fig.7 and the text distinguish alluvial packages with varying clast
  // size. This profile is interpretive, not a transfer of the survey to
  // this same position or a recreation of the present protected deposit.
  const profileX=7.105,profileZ=.06,profileLength=5.15;
  const levels=[-.16,.23,.70,1.10,1.68,2.16],fabrics=['stratGravel','stratClay','stratSilt','stratMixed','stratClay'];
  const border=(row,t)=>{
   if(row===0||row===levels.length-1)return levels[row];
   const wiggle=Math.sin(t*7.6+row*.88)*.051+Math.sin(t*15.3-row*.7)*.021;
   const lens=row===2?-.11*Math.exp(-((t-.62)**2)/.051):row===4?.037*Math.sin(t*4.3):.0;
   return levels[row]+wiggle+lens;
  };
  const n=51,sectionK=key('estratos','excavacion'),p=(t,y,v)=>f.p(profileX+v,base+y,profileZ+(t-.5)*profileLength);
  for(let row=0;row<fabrics.length;row++)for(let i=0;i<n;i++){
   const l=i/n,r=(i+1)/n,lo0=border(row,l),lo1=border(row,r),hi0=border(row+1,l),hi1=border(row+1,r);
   const surf=[];
   quad(surf,p(l,lo0,-.064),p(r,lo1,-.064),p(r,hi1,-.064),p(l,hi0,-.064));
   quad(surf,p(r,lo1,.061),p(l,lo0,.061),p(l,hi0,.061),p(r,hi1,.061));
   if(row===fabrics.length-1)quad(surf,p(l,hi0,-.064),p(r,hi1,-.064),p(r,hi1,.061),p(l,hi0,.061));
   if(i===0)quad(surf,p(l,lo0,.061),p(l,lo0,-.064),p(l,hi0,-.064),p(l,hi0,.061));
   if(i===n-1)quad(surf,p(r,lo1,-.064),p(r,lo1,.061),p(r,hi1,.061),p(r,hi1,-.064));
   sec.raw(sectionK(fabrics[row]),surf,.91+noise(row*113+Math.floor(i/4))*.15);
  }
  for(const [band,count] of [[0,54],[1,24],[2,8],[3,40]]){
   for(let i=0;i<count;i++){
    const seed=2600+i+band*211,t=.025+noise(seed+1)*.95;
    const top=border(band+1,t),bottom=border(band,t),yy=bottom+(top-bottom)*(.16+.70*noise(seed+14));
    const r=(.018+noise(seed+82)*.042)*(band===2?.52:1);
    pebble(sec,sectionK(i%3===0?'stratBed':'cobble'),p(t,yy,-.065),[r*.49,r*.73,r*1.35],seed);
   }
  }

  // The south gate is the fixed surviving anchor. The east head and spina
  // are registered against Melchor et al. (2017), figs.16–17; the western
  // closure is an interval, not a recovered line. Local gate yaw is retained
  // for the surviving masonry even when the whole-circus axis is refined.
  const historic=contextData.historicalRegistration||{},dimensions={length:273,width:70,uncertainLength:[270,290],uncertainWidth:[68,70]},
    R=dimensions.width/2,left=-dimensions.length/2,headDepth=historic.headDepthM??22,curve=dimensions.length/2-headDepth,innerR=R-11,innerDepth=headDepth-11,
    historicYaw=historic.yawRadians??-.305,gateU=historic.gateU??55.5,hc=Math.cos(historicYaw),hs=Math.sin(historicYaw),gateWorld=f.world(gx,gz),
    centre={x:gateWorld.x-gateU*hc-R*hs,z:gateWorld.z+gateU*hs-R*hc},cf=frame(centre.x,centre.z,historicYaw),
    rotateHistoric=o=>[o[0]*hc+o[2]*hs,o[1],-o[0]*hs+o[2]*hc],groundY=base+.02,
    documentedWest=curve+headDepth-237,uncertainWest=curve+headDepth-dimensions.uncertainLength[1],uncertainEast=curve+headDepth-dimensions.uncertainLength[0];
  const circusOutline=stadium(cf,left,curve,R,48,headDepth),arenaOutline=stadium(cf,left+9,curve,innerR,48,innerDepth),historicalWindow=stadium(cf,uncertainWest-2.4,curve,R+2.4,48,headDepth+2.4);
  slab(r,key('trazado','interpretacion')('earth'),historicalWindow,groundY-.055,.28);
  flat(r,key('arena','espectaculo')('sand'),arenaOutline,groundY+.007);
  // A translucent band marks the 270–290 m working interval at the lost
  // western closure. It does not add a second surviving semicircular end.
  flat(r,key('incertidumbre','interpretacion')('hypothesis'),rect(cf,(uncertainWest+uncertainEast)/2,0,uncertainEast-uncertainWest,dimensions.width),groundY+.012);
  for(const u of[uncertainWest,uncertainEast])for(let v=-R;v<R;v+=3.8)
    cf.box(r,key('incertidumbre','interpretacion')('hypothesis'),u,groundY+.06,v,.24,.12,2.2);
  const outerK=key('graderio','espectaculo');
  for(const side of[-1,1]){
    const z=side*R,segments=side>0?[[documentedWest,gateU-gateWidth/2],[gateU+gateWidth/2,curve]]:[[documentedWest,curve]];
    for(const[x0,x1]of segments)wall(r,outerK('rubble'),cf.world(x0,z),cf.world(x1,z),groundY,groundY+1.55,.62);
    // Low foundations are defensible; a complete masonry amphitheatre is not.
    wall(r,outerK('mortar'),cf.world(documentedWest,side*(R-3.5)),cf.world(curve,side*(R-3.5)),groundY,groundY+.62,.60);
    const innerSegments=side>0?[[documentedWest,gateU-5.0],[gateU+7.3,curve]]:[[documentedWest,curve]];
    for(const[x0,x1]of innerSegments)wall(r,outerK('rubble'),cf.world(x0,side*innerR),cf.world(x1,side*innerR),groundY,groundY+1.25,.60);
    for(let x=documentedWest+3;x<curve;x+=5.4){if(side>0&&x>gateU-6&&x<gateU+8)continue;wall(r,outerK('mortar'),cf.world(x,side*(innerR+.5)),cf.world(x,side*(R-.5)),groundY,groundY+.58,.52);}
    // Completing the missing west sector is visually different from the
    // foundation alignment recoverable in the aerial photographs.
    for(let x=left;x<documentedWest;x+=3.8)
      cf.box(r,key('trazado','interpretacion')('hypothesis'),x,groundY+.12,z,2.2,.24,.35);
  }
  // The lost eastern entrance is distinct from today's south gate. Its
  // 2.84 m opening is recorded by Chabret/Bru; no missing arch is invented.
  const triumphalWidth=2.84;
  for(const[rad,depth,height,width]of[[R,headDepth,1.55,.62],[innerR,innerDepth,1.25,.60]]){
    const gap=Math.asin(triumphalWidth/2/rad);
    arcWall(r,outerK('rubble'),cf,curve,rad,groundY,height,width,-PI/2,-gap,24,depth);
    arcWall(r,outerK('rubble'),cf,curve,rad,groundY,height,width,gap,PI/2,24,depth);
  }
  for(let i=0;i<=18;i++){const angle=-PI/2+i*PI/18;if(Math.abs(Math.sin(angle)*innerR)<triumphalWidth/2+.5)continue;wall(r,outerK('mortar'),cf.world(curve+Math.cos(angle)*(innerDepth+.5),Math.sin(angle)*(innerR+.5)),cf.world(curve+Math.cos(angle)*(headDepth-.4),Math.sin(angle)*(R-.4)),groundY,groundY+.58,.50);}
  const triumphalOutline=rect(cf,curve+(headDepth+innerDepth)/2,0,headDepth-innerDepth+2.4,triumphalWidth);
  slab(r,key('triunfal','espectaculo')('limestone'),triumphalOutline,groundY+.015,.10);
  // The local passage is kept open across the putative seating footprint.
  slab(r,key('interior','excavacion')('sand'),rect(cf,gateU,28.8,2.05,12.4),groundY+.025,.10);
  // 151 m is the aerial re-reading published in Tarraco Biennal (2017).
  // Width 4.50 m and wall/clear width follow Bru's description, not the
  // contradictory 190 × 4.35 m attributed to Chabret in earlier literature.
  const spina={x:historic.spinaCenterU??38,z:historic.spinaCenterV??3.4,length:151,width:4.50,height:1.25,wallWidth:.55};
  slab(r,key('spina','espectaculo')('limestoneWarm'),rect(cf,spina.x,spina.z,spina.length,spina.width),groundY+.10,.11);
  flat(r,key('spina','espectaculo')('mortar'),rect(cf,spina.x,spina.z,spina.length-1.1,spina.width-1.1),groundY+.11,.92);
  for(const side of[-1,1]){
    cf.box(r,key('spina','espectaculo')('limestone'),spina.x,groundY+spina.height/2,spina.z+side*(spina.width/2-spina.wallWidth/2),spina.length,spina.height,spina.wallWidth);
    for(let x=spina.x-spina.length/2+.95;x<spina.x+spina.length/2;x+=1.9)cf.box(r,key('spina','espectaculo')('mortar'),x,groundY+spina.height/2,spina.z+side*(spina.width/2+.004),.016,spina.height,.012);
  }
  for(const x of[spina.x-spina.length/2+spina.wallWidth/2,spina.x+spina.length/2-spina.wallWidth/2])cf.box(r,key('spina','espectaculo')('limestone'),x,groundY+spina.height/2,spina.z,spina.wallWidth,spina.height,spina.width);
  for(const side of[-1,1])cf.box(r,key('spina','espectaculo')('limestoneWarm'),spina.x,groundY+spina.height+.055,spina.z+side*(spina.width/2-spina.wallWidth/2),spina.length,.11,.65);
  cf.box(h,key('spina','interpretacion')('water'),spina.x,groundY+.70,spina.z,spina.length-1.1,.012,spina.width-1.1);
  // Timber seating: a legible optional hypothesis, with sparse supports and
  // narrow boards. Rows stop at the conserved gate rather than burying it.
  const rows=9;
  for(const side of[-1,1])for(let row=0;row<rows;row++){
    const rad=innerR+.85+row*.92,rowDepth=headDepth-(R-rad),y=groundY+1.35+row*.30;
    for(const[x0,x1]of(side>0?[[left+6,gateU-4.4],[gateU+6.6,curve]]:[[left+6,curve]]))cf.box(h,key('graderio','interpretacion')('wood'),(x0+x1)/2,y,side*rad,x1-x0,.10,.62,0,.88+noise(row)*.15);
    for(let i=0;i<38;i++){const a0=-PI/2+i*PI/38,a1=-PI/2+(i+1)*PI/38;if(Math.abs(Math.sin((a0+a1)/2)*rad)<triumphalWidth/2+.6)continue;wall(h,key('graderio','interpretacion')('wood'),cf.world(curve+Math.cos(a0)*rowDepth,Math.sin(a0)*rad),cf.world(curve+Math.cos(a1)*rowDepth,Math.sin(a1)*rad),y-.05,y+.05,.62,.9+noise(row+i)*.14);}
  }
  for(const side of[-1,1])for(let x=left+9;x<curve;x+=7.4){if(side>0&&x>gateU-6&&x<gateU+8)continue;for(const radial of[innerR+1.2,R-2.0]){const y=groundY+1.4+(radial-innerR)*.30;cf.box(h,key('graderio','interpretacion')('woodDark'),x,groundY+(y-groundY)/2,side*radial,.14,y-groundY,.16);}h.beam(key('graderio','interpretacion')('woodDark'),cf.p(x,groundY+1.2,side*(innerR+.8)),cf.p(x,groundY+4.0,side*(R-1.3)),.065,6);}
  // Three turning posts at each end are comparative, not finds from this plot.
  for(const x of[spina.x-spina.length/2-2,spina.x+spina.length/2+2]){
    cf.box(h,key('metae','interpretacion')('hypothesis'),x,groundY+.30,spina.z,2.0,.60,4.5);
    for(let j=0;j<3;j++)h.cylinder(key('metae','interpretacion')('hypothesis'),cf.p(x,groundY+1.63,spina.z+(j-1)*1.30),.07,.44,2.05,16);
  }
  // Lost western starting zone: only an unpartitioned translucent screen.
  // The archive does not establish the number or design of starting boxes.
  const carceresX=left+1.2;
  cf.box(h,key('carceres','interpretacion')('hypothesis'),carceresX,groundY+1.35,0,.22,2.70,48.8);
  for(let z=-33;z<34;z+=2.2)cf.box(h,key('carceres','interpretacion')('hypothesis'),left,groundY+.04,z,.22,.08,1.15);
  // Tribunal is only a schematic platform above the excavated support; its
  // elevation and timber balustrade can be toggled with the other hypotheses.
  slab(h,key('tribuna','interpretacion')('hypothesis'),tribunePoly,groundY+1.9,.18);

  a.finish(remains,resources,textures);r.finish(reconstruction,resources,textures);h.finish(hypotheses,resources,textures);m.finish(protection,resources,textures);ret.finish(retention,resources,textures);sec.finish(sectionEvidence,resources,textures);
  const meshes=[];group.traverse(q=>{if(q.isMesh&&q.userData.circoFabric){q.userData.archaeologicalSite='circo';meshes.push(q);}});group.updateMatrixWorld(true);
  const currentBounds=boundsFrom(outline,base-.18,surface+1.85),historicalBounds=boundsFrom(historicalWindow,groundY-.2,groundY+5.2),state={selected:'circo-conjunto',readingMode:'materials',mode:'current',active:false,sectionOpen:false,hypotheses:true,roofOpen:true,coverShown:true,opening:1};
  currentBounds.expandByPoint(new THREE.Vector3(...f.p(gx,base+gateHeight,gz)));
  const definitions=[
    ['conjunto','La puerta dentro de la ciudad',-.48,-.33,base+1.15,[8,28,-13],[11,12,-14],['puerta','recinto'],'contemporanea','current','gate',false,0,52],
    ['acceso','Acceso y pasarela actuales',-6.4,deck.z,surface+.18,[8.0,6.2,-8.5],[4.8,3.8,-5.5],['acceso','pasarela','cerramiento'],'contemporanea','current','gate',false,0,60],
    ['puerta','La puerta meridional conservada',gx,gz,base+2.0,[5.0,5.0,-9.0],[3.1,2.9,-6.4],['puerta','vano','coronacion'],'fabrica','current','gate',false,-1,55],
    ['vano','Un vano realmente abierto',openingX,gz,base+1.42,[.15,.40,-4.0],[.06,.12,-2.65],['vano','puerta','umbral'],'fabrica','cut','gate',true,-1,58],
    ['sillares','Sillares y juntas desiguales',gx+1.55,gz-gateDepth/2,base+1.72,[1.1,1.2,-3.1],[.55,.65,-2.0],['puerta'],'fabrica','cut','gate',true,-1,53],
    ['umbral','El umbral y el gozne',openingX,podiumZ,base+.24,[1.3,2.8,-1.1],[.7,1.65,-1.45],['umbral','interior'],'fabrica','cut','gate',true,-1,55],
    ['coronacion','Una coronación incompleta',gx+.9,gz,base+3.57,[3.3,2.8,-4.2],[2.1,1.65,-2.7],['coronacion','vano'],'fabrica','cut','gate',true,-1,53],
    ['interior','El paso hacia la arena',openingX,gz-1.72,base+.72,[.1,3.0,-2.7],[.07,1.2,-3.0],['interior','umbral','muros'],'excavacion','cut','gate',true,-1,60],
    ['muros','Muros y cimentación',-6.30,podiumZ,base+.65,[2.0,3.4,-1.2],[1.2,2.1,-.8],['muros'],'excavacion','cut','gate',false,-1,56],
    ['tribuna','El departamento de la tribuna',(tribuneX0+tribuneX1)/2,(tribuneZ0+tribuneZ1)/2,base+.70,[5.0,7.0,-5.7],[3.2,4.5,-3.7],['tribuna','muros'],'excavacion','cut','gate',false,-1,57],
    ['escaleras','La caja de la escalera',stairBox.x,stairBox.z,base+.30,[2.7,4.0,-3.4],[1.8,2.8,-2.3],['escaleras','tribuna'],'excavacion','cut','gate',false,-1,57],
    ['estratos','El suelo anterior al circo',5.9,-1.25,base+.65,[-4.5,3.8,-3.4],[-2.9,2.45,-2.2],['estratos','fases'],'excavacion','cut','gate',true,-1,60],
    ['arena','La pista de las carreras',25,-10,groundY+.25,[42,30,-43],[27,20,-29],['arena','interior'],'espectaculo','historical','circus',false,-1,54],
    ['spina','El euripus de la spina',spina.x,spina.z,groundY+.8,[31,36,-43],[20,23,-28],['spina'],'espectaculo','historical','circus',false,-1,56],
    ['metae','Girar en torno a las metas',spina.x+spina.length/2+2,spina.z,groundY+1.15,[-13,12,-17],[-8,7.8,-11],['metae','spina'],'interpretacion','historical','circus',false,-1,57],
    ['graderio','Graderío y estructuras de apoyo',-16,-29.5,groundY+1.8,[14,15,18],[9,10,12],['graderio'],'espectaculo','historical','circus',false,-1,57],
    ['historica','El trazado que la ciudad oculta',-8.5,0,groundY+.75,[190,220,-22],[133,154,-15.4],['trazado','arena','spina'],'interpretacion','historical','circus',false,-1,48],
    ['carceres','El cierre occidental perdido',carceresX,0,groundY+1.0,[35,26,-37],[23,17,-24],['carceres'],'interpretacion','historical','circus',false,-1,56],
    ['fases','Abandono, reutilización y excavación',4.55,.3,base+.45,[-4.0,5.0,-4.5],[-2.6,3.3,-3.0],['fases','estratos'],'excavacion','cut','gate',false,-1,58],
    ['entorno','Huertos, Remei y la ciudad',-.5,-.4,surface+2.0,[31,28,-36],[21,19,-25],['cerramiento','contencion'],'contemporanea','current','gate',false,0,51]
  ];
  const focuses={};for(const[short,label,x,z,y,offset,closeOffset,components,period,mode,mapScope,interiorView,floor,fov]of definitions){const ff=mapScope==='circus'?cf:f,p=ff.world(x,z),target=new THREE.Vector3(p.x,y,p.z),id='circo-'+short;focuses[id]={id,label,target,coordinates:geo(p),offset:(mapScope==='circus'?rotateHistoric:rotate)(offset),closeOffset:(mapScope==='circus'?rotateHistoric:rotate)(closeOffset),components,regionId:period,readingLayer:period,period,kind:short==='conjunto'?'overview':'feature',bounds:new THREE.Box3(target.clone().addScalar(-2),target.clone().addScalar(2)),fitBounds:false,interiorView,floor,recommendedMode:mode,requiresSection:mode==='cut',minDistance:interiorView?.25:.8,fov,closeScale:false,mapScope,sourceConfidence:mapScope==='circus'?'published-working-hypothesis':'published-measurements-and-photographic-registration'};}
  focuses['circo-conjunto'].bounds=currentBounds.clone();focuses['circo-conjunto'].fitBounds=true;
  focuses['circo-historica'].bounds=historicalBounds.clone();focuses['circo-historica'].fitBounds=true;
  focuses['circo-historica'].framePoints=historicalWindow.flatMap(p=>[new THREE.Vector3(p.x,groundY,p.z),new THREE.Vector3(p.x,groundY+5.2,p.z)]);
  focuses['circo-puerta'].bounds=boundsFrom(gateBounds,base,base+gateHeight);
  const getFocus=(id,mode=state.mode)=>{const q=focuses[id];if(!q)return null;if(id==='circo-conjunto'&&mode==='historical')return{...focuses['circo-historica'],id,label:q.label,kind:'overview'};if(id==='circo-conjunto'&&mode==='cut')return{...q,offset:rotate([2.5,21,-7]),closeOffset:rotate([1.7,15,-5]),target:new THREE.Vector3(...f.p(-.48,base+.65,-.33)),floor:-1};return q;};
  const components=[
    {id:'recinto',label:'Recinto excavado',period:'contemporanea',coordinates:outline.map(geo),kind:'room',stopId:'circo-conjunto',scope:'gate',floors:[-1,0],closed:true,interpretive:false},
    {id:'puerta',label:'Cuerpo de la puerta · 6,21 × 2,07 m',period:'fabrica',coordinates:gateBounds.map(geo),kind:'building',stopId:'circo-puerta',scope:'gate',floors:[-1,0],closed:true,interpretive:false},
    {id:'vano',label:'Vano · 1,20 m',period:'fabrica',coordinates:rect(f,openingX,gz,openingWidth,gateDepth+.24).map(geo),kind:'path',stopId:'circo-vano',scope:'gate',floors:[-1],closed:true,interpretive:false},
    {id:'tribuna',label:'Soporte interpretado de la tribuna',period:'excavacion',coordinates:tribunePoly.map(geo),kind:'room',stopId:'circo-tribuna',scope:'gate',floors:[-1],closed:true,interpretive:true},
    {id:'escaleras',label:'Caja de la escalera conservada',period:'excavacion',coordinates:rect(f,stairBox.x,stairBox.z,stairBox.w,stairBox.d).map(geo),kind:'room',stopId:'circo-escaleras',scope:'gate',floors:[-1],closed:true,interpretive:true},
    {id:'pasarela',label:'Pasarela contemporánea',period:'contemporanea',coordinates:deckPoly.map(geo),kind:'path',stopId:'circo-acceso',scope:'gate',floors:[-1,0],closed:true,interpretive:true},
    {id:'estratos',label:'Enlosado anterior · UC 211',period:'excavacion',coordinates:rect(f,oldPaving.x,oldPaving.z,oldPaving.w,oldPaving.d).map(geo),kind:'room',stopId:'circo-estratos',scope:'gate',floors:[-1],closed:true,interpretive:true},
    {id:'trazado',label:'Perímetro interpretativo · ca. 273 × 70 m',period:'interpretacion',coordinates:circusOutline.map(geo),kind:'room',stopId:'circo-historica',scope:'circus',floors:[-1],closed:true,interpretive:true},
    {id:'arena',label:'Arena del circo',period:'espectaculo',coordinates:arenaOutline.map(geo),kind:'room',stopId:'circo-arena',scope:'circus',floors:[-1],closed:true,interpretive:true},
    {id:'spina',label:'Spina · ca. 151 m; sección interpretada según Bru',period:'espectaculo',coordinates:rect(cf,spina.x,spina.z,spina.length,spina.width).map(geo),kind:'room',stopId:'circo-spina',scope:'circus',floors:[-1],closed:true,interpretive:true},
    {id:'triunfal',label:'Acceso oriental perdido · 2,84 m según Chabret/Bru',period:'espectaculo',coordinates:triumphalOutline.map(geo),kind:'path',stopId:'circo-historica',scope:'circus',floors:[-1],closed:true,interpretive:true},
    {id:'incertidumbre',label:'Cierre oeste sin localizar · intervalo de longitud 270–290 m',period:'interpretacion',coordinates:rect(cf,(uncertainWest+uncertainEast)/2,0,uncertainEast-uncertainWest,dimensions.width).map(geo),kind:'room',stopId:'circo-carceres',scope:'circus',floors:[-1],closed:true,interpretive:true},
    {id:'carceres',label:'Cierre occidental · posición incierta',period:'interpretacion',coordinates:rect(cf,carceresX,0,2.8,56).map(geo),kind:'room',stopId:'circo-carceres',scope:'circus',floors:[-1],closed:true,interpretive:true},
    {id:'graderio',label:'Graderío · restitución volumétrica',period:'interpretacion',coordinates:rect(cf,-16,-29.5,44,10.0).map(geo),kind:'room',stopId:'circo-graderio',scope:'circus',floors:[-1],closed:true,interpretive:true}
  ];
  for(let i=0;i<wallSegments.length;i++){const q=wallSegments[i];components.push({id:'muro-'+i,label:q.id==='fases'?'Reutilización y compartimentación':'Estructura conservada',period:'excavacion',coordinates:[f.world(...q.a),f.world(...q.b)].map(geo),kind:'wall',stopId:'circo-'+q.id,scope:'gate',floors:[-1],interpretive:true});}
  for(const[side,x]of[['occidental',spina.x-spina.length/2-2],['oriental',spina.x+spina.length/2+2]])components.push({id:'meta-'+side,label:'Meta '+side+' · hipótesis',period:'interpretacion',coordinates:rect(cf,x,spina.z,2.5,5.0).map(geo),kind:'room',stopId:'circo-metae',scope:'circus',floors:[-1],closed:true,interpretive:true});
  const plan={id:'circo',label:'Puerta del Circo Romano · restos y trazado',coordinate:geo(origin),outline:outline.map(geo),archaeologyOutline:outline.map(geo),circusOutline:circusOutline.map(geo),historicalOutline:historicalWindow.map(geo),historicalEvidence:{referenceDimensions:[273,70],lengthInterval:[270,290],totalWidthInterval:[68,70],conservedFoundationLength:237,spinaLength:151,westClosureLocated:false,registration:historic},components,stops:Object.values(focuses).map(q=>({id:q.id,label:q.label,coordinates:q.coordinates,regionId:q.regionId,readingLayer:q.readingLayer,floor:q.floor,mapScope:q.mapScope,sourceConfidence:q.sourceConfidence})),floors:[{id:-1,label:'Puerta y nivel arqueológico',elevation:base},{id:0,label:'Ciudad actual',elevation:surface}],note:'Puerta y restos según Bru i Vidal y la intervención de López, Sañudo y Verdasco (2017). Registro proporcional dentro del recinto OSM, no levantamiento del subsuelo. Trazado global: revisión aérea de Melchor et al. (2017), 237 m de cimentación conservada y propuesta de 270–290 × 68–70 m; cierre occidental desconocido. Spina de ca.151 m según Tarraco Biennal; sección de Bru, interpretación volumétrica. La anchura de la cavea y el acceso local proceden de lecturas arqueológicas distintas.'};
  const periods=visitData.readingLegend?.length?visitData.readingLegend:circoPeriods,colors=Object.fromEntries(periods.map(q=>[q.id,q.color]));
  function repaint(){for(const mesh of meshes){const d=mesh.userData,mat=mesh.material;mat.color.copy(d.baseColor);mat.map=d.baseMap;mat.bumpMap=d.baseBumpMap;if(state.readingMode==='periods'){mat.color.set(colors[d.period]||'#acae9c');mat.map=null;mat.bumpMap=null;}mat.emissive.set(focuses[state.selected]?.components.includes(d.component)?'#ac925f':'#000000');mat.emissiveIntensity=.042;mat.needsUpdate=true;}}
  function setPresentation(settings={}) {
    for(const name of['mode','opening','coverShown','roofOpen','hypotheses'])if(settings[name]!==undefined)state[name]=settings[name];if(settings.selected!==undefined)state.active=!!settings.selected;
    const historical=state.mode==='historical',cut=state.mode==='cut';state.sectionOpen=cut;
    remains.visible=true;modern.visible=!historical;reconstruction.visible=historical;hypotheses.visible=historical&&!!state.hypotheses;sectionEvidence.visible=cut;
    // Section mode makes present visitor fittings translucent, without
    // inventing a roof or removing the surviving ancient masonry.
    const amount=cut?Math.max(0,Math.min(1,state.opening)):0;
    protection.visible=!cut||state.coverShown;
    protection.traverse(q=>{if(!q.isMesh)return;const mat=q.material,opacity=q.userData.baseOpacity;mat.opacity=opacity*(1-.92*amount);mat.transparent=mat.opacity<1;mat.depthWrite=amount<.03&&opacity===1;mat.needsUpdate=true;});
    group.updateMatrixWorld(true);return{...state};
  }
  const selectFocus=id=>{state.selected=id&&focuses[id]?id:null;repaint();return getFocus(id);};
  const setReadingMode=mode=>{state.readingMode=mode==='periods'?'periods':'materials';repaint();};
  const setSection=open=>{setPresentation({mode:open?'cut':'current'});return state.sectionOpen;};
  const bindGround=finalHeightAt=>{if(typeof finalHeightAt!=='function')return;for(const focus of Object.values(focuses)){if(focus.floor===-1)continue;for(const k of['offset','closeOffset']){const o=focus[k],y=finalHeightAt(focus.target.x+o[0],focus.target.z+o[2]);if(Number.isFinite(y)&&focus.target.y+o[1]<y+1.15)o[1]=y+1.15-focus.target.y;}}};
  const cutSpec=contextData.surfaceApron?.cut||contextData.cut||registration.currentMask||{},maskCentre=f.world(...(cutSpec.centerLocalXZ||[-.48,-.33])),currentMask={center:cutSpec.center||maskCentre,width:cutSpec.width??cutSpec.widthM??16.4,depth:cutSpec.depth??cutSpec.depthM??8.9,yaw:cutSpec.yaw??yaw,floorY:base-.38,clipContext:false,clipTerrain:false,permanent:true};
  const maskCentreHistoric=cf.world((uncertainWest-2.4+curve+headDepth+2.4)/2,0);
  const cut={...currentMask,permanent:false},historicalMask={center:maskCentreHistoric,width:dimensions.uncertainLength[1]+4.8,depth:dimensions.width+4.8,yaw:historicYaw,outline:historicalWindow,floorY:base-.38,clipContext:true,clipTerrain:true,permanent:false,includeSiteContext:true};
  const stats={modelVersion:'v53',gate:[gateWidth,gateDepth,gateHeight],opening:[openingWidth,2.20],tribuneAreaPublished:9,podiumWidth:.60,podiumHeightMaximumPublished:1.50,stairBoxOnly:true,circusWorkingHypothesis:[273,70],circusLengthRange:[270,290],circusWidthRange:[68,70],conservedFoundationLength:237,spina:[151,4.5],spinaClearWidth:3.4,spinaSectionHeight:1.25,eastHeadDepth:headDepth,eastHeadDepthUncertainty:3,stops:definitions.length,gateStops:14,circusStops:6,meshes:meshes.length,triangles:meshes.reduce((sum,q)=>sum+(q.geometry.index?.count||q.geometry.attributes.position.count)/3,0),hypotheses:['timber seating','turning posts','west closure','water','tribunal elevation'],verticalPlacement:'interpretative',survey:false};
  const qa={podiumFabric:{segmentCount:2,material:'opus caementicium',footing:'river cobbles and gravel in mortar',publishedBodyWidthM:.60,survey:false,fullFoundationNotExposed:true},protectedPaving:{unit:'UC 211',support:'UE 210',exposedM:[1.10,.80],nominalStoneThicknessM:.20,bodyExtendedUnderNorthProfile:true,onlyAnalyticalCut:true,sectionIsInterpretive:true},enclosureFinish:{panelFrames:'blue',weldedInfill:'neutral',heightM:1.72,datedComparison:['2016-06-24','2022-08'],fenceFootprintPreserved:true},gateElevationFinish:{preservedDimensions:true,corniceFragments:2,survey:false,sourceDate:'2016-06-24'},baseY:base,surfaceY:surface,deckY,frame:{x:origin.x,z:origin.z,yaw},modelRegistration:{coordinate:geo(origin),yaw,baseDepth:surface-base,gateLocal:[gx,gz],method:'Approximate photographic registration inside the OSM enclosure, with published gate dimensions; no archaeological survey coordinates'},coreOutline:outline,gate:{x:gx,z:gz,width:gateWidth,depth:gateDepth,height:gateHeight,openingX,openingWidth,openingHeight:2.20,thresholdY,courseAsymmetry:true,completeArch:false},podiumThreshold:{x:openingX,z:podiumZ,y:base+.25,pivotSockets:1},wallSegments,tribune:{polygon:tribunePoly,areaPublished:9,registration:'proportional, not a measured plan'},stairBox,deck,stair,oldPaving,analyticalSection:{onlyMode:'cut',reportedUnits:['206','207','208','210','211'],schematic:true},circus:{frame:{x:centre.x,z:centre.z,yaw:historicYaw},dimensions,gateU,outerHalfWidth:R,innerHalfWidth:innerR,headDepth,innerHeadDepth:innerDepth,headGeometry:'approximate flattened elliptical head from published raster plan; not a measured radius',documentedWest,conservedFoundationLength:237,conservedSpanPlacement:'illustrative 237 m span referenced to the eastern head; not a surveyed surviving-foundation polygon',westClosureKnown:false,westernInterval:[uncertainWest,uncertainEast],spina,registration:historic,outline:circusOutline,window:historicalWindow},sourcePlan:'López, Sañudo y Verdasco (2017), pp.103–123; Bru i Vidal (1963), reviewed by Civera (2017); Melchor et al., Tarraco Biennal (2017), pp.159–160; Melchor et al., ARSE 51 (2017), figs.16–17, pp.42–44',archaeologyElevationSurvey:false};
  const visit={focuses,bounds:currentBounds,plan,stats,qa,periods,getFocus,selectFocus,setReadingMode,setSection,bindGround,getState:()=>({...state}),sectionAvailable:true,metadata:{model:'documented-interpretation',interiorSurvey:false,sourcePlan:qa.sourcePlan,modern:'Open enclosure, blue mesh fence, retaining concrete, wood deck and glass rails interpreted from site photography',historical:'Working hypothesis of the full circus, separate from the preserved gate. Seating, west closure, turning posts, water and tribunal elevation are optional interpretations.',evidence:'Published gate dimensions and passage; preserved stair box, filled compartment and opus caementicium walls. The analytical profile represents a reported alluvial sequence, not the current exposed retaining wall.'},renderStops:['circo-conjunto','circo-puerta','circo-vano','circo-tribuna','circo-estratos','circo-historica']};
  group.userData.visit=visit;group.userData.resources=resources;group.userData.ownedResources=resources;group.userData.landmarkId='circo';repaint();setPresentation();
  return {id:'circo',group,remains,reconstruction,hypotheses,modern,retention,protection,sectionEvidence,point:focuses['circo-conjunto'].target.clone(),views:{offset:focuses['circo-conjunto'].offset,closeOffset:focuses['circo-conjunto'].closeOffset},view:{target:focuses['circo-conjunto'].target.clone(),offset:focuses['circo-conjunto'].offset,closeOffset:focuses['circo-conjunto'].closeOffset},cut,currentMask,historicalMask,containsSubsurface:(x,z)=>state.mode==='historical'?inside({x,z},historicalWindow):inside({x,z},outline),stats,visit,setPresentation,setSection,sampleWalkingHeight:(x,z)=>state.mode==='historical'&&inside({x,z},historicalWindow)?(inside({x,z},arenaOutline)?groundY+.007:groundY-.055):null,exclusions:[],patches:[],excludedBuildingIds:[],excludedRoadIds:[]};
}
