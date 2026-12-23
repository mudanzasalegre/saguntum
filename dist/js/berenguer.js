import * as THREE from 'three';
import {emitBerenguerRetainedNorth} from './berenguer-annex-retained-front.js';

// Casa dels Berenguer and the traditionally named Diana wall. Footprints are
// registered to OSM/Catastro. Elevations, interior arrangements and small details
// are documented interpretations, not a laser scan or an archaeological survey.
const PI=Math.PI,UP=new THREE.Vector3(0,1,0),ID=new THREE.Matrix4(),LON=111320*Math.cos(39.679*PI/180);
const noise=n=>{const v=Math.sin(n*127.13+34.19)*43758.5453;return v-Math.floor(v);};
const geo=p=>[-.278+p.x/LON,39.679-p.z/111320];
const projectDefault=(lon,lat)=>({x:(lon+.278)*LON,z:(39.679-lat)*111320});
export const berenguerPeriods=[{id:'house',label:'La casa y sus transformaciones',color:'#d7b36b'},{id:'courtyards',label:'Patios, galerías y desniveles',color:'#b6c593'},{id:'water',label:'El aljibe y la bóveda',color:'#7fb7c4'},{id:'wall',label:'La fábrica del muro de Diana',color:'#c99bba'},{id:'context',label:'Conservación y entorno',color:'#80aa85'}];
const PERIODS=Object.fromEntries(berenguerPeriods.map(p=>[p.id,p.color]));
const PATIO_UV={left:-86.42,right:-77.88,top:35.19,bottom:45.85};
const DEFS={gardenEarth:{color:'#77644a',roughness:1,map:'stone'},loggiaDeck:{color:'#ffffff',roughness:.96,map:'loggiaDeck'},loggiaLining:{color:'#ffffff',roughness:.95,map:'loggiaLining'},loggiaTimber:{color:'#bc9b70',roughness:.92,map:'wood'},aljibeRubble:{color:'#ffffff',roughness:1,map:'aljibeRubble'},aljibeVault:{color:'#fff7ed',roughness:1,map:'aljibeVault'},aljibeTread:{color:'#a59d89',roughness:1,map:'stone'},streetSetts:{color:'#b5ad9e',roughness:1,map:'streetSetts'},streetKerb:{color:'#a8876e',roughness:.99,map:'stone'},retainingStone:{color:'#b6a48b',roughness:1,map:'stone'},patioMosaic:{color:'#ffffff',roughness:1,map:'patioMosaic'},northLime:{color:'#f5efe5',roughness:.98,map:'plaster'},plinthStone:{color:'#b9afa1',roughness:.99,map:'plinthCoursed'},brickPier:{color:'#a86d55',roughness:.99,map:'brickMeter'},fadedTile:{color:'#777c7d',roughness:.89},tileBorder:{color:'#3c596b',roughness:.88},portalStone:{color:'#b88f72',roughness:.98,map:'stone'},portalJoint:{color:'#b6a591',roughness:1,map:'plaster'},portalOak:{color:'#a87556',roughness:.94,map:'wood'},portalShield:{color:'#b9ad87',roughness:.98,map:'stone'},lime:{color:'#e7e5dc',roughness:.96,map:'plaster'},stone:{color:'#b6a48d',roughness:.98,map:'stone'},trim:{color:'#d1c6b0',roughness:.95,map:'stone'},ashlar:{color:'#ba9a80',roughness:.98,map:'stone'},rubble:{color:'#9b8d76',roughness:1,map:'stone'},mortar:{color:'#b6ac96',roughness:1,map:'plaster'},brick:{color:'#a5755b',roughness:.99,map:'brick'},tiles:{color:'#a3674c',roughness:.96,map:'tiles'},paving:{color:'#b8ad97',roughness:1,map:'paving'},gravel:{color:'#dfddcc',roughness:1,map:'stone'},dianaGravel:{color:'#e4e0d4',roughness:1,map:'stone'},dianaRock:{color:'#b8b2a5',roughness:1,map:'stone'},dianaAshlar:{color:'#bfad96',roughness:.99,map:'stone'},dianaAshlarPatina:{color:'#a59f92',roughness:1,map:'stone'},dianaJoint:{color:'#968878',roughness:1,map:'plaster'},dianaUpperCore:{color:'#a59a89',roughness:1,map:'plaster'},dianaUpperGrey:{color:'#b8b0a1',roughness:1,map:'stone'},dianaUpperWarm:{color:'#b29b83',roughness:1,map:'stone'},dianaUpperBrick:{color:'#9b7967',roughness:1,map:'stone'},dianaReusedStone:{color:'#cbc1af',roughness:1,map:'stone'},dianaLimeTraces:{color:'#c4b8a5',roughness:1,map:'plaster'},wood:{color:'#9a704b',roughness:.87,map:'wood'},deck:{color:'#8c8170',roughness:.95,map:'wood'},metal:{color:'#35423f',roughness:.5,metalness:.56},glass:{color:'#94aca7',roughness:.19,metalness:.12,opacity:.38},shadow:{color:'#48493e',roughness:1},leaf:{color:'#506946',roughness:.98},leafLight:{color:'#76835b',roughness:1},bark:{color:'#675343',roughness:1,map:'wood'},hypothesis:{color:'#93a6a0',roughness:.95}};
function patioMosaic(ctx,side){
 // The colour blocks and grey bands are authored from two independent patio
 // views. The textures are original; the photograph is not baked on the floor.
 const {left,right,top,bottom}=PATIO_UV,U=side/(right-left),V=side/(bottom-top);
 const block=(x,z,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect((x-left)*U,(z-top)*V,w*U,h*V);};
 block(left,top,right-left,bottom-top,'#8e8880');
 const flags=['#9d968a','#a49c90','#918c83','#a6a296','#9d9890'];
 for(let r=0;r<19;r++)for(let j=-1;j<11;j++){
  const z=top+r*.59,x=left+(j+(r%2)*.5)*.81;
  block(x+.007,z+.007,.796,.576,flags[Math.floor(noise(r*113+j*11)*flags.length)]);
 }
 const a=-85.54,c=-82.07,n=35.46,b=45.60;
 block(a,n,c-a,b-n,'#5b5952');
 const stones=['#777975','#898c83','#93958c','#a5a095','#7c817a','#b0aa9b'];
 for(let j=0;j<93;j++)for(let i=0;i<32;i++){
  const z=n+j*.109,x=a+i*.108,seed=j*313+i*127;
  block(x+.011,z+.011,.086+noise(seed)*.014,.085+noise(seed+123)*.014,stones[Math.floor(noise(seed+50)*stones.length)]);
 }
 const terracotta=['#987d70','#ac8c7c','#a78576','#9b786d','#b08f7e','#a08275'];
 const panels=[[35.86,37.83],[38.27,40.46],[40.88,42.99],[43.46,45.36]];
 for(const [index,[z,Z]] of panels.entries()){
  const margin=.35,x=a+margin,X=c-margin;
  block(x,z,X-x,Z-z,'#897369');
  for(let ix=0;ix<9;ix++)for(let iz=0;iz<11;iz++){
   const dx=(X-x)/9,dz=(Z-z)/11;
   const seed=index*713+ix*23+iz*117;
   block(x+ix*dx+.008,z+iz*dz+.007,dx-.013,dz-.012,terracotta[Math.floor(noise(seed)*terracotta.length)]);
  }
 }
 for(let i=0;i<8800;i++){
  const x=left+(right-left)*noise(i*3+47),z=top+(bottom-top)*noise(i*7+113);
  block(x,z,.009,.009,i%2?'rgba(70,61,52,.09)':'rgba(225,212,190,.13)');
 }
}
function texture(type){const c=document.createElement('canvas');c.width=c.height=256;
 if(type==='patioMosaic'){
  c.width=c.height=1024;patioMosaic(c.getContext('2d'),1024);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 }
const x=c.getContext('2d');
 // Original timber finish; no exhibit photograph is used as a texture.
 if(type==='loggiaDeck'||type==='loggiaLining'){
  c.width=c.height=512;
  const deck=type==='loggiaDeck',colors=deck?['#767676','#7c7b7a','#747575','#818079','#6e6e6b','#787873','#85827c']:['#b49468','#c1a577','#ba9e72','#c5a97d','#ae9068','#c0a57b','#bfa37b'];
  const n=deck?13:18,h=512/n;
  x.fillStyle=deck?'#595955':'#907452';x.fillRect(0,0,512,512);
  for(let j=0;j<n;j++){
   const k=j*71,y=j*h;
   x.fillStyle=colors[Math.floor(noise(k+32)*colors.length)];x.fillRect(0,y+.8,512,h-1.6);
   for(let i=0;i<33;i++){
    const yy=y+2+noise(k+i*13)*(h-4),start=noise(k+i*31)*512,w=24+noise(k+i+53)*307;
    x.fillStyle=i%2?'rgba(234,216,183,.13)':'rgba(59,50,40,.16)';
    for(const wrap of[-512,0])x.fillRect(start+wrap,yy,w,.36+noise(k+i*75)*.83);
   }
   x.fillStyle=deck?'rgba(221,217,205,.14)':'rgba(225,200,149,.13)';x.fillRect(0,y+1,512,.9);
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 // Original pattern: irregular stones in earth-coloured mortar, not a photo.
 if(type==='aljibeRubble'||type==='aljibeVault'){
  c.width=c.height=512;
  const vault=type==='aljibeVault',side=512,n=vault?10:9,H=side/n;
  const colors=vault?['#8d7863','#a4886e','#aa947a','#97826f','#746354','#baa78f','#877262','#a28168']:['#a8a095','#8e8174','#b0a392','#867b6c','#a09482','#b9ac96','#968674','#776f63'];
  x.fillStyle=vault?'#77695c':'#80766a';x.fillRect(0,0,side,side);
  for(let row=0;row<n;row++){
   const shift=noise(row*59+19)*70,tot=vault?11:8,ref=side/tot;
   const cuts=Array.from({length:tot+1},(_,i)=>i*ref+(noise(row*367+(i%tot)*31+4)-.5)*ref*.7+shift);
   for(let j=0;j<tot;j++)for(const wrap of[-side,0,side]){
    const a=cuts[j]+wrap,b=cuts[j+1]+wrap,k=row*311+j*13,w=b-a;
    if(a>side||b<0)continue;
    const y=row*H+(noise(k+175)-.5)*9,top=y+3,bottom=(row+1)*H-4,cw=3+noise(k+27)*5;
    x.beginPath();x.moveTo(a+cw,top+7);x.lineTo(a+w*.22,top+(noise(k)-.5)*8);x.lineTo(b-cw-7,top+3*noise(k+45));x.lineTo(b-3,top+9+noise(k+18)*6);x.lineTo(b-cw,bottom-4);x.lineTo(a+w*.55,bottom+(noise(k+78)-.5)*5);x.lineTo(a+3,bottom-8);x.closePath();
    x.fillStyle=colors[Math.floor(noise(k+32)*colors.length)];x.fill();
    x.strokeStyle='rgba(55,43,35,.30)';x.lineWidth=1.5;x.stroke();
    x.save();x.clip();
    for(let i=0;i<78;i++){
     const px=a+noise(k+i*41)*w,py=y+noise(k+i*37+21)*H;
     x.fillStyle=i%2?'rgba(48,38,30,.13)':'rgba(220,210,187,.23)';x.fillRect(px,py,1+noise(k+i+90)*4,1.3+noise(k+i+50)*2.1);
    }
    const shade=x.createLinearGradient(0,top,0,bottom);
    shade.addColorStop(0,'rgba(239,225,199,.19)');shade.addColorStop(.38,'rgba(255,255,255,0)');shade.addColorStop(1,'rgba(48,38,28,.26)');
    x.fillStyle=shade;x.fillRect(a,top-5,w,bottom-top+10);x.restore();
   }
   for(let i=0;i<146;i++){x.fillStyle=i%3?'rgba(220,206,177,.13)':'rgba(46,37,29,.19)';x.fillRect(noise(row*37+i*13)*side,row*H+noise(i*23+row)*H,1.1,1.5);}
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 if(type==='streetSetts'){
  c.width=c.height=512;x.fillStyle='#8c8579';x.fillRect(0,0,512,512);
  const palette=['#c9c2b5','#bcb7aa','#c3beb2','#d2c8bc','#b9b3a5'];
  for(let row=0;row<12;row++)for(let col=-1;col<10;col++){
   const k=row*103+col*13,px=(col+(row%2)*.5)*51.2,py=row*42.67;
   x.fillStyle=palette[Math.floor(noise(k)*palette.length)];
   x.fillRect(px+1+noise(k+8),py+1+noise(k+21),47+noise(k+45)*2,39+noise(k+63));
  }
  for(let i=0;i<4100;i++){x.fillStyle=i%2?'rgba(75,61,49,.09)':'rgba(237,230,219,.13)';x.fillRect(noise(i+19)*512,noise(i+354)*512,1.2,1.1);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 if(type==='plinthCoursed'||type==='brickMeter'){
  const brick=type==='brickMeter';c.width=c.height=512;
  x.fillStyle=brick?'#bcb0a5':'#bcb7ac';x.fillRect(0,0,512,512);
  const rows=brick?8:3,cols=brick?4:2,w=512/cols,h=512/rows;
  const base=brick?['#c4b8aa','#c1ab9f','#baaa9e','#c3b1a3']:['#c9c4b9','#c9c3ba','#cdc8be','#c8c2b7'];
  for(let row=0;row<rows;row++)for(let col=-1;col<cols;col++){
   x.fillStyle=base[Math.floor(noise(row*137+col)*base.length)];
   x.fillRect((col+(row%2)*.5)*w+1,row*h+1,w-2,h-2);
  }
  for(let i=0;i<6200;i++){
   x.fillStyle=i%2?'rgba(75,61,49,.09)':'rgba(237,230,219,.13)';
   x.fillRect(noise(i+19)*512,noise(i+354)*512,1.2,1.1);
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 x.fillStyle='#c9c2b4';x.fillRect(0,0,256,256);if(type==='wood'){for(let i=0;i<85;i++){x.fillStyle='rgba(49,34,20,'+(.07+noise(i)*.23)+')';x.fillRect(i*3,0,.5+noise(i+12)*1.1,256);}}else if(type==='tiles'||type==='brick'){for(let row=0;row<16;row++)for(let j=-1;j<20;j++){const xx=j*26+(row%2?13:0),yy=row*16;x.fillStyle='rgba(67,39,24,'+(.04+noise(row*73+j)*.21)+')';x.fillRect(xx+.6,yy+.6,24.8,14.8);x.fillStyle='rgba(240,224,202,.38)';x.fillRect(xx,yy,26,1);x.fillRect(xx,yy,1,16);}}for(let i=0;i<6800;i++){const n=noise(i+9);x.fillStyle=(i%2?'rgba(49,42,30,':'rgba(255,249,231,')+(.045+n*.15)+')';x.fillRect(noise(i)*256,noise(i+411)*256,type==='stone'?1.7:.8,type==='paving'?1.5:.8);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
class Batch{
 constructor(){this.parts=new Map();this.cube=new THREE.BoxGeometry(1,1,1).toNonIndexed();}
 key(component,period,kind){return[component,period,kind].join('|');}
 geom(key,geo,m=ID,tint=1){const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();let a=this.parts.get(key);if(!a){a={p:[],n:[],u:[],c:[]};this.parts.set(key,a);}const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m),kind=key.split('|')[2];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();a.p.push(v.x,v.y,v.z);a.n.push(nv.x,nv.y,nv.z);const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z),scale=kind==='streetSetts'?1.38:kind==='brickPier'?1.24:kind==='plinthStone'?2.0:kind==='brick'?1.6:kind==='paving'?2.0:kind==='loggiaDeck'?1.93:kind==='loggiaLining'?1.74:kind==='loggiaTimber'?1.1:kind==='aljibeRubble'?1.86:kind==='aljibeTread'?1.6:kind==='wood'||kind==='deck'?2.8:3.1;a.u.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale,(ay>ax&&ay>az?v.z:v.y)/(kind==='brickPier'?.72:kind==='plinthStone'?1.65:scale));const vc=g.attributes.color;a.c.push(tint*(vc?.getX(i)??1),tint*(vc?.getY(i)??1),tint*(vc?.getZ(i)??1));}if(g!==geo)g.dispose();}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;this.geom(k,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(k,p,tint=1){if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geom(k,g,ID,tint);g.dispose();}
 cylinder(k,x,y,z,rt,rb,h,n=16,tint=1){const g=new THREE.CylinderGeometry(rt,rb,h,n);this.geom(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 beam(k,a,c,r=.035,tint=1,n=8){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...c),v=vb.clone().sub(va);if(v.length()<.001)return;const g=new THREE.CylinderGeometry(r,r,v.length(),n),m=new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1));this.geom(k,g,m,tint);g.dispose();}
 finish(group,resources,textures){for(const[key,a]of this.parts){const[component,period,kind]=key.split('|'),def=DEFS[kind],mat=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map:def.map?textures[def.map]:null,vertexColors:true,side:THREE.DoubleSide,transparent:!!def.opacity,opacity:def.opacity??1,depthWrite:!def.opacity});if(def.map&&kind!=='paving'){mat.bumpMap=textures[def.map];mat.bumpScale=kind==='ashlar'?.045:kind==='portalStone'?.037:kind==='portalOak'?.006:kind==='aljibeRubble'||kind==='aljibeVault'?.034:kind==='stone'||kind==='rubble'?.028:.012;}const g=new THREE.BufferGeometry();for(const[n,arr,size]of[['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(arr,size));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,mat);mesh.name='Berenguer · '+component+' · '+kind;mesh.castShadow=kind!=='glass';mesh.receiveShadow=true;mesh.userData={berenguerFabric:true,component,period,materialKind:kind,baseColor:mat.color.clone(),baseMap:mat.map,baseBumpMap:mat.bumpMap};group.add(mesh);resources.materials.push(mat);resources.geometries.push(g);}this.cube.dispose();}
}
const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
const clean=(p,project)=>{const a=p.map(c=>Array.isArray(c)?project(...c):c);if(a.length>2&&Math.hypot(a[0].x-a.at(-1).x,a[0].z-a.at(-1).z)<.03)a.pop();return a;};
const center=p=>({x:p.reduce((s,p)=>s+p.x,0)/p.length,z:p.reduce((s,p)=>s+p.z,0)/p.length});
function frame(x,z,yaw=0){const c=Math.cos(yaw),s=Math.sin(yaw);return{x,z,yaw,p:(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c],world:(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c}),box:(b,k,u,y,v,w,h,d,rotation=0,tint=1)=>b.box(k,x+u*c+v*s,y,z-u*s+v*c,w,h,d,yaw+rotation,tint)};}
function edgeFrame(a,c,out=1){return frame((a.x+c.x)/2,(a.z+c.z)/2,-Math.atan2(c.z-a.z,c.x-a.x)+(out<0?PI:0));}
function path(points,Class=THREE.Shape){const s=new Class();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();return s;}
const rect=(w,h,x=0,y=0)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]];
function arch(w,h,rise=w/2){const r=w/2,spring=h-rise,p=[[-r,0],[-r,spring]];for(let i=1;i<=32;i++){const a=PI-i*PI/32;p.push([Math.cos(a)*r,spring+Math.sin(a)*rise]);}p.push([r,0]);return p;}
function shape(b,k,points,f,y,z,depth=.35,holes=[]){const s=path(points);for(const h of holes)s.holes.push(path([...h].reverse(),THREE.Path));const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:24,steps:1});g.translate(0,0,-depth/2);const m=new THREE.Matrix4().makeRotationY(f.yaw);m.setPosition(...f.p(0,y,z));b.geom(k,g,m);g.dispose();}
function flat(b,k,poly,height,tint=1,holes=[]){const tri=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p.x,-p.z)),holes.map(h=>h.map(p=>new THREE.Vector2(p.x,-p.z)))),all=[...poly,...holes.flat()],verts=[];for(const ix of tri)verts.push(...ix.flatMap(i=>[all[i].x,typeof height==='function'?height(all[i].x,all[i].z):height,all[i].z]));b.raw(k,verts,tint);}
function slab(b,k,poly,top,depth=.2,tint=1){flat(b,k,poly,top,tint);for(let i=0;i<poly.length;i++){const a=poly[i],c=poly[(i+1)%poly.length],p=[];quad(p,[a.x,top,a.z],[c.x,top,c.z],[c.x,top-depth,c.z],[a.x,top-depth,a.z]);b.raw(k,p,tint*.95);}}
function wall(b,k,a,c,bottom,top,depth=.35,tint=1){const f=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z);f.box(b,k,0,(bottom+top)/2,0,len,top-bottom,depth,0,tint);}
function ring(b,k,f,x,y,z,w,h,rise=w/2,thick=.18,depth=.3,jambs=true){const n=26,innerW=w/2,outerW=innerW+thick,spring=h-rise;for(let i=0;i<n;i++){const a=i/n*PI,c=(i+1)/n*PI,p=[],at=(ang,r,rr,zz)=>f.p(x+Math.cos(ang)*r,y+spring+Math.sin(ang)*rr,z+zz);quad(p,at(a,innerW,rise,depth/2),at(c,innerW,rise,depth/2),at(c,outerW,rise+thick,depth/2),at(a,outerW,rise+thick,depth/2));quad(p,at(c,innerW,rise,-depth/2),at(a,innerW,rise,-depth/2),at(a,outerW,rise+thick,-depth/2),at(c,outerW,rise+thick,-depth/2));quad(p,at(a,innerW,rise,-depth/2),at(c,innerW,rise,-depth/2),at(c,innerW,rise,depth/2),at(a,innerW,rise,depth/2));quad(p,at(a,outerW,rise+thick,depth/2),at(c,outerW,rise+thick,depth/2),at(c,outerW,rise+thick,-depth/2),at(a,outerW,rise+thick,-depth/2));b.raw(k,p,.89+noise(i+1)*.17);}if(jambs)for(const side of[-1,1])f.box(b,k,x+side*(w+thick)/2,y+spring/2,z,thick,spring,depth);}
function railing(b,K,a,c,y,height=1.05,{glass=false}={}){const f=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z),n=Math.max(2,Math.ceil(len/(glass?1.7:.17)));f.box(b,K('metal'),0,y+height,0,len,.045,.045);f.box(b,K('metal'),0,y+.055,0,len,.045,.055);for(let i=0;i<=n;i++)f.box(b,K('metal'),-len/2+len*i/n,y+height/2,0,glass?.04:.025,height,glass?.04:.025);if(glass)f.box(b,K('glass'),0,y+height*.51,0,len-.05,height-.12,.025);}
function window(b,K,f,x,y,z,w,h,{balcony=false,bars=false}={}){f.box(b,K('shadow'),x,y+h/2,z,w,h,.035);for(const s of[-1,1])f.box(b,K('wood'),x+s*(w-.065)/2,y+h/2,z-.025,.065,h,.09);for(const s of[0,1])f.box(b,K('wood'),x,y+h*s,z-.025,w,.07,.09);f.box(b,K('wood'),x,y+h/2,z-.07,.055,h,.05);f.box(b,K('glass'),x,y+h/2,z+.025,w-.1,h-.09,.02);f.box(b,K('trim'),x,y-.075,z-.08,w+.23,.15,.32);if(bars)for(let i=1;i<7;i++)f.box(b,K('metal'),x-w/2+i*w/7,y+h/2,z-.13,.022,h,.026);if(balcony){f.box(b,K('stone'),x,y-.16,z-.40,w+.66,.19,.90);const a=f.world(x-w/2-.30,z-.82),c=f.world(x+w/2+.30,z-.82);railing(b,K,a,c,y-.05);for(const sx of[-1,1])railing(b,K,f.world(x+sx*(w/2+.30),z-.82),f.world(x+sx*(w/2+.30),z-.02),y-.05);}}
function ellipsoid(b,k,p,r,seed=0,detail=1){const g=new THREE.IcosahedronGeometry(1,detail+1),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i),s=.96+.035*Math.sin(v.x*13+seed)+.025*Math.cos(v.y*11+seed);v.multiplyScalar(s);a.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();b.geom(k,g,new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion(),new THREE.Vector3(...r)),.9+noise(seed)*.13);g.dispose();}
function cypress(b,K,x,y,z,h,seed){
 b.cylinder(K('bark'),x,y+h*.34,z,.048,.095,h*.68,9);
 let next=0;const slices=24,meridians=14,pts=[],norm=[],colors=[],tranches=[];
 // Long, narrow, irregular silhouette. Compare the pair, not a revision
 // of the other plantings. All shape and colour are original geometry.
 for(let j=0;j<=slices;j++){
  const t=j/slices,H=.11+.89*t,ring=[],lean=(Math.sin(t*5+seed)*.024+t*.036);
  let R=.49*(Math.sin(Math.PI*(.052+.948*t))**.81)*(1-.30*t),p=Math.max(.012,R);
  for(let k=0;k<meridians;k++){
   const a=k*2*PI/meridians,wr=.88+.16*Math.sin(a*3+seed+t*13)+.09*(noise(seed+j*53+k*23)-.5);
   const v=[x+lean+Math.cos(a)*p*wr,y+h*H,z+Math.sin(a)*p*wr*.8];
   const kshade=.70+.21*noise(seed+j*11+k*5)+.055*t;
   ring.push({v,N:[Math.cos(a)*.95,(.20*t-.06),Math.sin(a)*.95],C:[kshade*.94,kshade,kshade*.87]});
  }
  tranches.push(ring);
 }
 const add=z=>{pts.push(...z.v);norm.push(...z.N);colors.push(...z.C);};
 for(let j=0;j<slices;j++)for(let k=0;k<meridians;k++){
  const l=(k+1)%meridians,a=tranches[j][k],b2=tranches[j][l],c=tranches[j+1][l],d=tranches[j+1][k];
  [a,d,c,a,c,b2].forEach(add);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));b.geom(K('leaf'),g,ID,.94);g.dispose();
}
const FALLBACK_PARTS=[{id:'cat-3558202YJ3935G_part1-0',coordinates:[[-.2790876,39.6786012],[-.2790885,39.6786716],[-.2790808,39.678719],[-.278902,39.6787191],[-.2789091,39.6786384],[-.2789621,39.6786416],[-.2789656,39.6786822],[-.2789991,39.6786838],[-.2790086,39.6785923],[-.2790876,39.6786012]]},{id:'cat-3558202YJ3935G_part2-0',coordinates:[[-.2790876,39.6786012],[-.2789338,39.6785841],[-.2789561,39.6785351],[-.2790873,39.6785533],[-.2790876,39.6786012]]},{id:'cat-3558202YJ3935G_part3-0',coordinates:[[-.2790808,39.678719],[-.2790739,39.6787638],[-.2788981,39.6787643],[-.278902,39.6787191],[-.2790808,39.678719]]},{id:'cat-3558202YJ3935G_part4-0',coordinates:[[-.2789338,39.6785841],[-.2789715,39.6785883],[-.2789601,39.6786215],[-.2789196,39.6786146],[-.2789338,39.6785841]]},{id:'cat-3558201YJ3935G_part1-0',coordinates:[[-.279206,39.6786645],[-.2791627,39.6786561],[-.2791651,39.6786508],[-.279113,39.6786414],[-.2791207,39.6786101],[-.2792005,39.6786221],[-.279206,39.6786645]]},{id:'cat-3558201YJ3935G_part2-0',coordinates:[[-.2790884,39.6786381],[-.2791651,39.6786508],[-.2791558,39.6786859],[-.2790885,39.6786716],[-.2790884,39.6786381]]}];
const DIANA_LINE=[[-.278743,39.6785668],[-.2787898,39.678586],[-.2789173,39.6786198],[-.2789577,39.6785412]];

const DIANA_FORECOURT=[[-.278919,39.678654],[-.278758,39.678616],[-.278742,39.6785668],[-.2789173,39.6786198]];
const XZ=(x,z)=>({x,z});
function boundsOf(points,minY,maxY){const box=new THREE.Box3();for(const p of points){box.expandByPoint(new THREE.Vector3(p.x,minY,p.z));box.expandByPoint(new THREE.Vector3(p.x,maxY,p.z));}return box;}
function polygonWalls(b,K,poly,bottom,top,skip=[]){poly.forEach((a,i)=>{if(!skip.includes(i))wall(b,K('lime'),a,poly[(i+1)%poly.length],bottom,top,.42);});}
function tileRoof(b,K,f,w,d,eave,rise=1.3){const ridge=eave+rise,p=[];for(const side of[-1,1]){quad(p,f.p(-w/2,eave,side*d/2),f.p(w/2,eave,side*d/2),f.p(w/2,ridge,0),f.p(-w/2,ridge,0));const ny=Math.ceil(d/.7),nx=Math.ceil(w/.23);for(let ix=0;ix<nx;ix++){const u=-w/2+(ix+.5)*w/nx;for(let iz=0;iz<ny;iz++){const v0=iz/ny*d/2,v1=(iz+1)/ny*d/2,y0=ridge-rise*v0/(d/2),y1=ridge-rise*v1/(d/2),q=[];for(let a=0;a<5;a++){const aa=a*PI/5,ab=(a+1)*PI/5,r=.105;quad(q,f.p(u+Math.cos(aa)*r,y0+Math.sin(aa)*r+.02,side*v0),f.p(u+Math.cos(ab)*r,y0+Math.sin(ab)*r+.02,side*v0),f.p(u+Math.cos(ab)*r,y1+Math.sin(ab)*r+.02,side*v1),f.p(u+Math.cos(aa)*r,y1+Math.sin(aa)*r+.02,side*v1));}b.raw(K('tiles'),q,.88+noise(ix*31+iz)*.25);}}}b.raw(K('tiles'),p,.96);for(const s of[-1,1]){const q=[];q.push(...f.p(s*w/2,eave,-d/2),...f.p(s*w/2,eave,d/2),...f.p(s*w/2,ridge,0));b.raw(K('lime'),q);f.box(b,K('brick'),0,eave-.12,s*d/2,w+.14,.24,.22);f.box(b,K('wood'),0,eave-.28,s*d/2,w+.14,.1,.27);}for(let u=-w/2+.2;u<w/2;u+=.42){for(const s of[-1,1])b.beam(K('wood'),f.p(u,eave-.18,s*d/2+.11*s),f.p(u,ridge-.20,0),.065,1,6);}b.beam(K('wood'),f.p(-w/2,ridge-.20,0),f.p(w/2,ridge-.20,0),.09,1,8);}
function stair(b,K,a,c,y0,y1,width=1.25,{rails=true,deck=false,tread=deck?'deck':'paving'}={}){const len=Math.hypot(c.x-a.x,c.z-a.z),steps=Math.max(1,Math.ceil(Math.abs(y1-y0)/.165)),f=edgeFrame(a,c),h=(y1-y0)/steps;for(let i=0;i<steps;i++){const u=-len/2+(i+.5)*len/steps,yy=y0+(i+1)*h;f.box(b,K(tread),u,yy-.07,0,len/steps+.008,.14,width,0,tread==='aljibeTread'?.88+noise(i*83)*.22:1);f.box(b,K('metal'),u,yy-.15,0,len/steps,.05,.08);}if(rails){for(const side of[-1,1]){const pa=f.p(-len/2,y0+1.02,side*width/2),pb=f.p(len/2,y1+1.02,side*width/2);b.beam(K('metal'),pa,pb,.026,1,8);const n=Math.ceil(len/.17);for(let i=0;i<=n;i++){const t=i/n,p=f.p(-len/2+len*t,y0+(y1-y0)*t+.50,side*width/2);b.box(K('metal'),p[0],p[1],p[2],.022,1.04,.022);}}}return{a:{...a,y:y0},b:{...c,y:y1},steps,width};}
function irregularBlock(b,k,f,u,y,w,h,z,depth,seed){const inset=.024,face=[[-w/2+inset,-h/2+inset],[-w/2+w*.18,-h/2+inset*(1+noise(seed))],[w/2-inset,-h/2+.025+noise(seed+2)*.055],[w/2-inset,h/2-.03],[-w/2+w*.08,h/2-inset],[-w/2+inset,h*.10]],p=[];const front=face.map(([x,yy])=>f.p(u+x,y+yy,z-depth/2-(noise(seed+13+x)*.055))),back=face.map(([x,yy])=>f.p(u+x,y+yy,z+depth/2));for(let i=1;i<face.length-1;i++){p.push(...front[0],...front[i],...front[i+1]);p.push(...back[0],...back[i+1],...back[i]);}for(let i=0;i<face.length;i++)quad(p,front[i],front[(i+1)%face.length],back[(i+1)%face.length],back[i]);b.raw(k,p,.82+noise(seed)*.30);}
function weatheredDianaBlock(b,K,f,u,y,w,h,depth,seed,row){
 if(w<.18||h<.16){irregularBlock(b,K('dianaAshlarPatina'),f,u,y,w,h,0,depth,seed);return;}
 const bx=w/2,by=h/2,j=.018+noise(seed+3)*.016,corner=Math.min(.11,w*.115,h*.24),
  ring=[[-bx+j+corner,-by+j],[-bx*.28,-by+j+.028*(noise(seed+11)-.5)],[bx-j-corner*.5,-by+j+.020],[bx-j,-by+corner*.80],
   [bx-j-.013,by-j-corner],[bx-j-corner,by-j],[-bx*.35,by-j-.033*(noise(seed+19)-.5)],[-bx+j+.05,by-j-.038],[-bx+j,by-j-corner*.8],[-bx+j+.017,-by+j+corner]];
 const at=(u0,y0,z)=>f.p(u+u0,y+y0,z);
 const bevel=ring.map(([a,c],i)=>at(a*.962,c*.923,-depth/2-.022-(noise(seed+31+i*23)-.5)*.043)),
  lip=ring.map(([a,c],i)=>at(a,c,-depth/2+.033+noise(seed+67+i)*.013)),
  back=ring.map(([a,c])=>at(a,c,depth/2));
 const face=[],edge=[];
 // Weathered faces remain stones, not an extrapolated stone-by-stone survey.
 const m=at(.08*w*(noise(seed+101)-.5),-.11*h*(noise(seed+111)-.5),-depth/2-.035);
 for(let i=0;i<ring.length;i++){
  const j=(i+1)%ring.length;face.push(...bevel[i],...bevel[j],...m);
  quad(edge,bevel[j],bevel[i],lip[i],lip[j]);quad(edge,lip[j],lip[i],back[i],back[j]);
 }
 for(let i=1;i<ring.length-1;i++)edge.push(...back[0],...back[i+1],...back[i]);
 const patina=noise(seed+41)<(row===0?.73:.32),material=patina?'dianaAshlarPatina':'dianaAshlar';
 const normal=new THREE.Vector3(-Math.sin(f.yaw),0,-Math.cos(f.yaw)),fp=[],fn=[],fc=[];
 for(let i=0;i<face.length;i+=9){
  const vertices=[face.slice(i,i+3),face.slice(i+3,i+6),face.slice(i+6,i+9)];
  const p=new THREE.Vector3(...vertices[0]),q=new THREE.Vector3(...vertices[1]).sub(p),r=new THREE.Vector3(...vertices[2]).sub(p);
  if(q.cross(r).dot(normal)<0)[vertices[1],vertices[2]]=[vertices[2],vertices[1]];
  for(const a of vertices){const t=.92+.10*(a[1]-y)/h;fp.push(...a);fn.push(...normal.toArray());fc.push(t,t,t);}
 }
 const plane=new THREE.BufferGeometry();plane.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));
 plane.setAttribute('normal',new THREE.Float32BufferAttribute(fn,3));plane.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));
 b.geom(K(material),plane,ID,.94+noise(seed+44)*.17);plane.dispose();
 b.raw(K(material),edge,.86+noise(seed+44)*.17);
}
function masonry(b,K,a,c,base,height,depth,seed=0,large=false,dianaFace=false){const f=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z);if(dianaFace)f.box(b,K('dianaJoint'),0,base+height/2,.03,len,height,depth-.15);else f.box(b,K('mortar'),0,base+height/2,.1,len,height,Math.max(.14,depth-.18));let yy=0,row=0,blocks=0;while(yy<height-.03){const h=Math.min(height-yy,large?.58+noise(seed+row*13)*.45:.39+noise(seed+row*13)*.37);let x=-len/2;while(x<len/2-.03){const w=Math.min(len/2-x,large?1.05+noise(seed+row*719+blocks)*2.05:.66+noise(seed+row*719+blocks)*1.65);if(dianaFace)weatheredDianaBlock(b,K,f,x+w/2,base+yy+h/2,w,h,depth,seed+blocks*17,row);else irregularBlock(b,K('ashlar'),f,x+w/2,base+yy+h/2,w,h,0,depth,seed+blocks*17);x+=w;blocks++;}yy+=h;row++;}return blocks;}
function prismRock(b,k,x,y,z,rx,ry,rz,seed){const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=new THREE.Vector3().fromBufferAttribute(p,i);a.multiplyScalar(.83+noise(i+seed)*.26);p.setXYZ(i,a.x,a.y,a.z);}g.computeVertexNormals();b.geom(k,g,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,noise(seed)*PI),new THREE.Vector3(rx,ry,rz)),.88+noise(seed+15)*.22);g.dispose();}
function dianaRebuilds(b,K,f,L,y){
 // Visible superposed fabric only. Independent of the underlying ashlar,
 // and deliberately absent from the interpretive ancient layer.
 const art=(kind,p,z,tint)=>{const a=[],fn=[],c=new THREE.Vector3(-Math.sin(f.yaw),0,-Math.cos(f.yaw));
  for(let i=1;i<p.length-1;i++){
   const h=[f.p(p[0][0],y+p[0][1],z),f.p(p[i][0],y+p[i][1],z),f.p(p[i+1][0],y+p[i+1][1],z)];
   const o=new THREE.Vector3(...h[0]),u=new THREE.Vector3(...h[1]).sub(o),v=new THREE.Vector3(...h[2]).sub(o);if(u.cross(v).dot(c)<0)[h[1],h[2]]=[h[2],h[1]];
   for(const k of h){a.push(...k);fn.push(...c.toArray());}
  }
  if(!a.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(fn,3));b.geom(K(kind),g,ID,tint);g.dispose();
 };
 const topAt=u=>5.0-.10*((u+L/2)/L),shallow=-.245;
 const rows=[],reuse=[[-.34,1.10,.52,1.36],[-.068,.92,.49,1.54],[.196,1.09,.61,1.21]].map(([u,y,w,h])=>[u*L,y,w,h]);
 const joints=(u,h)=>!reuse.some(([x,v,r,z])=>Math.abs(u-x)<r*.54&&Math.abs(h-v)<z*.54);
 for(let row=0,yy=.07;yy<4.96;row++){
  const h=.195+noise(row*37+41)*.165;let x=-L/2+.065+(row%2)*.103;
  for(let j=0;x<L/2-.085;j++){
   const d=Math.min(L/2-.085-x,.18+noise(row*101+j*19+401)*.445),u=x+d/2,seed=row*727+j*11+271,h0=yy+h/2;
   if(d>.12 && (h0+.10)<topAt(u)&&joints(u,h0)&&noise(seed+7)>.036){
    const altered=h0<2.1,brick=altered&&noise(seed+13)>.89,size=brick?h*.45:h*.77,bumps=.006+noise(seed+21)*.017;
    const k=brick?'dianaUpperBrick':noise(seed+3)>.50?'dianaUpperGrey':'dianaUpperWarm',t=.89+noise(seed+16)*.18;
    art(k,[[x+.018,yy+.018],[x+d*.37,yy+.006+bumps*.48],[x+d-.015,yy+.033+bumps],[x+d-.027,yy+size-.005],[x+d*.31,yy+size+bumps*.53],[x+.017,yy+size-.042]],
      shallow-.001-noise(seed+6)*.012,t);
   }
   x+=d+.031+noise(seed+5)*.021;
  }
  rows.push(h);yy+=h+.028;
 }
 for(const [u,v,w,h] of reuse){
  const c=Math.min(.085,w*.17),seed=Math.round((u+L)*131),
   p=[[u-w/2+c,v-h/2],[u+w/2-c,v-h/2+.016],[u+w/2+.016,v-h*.22],[u+w/2-.018,v+h/2-.05],[u-w/2+c*.54,v+h/2],[u-w/2,v+h*.19]];
  art('dianaReusedStone',p,shallow-.035,.94+noise(seed)*.11);
  art('dianaLimeTraces',[[u-w*.36,v+h*.19],[u+w*.36,v+h*.24],[u+w*.35,v+h*.29],[u-w*.35,v+h*.26]],shallow-.036,1);
 }
 for(const [u,v,w,h] of [[-.36,2.52,1.04,.26],[-.026,3.54,.72,.26],[.32,2.37,1.35,.20],[-.155,.22,.93,.28]]){
  const x=u*L;art('dianaLimeTraces',[[x-w/2,v],[x-w*.25,v+h*.6],[x+w*.15,v+h],[x+w*.49,v+h*.57],[x+w/2,v+.043]],shallow-.015,.87);
 }
 return {rows:rows.length,reusedUprightTraces:reuse.length,modernViewOnly:true};
}
function dianaBedrock(b,K,a,c,plaza,y,seed,main){
 const f=edgeFrame(a,c),L=Math.hypot(c.x-a.x,c.z-a.z),lim=main?1.98:.88,nu=Math.ceil(L/.27),nv=9;
 const inside=p=>{let yes=false;for(let i=0,j=plaza.length-1;i<plaza.length;j=i++){const a=plaza[j],b=plaza[i];
  if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)yes=!yes;}return yes;};
 const depth=(u,iv)=>{const t=iv/nv,w=lim*(.76+Math.sin(1.7*u+.42)*.10+Math.sin(3.14*u+1)*.065);
  return -.20-w*t+(t*(1-t))*.15*Math.sin(5.42*u+iv*.6);};
 const values=(j,k)=>{
  const t=j/nu,u=-L/2+.24+(L-.48)*t+.041*(noise(seed+j*67+k*13)-.5),iv=k/nv,v=depth(u,k),edge=Math.sin(Math.PI*t)**.44,
    broad=.61+.24*Math.sin(u*1.1-.7)+.12*Math.cos(u*2.35+.7),ribs=.86+.14*Math.sin(u*3.4+iv*5),
    wr=Math.max(0,Math.sin(Math.PI*Math.pow(iv,.83)))*Math.pow(1-iv,.70),rnd=noise(seed+j*63+k*9),
    yy=y-.030+edge*wr*(main?.68:.43)*Math.max(.15,broad+.06*rnd)*ribs;
  return {p:f.p(u,yy,v),uv:[u,v],iv,rnd,y:yy,include:inside(f.world(u,v))};
 };
 const grid=Array.from({length:nu+1},(_,j)=>Array.from({length:nv+1},(_,k)=>values(j,k)));
 const vec=p=>new THREE.Vector3(...p);
 for(let j=0;j<=nu;j++)for(let k=0;k<=nv;k++){
  const q=grid[j][k],du=vec(grid[Math.min(nu,j+1)][k].p).sub(vec(grid[Math.max(0,j-1)][k].p)),
   dv=vec(grid[j][Math.min(nv,k+1)].p).sub(vec(grid[j][Math.max(0,k-1)].p)),normal=du.cross(dv).normalize();
  if(normal.y<0)normal.negate();q.normal=normal.toArray();
  const [u,v]=q.uv,vein=.5+.5*Math.sin(10.3*v+1.15*u+.45*Math.sin(u*1.6)),
   crevice=Math.pow(vein,17),green=q.iv>.63&&Math.sin(u*2.17+1.1)>.38?.035:0,shade=.92+.10*(.5+.5*Math.sin(u*3.21+v*1.07))-.095*crevice;
  q.rgb=[shade-green*.66,shade,shade-green];
 }
 let n=0,raised=0;
 const pts=[],normals=[],colors=[];
 const triangles=([a,b2,c])=>{
  if([a,b2,c].some(x=>!x.include)||Math.max(a.y,b2.y,c.y)<y-.029)return;
  const winding=vec(b2.p).sub(vec(a.p)).cross(vec(c.p).sub(vec(a.p))).y;
  for(const z of winding>0?[a,b2,c]:[a,c,b2]){pts.push(...z.p);normals.push(...z.normal);colors.push(...z.rgb);}
  n++;if(Math.max(a.y,b2.y,c.y)>y+.06)raised++;
 };
 for(let j=0;j<nu;j++)for(let k=0;k<nv;k++){
  const a=grid[j][k],b2=grid[j+1][k],c=grid[j+1][k+1],d=grid[j][k+1];
  if((j+k)%2){triangles([a,c,b2],j,k);triangles([a,d,c],j,k+1);}
  else{triangles([a,d,b2],j,k);triangles([b2,d,c],j,k+1);}
 }
 if(pts.length){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  b.geom(K('dianaRock'),g);g.dispose();
 }
 return {cells:n,raisedTriangles:raised,maxOffsetM:lim,connectedRelief:true,smoothWeatheredFaces:true};
}
function chamberVault(b,K,f,bottom,length,radius,{start=0,end=PI}={}){
 const spring=bottom+1.30,depth=.27,steps=Math.ceil((end-start)*18),p=[];
 for(let j=0;j<steps;j++){
  const a=start+(end-start)*j/steps,c=start+(end-start)*(j+1)/steps;
  const pos=(r,ang,z)=>f.p(Math.cos(ang)*r,spring+Math.sin(ang)*r,z);
  quad(p,pos(radius,a,-length/2),pos(radius,c,-length/2),pos(radius,c,length/2),pos(radius,a,length/2));
  quad(p,pos(radius+depth,c,-length/2),pos(radius+depth,a,-length/2),pos(radius+depth,a,length/2),pos(radius+depth,c,length/2));
  for(const z of[-length/2,length/2])quad(p,pos(radius,a,z),pos(radius+depth,a,z),pos(radius+depth,c,z),pos(radius,c,z));
 }
 b.raw(K('aljibeVault'),p);
}


/** An inspectable, source-aware model. Interior dimensions remain interpretive. */
export function createBerenguer({heightAt,project=projectDefault,record,visitData={},contextData={}}){
 const group=new THREE.Group();group.name='Casa dels Berenguer · casa, patios y aljibe';
 const resources={materials:[],geometries:[],textures:[]},textures=Object.fromEntries(['plaster','stone','brick','tiles','paving','wood','plinthCoursed','brickMeter','patioMosaic','streetSetts','aljibeRubble','aljibeVault','loggiaDeck','loggiaLining'].map(id=>[id,texture(id)]));resources.textures.push(...Object.values(textures));
 const b=new Batch(),roofs=new Batch(),covers=new Batch(),vaultFront=new Batch(),sectionWalls=new Batch(),db=new Batch(),historical=new Batch(),hyp=new Batch(),modern=new Batch();
 const K=(component,period='house')=>kind=>b.key(component,period,kind),R=(component,period='house')=>kind=>roofs.key(component,period,kind),C=(component,period='house')=>kind=>covers.key(component,period,kind);
 const parts=(contextData.coreBuildings?.length?contextData.coreBuildings:FALLBACK_PARTS).map(p=>({...p,poly:clean(p.coordinates,project)}));
 const part=id=>parts.find(p=>p.id.includes(id));const main1=part('3558202YJ3935G_part1'),main2=part('3558202YJ3935G_part2'),frontPart=part('3558202YJ3935G_part3'),eastPart=part('3558202YJ3935G_part4');
 const anchor=project(...(record?.coordinates||[-.2790276,39.6787218]));
 const ground=(x,z)=>Number.isFinite(heightAt?.(x,z))?heightAt(x,z):61;
 const frontBase=ground(-84.48,26.27)+.28,lower=62.15,upper=65.20,gallery=66.0,aljibeFloor=59.15;
 const frontEdge=[frontPart.poly[1],frontPart.poly[2]],ff=edgeFrame(...frontEdge),frontWidth=Math.hypot(frontEdge[1].x-frontEdge[0].x,frontEdge[1].z-frontEdge[0].z),frontHeight=14.0,doorX=2.52,doorW=2.34,doorH=3.40,groundWindowX=-4.65;
 const floorFront=frontPart.poly.map(p=>({...p}));slab(b,K('portada')('stone'),floorFront,frontBase,.55);
  // Four vertically aligned openings in each of the two upper tiers;
 // three wider doors beneath them, with softly curved recess crowns.
 const tiers=[-4.69,-1.65,1.37,4.56],balconies=[-4.92,.12,5.02],vents=[-4.23,-6.03],ventW=.43,ventH=.50,ventY=.71,groundY=1.69;
 const holes=[arch(doorW,doorH).map(([x,y])=>[x+doorX,y]),rect(1.58,1.92,groundWindowX,groundY)];
 for(const x of balconies)holes.push(arch(1.47,2.53,.24).map(([u,y])=>[x+u,4.42+y]));
 for(const x of tiers){holes.push(rect(.84,1.22,x,10.22));holes.push(rect(.45,.44,x,12.58));}
 for(const x of vents)holes.push(rect(ventW,ventH,x,ventY));
 shape(b,K('fachada')('northLime'),rect(frontWidth,frontHeight),ff,frontBase,0,.48,holes);
 for(let j=0;j<frontPart.poly.length;j++){if(j!==1)wall(b,K('fachada')('lime'),frontPart.poly[j],frontPart.poly[(j+1)%frontPart.poly.length],frontBase,frontBase+frontHeight,.4);}
 // Independent north-façade photos show the entrance on the east side.
 // In the façade frame (+u) appears to the viewer's left. Keep the
 // surveyed building edge, and do not mirror the courtyard or street.
 const  inner=doorW/2,spring=doorH-inner,outerX=1.94,outerY=1.83,panelW=4.18,panelH=4.16;
 shape(b,K('portada')('portalJoint'),rect(panelW,panelH,doorX,0),ff,frontBase,-.286,.16,[arch(doorW,doorH).map(([x,y])=>[x+doorX,y])]);
 const edgeAt=y=>y<=spring?outerX:outerX*Math.sqrt(Math.max(0,1-((y-spring)/outerY)**2));
 // The surround is the same pink-beige stone as the radial voussoirs.
 // Thin reveals are geometry against the continuous sandstone backing.
 for(const side of[-1,1])for(let row=0;row<8;row++){
  const y0=row*panelH/8+.009,y1=(row+1)*panelH/8-.010;
  const p=[],split=(y,t)=>{const a=edgeAt(y),b=panelW/2-.012;return a+(b-a)*t;};
  for(let col=0;col<(row>5?2:1);col++){
   const n=row>5?2:1,t0=col/n+(col?.031:.010),t1=(col+1)/n-(col+1===n?.010:.031);
   const piece=[],z=-.376-noise(24+row*31+col+side)*.016;
   for(let j=0;j<7;j++){
    const y=y0+(y1-y0)*j/7,Y=y0+(y1-y0)*(j+1)/7;
    quad(piece,ff.p(doorX+side*split(y,t0),frontBase+y,z),ff.p(doorX+side*split(Y,t0),frontBase+Y,z),ff.p(doorX+side*split(Y,t1),frontBase+Y,z),ff.p(doorX+side*split(y,t1),frontBase+y,z));
   }
   b.raw(K('portada')('portalStone'),piece,.87+noise(row*51+side*19+col)*.23);
  }
 }
 const voussoirs=17;
 for(let i=0;i<voussoirs;i++){
  const a=i/ voussoirs*PI+.004,c=(i+1)/ voussoirs*PI-.004,p=[],z=-.385-.019*noise(410+i*7);
  for(let j=0;j<5;j++){
   const A=a+(c-a)*j/5,C=a+(c-a)*(j+1)/5;
   const pt=(t,r,h,v)=>ff.p(doorX+r*Math.cos(t),frontBase+spring+h*Math.sin(t),v);
   quad(p,pt(A,inner,inner,z),pt(C,inner,inner,z),pt(C,outerX,outerY,z),pt(A,outerX,outerY,z));
   quad(p,pt(A,inner,inner,z),pt(C,inner,inner,z),pt(C,inner,inner,.074),pt(A,inner,inner,.074));
  }
  b.raw(K('portada')('portalStone'),p,.82+noise(500+i*29)*.32);
 }
 for(const side of[-1,1])for(let i=0;i<5;i++){
  fStoneJamb(side,i);
 }
 function fStoneJamb(side,row){
  const y0=row*spring/5+.009,y1=(row+1)*spring/5-.009, z=-.396-.012*noise(row+19*side);
  ff.box(b,K('portada')('portalStone'),doorX+side*(outerX+inner)/2,frontBase+(y0+y1)/2,(z+.062)/2,outerX-inner-.014,y1-y0,.062-z,0,.92+noise(row*7+side)*.17);
 }
 // Closed state: a small wicket is recessed into the left leaf in the photo.
 const leaf=ff.world(doorX,.10),lf=frame(leaf.x,leaf.z,ff.yaw);
 shape(b,K('portada')('portalOak'),arch(doorW-.10,doorH-.07),lf,frontBase,0,.09);
 // The original procedural grain supplies the narrow board texture without
 // near-coplanar strips that flicker in the wider Atlas view.
 ff.box(b,K('portada')('portalOak'),doorX,frontBase+1.52,.038,.105,3.04,.031,0,.83);
 for(const side of[-1,1])ff.box(b,K('portada')('portalOak'),doorX+side*.54,frontBase+1.90,.036,1.02,.16,.03,0,.93);
 for(const side of[-1,1])ff.box(b,K('portada')('portalOak'),doorX+.52+side*.30,frontBase+.86,.026,.030,1.72,.030,0,.56);
 ff.box(b,K('portada')('portalOak'),doorX+.52,frontBase+1.73,.026,.62,.034,.031,0,.61);
 for(const s of[-1,1]){const p=ff.p(doorX+s*.10,frontBase+1.25,.017);b.cylinder(K('portada')('metal'),p[0],p[1],p[2],.026,.026,.066,8);}
 const heraldicY=frontBase+3.99,sc=ff.world(doorX,-.432),shield=frame(sc.x,sc.z,ff.yaw);
 // The surviving low relief is worn. Read the rounded stone perimeter,
 // without engraving an unsupported decorative coat of arms.
 const outline=[[-.29,.12],[-.27,.25],[-.16,.33],[.05,.34],[.24,.27],[.30,.16],[.27,-.04],[.18,-.21],[.04,-.30],[-.11,-.27],[-.23,-.17],[-.30,-.04]];
 shape(b,K('escudo')('portalShield'),outline,shield,heraldicY,0,.11);
 ellipsoid(b,K('escudo')('portalShield'),ff.p(doorX+.02,heraldicY,-.488),[.245,.254,.055],35,2);
 for(const x of balconies){
  // Timber frame remains rectangular, set deeper inside the broad arch.
  const local=ff.world(x,.12),rf=frame(local.x,local.z,ff.yaw);
  shape(b,K('balcones')('northLime'),arch(1.45,2.51,.24),rf,frontBase+4.43,0,.14);
  window(b,K('balcones'),ff,x,frontBase+4.42,-.12,1.37,2.31,{balcony:true});
 }
 for(const x of tiers){
  window(b,K('fachada'),ff,x,frontBase+10.22,.061,.81,1.19);
  const at=ff.world(x,.026),f=frame(at.x,at.z,ff.yaw);
  shape(b,K('desvan')('shadow'),rect(.42,.42),f,frontBase+12.59,0,.035);
 }
 window(b,K('ventanal'),ff,groundWindowX,frontBase+groundY,-.12,1.54,1.88,{bars:true});
 for(let k=1;k<=5;k++)ff.box(b,K('ventanal')('metal'),groundWindowX,frontBase+groundY+k*.315,-.264,1.54,.032,.029,0,.83);
 // The cool continuous plinth stops against the stonework; two small vents
 // are true recesses with a stone back and bars, never holes into a room.
 const plinthLeft=-frontWidth/2+.011,plinthRight=doorX-panelW/2+.005,plinthH=groundY-.04;
 const panel=(plinthLeft+plinthRight)/2,span=plinthRight-plinthLeft;
 shape(b,K('zócalo')('plinthStone'),rect(span,plinthH,panel,0),ff,frontBase,-.263,.059,vents.map(x=>rect(ventW,ventH,x,ventY)));
 for(const x of vents){
  ff.box(b,K('respiraderos')('shadow'),x,frontBase+ventY+ventH/2,.083,ventW-.008,ventH-.008,.064);
  for(const z of [.141,.275,.409])ff.box(b,K('respiraderos')('metal'),x,frontBase+ventY+z,-.178,ventW-.011,.021,.022,0,.85);
  ff.box(b,K('respiraderos')('trim'),x,frontBase+ventY-.023,-.243,ventW+.086,.052,.175,0,.94);
 }
 // Untagged brick fabric only; the display banners in older photos are temporary.
 const p0=doorX+panelW/2+.006,p1=frontWidth/2+.004,pierW=p1-p0;
 ff.box(b,K('machón')('brickPier'),(p0+p1)/2,frontBase+2.39,-.16,pierW,4.78,.53,0,.97);
 // Small ceramic panel and weathered lintel; no facsimile or fabricated text.
 const tileX=-.73,tileH=.90,tileY=2.91;
 ff.box(b,K('azulejo')('trim'),tileX,frontBase+tileY+tileH/2,-.269,.75,tileH+.09,.061);
 ff.box(b,K('azulejo')('tileBorder'),tileX,frontBase+tileY+tileH/2,-.309,.66,tileH,.052);
 ff.box(b,K('azulejo')('fadedTile'),tileX,frontBase+tileY+tileH/2,-.344,.48,tileH-.165,.023);
 for(let i=0;i<8;i++)for(const side of[-1,1])ff.box(b,K('azulejo')('trim'),tileX+.278*side,frontBase+tileY+.07+i*.106,-.346,.031,.023,.011,side*.22,.72+noise(i)*.27);
 ff.box(b,K('azulejo')('ashlar'),tileX,frontBase+tileY+tileH+.16,-.291,1.54,.34,.19,0,.89);
 for(let i=0;i<4;i++){const u=tileX-.52+i*.31,p=ff.p(u,frontBase+tileY+tileH+.23,-.387);ellipsoid(b,K('azulejo')('rubble'),p,[.145,.145,.05],i+79,1);}

 for(let j=0;j<4;j++)ff.box(b,K('cornisa')('brick'),0,frontBase+frontHeight-.26+j*.085,-.09-j*.065,frontWidth+.12+j*.075,.07,.48);
 // Two distinct edges in the street photos: raised guarded landing towards
 // the entrance, then a sloping verge with individual bollards by the plinth.
 // Exact threshold slopes are an interpretation against the georeferenced DEM.
 const streetU0=-frontWidth/2+.011,streetU1=frontWidth/2-.022,streetV0=-3.70,streetV1=-.275;
 const streetRise=(t)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 const streetNatural=(u,v)=>{const p=ff.world(u,v);return ground(p.x,p.z);};
 const streetGrade=(u,v)=>{
  const g=streetNatural(u,v)+.12;
  const corridor=1-streetRise((Math.abs(u-doorX)-1.10)/2.70);
  const approach=streetRise((v-streetV0)/(streetV1-streetV0));
  return g+Math.max(0,frontBase+.008-g)*approach*corridor;
 };
 const paved=[],skirt=[],margin=[],kerb=[],cols=68;
 const su=i=>streetU0+(streetU1-streetU0)*i/cols;
 const vLines=[...Array.from({length:24},(_,i)=>streetV0+(-1.16-streetV0)*i/24),-1.16,-1.03,...Array.from({length:9},(_,i)=>-1.03+(streetV1+1.03)*(i+1)/9)];
 const streetPoint=(u,v)=>ff.p(u,streetGrade(u,v),v);
 for(let i=0;i<cols;i++)for(let j=0;j<vLines.length-1;j++){
  const west=(su(i)+su(i+1))/2<doorX-panelW/2+.088;
  const strip=west?(j===24?kerb:j>24?margin:paved):paved;
  quad(strip,streetPoint(su(i),vLines[j]),streetPoint(su(i),vLines[j+1]),streetPoint(su(i+1),vLines[j+1]),streetPoint(su(i+1),vLines[j]));
 }
 const walking=kind=>K('sagrari-pisada','courtyards')(kind);
 b.raw(walking('streetSetts'),paved,.93);
 b.raw(walking('streetSetts'),margin,1.14);
 b.raw(walking('streetKerb'),kerb,.99);
 for(let i=0;i<cols;i++){
  const u=su(i),U=su(i+1),v=streetV0;
  quad(skirt,streetPoint(u,v),streetPoint(U,v),ff.p(U,streetNatural(U,v)-.11,v),ff.p(u,streetNatural(u,v)-.11,v));
 }
 b.raw(K('sagrari-cierre','courtyards')('retainingStone'),skirt);
 // The old whole-width platform hid this lower face. Close it in its own
 // material down to local grade, without extending the house footprint.
 for(let i=0;i<cols;i++){
  const u=su(i),U=su(i+1),m=(u+U)/2,v=-.26,out=[];
  const y=streetNatural(u,v)-.20,Y=streetNatural(U,v)-.20;
  quad(out,ff.p(u,y,v),ff.p(U,Y,v),ff.p(U,frontBase+.014,v),ff.p(u,frontBase+.014,v));
  b.raw(K('sagrari-pie') (m<doorX-panelW/2?'plinthStone':m>doorX+panelW/2?'brickPier':'portalStone'),out,.94);
 }
 // Four separate posts stand in the west curb strip, not a continuous
 // rail across the street-facing doorway. The separate garden is out of scope.
 for(const u of[-2.08,-3.39,-4.71,-6.10]){
  const v=-1.108,g=streetGrade(u,v),p=ff.p(u,g+.31,v);
  b.cylinder(K('sagrari-bolardos','context')('metal'),...p,.042,.049,.62,9,.78);
  b.cylinder(K('sagrari-bolardos','context')('trim'),...ff.p(u,g+.624,v),.033,.040,.026,9,.88);
 }

 // The separate, non-routed garden of Placeta dels Berenguer. Its bands
 // of steps are visible in the 2014 Catastro facade photo 3558201YJ3935G.
 // ENU anchors are approximate from ICV/PNOA and its public-space outline,
 // not from photographs. Local terrain ties the bottom and top; these
 // scene details do not assert an accessible entrance or an open building.
 const gardenSteps=(()=> {
  const lowerPoint=project(-.279093320255371,39.678758616424);
  const upperPoint=project(-.279119248260722,39.6786921117106);
  const f=edgeFrame(lowerPoint,upperPoint),length=Math.hypot(upperPoint.x-lowerPoint.x,upperPoint.z-lowerPoint.z);
  const sample=(u,v)=>{const p=f.world(u,v);return ground(p.x,p.z);};
  const u0=-length/2,u1=length/2;
  const bottom=Math.max(sample(u0,-1.34),sample(u0,0),sample(u0,1.34))+.045;
  const top=Math.max(sample(u1,-1.34),sample(u1,0),sample(u1,1.34))+.085;
  if(top-bottom<.55||top-bottom>3.1)return null;
  const point=(u,v)=>f.world(u,v);
  const SK=K('placeta-peldanos','context'),GK=K('placeta-murete','context');
  const levels=[];
  // Aprons are shallow material transitions sampled over the same ground.
  // Stop short of the building and don't register them as public deck.
  const CK=K('placeta-encuentros','context');
  function feather(u0,u1,left,right,material,height,curs=12){
   const verts=[];
   // Two bands sample intermediate heights rather than span a blind slab.
   for(let i=0;i<curs;i++)for(let j=0;j<4;j++){
    const t=i/curs,T=(i+1)/curs,s=j/4,S=(j+1)/4;
    const P=(f,k)=>{const u=u0+(u1-u0)*f,v=left(f)+(right(f)-left(f))*k,p=point(u,v);return [p.x,height(u,v,f,k),p.z];};
    quad(verts,P(t,s),P(t,S),P(T,S),P(T,s));
   }
   b.raw(CK(material),verts,.95);
  }
  const lowApproach=u0-1.42,highApproach=u1+.83;
  feather(lowApproach,u0,t=>-1.74+.32*t,t=>1.73-.31*t,'streetSetts',(u,v,t)=>{
   const natural=sample(u,v)+.026,attach=sample(u0,v)+.044;
   return natural+(attach-natural)*t*t;
  });
  feather(u1,highApproach,t=>-1.42+.18*t,t=>1.42-.27*t,'paving',(u,v,t)=>{
   const natural=sample(u,v)+.038;
   return top+(natural-top)*t;
  });
  // The garden is a separate sloped soft edge, not another paved route.
  const blend=(u,v,t,k)=>sample(u,v)+.026+(1-k)*.08*Math.sin(PI*t);
  feather(u0-.29,u1+.12,()=>1.70,t=>1.95+1.18*Math.sin(t*PI),'gardenEarth',blend,18);
  function tread(u,U,v,V,y,tint){
   const poly=[point(u,v),point(U,v),point(U,V),point(u,V)];
   const min=Math.min(...poly.map(p=>ground(p.x,p.z)),y)-.15;
   slab(b,SK('streetSetts'),poly,y,y-min,tint);
   // Independent, low brick-colored nosings where the two rhythms split.
   const lip=Math.min(U-u,.15);
   flat(b,SK('streetKerb'),[point(u+.006,v+.009),point(u+lip,v+.009),point(u+lip,V-.009),point(u+.006,V-.009)],y+.006,tint*.98);
  }
  for(const [band,v,V,n] of [['bandas-anchas',-1.42,-.10,5],['huellas',-.09,1.42,9]]){
   const laneBottom=Math.max(sample(u0,v),sample(u0,(v+V)/2),sample(u0,V))+.035;
   const run=length/n,rows=[];let last=laneBottom;
   for(let i=0;i<n;i++){
    const u=u0+i*run,U=u+run;
    const groundPeak=Math.max(...[u+.02,(u+U)/2,U-.02].flatMap(x=>[sample(x,v),sample(x,(v+V)/2),sample(x,V)]))+.014;
    const nominal=laneBottom+(i+1)*(top-laneBottom)/n;
    const y=i===n-1?top:Math.min(top-(n-i-1)*.025,Math.max(nominal,groundPeak,last+.025));
    tread(u,U,v,V,y,.90+noise(i*23+n)*.11);
    rows.push({u,U,y});last=y;
   }
   levels.push({band,v,V,rows});
  }
  // Inner edge against the planted ground. No temporary construction fence.
  for(let i=1;i<9;i++){
   const u=u0+i*length/9,U=u+length/9;
   const a=point(u,1.55),c=point(U,1.55),base=Math.min(sample(u,1.55),sample(U,1.55))-.16;
   const cap=levels[1].rows[i].y+.19;
   if(cap>base+.04)wall(b,GK('retainingStone'),a,c,base,cap,.28,.95+noise(i*97)*.09);
  }
  return {bottom,top,length,lowerPoint,upperPoint,levels,approaches:[lowApproach,highApproach],notPublicWalkingSurface:true,approximate:true};
 })();
 const fc=center(frontPart.poly);tileRoof(roofs,R('tejado-fachada'),frame(fc.x,fc.z,ff.yaw),frontWidth+.56,5.65,frontBase+frontHeight,1.15);
 // The U-shaped parcel is preserved. Its central void is not filled by a solid block.
 polygonWalls(b,K('casa'),main1.poly,lower-.12,71.75,[6,7]);
 for(const i of[0,1,2]){const a=main1.poly[i],c=main1.poly[(i+1)%main1.poly.length];wall(b,K('basamento')('stone'),a,c,ground(a.x,a.z)-.30,lower+.65,.48);}
 const patio=[XZ(-85.60,35.20),XZ(-82.73,35.38),XZ(-82.43,39.90),XZ(-77.89,40.25),XZ(-78.79,42.90),XZ(-83.23,45.83),XZ(-86.41,45.38)];
 // Keep the patio polygon, elevation and foundation. Only the pattern of
 // the surface replaces the raised, repetitive brick bars.
 slab(b,K('patio','courtyards')('patioMosaic'),patio,lower,.42);
 // Pair of segmental arches and a true round central column, observed in photographs.
 const af=edgeFrame(XZ(-85.62,35.45),XZ(-86.38,45.04)),arcLen=9.62,arcWidth=4.34,arcH=3.30,arcRise=1.16;
 const arcHoles=[-2.39,2.39].map(x=>arch(arcWidth,arcH,arcRise).map(([u,y])=>[u+x,y]));arcHoles.push(rect(.56,2.18));
 shape(b,K('arcadas','courtyards')('lime'),rect(arcLen,4.10),af,lower,0,.40,arcHoles);
 for(const x of[-2.39,2.39])ring(b,K('arcadas','courtyards')('trim'),af,x,lower,0,arcWidth,arcH,arcRise,.18,.47,false);
 // Narrow masonry pier replaced by shaft/base/capital in the shared arch spring.
 const cp=af.world(0,0);b.cylinder(K('columna','courtyards')('trim'),cp.x,lower+1.06,cp.z,.145,.19,1.94,20);af.box(b,K('columna','courtyards')('stone'),0,lower+.10,0,.53,.20,.53);af.box(b,K('columna','courtyards')('trim'),0,lower+2.08,0,.50,.22,.52);
 const westFloor=[XZ(-93.0,35.6),XZ(-85.6,35.2),XZ(-86.4,45.3),XZ(-93.0,44.3)];
 slab(covers,C('forjado-sobre-aljibe','water')('paving'),westFloor,lower,.27);
 const galleryPoly=[XZ(-88.65,35.45),XZ(-85.6,35.2),XZ(-86.4,45.35),XZ(-89.45,44.9)];
 slab(covers,C('galeria','courtyards')('loggiaDeck'),galleryPoly,gallery,.22);
 railing(b,K('galeria','courtyards'),XZ(-85.45,35.5),XZ(-86.21,45.1),gallery+.02,1.05,{glass:true});
 // Photo-supported visible elements under the existing roof. The dimensions
 // follow the model corridor and are not a measured survey of the timber.
 {
 const z0=35.48,z1=45.08,slope=.079,span=2.69;
 const edge=z=>-85.62-(z-z0)*slope;
 const P=(u,y,z)=>[edge(z)-u,gallery+y,z],Klog=K('galeria','courtyards');
 for(const z of[36.3,40.2,44.1]){
  const x=edge(z)-.015;
  b.cylinder(Klog('metal'),x,gallery+1.39,z,.053,.056,2.78,12);
  b.cylinder(Klog('metal'),x,gallery+2.72,z,.070,.057,.12,12);
 }
 const timberY=u=>2.79+.56*(1-Math.abs(2*u/span-1));
 const q=[];
 for(const [u,U]of[[0,span/2],[span/2,span]])quad(q,P(u,timberY(u),z0),P(U,timberY(U),z0),P(U,timberY(U),z1),P(u,timberY(u),z1));
 const Kr=R('galeria','courtyards');roofs.raw(Kr('loggiaLining'),q);
 // The wooden courses are backed by small rafters and exposed tie-beams, not
 // a new mass laid on top of the roof. Each element stays outside headroom.
 const cylinder=(kind,a,y,z,A,Y,Z,r,n=4,tint=1)=>roofs.beam(Kr(kind),P(a,y,z),P(A,Y,Z),r,tint,n);
 function bar(kind,a,y,z,A,Y,Z,w,h,tint=1){
  const lo=new THREE.Vector3(...P(a,y,z)),hi=new THREE.Vector3(...P(A,Y,Z)),d=hi.clone().sub(lo);
  roofs.geom(Kr(kind),roofs.cube,new THREE.Matrix4().compose(lo.addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(UP,d.clone().normalize()),new THREE.Vector3(w,d.length(),h)),tint);
 }
 bar('metal',.01,2.69,z0,.01,2.69,z1,.12,.17,.80);
 bar('loggiaTimber',span-.04,2.69,z0,span-.04,2.69,z1,.13,.18,.96);
 for(const u of[.52,1.35,2.19])bar('loggiaTimber',u,timberY(u)-.09,z0,u,timberY(u)-.09,z1,.11,.14,.95);
 // The visitor's end of the gallery shows a shallow spanning brick arch
 // with a dark opening behind it. The photoreference supports the appearance,
 // not a precise communication plan, so it remains a non-routed recess.
 const endArch=frame((P(0,0,z0)[0]+P(span,0,z0)[0])/2,z0+.20,.02);
 const opening=[...arch(2.23,2.36,.41)];
 shape(b,Klog('lime'),rect(2.70,2.80),endArch,gallery,0,.24,[opening]);
 ring(b,Klog('brick'),endArch,0,gallery,.018,2.23,2.36,.41,.105,.27,false);
 const recess=frame(endArch.x,z0-.46,.02);const wing=Klog;
 shape(b,wing('lime'),rect(2.65,2.67),recess,gallery,0,.20,[rect(.74,.97,.24,.89)]);
 window(b,wing,recess,.24,gallery+.89,-.11,.74,.97,{bars:true});
 const revealed=[XZ(endArch.x-1.11,z0-.43),XZ(endArch.x+1.11,z0-.43),XZ(endArch.x+1.11,z0+.18),XZ(endArch.x-1.11,z0+.18)];
 slab(covers,C('galeria-umbral','courtyards')('loggiaDeck'),revealed,gallery-.014,.12);
 for(let i=0;i<5;i++){
  const z=z0+.49+i*1.94;
  for(const end of[0,span])bar('loggiaTimber',end+.01,2.79,z,span/2,3.33,z,.135,.17,.88+noise(i*87+end)*.22);
  bar('loggiaTimber',.04,2.71,z,span-.04,2.71,z,.14,.18,.96);
  bar('loggiaTimber',span/2,2.72,z,span/2,3.27,z,.115,.115);
  for(const end of[.53,span-.53])bar('loggiaTimber',end,2.73,z,span/2,3.17,z,.105,.10,.95);
  for(const end of[.05,span-.05]){
   const sign=end<span/2?1:-1;
   cylinder('metal',end,2.65,z,end+sign*.46,2.65,z,.029,4,.79);
  }
 }
 // Timber components are part of the gallery ceiling, not walkable surfaces.
 }
 tileRoof(roofs,R('tejado-oeste'),frame(-89.7,39.2,PI/2),12.45,7.1,71.75,1.20);tileRoof(roofs,R('tejado-norte'),frame(-84.60,33.2),15.6,4.5,71.75,1.0);tileRoof(roofs,R('tejado-este'),frame(-80.18,36.4,PI/2),6.5,4.9,71.75,.86);
 const backF=edgeFrame(XZ(-82.45,39.90),XZ(-77.89,40.25));shape(b,K('arco-ladrillo','courtyards')('lime'),rect(4.58,3.85),backF,lower,0,.36,[arch(3.65,2.90,.66)]);ring(b,K('arco-ladrillo','courtyards')('brick'),backF,0,lower,0,3.65,2.90,.66,.20,.41);
 // Two different courtyard levels are linked by the mapped circulation, not a ramp through the wall.
 polygonWalls(b,K('cuerpo-sur'),main2.poly,lower,72.65,[0]);const backC=center(main2.poly);tileRoof(roofs,R('tejado-sur'),frame(backC.x,backC.z,-.15),13.4,5.50,72.65,1.08);
 const sf=edgeFrame(main2.poly[0],main2.poly[1]);shape(b,K('cuerpo-sur')('lime'),rect(Math.hypot(main2.poly[1].x-main2.poly[0].x,main2.poly[1].z-main2.poly[0].z),10.5),sf,lower,0,.4,[arch(2.15,3.20,1.05).map(([x,y])=>[x+3.8,y]),rect(1.45,2.2,-3.8,4.1),rect(1.45,2.2,.15,4.1)]);ring(b,K('cuerpo-sur')('trim'),sf,3.8,lower,-.04,2.15,3.20,1.05,.24,.43);for(const x of[-3.8,.15])window(b,K('cuerpo-sur'),sf,x,lower+4.1,-.25,1.45,2.2,{balcony:true});
 polygonWalls(b,K('escalera','courtyards'),eastPart.poly,lower,upper+2.1,[0,1]);
 const upperPatio=[XZ(-95.1,50.1),XZ(-82.5,52.0),XZ(-82.3,58.4),XZ(-95.5,59.1)];slab(b,K('patio-superior','courtyards')('paving'),upperPatio,upper,.4);
 for(let z=52;z<58.5;z+=.50)b.box(K('patio-superior','courtyards')('stone'),-89,upper+.025,z,11.5,.035,.035,.02,.85);
 railing(b,K('mirador','courtyards'),XZ(-82.35,52.1),XZ(-82.35,58.3),upper+.02,1.12,{glass:true});railing(b,K('mirador','courtyards'),XZ(-82.35,58.3),XZ(-95.3,59.0),upper+.02,1.12,{glass:true});
 const stairs=[];stairs.push(stair(b,K('escalera','courtyards'),XZ(-82.25,44.75),XZ(-82.7,48.35),lower,63.58,1.10,{deck:true}));slab(b,K('escalera','courtyards')('deck'),[XZ(-83.3,48.25),XZ(-82.05,48.25),XZ(-82.20,49.3),XZ(-83.45,49.3)],63.58,.15);stairs.push(stair(b,K('escalera','courtyards'),XZ(-82.87,49.2),XZ(-83.34,53.35),63.58,upper,1.10,{deck:true}));
 // Interpretation of the cistern/cellar: dry floor, barrel vault and two-flight descent.
 const cf=frame(-89.5,40.5),cellW=2.85,cellL=5.8,cellR=1.425,waterK=K('aljibe','water');
 slab(b,waterK('stone'),[cf.world(-cellW/2,-cellL/2),cf.world(cellW/2,-cellL/2),cf.world(cellW/2,cellL/2),cf.world(-cellW/2,cellL/2)],aljibeFloor,.25);
 for(const side of[-1,1])cf.box(b,waterK('aljibeRubble'),side*(cellW/2+.15),aljibeFloor+.66,0,.30,1.32,cellL);
 cf.box(b,waterK('aljibeRubble'),0,aljibeFloor+1.22,cellL/2,cellW+.55,2.44,.35);chamberVault(b,K('boveda','water'),cf,aljibeFloor,cellL,cellR,{start:0,end:PI/2});chamberVault(vaultFront,kind=>vaultFront.key('boveda-desmontable','water',kind),cf,aljibeFloor,cellL,cellR,{start:PI/2,end:PI});
 const descent=[];descent.push(stair(b,K('escalera-aljibe','water'),XZ(-92.0,43.4),XZ(-92.0,40.0),lower,60.65,.85,{rails:false,tread:'aljibeTread'}));slab(b,K('escalera-aljibe','water')('stone'),[XZ(-92.5,39.4),XZ(-90.9,39.4),XZ(-90.9,40.0),XZ(-92.5,40.0)],60.65,.17);descent.push(stair(b,K('escalera-aljibe','water'),XZ(-91.1,39.9),XZ(-91.1,43.3),60.65,aljibeFloor,.85,{rails:false,tread:'aljibeTread'}));
 // An explicit open consolidated annex; no intact speculative replacement volume.
 let annexRetainedFront=null;
 const annexParts=parts.filter(p=>p.id.includes('3558201'));for(const[pi,ap]of annexParts.entries()){slab(b,K('anexo','context')('gravel'),ap.poly,lower-.05,.20);for(let i=0;i<ap.poly.length;i++){const a=ap.poly[i],c=ap.poly[(i+1)%ap.poly.length];if(pi===1&&i===1)continue;const retained=emitBerenguerRetainedNorth(b,K('anexo','context'),ap,i,a,c,lower,{edgeFrame,shape,rect});if(retained){annexRetainedFront=retained;continue;}const top=lower+(i%3===0?3.85:1.15+noise(i+pi*17)*1.7);masonry(b,K('anexo','context'),a,c,lower-.15,top-lower+.15,.40,1400+i*71+pi*141);} }
 const annexF=edgeFrame(XZ(-99.25,36.1),XZ(-93.6,37.3));shape(b,K('arcos-anexo','context')('rubble'),rect(5.8,3.55),annexF,lower,0,.52,[arch(2.10,2.64,.77).map(([x,y])=>[x-1.43,y]),arch(2.10,2.64,.77).map(([x,y])=>[x+1.43,y])]);for(const x of[-1.43,1.43])ring(b,K('arcos-anexo','context')('brick'),annexF,x,lower,0,2.1,2.64,.77,.18,.56);for(const x of[-2.6,0,2.6]){annexF.box(b,K('anexo','context')('metal'),x,lower+1.76,.45,.09,3.50,.09);b.beam(K('anexo','context')('metal'),annexF.p(x,lower+.2,1.35),annexF.p(x,lower+3.35,.45),.055,1,8);}
 // Explicitly small service volume at the south end of the recorded footprint.
 const service=contextData.associatedBuildings?.find(p=>p.id.includes('3558249'));if(service){const poly=clean(service.coordinates,project),c=center(poly),y=ground(c.x,c.z);polygonWalls(b,K('servicio','context'),poly,y,y+2.9);slab(roofs,R('servicio','context')('tiles'),poly,y+2.9,.15);}
 // Diana is a separate archaeological object; the house never reparents this group.
 const dianaGroup=new THREE.Group();dianaGroup.name='Muro tradicionalmente llamado de Diana';const remains=new THREE.Group(),reconstruction=new THREE.Group(),hypotheses=new THREE.Group();remains.name='Diana · fábrica conservada y plaza';reconstruction.name='Diana · lectura del aparejo antiguo';hypotheses.name='Diana · hipótesis de terraza';dianaGroup.add(remains,reconstruction,hypotheses);reconstruction.visible=false;hypotheses.visible=false;
 const dline=DIANA_LINE.map(c=>project(...c)),dianaBase=62.10,dianaHeight=4.0;let ancientBlocks=0,dianaMainBlocks=0,dianaUpperFabric=null;
 const DK=(comp)=>kind=>db.key(comp,'wall',kind),HK=(comp)=>kind=>historical.key(comp,'wall',kind);
 for(let i=0;i<dline.length-1;i++){const a=dline[i],c=dline[i+1],dh=i===2?3.55:dianaHeight;const count=masonry(db,DK(i===2?'diana-retorno':'diana-antiguo'),c,a,dianaBase,dh,.72,3000+i*201,true,i===1);ancientBlocks+=count;if(i===1)dianaMainBlocks=count;masonry(historical,HK(i===2?'diana-retorno':'diana-antiguo'),c,a,dianaBase,dh,.72,3000+i*201,true,i===1);const f=edgeFrame(c,a),len=Math.hypot(c.x-a.x,c.z-a.z);if(i<2){shape(db,DK('diana-fabricas')(i===1?'dianaUpperCore':'rubble'),[[-len/2,0],[len/2,0],[len/2,4.9],[-len/2,5.9-(i*.9)]],f,dianaBase+dh,0,.44);if(i===1){dianaUpperFabric=dianaRebuilds(db,DK('diana-fabricas'),f,len,dianaBase+dh);continue;}for(let row=0;row<8;row++){let x=-len/2;while(x<len/2){const w=Math.min(len/2-x,.32+noise(x+row*17)*.65),h=.22+noise(x*29+row)*.26;f.box(db,DK('diana-fabricas')('rubble'),x+w/2,dianaBase+dh+.3+row*.49,-.245,w-.02,h,.08,0,.85+noise(x*19)*.22);x+=w;}}// Photographs show reused vertical slabs below a heterogeneous brick crown.
 for(const[u,w,h]of[[-len*.36,.48,1.25],[-len*.05,.68,1.65],[len*.25,.52,1.35]])irregularBlock(db,DK('diana-fabricas')('trim'),f,u,dianaBase+dh+h/2,w,h,-.27,.15,6100+i*20+u);
 for(let row=0;row<14;row++){const yy=dianaBase+dh+2.45+row*.17;for(let u=-len/2+.13;u<len/2-.13;u+=.39){if(noise(row*53+u*47+i*99)<.11)continue;const available=5.9-i*.9;if(yy-dianaBase-dh>available-.15)continue;f.box(db,DK('diana-fabricas')('brick'),u+(row%2)*.10,yy,-.263,.34,.105,.055,0,.77+noise(u*41+row)*.37);}}
 for(const[u,w,h,y]of[[-len*.25,len*.29,1.2,2.45],[len*.24,len*.28,1.05,1.8]])shape(db,DK('diana-fabricas')('mortar'),[[-w/2,0],[w/2,.18],[w*.40,h*.85],[w*.1,h],[-w*.45,h*.91]],frame(f.world(u,-.31).x,f.world(u,-.31).z,f.yaw),dianaBase+dh+y,0,.03);
 }
 }
 const plaza=DIANA_FORECOURT.map(c=>project(...c)),pK=kind=>modern.key('plaza-diana','context',kind);slab(modern,pK('dianaGravel'),plaza,dianaBase-.035,.35);
 // Narrow, jagged bedrock belt following the archaeological wall, never a fake podium.
 const dianaRockProfile=[];
 for(let i=0;i<dline.length-2;i++)dianaRockProfile.push(dianaBedrock(modern,pK,dline[i+1],dline[i],plaza,dianaBase,4800+i*193,i===1));
 const pf=edgeFrame(plaza[0],plaza[1]);const plen=Math.hypot(plaza[1].x-plaza[0].x,plaza[1].z-plaza[0].z);for(let u=-plen/2+.45;u<plen/2-.2;u+=.64)for(let row=0;row<2;row++){const v=.4+row*.63,p=pf.world(u+(row%2)*.22,v);pf.box(modern,pK('paving'),u+(row%2)*.22,dianaBase+.02,v,.61,.08,.60,0,.89+noise(u*31+row)*.17);}for(const u of[-plen*.25,plen*.22]){pf.box(modern,pK('trim'),u,dianaBase+.28,1.6,2.25,.54,.60);}
 railing(modern,pK,plaza[0],plaza[1],dianaBase,1.15);railing(modern,pK,plaza[1],plaza[2],dianaBase,1.15);
 const dianaCypresses=[[plen*.29,.70,5.28],[plen*.375,.48,4.18]];
 for(const[u,v,h]of dianaCypresses){const p=pf.world(u,v);cypress(modern,pK,p.x,dianaBase,p.z,h,3500+Math.round(u*15));}
 for(let j=0;j<4;j++){const p=pf.world(-plen*.18+j*1.7,1.6);modern.cylinder(pK('bark'),p.x,dianaBase+.70,p.z,.026,.045,1.4,7);for(let k=0;k<3;k++)ellipsoid(modern,pK('leaf'),[p.x+.15*Math.sin(k),dianaBase+1.25+k*.15,p.z+.18*Math.cos(k)],[.28,.20,.26],5100+j*7+k,0);}
 // Optional interpretive platform is intentionally low and has no temple superstructure.
 const interpretationPoly=[dline[0],dline[2],dline[3],project(-.2787763,39.6784915)];slab(hyp,kindKey(hyp,'diana-hipotesis','wall','hypothesis'),interpretationPoly,dianaBase+3.70,.12,.90);
 const roofGroup=new THREE.Group(),coverGroup=new THREE.Group(),vaultCutGroup=new THREE.Group();roofGroup.name='Berenguer · cubiertas desmontables';coverGroup.name='Berenguer · forjados desmontables';vaultCutGroup.name='Berenguer · media bóveda desmontable';group.add(roofGroup,coverGroup,vaultCutGroup);b.finish(group,resources,textures);
 for(const mesh of group.children)if(mesh.userData.component==='sagrari-pisada')mesh.userData.publicWalkingSurface=true;

 for(const mesh of group.children){
  if(mesh.userData.materialKind!=='patioMosaic')continue;
  mesh.material.userData.bakeColor=0x9a8b7b; // neutral warm average for the lightweight Atlas mesh
  const {left,right,top,bottom}=PATIO_UV,p=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-left)/(right-left),1-(p.getZ(i)-top)/(bottom-top));
 }
roofs.finish(roofGroup,resources,textures);covers.finish(coverGroup,resources,textures);vaultFront.finish(vaultCutGroup,resources,textures);
 // Use an unrolled cylinder so the irregular coursing bends with the vault.
 // Both visible and removable halves share the same coordinates.
 for(const mesh of [...group.children,...vaultCutGroup.children]){
  if(mesh.userData.materialKind!=='aljibeVault')continue;
  const p=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
  for(let i=0;i<p.count;i++){
   const a=Math.atan2(Math.max(0,p.getY(i)-aljibeFloor-1.30),p.getX(i)-cf.x);
   uv.setXY(i,(p.getZ(i)-cf.z)/1.82,a*cellR/1.49);
  }
  mesh.material.userData.bakeColor=0x9d8b76;
 }
sectionWalls.finish(group,resources,textures);db.finish(remains,resources,textures);modern.finish(remains,resources,textures);historical.finish(reconstruction,resources,textures);hyp.finish(hypotheses,resources,textures);
 function kindKey(batch,comp,period,kind){return batch.key(comp,period,kind);}
 const vegetation=new THREE.Group();vegetation.name='Berenguer · cipreses y vid de la plaza';for(const m of [...remains.children])if(m.isMesh&&m.userData.component==='plaza-diana'&&['leaf','leafLight','bark'].includes(m.userData.materialKind))vegetation.add(m);remains.add(vegetation);
 const meshes=[];for(const root of[group,dianaGroup])root.traverse(m=>{if(m.isMesh&&m.userData.berenguerFabric)meshes.push(m);});
 for(const m of meshes)if(m.userData.materialKind==='loggiaDeck')m.material.userData.bakeColor=0x817e78;
 const allBounds=new THREE.Box3().setFromObject(group).union(new THREE.Box3().setFromObject(dianaGroup));
 const sectionMask={center:{x:-89.5,z:40.5},width:8.0,depth:11.3,yaw:0,floorY:aljibeFloor-.10,clipContext:false};
 const focusDefs=[
 ['berenguer-conjunto','La casa y el muro',-84,42,67.4,[27,24,-35],[18,15,-22],['casa','fachada','arcadas','diana-antiguo'],'llegada'],
 ['berenguer-portada','Portada y acceso',-87,26.25,frontBase+2.25,[0,3,-11],[0,.9,-5.7],['portada','acceso'],'llegada'],
 ['berenguer-escudo','El escudo de la portada',-87,26.25,frontBase+3.9,[0,1.4,-7],[0,.25,-3.8],['escudo','portada'],'llegada'],
 ['berenguer-patio-arcos','Patio de las arcadas',-83.7,40,lower+1.9,[4,5,1],[1.8,.5,1.6],['arcadas','columna','patio'],'patios'],
 ['berenguer-logia','Galería y logia',-86.2,40,gallery+.7,[6,4,3],[2.3,1.2,1],['galeria','arcadas','columna'],'patios'],
 ['berenguer-escalera','Escalera junto al muro',-80.9,49.3,64.5,[9,6,4],[4,1.8,2],['escalera','diana-retorno'],'patios'],
 ['berenguer-patio-superior','Patio superior',-89,54.8,upper+.6,[0,9,9],[1,2.3,5],['patio-superior','mirador'],'patios'],
 ['berenguer-aljibe','Aljibe y reutilizaciones',-89.5,40.5,aljibeFloor+1.0,[-5,8,6],[-2.6,2.6,3],['aljibe','boveda','escalera-aljibe'],'agua',true],
 ['berenguer-boveda','Bóveda y conservación',-89.5,40.5,aljibeFloor+2.0,[-5,7,5],[-2.5,1.9,2.3],['boveda','aljibe'],'agua',true],
 ['diana-conjunto','El muro conservado',-71.8,45.2,65.4,[9,9,-18],[3,4,-11],['diana-antiguo','diana-retorno','diana-fabricas'],'muro'],
 ['diana-aparejo','Los grandes bloques',-71,44.8,64.1,[3,3,-10],[1,1.2,-4.7],['diana-antiguo'],'muro'],
 ['diana-retorno','El retorno occidental',-80.4,48.5,64.1,[-7,6,-3],[-3,2,-1.5],['diana-retorno','escalera'],'muro'],
 ['diana-fabricas','Fábricas superpuestas',-72,45,68.9,[3,4,-10],[1,1,-5.4],['diana-fabricas','diana-antiguo'],'muro'],
 ['diana-interpretaciones','Lecturas del monumento',-74,45,65,[7,12,-16],[4,7,-10],['diana-antiguo','diana-retorno','diana-hipotesis'],'muro'],
 ['berenguer-desvan','Desván y memoria doméstica',-84.5,28.8,frontBase+12.4,[5,5,-16],[1,1,-8],['desvan','tejado-fachada'],'memoria'],
 ['berenguer-anexo','El anexo en conservación',-97,39,lower+1.6,[-12,10,-9],[-6,5,-5],['anexo','arcos-anexo'],'memoria'],
 ['berenguer-sorolla','La fachada y Sorolla',-84.5,26,frontBase+6.2,[1,4,-21],[0,1,-15],['fachada','portada','balcones'],'memoria'],
 ['berenguer-mirador','Mirador y recorrido',-87.7,54,upper+1,[7,8,8],[3,2,4],['mirador','patio-superior'],'memoria']
 ];
 const focuses={};for(const[id,label,x,z,y,offset,closeOffset,components,regionId,requiresSection=false]of focusDefs){const matching=meshes.filter(m=>components.includes(m.userData.component)),bounds=new THREE.Box3();matching.forEach(m=>{m.geometry.computeBoundingBox();bounds.union(m.geometry.boundingBox);});if(bounds.isEmpty())bounds.copy(boundsOf([XZ(x-2,z-2),XZ(x+2,z+2)],y-1,y+2));focuses[id]={id,label,coordinates:geo({x,z}),target:new THREE.Vector3(x,y,z),bounds,offset,closeOffset,components,regionId,kind:id.endsWith('conjunto')?'overview':'feature',requiresSection,minDistance:requiresSection?2.1:2.4,sourceConfidence:['berenguer-portada','berenguer-escudo','diana-conjunto','diana-aparejo','diana-retorno','diana-fabricas'].includes(id)?'documented-position':'approximate-interior'};}

 // Interior presets stay inside the physical void. An aspect-ratio multiplier
 // would move a mobile camera through a wall; these views use explicit positions.
 const localViews={
  'berenguer-portada':{half:[2.3,2.3,.6],offset:[0,2.4,-6.7],close:[0,.9,-5.7]},
  'berenguer-escudo':{half:[.65,.80,.4],offset:[0,1.1,-4.5],close:[0,.25,-3.8]},
  'berenguer-patio-arcos':{half:[1.1,2.2,4.8],offset:[2.65,5.7,-4.0],close:[2.30,.6,0],target:[-85.75,64.8,40.2]},
  'berenguer-logia':{half:[1.60,1.80,3.85],target:[-87.43,67.70,37.68],offset:[-.23,-.03,5.92],close:[-.20,.015,4.52]},
  'berenguer-escalera':{half:[1.2,1.6,2.5],offset:[-1.1,3.1,-5.4],close:[-.3,1.8,-3.4],target:[-82.3,63.4,47.2]},
  'berenguer-patio-superior':{half:[5.8,1.1,3.6],offset:[0,7,6.5],close:[1,2.7,4.5]},
  'berenguer-aljibe':{half:[2.1,1.6,3.2],offset:[-3.0,4.2,-3.9],close:[-2.1,3.3,2]},
  'berenguer-boveda':{half:[1.8,1.4,3.1],offset:[-2.6,6,3],close:[-1.9,2.8,1.4]},
  'berenguer-mirador':{half:[4.8,1.1,3.4],offset:[3,6,5],close:[3,2.7,4]},
  'berenguer-anexo':{half:[4.7,2.2,4.3],offset:[-.7,13,-.6],close:[0,9,-.5]}
 };
 for(const[id,c]of Object.entries(localViews)){const f=focuses[id];if(c.target)f.target.fromArray(c.target);f.offset=c.offset;f.closeOffset=c.close;f.closeScale=false;f.fitBounds=false;f.bounds=new THREE.Box3(f.target.clone().sub(new THREE.Vector3(...c.half)),f.target.clone().add(new THREE.Vector3(...c.half)));}
 focuses['berenguer-conjunto'].target.y=73.0;focuses['berenguer-conjunto'].bounds=allBounds.clone();
 focuses['berenguer-desvan'].target.z=26.0;
 for(const f of Object.values(focuses).filter(f=>f.id.startsWith('diana-'))){let chosen=null;for(let i=0;i<dline.length-1;i++){if(f.id==='diana-retorno'&&i!==2)continue;if(f.id!=='diana-retorno'&&i===2)continue;const a=dline[i],c=dline[i+1],dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz),t=Math.max(0,Math.min(1,((f.target.x-a.x)*dx+(f.target.z-a.z)*dz)/(len*len))),p={x:a.x+dx*t,z:a.z+dz*t},distance=Math.hypot(p.x-f.target.x,p.z-f.target.z);if(!chosen||distance<chosen.distance)chosen={...p,nx:-dz/len,nz:dx/len,distance};}if(chosen){f.target.x=chosen.x+chosen.nx*.48;f.target.z=chosen.z+chosen.nz*.48;}}
 // These are inspection viewpoints in the model, not visitor routes.
 // Keep the eye on the open side of the main face, avoiding the roofs of the
 // adjacent houses. The return is framed independently of the main plane.
 const dianaViews={"diana-conjunto":{"target":[-72.9,65.02,44.22],"wide":[-68.6,64.8,41.8],"close":[-71.6,64.7,41.2],"portrait":[-68.6,64.95,41.8],"fov":76},"diana-aparejo":{"target":[-71.12,64.14,44.78],"wide":[-69.9,64.8,42.1],"close":[-71.4,64.2,41.55],"portrait":[-69.9,64.8,42.1],"fov":64},"diana-retorno":{"target":[-80.42,64.45,46.94],"wide":[-83.9,64.05,44.35],"close":[-83.86,64.32,44.55],"portrait":[-83.9,64.05,44.35],"fov":77},"diana-fabricas":{"target":[-72.5,67.48,44.45],"wide":[-68.8,67.7,41.6],"close":[-68.8,67.5,41.6],"portrait":[-68.8,67.7,41.6],"fov":71},"diana-interpretaciones":{"target":[-73.1,65.9,44.22],"wide":[-72.2,69.0,41.0],"close":[-68.8,68.4,41.6],"portrait":[-68.8,68.4,41.6],"fov":74}};
 for(const [id,v] of Object.entries(dianaViews)){
  const f=focuses[id];
  f.target.fromArray(v.target);
  f.offset=v.wide.map((p,i)=>p-v.target[i]);f.closeOffset=v.close.map((p,i)=>p-v.target[i]);
  f.bounds=new THREE.Box3(f.target.clone().add(new THREE.Vector3(-3.3,-1.7,-2.4)),f.target.clone().add(new THREE.Vector3(3.3,1.7,2.4)));
  f.fitBounds=false;f.closeScale=false;f.fov=v.fov;
 }


 // Exterior directions were checked against the complete neighbouring city.
 const exteriorViews=[{"id":"berenguer-sorolla","target":[-84.4773,66.9335,25.946],"bounds":[[-92.0794,59.8335,25.3379],[-76.8759,74.0335,26.374]],"offset":[7.7274,4.1411,-13.3843],"close":[0,0,-13]},{"id":"berenguer-desvan","target":[-84.4773,72.2335,25.946],"bounds":[[-90.6294,71.4335,25.3428],[-78.1959,72.9835,26.3687]],"offset":[7.9696,1.3945,-13.8037],"close":[0,0,-10]},{"id":"berenguer-anexo","target":[-96.425,63.925,36.36],"bounds":[[-99.4457,62.02,35.7132],[-93.4043,65.83,37.6868]],"offset":[1.0718,15.4548,-4],"close":[0,5.1683,-1.8811]}];
 for(const c of exteriorViews){const f=focuses[c.id],dy=frontBase-59.9335;f.target.fromArray(c.target).add(new THREE.Vector3(0,dy,0));f.bounds=new THREE.Box3(new THREE.Vector3(...c.bounds[0]).add(new THREE.Vector3(0,dy,0)),new THREE.Vector3(...c.bounds[1]).add(new THREE.Vector3(0,dy,0)));f.offset=c.offset;f.closeOffset=c.close;f.fitBounds=true;f.closeScale=false;}
 for(const [id,Y,half,near] of [['berenguer-portada',2.10,[2.24,2.1,.55],-5.0],['berenguer-escudo',3.99,[.54,.56,.45],-3.75]]){
  const f=focuses[id],y=frontBase+Y, feature=new THREE.Vector3(...ff.p(doorX,y,-.31));
  const off=(u,h,v)=>new THREE.Vector3(...ff.p(doorX+u,y+h,v)).sub(feature).toArray();
  f.target.copy(feature);f.coordinates=geo(feature);
  f.bounds=new THREE.Box3(feature.clone().sub(new THREE.Vector3(...half)),feature.clone().add(new THREE.Vector3(...half)));
  f.offset=off(id==='berenguer-portada'?.75:.10,.70,-7.2);f.closeOffset=off(0,.1,near);f.fitBounds=false;f.closeScale=false;
 }
 focuses['berenguer-patio-arcos'].fov=74;focuses['berenguer-logia'].fov=68;focuses['berenguer-aljibe'].fov=58;
 const planComponents=[
 {id:'fachada',label:'Casa: fachada y desván',period:'house',polygon:frontPart.poly.map(geo)},
 {id:'casa',label:'Alas de la casa',period:'house',polygon:main1.poly.map(geo)},
 {id:'cuerpo-sur',label:'Cuerpo del patio alto',period:'house',polygon:main2.poly.map(geo)},
 {id:'patio',label:'Patio de las arcadas',period:'courtyards',polygon:patio.map(geo)},
 {id:'patio-superior',label:'Patio superior y mirador',period:'courtyards',polygon:upperPatio.map(geo)},
 {id:'aljibe',label:'Aljibe: posición interpretativa',period:'water',polygon:[cf.world(-1.7,-3.1),cf.world(1.7,-3.1),cf.world(1.7,3.1),cf.world(-1.7,3.1)].map(geo)},
 {id:'diana-antiguo',label:'Muro conservado de Diana',period:'wall',line:DIANA_LINE},
 {id:'plaza-diana',label:'Plaza y conservación',period:'context',polygon:DIANA_FORECOURT},
 ...annexParts.map((p,i)=>({id:'anexo-'+i,label:'Anexo en consolidación',period:'context',polygon:p.poly.map(geo)}))
 ];
 for(const c of planComponents){c.coordinates=c.polygon||c.line;c.kind=c.line?'wall':c.id.includes('patio')||c.id==='plaza-diana'?'plaza':'building';c.closed=!c.line;c.interpretive=c.id==='aljibe';}
 const plan={id:'berenguer',label:'Casa dels Berenguer y muro de Diana',coordinate:geo(anchor),outline:(record?.footprint||record?.polygon||parts.flatMap(p=>p.coordinates)),components:planComponents,stops:Object.values(focuses).map(f=>({id:f.id,label:f.label,coordinates:f.coordinates,regionId:f.regionId,sourceConfidence:f.sourceConfidence})),contextOwnership:{dianaForecourt:DIANA_FORECOURT,coreBuildingIds:parts.map(p=>p.id)},note:'Huellas registradas a OSM y Catastro. Interiores, desniveles y pequeñas piezas interpretados a partir de fotografías y documentación; no es un levantamiento métrico.'};
 const sectionExterior=meshes.filter(m=>['casa','basamento'].includes(m.userData.component));
 const state={selected:'berenguer-conjunto',readingMode:'materials',sectionOpen:false};
 function setSection(open){state.sectionOpen=!!open;roofGroup.visible=!open;coverGroup.visible=!open;vaultCutGroup.visible=!open;for(const m of sectionExterior)m.visible=!open;return state.sectionOpen;}
 function repaint(){for(const m of meshes){const u=m.userData,mat=m.material;mat.color.copy(u.baseColor);mat.map=u.baseMap;mat.bumpMap=u.baseBumpMap;if(state.readingMode==='periods'){mat.color.set(PERIODS[u.period]||'#b3afa3');mat.map=null;mat.bumpMap=null;}const selected=focuses[state.selected]?.components.includes(u.component);mat.emissive.set(selected?'#a5824c':'#000000');mat.emissiveIntensity=selected?.055:0;mat.needsUpdate=true;}}
 function selectFocus(id){state.selected=id&&focuses[id]?id:null;repaint();return state.selected?focuses[state.selected]:null;}
 function setReadingMode(mode){state.readingMode=mode==='periods'?'periods':'materials';repaint();}
 function bindGround(finalHeightAt){if(typeof finalHeightAt!=='function')return;for(const f of Object.values(focuses)){if(f.requiresSection)continue;for(const key of['offset','closeOffset']){const o=f[key],g=finalHeightAt(f.target.x+o[0],f.target.z+o[2]);if(Number.isFinite(g)&&f.target.y+o[1]<g+.75)o[1]=g+.75-f.target.y;}}}
 const stats={sourceBuildings:parts.length,interiorCourtyards:2,levelsAtDifferentHeights:true,segmentalArcades:2,retainedAnnexArches:2,ancientBlocks,ancientWallHeight:dianaHeight,subterraneanChambers:1,stops:focusDefs.length,meshes:meshes.length,triangles:meshes.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0),modelVersion:'v14',sourceKeys:['bg-turismo','bg-skrq','bg-conservacion2022','bg-anexo2025','bg-aranegui1992','bg-martinez2012','bg-osm','bg-catastro','bg-terreno'],survey:false};
 const qa={annexRetainedFront,dianaCypresses:{pair:dianaCypresses.map(([u,v,h])=>({...pf.world(u,v),height:h})),location:'eastern garden edge, approximate visual registration',siteBoundaryUnchanged:true},dianaUpperFabric,dianaMainFabric:{segment:1,blocks:dianaMainBlocks,visibleInterpretation:'block relief and optional patina; not a measured inventory',jointDepth:'recessed',mainHeightM:dianaHeight,historicalSamePreservedFabric:true},dianaRockProfile:{segments:dianaRockProfile,source:'lamorosangel March 2026; licensed 2011 oblique photos used for context',approximate:true,retainsForecourtOutline:true},sourceParts:parts.map(p=>({id:p.id,coordinates:p.coordinates})),patioPolygons:[patio,upperPatio],portal:{center:ff.p(doorX,frontBase+2.7,-.31),width:doorW,height:doorH,frameYaw:ff.yaw},arcade:{frame:{x:af.x,z:af.z,yaw:af.yaw},openings:[-2.39,2.39].map(u=>af.p(u,lower+1.6,0)),width:arcWidth},stairs,descent,cavity:{center:{x:-89.5,z:40.5},floorY:aljibeFloor,vaultTopY:aljibeFloor+1.30+cellR,width:cellW,depth:cellL,rayOrigins:[[-90.1,68,39.2],[-90.0,68,41.8]]},sectionMask,plaza:plaza.map(p=>({...p})),dianaLine:DIANA_LINE,sagrari:{bounds:[streetU0,streetU1,streetV0,streetV1],thresholdM:frontBase+.008,bolards:4,modelGrade:true},gardenSteps,annexState:'consolidated-shell-last-documented-2025'};
 const visit={focuses,bounds:allBounds,stats,periods:berenguerPeriods,plan,sectionMask,qa,selectFocus,setReadingMode,setSection,bindGround,getState:()=>({...state}),metadata:{model:'source-based-interpretation',interiorSurvey:false,annexSourceDate:'2025-08-04',dianaAttribution:'disputed',noAncientTempleSuperstructure:true}};
 group.userData.visit=visit;group.userData.resources=resources;group.userData.ownedResources=resources;group.userData.vegetation=vegetation;group.userData.landmarkId='berenguer';dianaGroup.userData.landmarkId='diana';dianaGroup.userData.visit=visit;
 const dp=project(-.278839,39.678594),dianaPoint=new THREE.Vector3(dp.x,dianaBase+2.4,dp.z),dianaBounds=new THREE.Box3().setFromObject(dianaGroup);
 const dianaSite={id:'diana',group:dianaGroup,remains,reconstruction,hypotheses,point:dianaPoint,cut:null,views:{offset:[10,12,-21],closeOffset:[5,6,-12]},historicalMask:{center:{x:-73.4,z:47.1},width:20,depth:13,yaw:-.31,clipTerrain:false},interpretation:'Esta lectura aísla la fábrica antigua conservada; mantiene el terreno actual como contexto. La terraza opcional es una hipótesis volumétrica, no un templo reconstruido.',period:'Fábrica antigua · cronología discutida',stats:{ancientBlocks,visibleAncientHeight:4,templeAttribution:'disputed',modernUpperFabricHeight:5.9,modelVersion:'v14'},bounds:dianaBounds,visit};
 const exclusions=parts.map(p=>p.poly);exclusions.push(upperPatio,plaza);
 const patches=[{id:'berenguer-front',polygon:frontPart.poly,coordinates:frontPart.coordinates,height:frontBase-.08,margin:.5},{id:'berenguer-patio',polygon:patio,coordinates:patio.map(geo),height:lower-.12,margin:.25},{id:'berenguer-upper',polygon:upperPatio,coordinates:upperPatio.map(geo),height:upper-.12,margin:.4},{id:'diana-plaza',polygon:plaza,coordinates:DIANA_FORECOURT,height:dianaBase-.11,margin:.25}];
 const excludedBuildingIds=[...(contextData.coreExcludedBuildingIds||parts.map(p=>p.id)),'733321157',...(service?[service.id]:[])],excludedRoadIds=['1419209842','1419209843','1419209844','1419209845','1419209846'];
 repaint();return{excludedBuildingIds:[...new Set(excludedBuildingIds)],excludedRoadIds,group,point:new THREE.Vector3(anchor.x,frontBase+7.8,anchor.z),exclusions,patches,view:{target:focuses['berenguer-conjunto'].target.clone(),offset:focuses['berenguer-conjunto'].offset,closeOffset:focuses['berenguer-conjunto'].closeOffset},roof:roofGroup,setSection,dianaSite,visit};
}
