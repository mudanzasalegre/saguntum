import * as THREE from 'three';
import {buildEntrance,entranceFrame,entranceFinishes,entranceTextures} from './calvario-entrada.js';

// Calvario and the hermitage of the Soledad, Sagunt. Registered to the OSM
// building, switchbacks and retaining walls. Elevations use the IGN terrain;
// minor dimensions, exact shrine positions and planting are interpretations.
const PI=Math.PI,UP=new THREE.Vector3(0,1,0),ID=new THREE.Matrix4();
const LON=111320*Math.cos(39.679*PI/180),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const noise=n=>{const v=Math.sin(n*127.13+34.19)*43758.5453;return v-Math.floor(v);};
const geo=p=>[-.278+p.x/LON,39.679-p.z/111320];
export const calvarioPeriods=[{id:'route',label:'Camino y terrazas del Calvario',color:'#b6c593'},{id:'hermitage',label:'Arquitectura de la ermita',color:'#d7b36b'},{id:'ceramic',label:'Cerámicas y memoria devocional',color:'#7fb7c4'},{id:'restoration',label:'Conservación y color recuperado',color:'#c99bba'},{id:'landscape',label:'Paisaje y vegetación interpretados',color:'#80aa85'}];
// Upper terraces: visible canopy centres in Institut Cartogràfic Valencià,
// ortho 2025, 15 cm RGB. Heights and broad/slender volumes are interpretive.
const upperCanopies=[{"id":"U1","fromSeed":4,"coordinate":[-0.280829983,39.678338362],"canopyForm":"slender","illustrativeHeightM":7.8},{"id":"U2","fromSeed":14,"coordinate":[-0.28075311,39.678339534],"canopyForm":"slender","illustrativeHeightM":8.4},{"id":"U3","fromSeed":2,"coordinate":[-0.280686021,39.678337962],"canopyForm":"slender","illustrativeHeightM":9.3},{"id":"U4","fromSeed":16,"coordinate":[-0.280619048,39.67833342],"canopyForm":"slender","illustrativeHeightM":8.3},{"id":"U5","fromSeed":6,"coordinate":[-0.280492497,39.678329013],"canopyForm":"broader","illustrativeHeightM":6.1},{"id":"U6","fromSeed":10,"coordinate":[-0.280309752,39.678339504],"canopyForm":"slender","illustrativeHeightM":7.6},{"id":"U8","fromSeed":8,"coordinate":[-0.280089204,39.678285419],"canopyForm":"broader","illustrativeHeightM":6.4}];
const relocatedCanopies=new Map(upperCanopies.map(p=>[p.fromSeed,p]));
const PERIODS=Object.fromEntries(calvarioPeriods.map(p=>[p.id,p.color]));
const DEFS={...entranceFinishes,soledadFlank:{color:'#ffffff',roughness:.98,map:'soledadFlank'},flankPocket:{color:'#5d5a50',roughness:.98},iiiFloor:{color:'#e4ddcb',roughness:.91,map:'entryLime'},iiiCeramic:{color:'#baa882',roughness:.41},iiiMoulding:{color:'#715039',roughness:.43},iiiGlazeEdge:{color:'#b89876',roughness:.53},iiiIron:{color:'#414138',roughness:.75,metalness:.20},lanternGlass:{color:'#efe3b6',roughness:.40},lanternIron:{color:'#41403a',roughness:.73,metalness:.45},facadePlinth:{color:'#eeeee5',roughness:.98,map:'entryLime'},tileOchre:{color:'#bb875f',roughness:.98,map:'tiles'},tileUmber:{color:'#936e54',roughness:.98,map:'tiles'},tileRose:{color:'#ac7055',roughness:.97,map:'tiles'},tileDull:{color:'#8a795f',roughness:.99,map:'tiles'},terraceCap:{color:'#fbfaf3',roughness:.98,map:'entryLime'},terraceStone:{color:'#faf8f0',roughness:1,map:'entryRubble'},plaster:{color:'#e7e4d6',roughness:.96,map:'plaster'},ochre:{color:'#c48b4e',roughness:.94,map:'plaster'},joint:{color:'#f1e7d3',roughness:.95},stone:{color:'#b4a38a',roughness:.98,map:'stone'},whiteStone:{color:'#dcdccf',roughness:.98,map:'stone'},tiles:{color:'#b17a58',roughness:.96,map:'tiles'},paving:{color:'#b2a38a',roughness:.99,map:'paving'},pavingEdge:{color:'#b2a38a',roughness:1,map:'paving'},wood:{color:'#686056',roughness:.89,map:'wood'},door:{color:'#767a77',roughness:.90,map:'plaster'},bark:{color:'#796246',roughness:1,map:'wood'},metal:{color:'#313d37',roughness:.59,metalness:.52},bronze:{color:'#776844',roughness:.6,metalness:.72},glass:{color:'#304c4b',roughness:.3,metalness:.12},shadow:{color:'#504a3e',roughness:1},blue:{color:'#617b82',roughness:.82},cream:{color:'#dfd6b8',roughness:.88},sepia:{color:'#9b7352',roughness:.9},leaf:{color:'#4d6343',roughness:.98},leafLight:{color:'#6e7950',roughness:1},rock:{color:'#918b75',roughness:1,map:'stone'}};
function texture(type){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#c9c3b2';x.fillRect(0,0,256,256);if(type==='wood'){for(let i=0;i<42;i++){x.fillStyle='rgba(47,36,25,'+(.07+noise(i)*.20)+')';x.fillRect(i*6,0,.7+noise(i+1)*2,256);}}else if(type==='tiles'){for(let r=0;r<14;r++)for(let col=0;col<18;col++){x.fillStyle='rgba(58,38,22,'+(.06+noise(r*31+col)*.14)+')';x.fillRect(col*16,r*20,1,19);x.fillRect(col*16,r*20,16,1);}}for(let i=0;i<(type==='plaster'?5200:7600);i++){const n=noise(i+17);x.fillStyle=(i%2?'rgba(40,34,24,':'rgba(255,249,228,')+(.04+n*.14)+')';x.fillRect(noise(i)*256,noise(i+211)*256,type==='stone'?2.1:.9,type==='paving'?2.2:.9);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
class Batch{
 constructor(){this.parts=new Map();this.boxGeo=new THREE.BoxGeometry(1,1,1).toNonIndexed();}
 key(component,period,kind){return[component,period,kind].join('|');}
 geom(key,geo,m=ID,tint=1){const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();let a=this.parts.get(key);if(!a){a={p:[],n:[],u:[],c:[]};this.parts.set(key,a);}const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m),kind=key.split('|')[2];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();a.p.push(v.x,v.y,v.z);a.n.push(nv.x,nv.y,nv.z);const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z),scale=(kind==='tiles'||kind.startsWith('tile'))?2.2:kind==='paving'?1.7:kind==='soledadFlank'?2.7:kind==='wood'?1.4:kind==='terraceStone'?1.97:3.0;a.u.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale,(ay>ax&&ay>az?v.z:v.y)/scale);a.c.push(tint,tint,tint);}if(g!==geo)g.dispose();}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;this.geom(k,this.boxGeo,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(k,p,tint=1){if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geom(k,g,ID,tint);g.dispose();}
 cylinder(k,x,y,z,r1,r2,h,n=12,tint=1){const g=new THREE.CylinderGeometry(r1,r2,h,n);this.geom(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 beam(k,a,c,r=.035,tint=1,n=7){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...c),v=vb.clone().sub(va);if(v.length()<.001)return;const g=new THREE.CylinderGeometry(r,r,v.length(),n),m=new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1));this.geom(k,g,m,tint);g.dispose();}
 finish(group,resources,textures){for(const[key,a]of this.parts){const[component,period,kind]=key.split('|'),def=DEFS[kind],m=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map:def.map?textures[def.map]:null,vertexColors:true,side:THREE.DoubleSide});if(def.map&&kind!=='paving'){m.bumpMap=textures[def.map];m.bumpScale=kind==='rubbleLime'||kind==='terraceStone'?.036:kind==='soledadFlank'?.015:kind==='lime'||kind==='terraceCap'?.008:kind==='redSetts'?.005:kind==='stone'||kind==='whiteStone'?.035:.014;}const g=new THREE.BufferGeometry();for(const[n,arr,size]of[['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(arr,size));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,m);mesh.name='Calvario · '+component+' · '+kind;mesh.castShadow=kind!=='glass';mesh.receiveShadow=true;mesh.userData={calvarioFabric:true,component,period,materialKind:kind,baseColor:m.color.clone(),baseMap:m.map,baseBumpMap:m.bumpMap};group.add(mesh);resources.materials.push(m);resources.geometries.push(g);}this.boxGeo.dispose();}
}
const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
const clean=(p,project)=>{const a=p.map(c=>Array.isArray(c)?project(...c):c);if(a.length>2&&Math.hypot(a[0].x-a.at(-1).x,a[0].z-a.at(-1).z)<.03)a.pop();return a;};
function frame(x,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw);return{x,z,yaw,p:(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c],world:(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c}),local:p=>({x:(p.x-x)*c-(p.z-z)*s,z:(p.x-x)*s+(p.z-z)*c}),box:(b,k,u,y,v,w,h,d,rotation=0,tint=1)=>b.box(k,x+u*c+v*s,y,z-u*s+v*c,w,h,d,yaw+rotation,tint)};}
function path(points,Class=THREE.Shape){const s=new Class();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();return s;}
const rect=(w,h,x=0,y=0)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]];
function arch(w,h){const r=w/2,sy=h-r,p=[[-r,0],[-r,sy]];for(let i=1;i<=32;i++){const a=PI-i*PI/32;p.push([Math.cos(a)*r,sy+Math.sin(a)*r]);}p.push([r,0]);return p;}
// The Soledad belfry's ogee-free lancet: two arcs meet at the apex.
function lancet(w,h){
 const r=w/2,spring=h*.57,p=[[-r,0],[-r,spring]];
 for(let i=1;i<=12;i++){const t=i/12;p.push([-r*(1-t*t),spring+(h-spring)*t]);}
 for(let i=11;i>=0;i--){const t=i/12;p.push([r*(1-t*t),spring+(h-spring)*t]);}
 p.push([r,0]);return p;
}
function shape(b,k,points,f,y,z,depth=.35,holes=[]){const s=path(points);for(const h of holes)s.holes.push(path([...h].reverse(),THREE.Path));const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:24,steps:1});g.translate(0,0,-depth/2);const m=new THREE.Matrix4().makeRotationY(f.yaw);m.setPosition(...f.p(0,y,z));b.geom(k,g,m);g.dispose();}
function flat(b,k,poly,height,tint=1){const tri=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p.x,-p.z)),[]),verts=[];for(const ix of tri)verts.push(...ix.flatMap(i=>[poly[i].x,typeof height==='function'?height(poly[i].x,poly[i].z):height,poly[i].z]));b.raw(k,verts,tint);}
function archRing(b,k,f,w,h,base,depth=.30,thick=.17,z=0){const inn=arch(w,h),out=arch(w+2*thick,h+thick);const pts=[...out,...inn.slice().reverse()];shape(b,k,pts,f,base,z,depth);}
function cross(b,k,f,x,y,z,size){f.box(b,k,x,y+size*.5,z,.035,size,.035);f.box(b,k,x,y+size*.70,z,size*.58,.035,.035);}
// Batch.geom copies the attributes synchronously. Tessellation, UV seams
// and welded normal groups depend on detail alone, never on a tree's seed.
const ellipsoids=new Map();
function ellipsoidShell(detail){
 if(ellipsoids.has(detail))return ellipsoids.get(detail);
 const g=new THREE.IcosahedronGeometry(1,detail),base=g.attributes.position.clone();
 const keys=[],shared=new Map(),v=new THREE.Vector3();
 for(let i=0;i<base.count;i++){
  v.fromBufferAttribute(base,i);
  const k=[v.x,v.y,v.z].map(n=>n.toFixed(5)).join(',');
  if(!shared.has(k))shared.set(k,new THREE.Vector3());
  keys.push(shared.get(k));
 }
 const shell={g,base,keys,shared:[...shared.values()]};
 ellipsoids.set(detail,shell);return shell;
}
function ellipsoid(b,k,p,r,seed=0,detail=1,tint=1){
 const foliage=/\|leaf(?:Light)?$/.test(k);
 const {g,base,keys,shared}=ellipsoidShell(foliage?detail+1:detail),a=g.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<a.count;i++){
  v.fromBufferAttribute(base,i);
  const s=foliage?.96+.045*Math.sin(v.x*12+seed)+.035*Math.sin(v.y*9+seed*.7)+.025*Math.cos(v.z*15+seed*.4):.88+noise(seed+i*.39)*.22;
  v.multiplyScalar(s);a.setXYZ(i,v.x,v.y,v.z);
 }
 g.computeVertexNormals();
 if(foliage){
  const normals=g.attributes.normal;
  for(const n of shared)n.set(0,0,0);
  for(let i=0;i<a.count;i++)keys[i].add(v.fromBufferAttribute(normals,i));
  for(const n of shared)n.normalize();
  for(let i=0;i<a.count;i++){const n=keys[i];normals.setXYZ(i,n.x,n.y,n.z);}
 }
 b.geom(k,g,new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion(),new THREE.Vector3(...r)),tint);
}
function ceramic(b,K,f,x,y,z,w,h,seed){f.box(b,K('joint'),x,y+h/2,z,w+.16,h+.16,.08);f.box(b,K('blue'),x,y+h/2,z-.05,w,h,.045);f.box(b,K('cream'),x,y+h/2,z-.083,w-.08,h-.08,.018);const cols=3,rows=4;for(let r=1;r<rows;r++)f.box(b,K('joint'),x,y+h*r/rows,z-.097,w-.05,.008,.009);for(let c=1;c<cols;c++)f.box(b,K('joint'),x-w/2+w*c/cols,y+h/2,z-.097,.008,h-.05,.009);
 // Restrained coloured relief is an interpretative ceramic reading, not a
 // counterfeit copy or an attribution of a particular historic painted panel.
 f.box(b,K('sepia'),x+w*.11,y+h*.59,z-.108,.026,h*.56,.008);f.box(b,K('sepia'),x+w*.11,y+h*.72,z-.108,w*.42,.025,.009);for(let j=0;j<3;j++){const px=x-w*.27+j*w*.23,py=y+h*(.22+noise(seed+j)*.07);f.box(b,K(j===1?'blue':'sepia'),px,py+h*.12,z-.109,w*.09,h*.25,.012);const g=new THREE.CircleGeometry(w*.055,10),m=new THREE.Matrix4().makeRotationY(f.yaw+PI);m.setPosition(...f.p(px,py+h*.28,z-.12));b.geom(K('sepia'),g,m);g.dispose();}}

// Procedural rough ashlar and rubble under limewash. Ground photographs
// constrain the material family, not the individual stone outlines.
function flankLimewash(){
 const cn=document.createElement('canvas'),s=512;cn.width=cn.height=s;
 const x=cn.getContext('2d');x.fillStyle='#ebe8df';x.fillRect(0,0,s,s);
 const mod=(a,n)=>((a%n)+n)%n;
 // Discontinuous seam fragments under a coat of lime, not a pattern of
 // fully exposed stones. Vary row spacing, break joints, and keep contrast low.
 const heights=[20,14,31,16,24,18,37,11,26,21,32,14,20,27,17,28,21,15,32,12,25,11,42,18];
 const pitch=heights.reduce((u,v)=>u+v,0);
 let y=0;
 for(let j=0;j<heights.length;j++){
  const h=heights[j]*s/pitch,n=12+(j*17)%11,ox=noise(j*588+9)*s;
  const cuts=[0],seed=(i,k)=>noise(j*9947+mod(i,n)*181+k*6181);
  for(let i=0;i<n;i++)cuts.push(cuts[i]+.37+seed(i,0)*1.44);
  const W=cuts[n],intercept=(i,p)=>ox+cuts[i]*s/W+p*s;
  for(let p=-2;p<=0;p++) for(let i=0;i<n;i++){
   const l=intercept(i,p),r=intercept(i+1,p),w=r-l;
   const lift=(seed(i,1)-.5)*Math.min(14,h*.63),t=y+lift;
   if(seed(i,2)>.27){
    const R=seed(i,3),L=(87+R*7.5).toFixed(2);
    x.beginPath();
    x.moveTo(l+w*.03,t+h*.26);x.lineTo(l+w*.23,t+h*.12);
    x.lineTo(l+w*.55,t+h*(seed(i,4)-.27)*.35);x.lineTo(r-w*.11,t+h*.21);
    x.lineTo(r-w*.045,t+h*.47);x.lineTo(r-w*.24,t+h*.73);x.lineTo(l+w*.43,t+h*.78);
    x.lineTo(l+w*.12,t+h*.64);x.closePath();x.fillStyle='hsla(46,12%,'+L+'%,.6)';x.fill();
   }
   if(seed(i,5)>.29){
    const a=seed(i,6),b=seed(i,7),run=w*(.28+.57*a),start=l+w*(1-a)*.31,yy=t+h*(.6+b*.25);
    for(let k=-1;k<=1;k++){
     const v=yy+k*s;
     x.beginPath();x.moveTo(start,v);x.lineTo(start+run*.21,v-.9);
     x.lineTo(start+run*.44,v+1-b*3);x.lineTo(start+run*.72,v-1+a*3);
     x.lineTo(start+run,v+1);x.strokeStyle='rgba(117,108,94,'+(.10+a*.19).toFixed(2)+')';
     x.lineWidth=.48+1.25*b;x.stroke();
    }
   }
  }
  y+=h;
 }
 for(let i=0;i<23000;i++){
  const t=noise(i*13+2),a=(.041+.15*t).toFixed(3);
  x.fillStyle='rgba('+(i%5<3?'255,253,246,':'104,96,82,')+a+')';
  x.fillRect(noise(i*19+3)*s,noise(i*23+4)*s,.42+t*2.7,.37+t*1.17);
 }
 const t=new THREE.CanvasTexture(cn);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}


function buildSoledadFlank(b,K,f,len,bottom,top,base,side){
 const z=-.213;
 // The small lateral pockets are kept shallow: no source establishes their
 // depth or shows them passing through to the inner chapels.
 const cuts=(side==='exterior-derecho'?
  [[.16,3.55,.15,.19],[.38,3.65,.16,.13],[.43,2.77,.16,.17],[.87,2.83,.38,.76]]:
  [[.21,3.38,.14,.12],[.36,2.73,.14,.17],[.55,3.38,.15,.18],[.77,2.34,.16,.15]])
   .map(([u,y,w,h])=>[side==='exterior-derecho'?len*(.5-u):len*(u-.5),y,w,h]);
 const holes=cuts.map(([u,y,w,h])=>[
   [u-w*.49,y],[u+w*.48,y+.010],[u+w*.43,y+h-.018],
   [u-w*.41,y+h],[u-w*.53,y+h*.32]]);
 const outline=[[-len*.5,bottom],[len*.5,bottom],[len*.5,top],[-len*.5,top]];
 shape(b,K('soledadFlank'),outline,f,base,0,.42,holes);
 for(let i=0;i<holes.length;i++){
  const loop=holes[i],verts=[];
  shape(b,K('flankPocket'),loop,f,base,z+.121,.028);
  for(let j=0;j<loop.length;j++){
    const [u,y]=loop[j],[q,h]=loop[(j+1)%loop.length];
    quad(verts,f.p(u,base+y,z),f.p(q,base+h,z),f.p(q,base+h,z+.123),f.p(u,base+y,z+.123));
  }
  b.raw(K('limeRecess'),verts,.89);
 }
 // Uneven lightly soiled foot of the wall, not a continuous painted stripe.
 for(let j=0;j<35;j++){
  const u=-len*.5+len*j/35,v=u+len/35,
    y=base+Math.max(bottom+.24,-.58)+noise(j+64)*.16,
    Y=base+Math.max(bottom+.24,-.58)+noise(j+65)*.16, p=[];
  quad(p,f.p(u,base+bottom,z-.002),f.p(v,base+bottom,z-.002),f.p(v,Y,z-.002),f.p(u,y,z-.002));
  b.raw(K('soledadFlank'),p,.965+noise(j+781)*.03);
 }
 return cuts.length;
}

export function createCalvario({record,project,heightAt,visitData,contextData={}}){
 const group=new THREE.Group();group.name='Calvario · ermita, camino y terrazas';const core=new THREE.Group(),land=new THREE.Group(),vegetation=new THREE.Group();core.name='Calvario · ermita de la Soledad';land.name='Calvario · recinto y vía crucis';vegetation.name='Calvario · cipreses y vegetación';group.add(core,land,vegetation);
 const resources={materials:[],textures:[],geometries:[]},textures=Object.fromEntries(['plaster','stone','tiles','paving','wood'].map(t=>[t,texture(t)]));Object.assign(textures,entranceTextures(),{soledadFlank:flankLimewash()});resources.textures.push(...Object.values(textures));
 const polygon=clean(record.footprint,project),a=polygon[0],c=polygon[1],f=frame((a.x+c.x)/2,(a.z+c.z)/2,-Math.atan2(c.z-a.z,c.x-a.x)),local=polygon.map(f.local),width=Math.hypot(c.x-a.x,c.z-a.z),base=(heightAt(a.x,a.z)+heightAt(c.x,c.z))/2+.80,eaves=6.15,ridge=7.70;
 const b=new Batch(),K=kind=>b.key('ermita','hermitage',kind),F=kind=>b.key('fachada','restoration',kind),C=kind=>b.key('hornacinas','ceramic',kind),qa={openings:[],roof:[],paving:[],walls:[],stations:[],trees:[],footings:[],pavementEdges:[],documented:{totalStations:14,facadeNiches:3,exactWaysidePositions:false,interiorModelled:false},section:{available:false}};
 const planComponents=[{id:'ermita',label:'Ermita de la Soledad',kind:'building',period:'hermitage',coordinates:record.footprint,sourceId:'cv-osm',interpretive:false}];
 // Side and apsidal perimeter retains the complete mapped outline. The north
 // facade is modelled separately with real openings and restored white joints.
 for(let i=1;i<polygon.length;i++){const p=polygon[i],q=polygon[(i+1)%polygon.length],len=Math.hypot(q.x-p.x,q.z-p.z),ff=frame((p.x+q.x)/2,(p.z+q.z)/2,-Math.atan2(q.z-p.z,q.x-p.x)),low=Math.min(heightAt(p.x,p.z),heightAt(q.x,q.z),base)-base-.6,top=i>=3&&i<=8?5.9:4.55;if(i===1||i===polygon.length-1){const side=i===1?'exterior-izquierdo':'exterior-derecho';
   const holes=buildSoledadFlank(b,k=>b.key('ermita-laterales','hermitage',k),ff,len,low,top,base,side);
   (qa.ermitaFlanks??=[]).push({side,edge:i,width:len,recesses:holes,depthNotSurveyed:true});
  }else shape(b,K('plaster'),rect(len,top-low),ff,base+low,0,.42);qa.footings.push({id:'perimetro-'+i,bottom:base+low,frame:{x:ff.x,z:ff.z,yaw:ff.yaw},width:len,depth:.42});}
 // Broad facade with its characteristic concave shoulders and small belfry.
 const w=width/2,frontGround=Array.from({length:25},(_,i)=>f.world(-w+width*i/24,-.27)),frontBottom=Math.min(...frontGround.map(p=>heightAt(p.x,p.z)))-base-.40;
 // Curved white cornice and deliberate short ledges with finials. Keep the
 // georeferenced facade axis, entry and footprint unchanged.
 const bez=(p,a,b,q,n)=>Array.from({length:n},(_,i)=>{
  const t=(i+1)/n,u=1-t;return [0,1].map(k=>u*u*u*p[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t*t*t*q[k]);
 });
 const edge=[ [w,5.75],[w-.25,5.75],[w-.30,6.0],
  ...bez([w-.30,6.0],[4.30,6.00],[3.77,6.52],[3.53,7.37],14),
  [3.47,7.47],[2.98,7.47],
  ...bez([2.98,7.47],[2.82,7.49],[2.56,7.82],[2.52,8.32],10),
  [1.15,8.32],[.93,8.50]];
 const contour=[[-w,frontBottom],[w,frontBottom],...edge,...edge.slice().reverse().map(([x,y])=>[-x,y])],doorW=2.16,doorH=3.12;
 const doorHole=arch(doorW,doorH).map(([x,y])=>[x,y+.02]),niches=[{x:-3.5,y:.55,w:1.00,h:1.70},{x:3.5,y:.55,w:1.00,h:1.70},{x:0,y:4.2,w:.84,h:1.65}];
 shape(b,F('ochre'),contour,f,base,0,.52,[doorHole,...niches.map(n=>arch(n.w,n.h).map(([x,y])=>[x+n.x,y+n.y]))]);qa.footings.push({id:'fachada',bottom:base+frontBottom,frame:{x:f.x,z:f.z,yaw:f.yaw},width,depth:.52});
 // The pale plinth finishes against the leaves and continues along both sides.
 for(const side of [-1,1]){
  const inner=doorW/2+.02, span=w-inner;
  f.box(b,F('facadePlinth'),side*(inner+span/2),base-.18,-.272,span,.91,.045);
 }
 for(let i=2;i<contour.length-1;i++){const p=contour[i],q=contour[i+1];if(p[1]<5.6||q[1]<5.6)continue;for(const[dy,r]of[[0,.105],[.12,.055],[-.11,.055]])b.beam(F('joint'),f.p(p[0],base+p[1]+dy,-.04),f.p(q[0],base+q[1]+dy,-.04),r,.98,8);}
 for(const side of[-1,1])for(const [x,y,scale] of [[w-.30,5.94,.76],[3.50,7.47,1.0]]){
  f.box(b,F('joint'),side*x,base+y+.06,-.033,.22*scale,.105*scale,.23*scale);
  b.cylinder(F('ochre'),...f.p(side*x,base+y+.135*scale,-.033),.051*scale,.087*scale,.115*scale,9);
  ellipsoid(b,F('whiteStone'),f.p(side*x,base+y+.24*scale,-.033),[.073*scale,.080*scale,.073*scale],side+31,1,.91);
 }
 for(const side of[-1,1]){f.box(b,F('joint'),side*(w-.07),base+2.62,-.29,.14,6.04,.06);f.box(b,F('stone'),side*(w-.08),base-.25,-.20,.21,.7,.28);}
 archRing(b,F('joint'),f,doorW+.08,doorH+.05,base+.01,.18,.14,-.31);
 // The restoration photograph shows a rectangular grey double leaf below a
 // white arched tympanum; the painted door is not an arched timber grille.
 shape(b,K('plaster'),arch(doorW-.025,doorH-.025),f,base+.025,-.085,.07);const leafH=2.04;f.box(b,K('door'),0,base+.025+leafH/2,-.15,doorW-.065,leafH,.09);f.box(b,K('shadow'),0,base+.025+leafH/2,-.201,.014,leafH,.012);for(const x of[-.14,.14])f.box(b,K('metal'),x,base+.99,-.22,.032,.15,.038);
 for(let i=0;i<niches.length;i++){const n=niches[i],nf=frame(...[f.world(n.x,0).x,f.world(n.x,0).z,f.yaw]);archRing(b,C('joint'),nf,n.w,n.h,base+n.y,.13,.095,-.32);shape(b,C('plaster'),arch(n.w-.03,n.h-.03),nf,base+n.y+.01,-.05,.035);ceramic(b,C,f,n.x,base+n.y+.38,-.08,n.w*.40,.55,i+31);}
 // Hairline joints radiate around the three glazed-panel recesses in the
 // municipal street-level photo. These strokes are not relief masonry.
 for(const n of niches){
  const r=n.w/2+.102, spring=n.y+n.h-n.w/2;
  for(let i=1;i<8;i++){
   const a=PI*i/8,Cos=Math.cos(a),Sin=Math.sin(a);
   b.beam(F('joint'),f.p(n.x+r*Cos,base+spring+r*Sin,-.278),f.p(n.x+(r+.255)*Cos,base+spring+(r+.255)*Sin,-.278),.017,1,6);
  }
  const p=[];
  for(let i=0;i<32;i++){
   const a=i*PI/32,aa=(i+1)*PI/32;
   const pos=(ang,rr)=>f.p(n.x+rr*Math.cos(ang),base+spring+rr*Math.sin(ang),-.279);
   quad(p,pos(a,r+.245),pos(aa,r+.245),pos(aa,r+.272),pos(a,r+.272));
  }
  b.raw(F('joint'),p);
 }
 // Closed two-pitch nave roof, low side chapels and a separate polygonal apse.
 const naveHalf=3.64,roofFront=.30,roofBack=7.12;
 for(const side of[-1,1]){const p=[];quad(p,f.p(side*naveHalf,base+eaves,roofFront),f.p(side*naveHalf,base+eaves,roofBack),f.p(0,base+ridge,roofBack),f.p(0,base+ridge,roofFront));b.raw(K('tiles'),p,.97);const gp=[];gp.push(...f.p(-naveHalf,base+eaves,roofBack),...f.p(naveHalf,base+eaves,roofBack),...f.p(0,base+ridge,roofBack));b.raw(K('plaster'),gp);}
 for(const side of[-1,1]){const mid=(roofFront+roofBack)/2,wp=f.world(side*naveHalf,mid),wf=frame(wp.x,wp.z,f.yaw+side*PI/2),holes=[2.05,5.06].map(z=>rect(.58,.74,side*(mid-z),5.15));shape(b,K('plaster'),rect(roofBack-roofFront,eaves),wf,base,0,.30,holes);}
 for(const side of[-1,1]){const p=[];quad(p,f.p(side*(w+.15),base+4.55,.30),f.p(side*(w+.15),base+4.55,6.96),f.p(side*3.57,base+5.12,6.96),f.p(side*3.57,base+5.12,.30));b.raw(K('tiles'),p,.89);for(const z of[.65,3.55,6.55]){f.box(b,K('plaster'),side*3.73,base+5.35,z,.43,1.62,.47);const q=[];quad(q,f.p(side*3.47,base+6.24,z-.30),f.p(side*3.47,base+6.24,z+.30),f.p(side*4.05,base+5.98,z+.30),f.p(side*4.05,base+5.98,z-.30));b.raw(K('tiles'),q,.94);}for(const z of[2.05,5.06]){const wf=frame(f.world(side*3.72,z).x,f.world(side*3.72,z).z,f.yaw+side*PI/2);wf.box(b,K('shadow'),0,base+5.52,0,.58,.74,.055);wf.box(b,K('glass'),0,base+5.52,.035,.48,.66,.025);for(const xx of[-.19,0,.19])wf.box(b,K('metal'),xx,base+5.52,.075,.025,.68,.025);}}
 const apse=local.slice(2,11),ac={x:0,z:7.21};for(let i=0;i<apse.length;i++){const p=apse[i],q=apse[(i+1)%apse.length],v=[];v.push(...f.p(p.x,base+5.92,p.z),...f.p(q.x,base+5.92,q.z),...f.p(ac.x,base+6.95,ac.z));b.raw(K('tiles'),v,.88+noise(i)*.10);}
 // Modelled curved clay covers and a continuous rounded ridge. Photo
 // 2018: adjacent pieces differ in fired colour and surface weathering.
 const tileKinds=['tiles','tileRose','tileOchre','tileUmber','tileDull'];
 const roofSlope=(ridge-eaves)/naveHalf;
 const roofY=x=>eaves+(naveHalf-x)*roofSlope;
 function curvedTile(side,across,along,length,ra,rb,lift=0){
  const points=[],knee=7;
  for(let i=0;i<knee;i++){
   const t=i*Math.PI/knee,u=(i+1)*Math.PI/knee;
   const p=(end,theta)=>{
    const x=across+end*length*.5,r=end<0?ra:rb;
    return f.p(side*x,base+roofY(x)+lift+Math.sin(theta)*r,along+Math.cos(theta)*r);
   };
   quad(points,p(-1,t),p(+1,t),p(+1,u),p(-1,u));
  }
  return points;
 }
 for(const side of[-1,1])for(let row=0;row<20;row++){
  const near=.47+.337*row;
  for(let col=0;col<11;col++){
   const x=.175+.328*col,j=row*83+col*11+(side===1?909:0),z=near+.018*(noise(j+24)-.5);
   const r=.090+noise(j+3)*.018,variant=noise(j+53),kind=tileKinds[variant<.28?0:variant<.54?1:variant<.76?2:variant<.91?3:4];
   b.raw(K(kind),curvedTile(side,x,z,.367,r*.93,r,.012),.76+noise(j+61)*.34);
  }
 }
 for(let row=0;row<23;row++){
  const z0=.245+.302*row,z1=z0+.318,p=[],r=.132;
  for(let i=0;i<8;i++){
   const t=i*PI/8,u=(i+1)*PI/8;
   const point=(angle,z)=>f.p(r*Math.cos(angle),base+ridge-.015+r*Math.sin(angle),z);
   quad(p,point(t,z0),point(t,z1),point(u,z1),point(u,z0));
  }
  b.raw(K(tileKinds[row%6===3?3:row%4===0?2:0]),p,.86+noise(row*89)*.22);
 }
 for(const side of[-1,1])f.box(b,K('stone'),side*(w+.14),base+4.49,3.63,.12,.15,6.72);
  // Visible tile noses form a broken, rounded edge above the limewash.
  // Leave the two-pitch nave, roof panes, well and route levels as authored.
  const wingK=k=>b.key('aleros-laterales','hermitage',k);
  for(const side of[-1,1]){
   const start=.43, end=6.83, n=22, step=(end-start)/n;
   for(let i=0;i<n;i++){
    const seed=3187+(side>0?801:0)+i*93, shift=(noise(seed)-.5)*.021;
    const z=start+(i+.50)*step+shift, nose=w+.227+.035*(noise(seed+1)-.5);
    const tail=w-.165+.016*(noise(seed+2)-.5), outer=.089+noise(seed+3)*.008, inner=outer*.84;
    const pos=(back,a)=>f.p(side*(back?tail:nose),base+(back?4.617:4.543)+Math.sin(a)*(back?inner:outer),
                            z+Math.cos(a)*(back?inner:outer));
    const top=[],lip=[];
    for(let j=0;j<7;j++){
     const a=j*PI/7,c=(j+1)*PI/7;
     quad(top,pos(false,a),pos(true,a),pos(true,c),pos(false,c));
     const p=pos(false,a),q=pos(false,c),y=.017;
     quad(lip,p,q,[q[0],q[1]-y,q[2]],[p[0],p[1]-y,p[2]]);
    }
    const hue=noise(seed+6),kind=hue<.37?'tileDull':hue<.65?'tileUmber':hue<.86?'tiles':'tileOchre';
    b.raw(wingK(kind),top,.77+noise(seed+7)*.28);
    b.raw(wingK('tileUmber'),lip,.64+noise(seed+9)*.29);
   }
   (qa.ermitaWingEaves??=[]).push({side,visibleTileNoses:n,approximate:true});
  }
 // Espadaña: triangular cap, pointed opening and pale finials independently
 // visible in the 2018 rear photograph. The documented bell is retained.
 const bf=f,bellY=base+8.72,belfryBase=base+8.36,bellShape=[[-.65,0],[.65,0],[.65,1.04],[0,1.53],[-.65,1.04]];
 const bellHole=lancet(.57,.98),holeBase=.23;
 shape(b,K('ochre'),bellShape,bf,belfryBase,.04,.48,[bellHole.map(([x,y])=>[x,y+holeBase])]);
 const trim=[...lancet(.70,1.055),...bellHole.slice().reverse()];
 shape(b,K('joint'),trim,bf,belfryBase+holeBase,-.224,.052);
 for(let i=2;i<=3;i++)b.beam(K('joint'),f.p(bellShape[i][0],belfryBase+bellShape[i][1],.04),f.p(bellShape[i+1][0],belfryBase+bellShape[i+1][1],.04),.035,.98,8);
 for(const side of[-1,1]){
  const x=side*.885;
  f.box(b,K('whiteStone'),x,belfryBase+.049,.055,.258,.115,.267);
  b.cylinder(K('whiteStone'),...f.p(x,belfryBase+.168,.055),.057,.084,.127,9,.99);
  ellipsoid(b,K('whiteStone'),f.p(x,belfryBase+.296,.055),[.088,.087,.088],side+19,1,1.03);
 }
 const profile=[[.125,0],[.125,.025],[.105,.04],[.083,.08],[.063,.15],[.045,.19],[.027,.20]],bell=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),32);b.geom(b.key('campana','hermitage','bronze'),bell,new THREE.Matrix4().makeTranslation(...f.p(0,bellY,.04)));bell.dispose();f.box(b,b.key('campana','hermitage','wood'),0,bellY+.255,.04,.55,.11,.11);b.cylinder(b.key('campana','hermitage','metal'),...f.p(0,bellY+.045,.04),.012,.012,.23,8);cross(b,K('metal'),f,0,belfryBase+1.53,.04,.61);
 qa.openings.push({id:'espadaña',kind:'belfry',origin:f.p(.20,base+9.02,-.60),direction:[Math.sin(f.yaw),0,Math.cos(f.yaw)],distance:1.4,width:.12});
 // Rounded, concentric stone treads visible in the 2022 front and oblique views.
 qa.entranceSteps=[];
 for(let i=0;i<4;i++){
  const radius=2.48-i*.32,depth=1.65-i*.31,top=base-.58+i*.20,outline=[];
  for(let j=0;j<=20;j++){const a=j*PI/20;outline.push(f.world(radius*Math.cos(a),-.29-depth*Math.sin(a)));}
  const bottom=Math.min(top-.18,...outline.map(p=>heightAt(p.x,p.z)-.32));
  flat(b,b.key('peldaños-ermita','hermitage','stone'),outline,top,.79+i*.025);
  const risers=[];for(let j=1;j<outline.length;j++){const a=outline[j-1],c=outline[j];quad(risers,[a.x,bottom,a.z],[c.x,bottom,c.z],[c.x,top,c.z],[a.x,top,a.z]);}
  b.raw(K('stone'),risers,.77+i*.025);qa.entranceSteps.push({index:i,top,bottom,polygon:outline});
 }
 b.finish(core,resources,textures);
 for(const mesh of core.children)if(mesh.userData.component==='peldaños-ermita')mesh.userData.publicWalkingSurface=true;
 // A repeating painted course retains fine joints at a distance through mipmaps.
 // Each pair of courses occupies 1.12 m vertically; the front's local axis
 // keeps the pattern level around the openings even though the building is rotated.
 const swatch=document.createElement('canvas');swatch.width=swatch.height=256;
 const brush=swatch.getContext('2d');
 brush.fillStyle='#c99154';brush.fillRect(0,0,256,256);
 for(let i=0;i<3500;i++){
  brush.fillStyle=i%2?'rgba(71,48,32,.075)':'rgba(255,250,230,.095)';
  brush.fillRect(noise(i+311)*256,noise(i+852)*256,1.4,1.2);
 }
 brush.fillStyle='#f4e8d2';
 for(const y of [0,128])brush.fillRect(0,y,256,5);
 brush.fillRect(0,0,5,128);brush.fillRect(128,128,5,128);
 const painted=new THREE.CanvasTexture(swatch);painted.colorSpace=THREE.SRGBColorSpace;
 painted.wrapS=painted.wrapT=THREE.RepeatWrapping;painted.anisotropy=4;resources.textures.push(painted);
 const frontMesh=core.children.find(m=>m.userData.component==='fachada'&&m.userData.materialKind==='ochre');
 const pos=frontMesh.geometry.attributes.position,uv=frontMesh.geometry.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const at=f.local({x:pos.getX(i),z:pos.getZ(i)});
  uv.setXY(i,at.x/1.12,(pos.getY(i)-base-.12)/1.12);
 }
 const facadeMaterial=frontMesh.material;
 facadeMaterial.userData.bakeColor=facadeMaterial.color.getHex();
 facadeMaterial.color.set('#ffffff');facadeMaterial.map=painted;
 frontMesh.userData.baseMap=painted;frontMesh.userData.baseColor.copy(facadeMaterial.color);
 const front= f.world(0,-2.7),forecourt=[[-5.0,-3.45],[5.0,-3.45],[5.0,-.38],[-5.0,-.38]].map(([x,z])=>f.world(x,z));
 const route=(record.path||[]).map(ll=>project(...ll)),wallLines=(record.retainingWalls||[]).map(w=>({id:w.id,points:w.coordinates.map(ll=>project(...ll))})),pavingBindings=[],grounded=[],wallBindings=[];
 // Close raised paving edges into the hillside. The walkable upper surface
 // keeps its original coordinates; only the buried side faces are added.
 function pavingSkirt(batch,key,a,c,id,depth=.35){const ya=heightAt(a.x,a.z),yc=heightAt(c.x,c.z),v=[];quad(v,[a.x,ya+.13,a.z],[c.x,yc+.13,c.z],[c.x,yc-depth,c.z],[a.x,ya-depth,a.z]);batch.raw(key,v);qa.pavementEdges.push({id,a:{x:a.x,z:a.z},c:{x:c.x,z:c.z},depth});}
 function buildRibbon(points,width,id,stair=false){const meshGroup=new THREE.Group();meshGroup.name='Calvario · '+id;land.add(meshGroup);const rb=new Batch(),R=kind=>rb.key(id,'route',kind),sampled=[];for(let i=1;i<points.length;i++){const a=points[i-1],c=points[i],len=Math.hypot(c.x-a.x,c.z-a.z);
 const nearEntrance=id==='camino'&&Math.min(Math.hypot(a.x-route[0].x,a.z-route[0].z),Math.hypot(c.x-route[0].x,c.z-route[0].z))<17;
 const n=Math.max(1,Math.ceil(len/(nearEntrance?.22:.55)));for(let j=0;j<n;j++)sampled.push({x:a.x+(c.x-a.x)*j/n,z:a.z+(c.z-a.z)*j/n});}sampled.push(points.at(-1));
 const sections=sampled.map((p,i)=>{const a=sampled[Math.max(0,i-1)],c=sampled[Math.min(sampled.length-1,i+1)],l=Math.hypot(c.x-a.x,c.z-a.z)||1;return{...p,nx:-(c.z-a.z)/l,nz:(c.x-a.x)/l};});
 for(let i=1;i<sections.length;i++){const a=sections[i-1],c=sections[i];
 const divisions=id==='camino'&&Math.hypot(a.x-route[0].x,a.z-route[0].z)<18?12:4;
 for(let across=0;across<divisions;across++){const u=-width/2+across*width/divisions,v=u+width/divisions,pts=[[a.x+a.nx*u,a.z+a.nz*u],[c.x+c.nx*u,c.z+c.nz*u],[c.x+c.nx*v,c.z+c.nz*v],[a.x+a.nx*v,a.z+a.nz*v]],p=[];quad(p,...pts.map(([x,z])=>[x,heightAt(x,z)+.13,z]));rb.raw(R('paving'),p,.96+noise(i*3+across)*.06);}for(const side of[-1,1])pavingSkirt(rb,R('pavingEdge'),{x:a.x+a.nx*width/2*side,z:a.z+a.nz*width/2*side},{x:c.x+c.nx*width/2*side,z:c.z+c.nz*width/2*side},id);if(i%3===0)for(const side of[-1,1]){const p={x:a.x+a.nx*width/2*side,z:a.z+a.nz*width/2*side},q={x:c.x+c.nx*width/2*side,z:c.z+c.nz*width/2*side};rb.beam(R('stone'),[p.x,heightAt(p.x,p.z)+.20,p.z],[q.x,heightAt(q.x,q.z)+.20,q.z],.06,.94,6);}}
 for(const end of[sections[0],sections.at(-1)])for(let across=0;across<4;across++){const u=-width/2+across*width/4,v=u+width/4;pavingSkirt(rb,R('pavingEdge'),{x:end.x+end.nx*u,z:end.z+end.nz*u},{x:end.x+end.nx*v,z:end.z+end.nz*v},id);}
 if(stair){for(let i=1;i<sections.length;i++){const a=sections[i-1],c=sections[i],len=Math.hypot(c.x-a.x,c.z-a.z),y0=heightAt(a.x,a.z),y1=heightAt(c.x,c.z),top=Math.max(y0,y1)+.17,h=Math.abs(y1-y0)+.18;rb.box(R('stone'),(a.x+c.x)/2,top-h/2,(a.z+c.z)/2,len+.025,h,width,-Math.atan2(c.z-a.z,c.x-a.x),.95+noise(i)*.06);}}
 rb.finish(meshGroup,resources,textures);meshGroup.traverse(m=>{if(m.isMesh){if(id==='explanada'&&m.userData.materialKind==='paving')m.userData.publicWalkingSurface=true;pavingBindings.push({mesh:m,source:m.geometry.attributes.position.array.slice()});}});qa.paving.push({id,widthM:width,samples:sections.length,sourcePolyline:points.map(geo),groundClearanceM:.13,stair});return{group:meshGroup,sections};}
 const main=buildRibbon(route,2.65,'camino');const branch=buildRibbon([route[44],front],3.0,'explanada');
 // Keep the four observed treads and their existing contour. Only blend
 // the minimal bit of modelled ground in front of the bottom tread, and
 // let the walker use the actual top faces rather than the underlying DEM.
 const paving=new Batch(),courtFaces=[],courtU=40,courtV=24,floor0=qa.entranceSteps[0].top;
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 const edgeU=[-5,5],edgeV=[-3.45,-.38];
 const grade=(u,v)=>{
  const q=f.world(u,v),outer=heightAt(q.x,q.z)+.13;
  const along=smooth((v+3.45)/1.49)*(1-smooth((v+1.78)/.58)),across=1-smooth((Math.abs(u)-.82)/1.31);
  return f.p(u,outer+Math.max(0,floor0-.16-outer)*along*across,v);
 };
 for(let i=0;i<courtU;i++)for(let j=0;j<courtV;j++){
  const u=edgeU[0]+(edgeU[1]-edgeU[0])*i/courtU,U=edgeU[0]+(edgeU[1]-edgeU[0])*(i+1)/courtU;
  const v=edgeV[0]+(edgeV[1]-edgeV[0])*j/courtV,V=edgeV[0]+(edgeV[1]-edgeV[0])*(j+1)/courtV;
  quad(courtFaces,grade(u,v),grade(u,V),grade(U,V),grade(U,v));
 }
 paving.raw(paving.key('explanada','route','paving'),courtFaces);
 for(let i=0;i<forecourt.length;i++)pavingSkirt(paving,paving.key('explanada','route','pavingEdge'),forecourt[i],forecourt[(i+1)%forecourt.length],'explanada',.60);
 paving.finish(land,resources,textures);
 for(const mesh of land.children)if(mesh.isMesh){
  if(mesh.userData.component==='explanada'&&mesh.userData.materialKind==='paving')mesh.userData.publicWalkingSurface=true;
  pavingBindings.push({mesh,source:mesh.geometry.attributes.position.array.slice()});
 }
 for(const item of record.stairs||[])buildRibbon(item.coordinates.map(ll=>project(...ll)),1.8,'escalera-'+item.id,true);
 // Georeferenced limewashed rubble walls. The shallow relief preserves each
 // course's irregular masonry while the continuous backing prevents pinholes.
 for(const line of wallLines){const wb=new Batch(),W=kind=>wb.key('muro-'+line.id,'route',kind);for(let i=1;i<line.points.length;i++){const a=line.points[i-1],c=line.points[i],len=Math.hypot(c.x-a.x,c.z-a.z),n=Math.max(1,Math.ceil(len/.72)),nx=-(c.z-a.z)/len,nz=(c.x-a.x)/len;for(let j=0;j<n;j++){const t=j/n,tt=(j+1)/n,p={x:a.x+(c.x-a.x)*t,z:a.z+(c.z-a.z)*t},q={x:a.x+(c.x-a.x)*tt,z:a.z+(c.z-a.z)*tt},y=heightAt(p.x,p.z),yy=heightAt(q.x,q.z),v=[];for(const s of[-1,1])quad(v,[p.x+nx*.24*s,y-1.40,p.z+nz*.24*s],[q.x+nx*.24*s,yy-1.40,q.z+nz*.24*s],[q.x+nx*.24*s,yy+.53,q.z+nz*.24*s],[p.x+nx*.24*s,y+.53,p.z+nz*.24*s]);quad(v,[p.x-nx*.24,y+.53,p.z-nz*.24],[q.x-nx*.24,yy+.53,q.z-nz*.24],[q.x+nx*.24,yy+.53,q.z+nz*.24],[p.x+nx*.24,y+.53,p.z+nz*.24]);wb.raw(W('terraceCap'),v,.98+noise(i*71+j)*.026);// Irregular exposed stones sit in wide, limewashed mortar beds.
 for(const side of [-1,1]){
  const stones=[];
  for(let row=0;row<5;row++){
   const seed=i*127+j*13+row*43, y0=-1.17+row*.33+.065*noise(seed);
   const edge=(t,dy,out)=>[p.x+(q.x-p.x)*t+nx*out*side,y+(yy-y)*t+y0+dy,p.z+(q.z-p.z)*t+nz*out*side];
   const lo=.04+.1*noise(seed+6),hi=.86+.1*noise(seed+1),h=.24+.07*noise(seed+2);
   const face=[edge(lo,.07,.248),edge(lo+.06,0,.265),edge(hi-.08,.025,.275),edge(hi,h*.55,.267),edge(hi-.08,h,.253),edge(lo+.13,h-.015,.260)];
   for(let k=1;k<face.length-1;k++)stones.push(...face[0],...face[k],...face[k+1]);
  }
  wb.raw(W('terraceStone'),stones,.965+noise(i*71+j)*.052);
 }
 }}const wg=new THREE.Group();wg.name='Calvario · muro '+line.id;wb.finish(wg,resources,textures);land.add(wg);wg.traverse(m=>{if(m.isMesh)wallBindings.push({mesh:m,source:m.geometry.attributes.position.array.slice()});});qa.walls.push({osmId:line.id,coordinates:line.points.map(geo),heightAboveGradeM:.53,depthBelowGradeM:1.40,finish:'Limewashed rubble; visual match to public photographs, estimates unchanged',metricStatus:'Mapped line; wall thickness and vertical profile estimated'});planComponents.push({id:'muro-'+line.id,label:'Muro de terraza',kind:'wall',closed:false,period:'route',coordinates:line.points.map(geo),sourceId:'cv-osm',interpretive:false});}
 // Positions follow the turns in Lepervanche's annotated 2022 aerial view.
 // Fractions refer to the OSM centreline. These are observation points, not
 // surveyed coordinates of buildings. I is at the gate and XIV at the chapel.
 const turns=[
  [0,0],[1,.12],[3,.24],[6,.16],[8,.53],[13,.62],[17,.62],
  [20,.46],[26,.65],[30,.32],[33,.23],[38,.16],[41,.56]
 ];
 const numerals=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'];
 function routeSample(segment,t){
  const a=route[segment],c=route[segment+1],dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);
  return {x:a.x+t*dx,z:a.z+t*dz,dx:dx/len,dz:dz/len};
 }
 const stationStops=turns.map(([segment,t])=>routeSample(segment,t)),stationData=[];
 function wayside(p,number,side){
  const nx=-p.dz*side,nz=p.dx*side,x=p.x+nx*1.91,z=p.z+nz*1.91;
  const ss=frame(x,z,Math.atan2(nx,nz)),sy=heightAt(x,z),sb=new Batch();
  const S=kind=>sb.key('casalicios','ceramic',kind),sg=new THREE.Group();
  sg.position.y=sy;
  const hood=arch(.58,.91).map(([u,y])=>[u,y+1.08]);
  shape(sb,S(number===11?'lime':'plaster'),rect(1.16,2.32,0,-.16),ss,0,0,.77,[hood]);
  if(number===3){
   // The close view of III (2019) shows an off-white recess and sill with a
   // projecting brown glazed frame. Use modeled surfaces, not the photograph
   // or a copy of the painting; its original is linked in the guide.
   const D=k=>sb.key('casalicio-iii','ceramic',k);
   const p=(u,y,v)=>ss.p(u,y,v),box=(k,u,y,v,w,h,d)=>ss.box(sb,D(k),u,y,v,w,h,d);
   const q=(k,u0,u1,y0,y1,v,tint=1)=>{const a=[];quad(a,p(u0,y0,v),p(u1,y0,v),p(u1,y1,v),p(u0,y1,v));sb.raw(D(k),a,tint);};
   const front=-.382,back=.294,sill=1.086,hw=.29;
   shape(sb,D('lime'),hood,ss,0,back,.041);
   // Lower the apparent dark cavity: a horizontal limewashed sill extends
   // forward from the framed panel but does not protrude into the path.
   box('iiiFloor',0,sill-.022,(front+back)/2,.576,.043,back-front);
   for(const side of[-1,1]){
    const v=[],x=side*.286;
    quad(v,p(x,sill+.015,front+.011),p(x,sill+.015,back),p(x,1.687,back),p(x,1.687,front+.011));
    sb.raw(D('limeRecess'),v,side<0?.94:1.04);
   }
   for(let i=0;i<16;i++){
    const a=PI*i/16,c=PI*(i+1)/16,Q=(t,v)=>p(Math.cos(t)*hw,1.699+Math.sin(t)*hw,v),verts=[];
    quad(verts,Q(a,front),Q(c,front),Q(c,back),Q(a,back));
    sb.raw(D('limeTrim'),verts,1);
   }
   const x0=-.245,x1=.245,y0=1.225,y1=1.79,edge=.043,face=.23;
   box('iiiMoulding',0,y0-edge/2,face,x1-x0+edge*2,edge,.055);
   box('iiiMoulding',0,y1+edge/2,face,x1-x0+edge*2,edge,.055);
   for(const x of[x0-edge/2,x1+edge/2])box('iiiMoulding',x,(y0+y1)/2,face,edge,y1-y0,.055);
   for(const x of[x0-.013,x1+.013])box('iiiGlazeEdge',x,(y0+y1)/2,face-.031,.010,y1-y0+.02,.011);
   for(const y of[y0-.014,y1+.014])box('iiiGlazeEdge',0,y,face-.031,x1-x0+.03,.010,.011);
   // Neutral fired tiles in the registered frame. No figurative details or
   // lettering are guessed. Retain the tile divisions as construction detail.
   const cols=3, rows=4,stepX=(x1-x0)/cols,stepY=(y1-y0)/rows;
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const u=x0+i*stepX,y=y0+j*stepY;
    q('iiiCeramic',u+.002,u+stepX-.002,y+.002,y+stepY-.002,face+.012,.91+j*.022+noise(i*11+j+7)*.12);
   }
   // Thin glaze edges and irregular minor losses observed along the lower
   // frame; these are material variation, not copied texture.
   for(let j=0;j<8;j++){
    const u=x0+.012+j*.066,y=y0-.037+noise(j+51)*.014;
    q('iiiGlazeEdge',u,u+.010+noise(j+115)*.015,y,y+.005+.004*(j%3),face-.029,.94);
   }
  }else{
   shape(sb,S('shadow'),hood,ss,0,.26,.025);
   if(number===11){
    // No reliable view of the individual azulejos: keep a pale backing
    // without assigning a figurative image or fake inscription.
    const D=k=>sb.key('casalicio-xi','ceramic',k);
    ss.box(sb,D('iiiMoulding'),0,1.44,.22,.508,.645,.055);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
     ss.box(sb,D('iiiFloor'),(i-1)*.153,1.44+(j-1.5)*.148,.188,.150,.145,.024,0,.83+noise(i*117+j*29)*.12);
    }
   }else ceramic(sb,S,ss,0,1.15,.22,.48,.64,number);
  }
  if(number===11){
   // The front photograph at XI shows a pale arch around the grille and
   // a tight cap with an outward lip; the footprint is not surveyed.
   const D=k=>sb.key('casalicio-xi','ceramic',k);
   archRing(sb,D('limeTrim'),frame(x,z,ss.yaw),.58,.91,1.08,.031,.040,-.389);
   ss.box(sb,D('limeTrim'),0,1.074,-.395,.658,.063,.17);
   for(let j=-3;j<=3;j++){
    const u=j*.071,cap=1.7+Math.sqrt(.282*.282-u*u);
    ss.box(sb,D('iiiIron'),u,(1.093+cap)/2,-.400,.012,cap-1.093,.019);
   }
   for(const y of[1.23,1.45,1.67])ss.box(sb,D('iiiIron'),0,y,-.404,.552,.012,.017);
  }else{
   for(let j=-2;j<=2;j++){
    const u=j*.10,cap=1.70+Math.sqrt(.29*.29-u*u);
    ss.box(sb,number===3?sb.key('casalicio-iii','ceramic','iiiIron'):S('metal'),u,(1.09+cap)/2,number===3?-.405:-.34,.014,cap-1.09,.018);
   }
   ss.box(sb,number===3?sb.key('casalicio-iii','ceramic','iiiIron'):S('metal'),0,1.55,number===3?-.405:-.34,.57,.018,.018);
  }
  ss.box(sb,S('stone'),0,.12,0,1.27,.27,.86);
  if(number===11){
   const D=k=>sb.key('casalicio-xi','ceramic',k);
   ss.box(sb,D('limeTrim'),0,2.19,0,1.24,.052,.864);
   ss.box(sb,D('limeTrim'),0,2.245,0,1.305,.056,.941);
   ss.box(sb,D('lime'),0,2.285,0,1.27,.025,.901);
  }else ss.box(sb,S('joint'),0,2.21,0,1.27,.12,.90);
  const roof=[],corners=[[-.65,-.48],[.65,-.48],[.65,.48],[-.65,.48]];
  for(let j=0;j<4;j++){const [u,v]=corners[j],[uu,vv]=corners[(j+1)%4];roof.push(...ss.p(u,2.27,v),...ss.p(uu,2.27,vv),...ss.p(0,2.78,0));}
  sb.raw(S('whiteStone'),roof,.91);cross(sb,S('metal'),ss,0,2.78,0,.27);
  sb.finish(sg,resources,textures);land.add(sg);grounded.push({group:sg,x,z,base:sy});
  const station={x,z,base:sy,normal:{x:-nx,z:-nz},number};
  stationData.push(station);qa.stations.push({id:'casalicio-'+number,coordinate:geo(station),placement:'Sector from 2022 photo itinerary; individual footprint approximate'});
  planComponents.push({id:'casalicio-'+number,label:'Casalicio junto al sector '+numerals[number-1],kind:'station',period:'ceramic',coordinates:[geo(station)],sourceId:'cv-fotos2022',interpretive:true});
  return station;
 }
 for(let i=2;i<stationStops.length;i++){
  const p=stationStops[i];p.shrine=wayside(p,i+1,[3,6,9,13].includes(i+1)?-1:1);
 }
 const gf=entranceFrame(route,frame),gyaw=gf.yaw,gb=new Batch(),gateway=new THREE.Group();
 const entrance=buildEntrance({batch:gb,frame,f:gf,route,heightAt,shape,arch,archRing,flat,quad,geo});
 const gateP=entrance.portal,gy=entrance.landing;
 gb.finish(gateway,resources,textures);
 for(const mesh of gateway.children){
  const {materialKind:kind,component}=mesh.userData;
  // Only the tessellated public plaza faces, stair/threshold treads and short
  // link are walkable. Do not treat the white walls or ornaments as decks.
  if(component==='acceso-pisada'||component==='acceso-enlace'||(component==='acceso'&&['redSetts','pebbleField','borderStone'].includes(kind))){mesh.userData.publicWalkingSurface=true;mesh.userData.publicDeckGridOrigin=true;}
  if(kind!=='redSetts'&&kind!=='pebbleField')continue;
  mesh.material.userData.bakeColor=kind==='redSetts'?0xa18a7d:0xb7a58a;
  const pos=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
  for(let i=0;i<pos.count;i++){
   const p=gf.local({x:pos.getX(i),z:pos.getZ(i)});
   uv.setXY(i,p.x/1.62,p.z/1.55);
  }
 }
 const entryJoin=gateway.children.find(m=>m.userData.component==='acceso-enlace');
 land.add(gateway);planComponents.push(...entrance.plans);
 qa.plaza={outline:entrance.outline,landing:gy,threshold:entrance.threshold,gate:{x:gf.x,z:gf.z,yaw:gyaw},rows:entrance.rows};
 qa.openings.push({id:'arco-acceso',kind:'gateway',origin:gf.p(0,gy+1.80,-.70),direction:[Math.sin(gyaw),0,Math.cos(gyaw)],distance:1.5,width:2.46});
 // Traditional square lanterns visible above the white retaining walls.
 for(const [segment,t,side] of [[3,.82,-1],[11,.36,1],[23,.64,-1],[31,.46,1],[42,.78,-1]]){
  const p=routeSample(segment,t),x=p.x-p.dz*1.9*side,z=p.z+p.dx*1.9*side;
  const lb=new Batch(),A=k=>lb.key('faroles','route',k),lg=new THREE.Group(),sy=heightAt(x,z);
  lb.cylinder(A('metal'),x,.22,z,.11,.17,.44,8);lb.cylinder(A('metal'),x,1.89,z,.045,.082,2.91,8);
  // Photographs show glazing set behind a thin, dark four-sided frame,
  // not a solid yellow block. Keep pole centres and the head height.
  const lf=frame(x,z,0),lower=3.419,upper=3.817,r0=.124,r1=.182;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]],glass=[],top=[];
  for(let i=0;i<4;i++){
   const [u,v]=corners[i],[q,s]=corners[(i+1)%4];
   const pt=(a,b,h,r)=>lf.p(a*r,h,b*r);
   quad(glass,pt(u,v,lower+.010,r0-.005),pt(q,s,lower+.010,r0-.005),pt(q,s,upper-.009,r1-.005),pt(u,v,upper-.009,r1-.005));
   quad(top,pt(u,v,upper+.058,.223),pt(q,s,upper+.058,.223),pt(q,s,3.953,.107),pt(u,v,3.953,.107));
   lb.beam(A('lanternIron'),pt(u,v,lower,r0),pt(u,v,upper+.011,r1),.012,.98,6);
  }
  lb.raw(A('lanternGlass'),glass,.97);lb.raw(A('lanternIron'),top,.92);
  for(const [h,w,d] of [[3.384,.227,.072],[3.417,.276,.034],[3.833,.410,.035],[3.870,.459,.037],[3.953,.226,.021]]){
   lf.box(lb,A('lanternIron'),0,h,0,w,d,w);
  }
  lb.cylinder(A('lanternIron'),x,4.004,z,.014,.026,.097,8);
  lb.cylinder(A('lanternIron'),x,3.342,z,.086,.041,.067,8);
  lg.position.y=sy;lb.finish(lg,resources,textures);
  land.add(lg);grounded.push({group:lg,x,z,base:sy});
 }
 // Cypress crowns are irregular layered volumes, with visible trunks and
 // branchlets, rather than repeated cones. Individual planting is approximate.
 const trees=[...entrance.trees];for(let i=2;i<route.length-5;i+=2){const a=route[i-1],p=route[i],dx=p.x-a.x,dz=p.z-a.z,len=Math.hypot(dx,dz);if(len<.3)continue;const side=i%4?1:-1,x=p.x-dz/len*(3.1+noise(i)*.8)*side,z=p.z+dx/len*(3.1+noise(i)*.8)*side;if(Math.hypot(x-f.x,z-f.z)<12||stationData.some(s=>Math.hypot(x-s.x,z-s.z)<2.2))continue;
  const p25=relocatedCanopies.get(i);
  if(p25){
   const q=project(...p25.coordinate);
   trees.push({...q,height:p25.illustrativeHeightM,seed:i,orthoId:p25.id,canopyForm:p25.canopyForm});
  }else trees.push({x,z,height:7.4+noise(i+83)*5.2,seed:i});}
 for(const t of trees){const tg=new THREE.Group(),tb=new Batch(),T=kind=>tb.key('cipreses','landscape',kind),y=heightAt(t.x,t.z);tg.position.y=y;tb.cylinder(T('bark'),t.x,t.height*.35,t.z,.065,.17,t.height*.70,10,.9);const broad=t.canopyForm==='broader',r=(broad?1.31:.65)+noise(t.seed)*.25;for(let j=0;j<11;j++){const yy=t.height*(.22+j*.065),rad=r*(broad?(.58+.42*Math.sin(Math.PI*(j+1)/12)):(j<4?.65+j*.10:1-(j-4)*.12)),px=t.x+(noise(j+t.seed)-.5)*r*.46,pz=t.z+(noise(j+t.seed+41)-.5)*r*.46;ellipsoid(tb,T(j%3?'leaf':'leafLight'),[px,yy,pz],[rad,t.height*.12,rad*.84],t.seed*11+j,1,.84+noise(j+t.seed)*.20);for(let n=0;n<3;n++){const a=n*PI*2/3+noise(j)*3;ellipsoid(tb,T('leaf'),[px+Math.cos(a)*rad*.55,yy+.08,pz+Math.sin(a)*rad*.55],[rad*.45,t.height*.07,rad*.43],t.seed+j*8+n,0,.88);}}tb.finish(tg,resources,textures);vegetation.add(tg);grounded.push({group:tg,x:t.x,z:t.z,base:y});qa.trees.push({...t,coordinate:geo(t),placement:t.orthoId?'Canopy centred in ICV 2025 true ortho; form and height interpretative.':'Interpretative planting; cypresses documented in Cofradia photographs and Civera2001'});}
 const vb=new Batch();for(let i=0;i<70;i++){const seg=route[2+i%(route.length-5)],x=seg.x+(noise(i+123)-.5)*18,z=seg.z+(noise(i+333)-.5)*7;if(route.some(p=>Math.hypot(p.x-x,p.z-z)<2.7)||Math.hypot(x-f.x,z-f.z)<13)continue;const p={x,z},y=heightAt(x,z),h=.18+noise(i)*.42;ellipsoid(vb,vb.key('sotobosque','landscape',i%3?'leafLight':'rock'),[x,y+h*.35,z],[.35+noise(i+8)*.40,h,.30+noise(i+19)*.40],i,1,.92);}
 vb.finish(vegetation,resources,textures);vegetation.children.filter(m=>m.isMesh).forEach(m=>wallBindings.push({mesh:m,source:m.geometry.attributes.position.array.slice()}));
 planComponents.push({id:'camino',label:'Camino cartografiado',kind:'path',closed:false,period:'route',coordinates:record.path,sourceId:'cv-osm',interpretive:false},{id:'explanada',label:'Llegada a la ermita',kind:'path',closed:false,period:'route',coordinates:[geo(route[44]),geo(front)],sourceId:'cv-osm',interpretive:true},{id:'acceso',label:'Arco de acceso',kind:'gate',period:'route',coordinates:[geo(gateP)],sourceId:'cv-fotos2022',interpretive:true});
 group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(group),focuses={},stops=new Map((visitData?.stops||[]).map(s=>[s.id,s]));
 function addFocus(id,p,y,r,offset,closeOffset,components,region){const target=new THREE.Vector3(p.x,y,p.z),box=new THREE.Box3(target.clone().add(new THREE.Vector3(-r,-Math.min(r,Math.max(0,y-heightAt(p.x,p.z))),-r)),target.clone().addScalar(r));const s=stops.get(id);return focuses[id]={id,label:s?.title||id,coordinates:geo(p),target,bounds:box,offset,closeOffset,components:components||[],regionId:s?.regionId||region,kind:id==='calvario-conjunto'?'overview':'feature',requiresSection:false,minDistance:Math.max(4,r*1.4),sourceConfidence:'Cartographic exterior; camera and architectural details approximate'};}
 const frontNormal={x:-Math.sin(f.yaw),z:-Math.cos(f.yaw)},frontOff=(d,h,side=0)=>[frontNormal.x*d+Math.cos(f.yaw)*side,h,frontNormal.z*d-Math.sin(f.yaw)*side];
 const centre={x:route[24].x,z:route[24].z};addFocus('calvario-conjunto',centre,heightAt(centre.x,centre.z)+14,44,[73,76,-86],[41,40,-48],[],'llegada');
 const entranceOff=(d,h)=>[-Math.sin(gyaw)*d,h,-Math.cos(gyaw)*d];
 addFocus('calvario-acceso',gf.world(0,-2.2),gy+1.90,4.6,entranceOff(16.2,3.6),entranceOff(11.2,1.35),['acceso'],'llegada');
 const st=(record.stairs?.[0]?.coordinates||record.path.slice(0,2)).map(ll=>project(...ll)),sp={x:(st[0].x+st.at(-1).x)/2,z:(st[0].z+st.at(-1).z)/2};addFocus('calvario-escalinata',sp,heightAt(sp.x,sp.z)+1.5,5,[16,12,-9],[8,5,-5],['escalera-733321150'],'llegada');
 const routeFocus=(id,index,r,dy,off,near,components)=>{const p=route[index];return addFocus(id,p,heightAt(p.x,p.z)+dy,r,off,near,components,'camino');};
 routeFocus('calvario-zigzag',18,18,7,[26,35,-30],[19,13,-15],['camino']);
 const shrine=stationData[5],shrineOff=(d,h)=>[shrine.normal.x*d,h,shrine.normal.z*d];addFocus('calvario-casalicios',shrine,shrine.base+1.7,2.0,shrineOff(8,2),shrineOff(5,.6),['casalicios'],'camino');addFocus('calvario-ceramica',shrine,shrine.base+1.7,.85,shrineOff(5,.60),shrineOff(3,.30),['casalicios'],'camino');
 routeFocus('calvario-muros',23,7,2,[13,13,-14],[8,5,-8],['muro-'+wallLines[3].id]);routeFocus('calvario-cipreses',30,9,4,[18,15,-17],[10,7,-9],['cipreses']);
 addFocus('calvario-explanada',front,base+.45,6,frontOff(24,17),frontOff(12,5),['explanada'],'ermita');
 const fp=f.world(0,-.40);addFocus('calvario-fachada',fp,base+4.7,6.2,frontOff(28,9,3),frontOff(17,2.5),['fachada','ermita'],'ermita');addFocus('calvario-portada',fp,base+1.8,1.9,frontOff(12,3),frontOff(6,1.0),['ermita'],'ermita');
 const np=f.world(0,-.42);addFocus('calvario-hornacinas',np,base+4.95,3.8,frontOff(18,4),frontOff(10,1.0),['hornacinas'],'ermita');
 const lp=f.world(w+.50,3.7),sideOff=(d,h)=>[Math.cos(f.yaw)*d,h,-Math.sin(f.yaw)*d];addFocus('calvario-laterales',lp,base+4.0,5,sideOff(22,12),sideOff(11,4),['ermita','ermita-laterales'],'ermita');
 const bp=f.world(0,-.25);addFocus('calvario-campana',bp,bellY+.17,1.1,frontOff(9,1.9),frontOff(4,.5),['campana'],'ermita');
 routeFocus('calvario-viacrucis',11,12,5,[27,22,-21],[13,8,-10],['camino','casalicios']);routeFocus('calvario-passio',38,9,5,[23,18,-20],[13,7,-10],['camino']);
 const mp=route[42];addFocus('calvario-mirador',mp,heightAt(mp.x,mp.z)+4,10,[25,19,21],[12,8,10],[],'paisaje');addFocus('calvario-memoria',front,base+4.5,8,frontOff(29,14,12),frontOff(17,5,7),['fachada','hornacinas'],'paisaje');
 // Frame each pause from the path at walking height, facing its subject.
 for(let i=0;i<14;i++){
  const id='calvario-estacion-'+String(i+1).padStart(2,'0');
  if(i===0){addFocus(id,gateP,gy+3.15,3.6,entranceOff(14,1.5),entranceOff(9.4,.55),['acceso'],'estaciones');continue;}
  if(i===13){addFocus(id,fp,base+3.2,5.3,frontOff(22,4,3),frontOff(13,1.2,2),['fachada','hornacinas'],'estaciones');continue;}
  const p=stationStops[i],s=p.shrine,subject=s||p;
  const ox=s?s.normal.x:-p.dx,oz=s?s.normal.z:-p.dz;
  addFocus(id,subject,heightAt(subject.x,subject.z)+(s?1.5:1.8),s?1.6:3.4,[ox*8,2.4,oz*8],[ox*4,.65,oz*4],s?(i===2?['casalicios','casalicio-iii']:['casalicios']):['camino'],'estaciones');
 }
 let selected=null,readingMode='materials',ground=heightAt;const meshes=[];group.traverse(o=>{if(o.isMesh)meshes.push(o);});
 function apply(){const pick=focuses[selected];for(const m of meshes){const d=m.userData;if(!d.baseColor)continue;const mat=m.material,next=readingMode==='periods'?null:d.baseMap;mat.map=next;mat.bumpMap=readingMode==='periods'?null:d.baseBumpMap;mat.needsUpdate=true;mat.color.copy(readingMode==='periods'?new THREE.Color(PERIODS[d.period]||'#a7afa2'):d.baseColor);mat.emissive.set(pick?.components.includes(d.component==='acceso-pisada'?'acceso':d.component)?'#60431e':'#000000');mat.emissiveIntensity=.14;}}
 function selectFocus(id){selected=id&&focuses[id]?id:null;apply();return selected?focuses[selected]:null;}
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';apply();return readingMode;}
 function bindGround(finalHeightAt){ground=finalHeightAt||heightAt;entrance.bindJoin(entryJoin,ground);for(const item of[...pavingBindings,...wallBindings]){const p=item.mesh.geometry.attributes.position,s=item.source;for(let i=0;i<p.count;i++){const x=s[i*3],z=s[i*3+2];p.setY(i,s[i*3+1]+ground(x,z)-heightAt(x,z));}p.needsUpdate=true;item.mesh.geometry.computeVertexNormals();item.mesh.geometry.computeBoundingBox();item.mesh.geometry.computeBoundingSphere();}for(const o of grounded)o.group.position.y=ground(o.x,o.z);for(const fo of Object.values(focuses))for(const off of[fo.offset,fo.closeOffset])off[1]=Math.max(off[1],ground(fo.target.x+off[0],fo.target.z+off[2])+2.2-fo.target.y);group.updateMatrixWorld(true);return group;}
 const stats={stops:Object.keys(focuses).length,meshes:meshes.length,triangles:meshes.reduce((s,m)=>s+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0),stationTotalDocumented:14,waysideRepresentations:stationData.length,facadeNiches:3,retainingWalls:wallLines.length,cypresses:trees.filter(t=>t.canopyForm!=='broader').length,registeredCanopies:trees.filter(t=>t.orthoId).length,treeInstances:trees.length,trueApertures:qa.openings.length,sourceKeys:['cv-plaza2016','cv-prensa2023','cv-pnoa','cv-fotos2022','cv-hielscher','cv-turismo','cv-osm','cv-cofradia','cv-restauracion','cv-campana','cv-civera2001'],periods:calvarioPeriods.map(p=>p.id)};
 qa.ermita={osmId:'733104780',frontWidthM:width,yaw:f.yaw,baseM:base,front:[f.x,f.z],eavesM:eaves,ridgeM:ridge,bell:{diameterM:.25,heightM:.20,date:1860,source:'cv-campana'},facade:'Restored ochre and white ashlar-pattern render; not bare stone',niches:3,dimensions:'Footprint cartographic; elevations and architectural dimensions visually estimated'};qa.roof.push({id:'nave',footprint:[[ -naveHalf,roofFront],[naveHalf,roofFront],[naveHalf,roofBack],[-naveHalf,roofBack]].map(([x,z])=>f.world(x,z)),baseM:base+eaves,topM:base+ridge});
 const plan={id:'calvario',label:'Calvario y ermita de la Soledad',coordinate:record.coordinate,outline:record.districtBoundary,components:planComponents,stops:Object.values(focuses).map(o=>({id:o.id,label:o.label,coordinates:o.coordinates,regionId:o.regionId})),note:'Recinto, camino y huella cartográficos; alzados, colocación de casalicios y vegetación interpretativos. Los retablos se leen de forma abstracta y no copian ni identifican pinturas concretas.'};
 const visit={focuses,bounds,stats,periods:calvarioPeriods,plan,selectFocus,setReadingMode,setSection:()=>false,bindGround,getState:()=>({selected,readingMode,sectionOpen:false}),qa,metadata:{state:'Conserved Calvario and restored exterior of the hermitage, contemporary reading',metricStatus:'OSM geometry and IGN relief; detailed vertical dimensions and planting interpreted',interior:'Exterior visit; no undocumented interior or historic ceremonial staging reconstructed'}};
 group.userData={id:'calvario',label:'Calvario y ermita',interpretation:true,visit,vegetation,ownedResources:resources,bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}};
 return{group,point:focuses['calvario-conjunto'].target.clone(),exclusion:polygon,exclusions:[polygon,entrance.outline],extraExclusion:(record.districtBoundary||[]).map(ll=>project(...ll)),patches:[{polygon,height:base-.04,margin:0},entrance.patch],ctx:{yaw:f.yaw},frame:f,views:{offset:[73,76,-86],closeOffset:[41,40,-48]},excludedBuildingIds:['733104780'],excludedRoadIds:['733321149','733321150','1419281599']};
}
