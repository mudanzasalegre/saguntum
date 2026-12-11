import * as THREE from 'three';

// V17: Casa del Mestre Penya / Museu Històric. Registered footprints and the
// architects’ plans, sections and finished photographs (Vía Arquitectura ARAV07).
// Furniture and archaeological objects are typological, not measured replicas.
const PI=Math.PI,UP=new THREE.Vector3(0,1,0),ID=new THREE.Matrix4(),LON=111320*Math.cos(39.679*PI/180);
const noise=n=>{const v=Math.sin(n*127.13+34.19)*43758.5453;return v-Math.floor(v);};
const geo=p=>[-.278+p.x/LON,39.679-p.z/111320];
const projectDefault=(lon,lat)=>({x:(lon+.278)*LON,z:(39.679-lat)*111320});
export const museoPeriods=[{id:'casa',label:'Casa y fachada',color:'#d7b36b'},{id:'estructura',label:'Arcos y dos plantas',color:'#b6c593'},{id:'coleccion',label:'Colección arqueológica',color:'#c99bba'},{id:'rehabilitacion',label:'Rehabilitación contemporánea',color:'#7fb7c4'},{id:'barrio',label:'Plazoleta y barrio histórico',color:'#80aa85'}];
const PERIODS=Object.fromEntries(museoPeriods.map(p=>[p.id,p.color]));
const DEFS={upperRedLime:{color:'#bc8d78',roughness:.98,map:'conservedLime'},upperRepairLime:{color:'#aaa599',roughness:.98,map:'plaster'},dolorsSill:{color:'#a6a7a1',roughness:.92,map:'slab'},dolorsDrain:{color:'#535655',roughness:.59,metalness:.37},dolorsGlazing:{color:'#526568',roughness:.29,metalness:.11,opacity:.50},eaveSoffit:{color:'#a7a49a',roughness:.80,metalness:.20},eaveRim:{color:'#a09f95',roughness:.79,metalness:.26},clerestoryFace:{color:'#276778',roughness:.52,metalness:.20},dolorsCeiling:{color:'#ddd6c9',roughness:.97,map:'plaster',emissive:'#6d5f48',emissiveIntensity:.20},stairOpal:{color:'#ffdc9b',roughness:.37,emissive:'#ffbc61',emissiveIntensity:.47},galleryWoodFloor:{color:'#90694d',roughness:.80,map:'floorboards'},gallerySlate:{color:'#898b89',roughness:.93,map:'slab'},galleryLime:{color:'#bfb39f',roughness:.96,map:'plaster'},galleryArchStone:{color:'#b8b2a7',roughness:.98,map:'archstone'},galleryArchJoint:{color:'#b9b3a5',roughness:.98},galleryBeam:{color:'#66462e',roughness:.87,map:'wood'},galleryAmber:{color:'#b46837',roughness:.78,map:'wood'},portalStone:{color:'#9b9b93',roughness:.97,map:'portalstone'},portalJoint:{color:'#c6c1b2',roughness:.98},portalWood:{color:'#724c37',roughness:.91,map:'portalwood'},portalSteel:{color:'#8a8b82',roughness:.52,metalness:.45},eaveDark:{color:'#353c3e',roughness:.79,metalness:.32},clerestoryBlue:{color:'#214755',roughness:.53,metalness:.20},steel:{color:'#858e91',roughness:.55,metalness:.66},wallPatina:{color:'#c1ac8c',roughness:.97,map:'plaster'},floorStone:{color:'#aaa79d',roughness:.95,map:'paving'},displayWood:{color:'#a8784f',roughness:.80,map:'wood'},label:{color:'#ddd7c8',roughness:.9},ochre:{color:'#c5b28d',roughness:.96,map:'plaster'},lime:{color:'#eeeae0',roughness:.96,map:'plaster'},plaster:{color:'#deded8',roughness:.92,map:'plaster'},grey:{color:'#a8aaa9',roughness:.93,map:'plaster'},smoke:{color:'#747b7c',roughness:.94,map:'plaster'},stone:{color:'#a5a59a',roughness:.98,map:'ashlar'},warmstone:{color:'#b49c8c',roughness:.98,map:'ashlar'},blueStone:{color:'#939c9d',roughness:.98,map:'ashlar'},ashlar:{color:'#bbb5a2',roughness:.98,map:'ashlar'},trim:{color:'#c4c1b5',roughness:.95,map:'stone'},brick:{color:'#ad765e',roughness:.98,map:'brick'},tiles:{color:'#8f8b7b',roughness:.96,map:'tiles'},blue:{color:'#2552a1',roughness:.32,metalness:.05,map:'glaze'},paving:{color:'#989286',roughness:.96,map:'paving'},redstone:{color:'#a16961',roughness:.94,map:'stone'},marble:{color:'#dad5c6',roughness:.43,map:'marble'},darkmarble:{color:'#5c6260',roughness:.42,map:'marble'},wood:{color:'#78543b',roughness:.88,map:'wood'},metal:{color:'#3b3934',roughness:.59,metalness:.5},bronze:{color:'#4d514a',roughness:.63,metalness:.5},gold:{color:'#c4a65a',roughness:.4,metalness:.55},red:{color:'#8f3133',roughness:.78},purple:{color:'#543d67',roughness:.94},glass:{color:'#88a1aa',roughness:.22,metalness:.10,opacity:.38},shadow:{color:'#303b3d',roughness:1},sculpture:{color:'#80725f',roughness:.74,metalness:.12},hair:{color:'#443b32',roughness:.94},painting:{color:'#9c9381',roughness:.96,map:'plaster'},fresco:{color:'#c2b6a0',roughness:.95,map:'plaster'},hypothesis:{color:'#a3aeac',roughness:.91}};
function texture(type){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=type==='marble'?'#e6e3d8':type==='wood'?'#d8c2a2':'#dfdbcf';x.fillRect(0,0,256,256);
 if(type==='conservedLime'){
  x.fillStyle='#d3b39f';x.fillRect(0,0,256,256);
  for(let i=0;i<2200;i++){
   const k=noise(i+203), xx=noise(i+58)*256, yy=noise(i+792)*256;
   x.fillStyle=i%4?'rgba(75,38,26,'+(.008+k*.074)+')':'rgba(242,226,207,'+(.02+k*.23)+')';
   x.fillRect(xx,yy,.6+k*k*7,.6+noise(i+801)*4.3);
  }
  for(let i=0;i<59;i++){
   const k=noise(i+903),x0=noise(i+134)*256,y0=noise(i+863)*256,rx=2+k*k*23,ry=1+noise(i+286)*rx*.6;
   x.fillStyle=i%4?'rgba(234,216,190,'+(.055+noise(i+31)*.27)+')':'rgba(110,91,78,'+(.035+noise(i+391)*.15)+')';
   x.beginPath();
   for(let j=0;j<12;j++){
    const a=2*Math.PI*j/12,r=.48+noise(i*19+j+312)*.52,xx=x0+Math.cos(a)*rx*r,yy=y0+Math.sin(a)*ry*r;
    if(j)x.lineTo(xx,yy);else x.moveTo(xx,yy);
   }
   x.closePath();x.fill();
  }
  for(let i=0;i<64;i++){
   const xx=noise(i+60)*256,yy=noise(i+792)*256,w=1+3.0*noise(i);
   x.fillStyle='rgba(233,219,192,'+(.021+noise(i+51)*.12)+')';x.fillRect(xx,yy,w,2+1.6*noise(i+11));
  }
 }else if(type==='floorboards'){
  x.fillStyle='#c8ad94';x.fillRect(0,0,256,256);
  for(let i=0;i<19;i++){const xx=i*256/19,off=Math.floor(noise(i+157)*128);x.fillStyle='rgba(73,44,28,'+(.03+noise(i+57)*.16)+')';x.fillRect(xx,0,256/19+.1,256);
   x.fillStyle='rgba(41,32,28,.26)';x.fillRect(xx,0,.60,256);x.strokeStyle='rgba(41,32,28,.24)';x.lineWidth=.9;
   for(let j=off;j<256;j+=128){x.beginPath();x.moveTo(xx,j);x.lineTo(xx+256/19,j);x.stroke();}
   for(let j=0;j<13;j++){const v=xx+noise(i*19+j)*256/19;x.strokeStyle='rgba(87,58,33,'+(.026+noise(j+24)*.04)+')';x.lineWidth=.35;x.beginPath();x.moveTo(v,0);x.lineTo(v+Math.sin(j)*.9,256);x.stroke();}
  }
 }else if(type==='slab'){
  x.fillStyle='#c4c6c1';x.fillRect(0,0,256,256);
  for(let i=0;i<4;i++){const a=i*64;
   for(let j=-1;j<5;j++){const b=j*64+(i%2?32:0);x.fillStyle='rgba(68,73,71,'+(.015+noise(i*11+j+8)*.10)+')';x.fillRect(a,b,64,64);x.fillStyle='rgba(51,57,58,.15)';x.fillRect(a,b,.8,64);x.fillRect(a,b,64,.85);}
  }
 }else if(type==='archstone'){
  x.fillStyle='#d3cfc5';x.fillRect(0,0,256,256);
  for(let i=0;i<2400;i++){const n=noise(i+75),j=noise(i+107);x.fillStyle=i%3?'rgba(75,70,62,'+(.010+n*.145)+')':'rgba(250,246,234,'+(.020+n*.21)+')';x.fillRect(noise(i+165)*256,noise(i+710)*256,.34+n*2.7,.35+j*1.72);}
 }else if(type==='portalwood'){
  x.fillStyle='#b3947b';x.fillRect(0,0,256,256);
  for(let j=0;j<12;j++){const y=j*256/12;x.fillStyle='rgba(57,38,28,'+(.03+noise(j+13)*.11)+')';x.fillRect(0,y,256,256/12);x.fillStyle='rgba(42,25,17,.32)';x.fillRect(0,y,256,1.3);}
  for(let j=0;j<200;j++){const y=noise(j+45)*256;x.fillStyle='rgba(56,29,18,'+(.015+.13*noise(j))+')';x.fillRect(noise(j+229)*60,y,90+noise(j+26)*110,.4+noise(j+280)*.6);}
 }else if(type==='portalstone'){
  x.fillStyle='#c2bfb7';x.fillRect(0,0,256,256);
  for(let i=0;i<8700;i++){const n=noise(i+49);x.fillStyle=i%2?'rgba(45,42,38,'+(.025+n*.30)+')':'rgba(248,245,230,'+(.025+n*.25)+')';x.fillRect(noise(i+155)*256,noise(i+321)*256,.4+n*2.7,.35+n*1.35);}
 }else if(type==='ashlar'){
  x.fillStyle='#aaa89c';x.fillRect(0,0,256,256);
  for(let row=0;row<8;row++){const h=32,off=row%2?28:0;for(let col=-1;col<6;col++){const left=col*57+off,w=54.5,n=noise(row*61+col+33),grey=Math.floor(192+n*42);x.fillStyle='rgb('+grey+','+(grey-3)+','+(grey-12)+')';x.fillRect(left+1,row*h+1,w,h-2.5);x.fillStyle='rgba(255,248,222,.17)';x.fillRect(left+1,row*h+1,w,1);x.fillStyle='rgba(44,39,27,.11)';x.fillRect(left+1,row*h+h-2,w,1);for(let i=0;i<16;i++){x.fillStyle='rgba(55,48,35,'+(.012+noise(i+col*11+row*81)*.025)+')';x.fillRect(left+noise(i+12)*w,row*h+noise(i+90)*h,1+noise(i)*5,.6+noise(i+6)*2);}}}
 }else if(type==='wood'){
  for(let i=0;i<110;i++){x.beginPath();x.moveTo(i*2.5,0);for(let yy=0;yy<=256;yy+=8)x.lineTo(i*2.5+Math.sin(yy*.028+i*.7)*1.4,yy);x.strokeStyle='rgba(50,27,12,'+(.035+noise(i)*.15)+')';x.lineWidth=.3+noise(i+20)*.7;x.stroke();}
  for(const yy of[64,192]){x.beginPath();x.ellipse(50+yy*.3,yy,4,15,.1,0,PI*2);x.strokeStyle='rgba(70,37,16,.17)';x.stroke();}
 }else if(type==='tiles'||type==='brick'){
  for(let row=0;row<16;row++)for(let j=-1;j<12;j++){const xx=j*26+(row%2?13:0),yy=row*16;x.fillStyle='rgba(67,39,24,'+(.03+noise(row*73+j)*.16)+')';x.fillRect(xx+.6,yy+.6,24.8,14.8);x.fillStyle='rgba(238,226,205,.27)';x.fillRect(xx,yy,26,.8);x.fillRect(xx,yy,.8,16);}
 }else if(type==='marble'){
  for(let j=0;j<18;j++){x.beginPath();x.moveTo(-20,j*17);for(let i=0;i<20;i++)x.lineTo(i*16,j*17+Math.sin(i*.7+j)*9);x.strokeStyle='rgba(76,76,71,.045)';x.lineWidth=.7;x.stroke();}
 }
 for(let i=0;i<6500;i++){const n=noise(i+9);x.fillStyle=(i%2?'rgba(49,42,30,':'rgba(255,249,231,')+(.018+n*.09)+')';x.fillRect(noise(i)*256,noise(i+411)*256,type==='stone'?1.7:.8,type==='paving'?1.5:.8);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
class Batch{
 constructor(){this.parts=new Map();const cube=new THREE.BoxGeometry(1,1,1);this.cube=cube.toNonIndexed();cube.dispose();}
 key(component,period,kind){return[component,period,kind].join('|');}
 geom(key,geo,m=ID,tint=1){const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();let a=this.parts.get(key);if(!a){a={p:[],n:[],u:[],c:[]};this.parts.set(key,a);}const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m),kind=key.split('|')[2];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();a.p.push(v.x,v.y,v.z);a.n.push(nv.x,nv.y,nv.z);const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z),scale=kind==='brick'?1.6:kind==='paving'?2.0:kind==='upperRedLime'?6.4:kind==='gallerySlate'?2.16:kind==='galleryWoodFloor'?2.90:kind==='galleryBeam'?2.56:kind==='portalWood'?1.9:kind==='wood'||kind==='deck'?2.8:3.1;a.u.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale,(ay>ax&&ay>az?v.z:v.y)/scale);a.c.push(tint,tint,tint);}if(g!==geo)g.dispose();}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;this.geom(k,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(k,p,tint=1){if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geom(k,g,ID,tint);g.dispose();}
 cylinder(k,x,y,z,rt,rb,h,n=16,tint=1){const g=new THREE.CylinderGeometry(rt,rb,h,n);this.geom(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 beam(k,a,c,r=.035,tint=1,n=8){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...c),v=vb.clone().sub(va);if(v.length()<.001)return;const g=new THREE.CylinderGeometry(r,r,v.length(),n),m=new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1));this.geom(k,g,m,tint);g.dispose();}
 finish(group,resources,textures){for(const[key,a]of this.parts){const[component,period,kind]=key.split('|'),def=DEFS[kind],mat=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map:def.map?textures[def.map]:null,vertexColors:true,side:THREE.DoubleSide,emissive:def.emissive||'#000000',emissiveIntensity:def.emissiveIntensity??0,transparent:!!def.opacity,opacity:def.opacity??1,depthWrite:!def.opacity});if(def.map&&kind!=='paving'){mat.bumpMap=textures[def.map];mat.bumpScale=kind==='galleryArchStone'?.020:kind==='gallerySlate'?.006:kind==='galleryWoodFloor'?.006:kind==='portalStone'?.017:kind==='ashlar'?.045:kind==='stone'||kind==='rubble'?.028:.012;}const g=new THREE.BufferGeometry();for(const[n,arr,size]of[['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(arr,size));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,mat);mesh.name='Mestre Penya · '+component+' · '+kind;mesh.castShadow=kind!=='glass'&&kind!=='dolorsGlazing';mesh.receiveShadow=true;mesh.userData={museoFabric:true,component,period,materialKind:kind,baseColor:mat.color.clone(),baseMap:mat.map,baseBumpMap:mat.bumpMap,baseEmissive:mat.emissive.clone(),baseEmissiveIntensity:mat.emissiveIntensity};group.add(mesh);resources.materials.push(mat);resources.geometries.push(g);}this.cube.dispose();}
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
// A single mitred ring avoids coincident top faces at coping corners.
function polygonBand(b,k,poly,bottom,top,width,skipEdges=[]){
 const skip=new Set(skipEdges);
 const area=poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p.x*q.z-q.x*p.z;},0),sign=area>=0?1:-1;
 const outward=poly.map((p,i)=>{const q=poly[(i+1)%poly.length],dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);return{x:sign*dz/len,z:-sign*dx/len};});
 const offset=d=>poly.map((p,i)=>{const a=outward[(i+poly.length-1)%poly.length],c=outward[i],divisor=1+a.x*c.x+a.z*c.z;return{x:p.x+(a.x+c.x)*d/divisor,z:p.z+(a.z+c.z)*d/divisor};});
 const outer=offset(width/2),inner=offset(-width/2),verts=[];
 for(let i=0;i<poly.length;i++){if(skip.has(i))continue;const j=(i+1)%poly.length,a=outer[i],c=outer[j],d=inner[i],e=inner[j];quad(verts,[a.x,top,a.z],[c.x,top,c.z],[e.x,top,e.z],[d.x,top,d.z]);quad(verts,[d.x,bottom,d.z],[e.x,bottom,e.z],[c.x,bottom,c.z],[a.x,bottom,a.z]);quad(verts,[a.x,bottom,a.z],[c.x,bottom,c.z],[c.x,top,c.z],[a.x,top,a.z]);quad(verts,[e.x,bottom,e.z],[d.x,bottom,d.z],[d.x,top,d.z],[e.x,top,e.z]);if(skip.has((i+poly.length-1)%poly.length))quad(verts,[d.x,bottom,d.z],[a.x,bottom,a.z],[a.x,top,a.z],[d.x,top,d.z]);if(skip.has(j))quad(verts,[c.x,bottom,c.z],[e.x,bottom,e.z],[e.x,top,e.z],[c.x,top,c.z]);}
 if(area>=0)for(let i=0;i<verts.length;i+=9){const a=verts.slice(i+3,i+6);verts.splice(i+3,3,...verts.slice(i+6,i+9));verts.splice(i+6,3,...a);}
 b.raw(k,verts);
}
function ring(b,k,f,x,y,z,w,h,rise=w/2,thick=.18,depth=.3,jambs=true){const n=26,innerW=w/2,outerW=innerW+thick,spring=h-rise;for(let i=0;i<n;i++){const a=i/n*PI,c=(i+1)/n*PI,p=[],at=(ang,r,rr,zz)=>f.p(x+Math.cos(ang)*r,y+spring+Math.sin(ang)*rr,z+zz);quad(p,at(a,innerW,rise,depth/2),at(c,innerW,rise,depth/2),at(c,outerW,rise+thick,depth/2),at(a,outerW,rise+thick,depth/2));quad(p,at(c,innerW,rise,-depth/2),at(a,innerW,rise,-depth/2),at(a,outerW,rise+thick,-depth/2),at(c,outerW,rise+thick,-depth/2));quad(p,at(a,innerW,rise,-depth/2),at(c,innerW,rise,-depth/2),at(c,innerW,rise,depth/2),at(a,innerW,rise,depth/2));quad(p,at(a,outerW,rise+thick,depth/2),at(c,outerW,rise+thick,depth/2),at(c,outerW,rise+thick,-depth/2),at(a,outerW,rise+thick,-depth/2));b.raw(k,p,.89+noise(i+1)*.17);}if(jambs)for(const side of[-1,1])f.box(b,k,x+side*(w+thick)/2,y+spring/2,z,thick,spring,depth);}
function railing(b,K,a,c,y,height=1.05,{glass=false}={}){const f=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z),n=Math.max(2,Math.ceil(len/(glass?1.7:.17)));f.box(b,K('metal'),0,y+height,0,len,.045,.045);f.box(b,K('metal'),0,y+.055,0,len,.045,.055);for(let i=0;i<=n;i++)f.box(b,K('metal'),-len/2+len*i/n,y+height/2,0,glass?.04:.025,height,glass?.04:.025);if(glass)f.box(b,K('glass'),0,y+height*.51,0,len-.05,height-.12,.025);}
function window(b,K,f,x,y,z,w,h,{balcony=false,bars=false}={}){f.box(b,K('shadow'),x,y+h/2,z,w,h,.035);for(const s of[-1,1])f.box(b,K('wood'),x+s*(w-.065)/2,y+h/2,z-.025,.065,h,.09);for(const s of[0,1])f.box(b,K('wood'),x,y+h*s,z-.025,w,.07,.09);f.box(b,K('wood'),x,y+h/2,z-.07,.055,h,.05);f.box(b,K('glass'),x,y+h/2,z+.025,w-.1,h-.09,.02);f.box(b,K('trim'),x,y-.075,z-.08,w+.23,.15,.32);if(bars)for(let i=1;i<7;i++)f.box(b,K('metal'),x-w/2+i*w/7,y+h/2,z-.13,.022,h,.026);if(balcony){f.box(b,K('stone'),x,y-.16,z-.40,w+.66,.19,.90);const a=f.world(x-w/2-.30,z-.82),c=f.world(x+w/2+.30,z-.82);railing(b,K,a,c,y-.05);for(const sx of[-1,1])railing(b,K,f.world(x+sx*(w/2+.30),z-.82),f.world(x+sx*(w/2+.30),z-.02),y-.05);}}
function ellipsoid(b,k,p,r,seed=0,detail=1){const g=new THREE.IcosahedronGeometry(1,detail+1),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i),s=.96+.035*Math.sin(v.x*13+seed)+.025*Math.cos(v.y*11+seed);v.multiplyScalar(s);a.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();b.geom(k,g,new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion(),new THREE.Vector3(...r)),.9+noise(seed)*.13);g.dispose();}
const XZ=(x,z)=>({x,z});
function subFrame(f,u,v,rotation=0){const p=f.world(u,v);return frame(p.x,p.z,f.yaw+rotation);}
function rectPoly(f,x,z,w,d){return[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].map(p=>f.world(...p));}
function ellipse(w,h,cy=0,n=48){return Array.from({length:n},(_,i)=>[Math.cos(i*2*PI/n)*w/2,cy+Math.sin(i*2*PI/n)*h/2]);}
function torus(b,k,f,u,y,v,r,t=.045,rx=1,ry=1,orientation='vertical',arc=PI*2){const g=new THREE.TorusGeometry(r,t,6,Math.max(20,Math.ceil(r*28)),arc);if(orientation==='horizontal')g.rotateX(PI/2);const m=new THREE.Matrix4().compose(new THREE.Vector3(...f.p(u,y,v)),new THREE.Quaternion().setFromAxisAngle(UP,f.yaw),new THREE.Vector3(rx,ry,1));b.geom(k,g,m);g.dispose();}
function profileBeam(b,k,f,points,z,r=.06){for(let i=0;i<points.length-1;i++)b.beam(k,f.p(points[i][0],points[i][1],z),f.p(points[i+1][0],points[i+1][1],z),r,1,6);}
function pointed(w,h,rise=w*.62,n=24){const r=w/2,sy=h-rise,a=[[-r,0],[-r,sy]],scale=rise/(Math.sqrt(3)*r);for(let i=1;i<=n;i++){const t=PI-i*PI/3/n;a.push([r+w*Math.cos(t),sy+w*Math.sin(t)*scale]);}for(let i=1;i<=n;i++){const t=PI/3-i*PI/3/n;a.push([-r+w*Math.cos(t),sy+w*Math.sin(t)*scale]);}a.push([r,0]);return a;}
function pointedRing(b,k,f,x,y,z,w,h,rise,thick=.20,depth=.42){const inner=pointed(w,h,rise),outer=pointed(w+thick*2,h+thick,rise+thick),p=[];for(let i=0;i<inner.length-1;i++){const a=inner[i],c=inner[i+1],oa=outer[i],oc=outer[i+1];for(const side of[-1,1])quad(p,f.p(x+a[0],y+a[1],z+side*depth/2),f.p(x+c[0],y+c[1],z+side*depth/2),f.p(x+oc[0],y+oc[1],z+side*depth/2),f.p(x+oa[0],y+oa[1],z+side*depth/2));quad(p,f.p(x+a[0],y+a[1],z-depth/2),f.p(x+c[0],y+c[1],z-depth/2),f.p(x+c[0],y+c[1],z+depth/2),f.p(x+a[0],y+a[1],z+depth/2));}b.raw(k,p);}

const CORE_FOOTPRINTS=[{"id":"cat-3558701YJ3935H_part1-0","parentId":"3558701YJ3935H","coordinates":[[-0.2777997,39.6784049],[-0.2778615,39.678414],[-0.277859,39.6784504],[-0.2777923,39.6784377],[-0.2777997,39.6784049]]},{"id":"cat-3558701YJ3935H_part2-0","parentId":"3558701YJ3935H","coordinates":[[-0.2778615,39.678414],[-0.2779896,39.6784329],[-0.2779804,39.6786121],[-0.2777692,39.6785365],[-0.2777923,39.6784377],[-0.277859,39.6784504],[-0.2778615,39.678414]]},{"id":"cat-3558702YJ3935H_part1-0","parentId":"3558702YJ3935H","coordinates":[[-0.2777759,39.6784015],[-0.2777997,39.6784049],[-0.277784,39.6784729],[-0.2776984,39.6784591],[-0.2777149,39.6783923],[-0.2777353,39.6783954],[-0.2777282,39.6784277],[-0.2777681,39.678434],[-0.2777759,39.6784015]]},{"id":"cat-3558702YJ3935H_part2-0","parentId":"3558702YJ3935H","coordinates":[[-0.2776984,39.6784591],[-0.277784,39.6784729],[-0.2777692,39.6785365],[-0.2776865,39.6785069],[-0.2776984,39.6784591]]}];

// The two floors and the narrow Dolors strip fit parcel 3558701. The neighbouring
// parcel 3558702 is explicitly NOT the museum (2025 conservation-plan, pp.9–11).
function closedSlab(b,k,poly,top,depth=.20,tint=1,holes=[],withTop=true){if(withTop)flat(b,k,poly,top,tint,holes);flat(b,k,poly,top-depth,tint*.85,holes);for(const ring of[poly,...holes])for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length],p=[];quad(p,[a.x,top,a.z],[c.x,top,c.z],[c.x,top-depth,c.z],[a.x,top-depth,a.z]);b.raw(k,p,tint*.94);}}
function insetPolygon(poly,d){const area=poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p.x*q.z-q.x*p.z;},0),sgn=area>=0?1:-1,ns=poly.map((p,i)=>{const q=poly[(i+1)%poly.length],len=Math.hypot(q.x-p.x,q.z-p.z);return{x:sgn*(q.z-p.z)/len,z:-sgn*(q.x-p.x)/len};});return poly.map((p,i)=>{const a=ns[(i+ns.length-1)%ns.length],c=ns[i],dv=1+a.x*c.x+a.z*c.z;return{x:p.x+(a.x+c.x)*d/dv,z:p.z+(a.z+c.z)*d/dv};});}
function shellWall(b,k,poly,i,bottom,top,depth,holes=[]){const a=poly[i],c=poly[(i+1)%poly.length],f=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z),outer=insetPolygon(poly,depth/2),inner=insetPolygon(poly,-depth/2),loc=p=>{const dx=p.x-f.x,dz=p.z-f.z;return{x:dx*Math.cos(f.yaw)-dz*Math.sin(f.yaw),z:dx*Math.sin(f.yaw)+dz*Math.cos(f.yaw)};},ol=loc(outer[i]),il=loc(inner[i]),or=loc(outer[(i+1)%poly.length]),ir=loc(inner[(i+1)%poly.length]),left=(ol.x-il.x)/(ol.z-il.z),right=(or.x-ir.x)/(or.z-ir.z),s=path(rect(len,top-bottom,0,bottom));for(const hole of holes)s.holes.push(path([...hole].reverse(),THREE.Path));const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:24});g.translate(0,0,-depth/2);const ps=g.attributes.position;for(let j=0;j<ps.count;j++){const x=ps.getX(j),z=ps.getZ(j);if(Math.abs(x+len/2)<.001)ps.setX(j,x+left*z);else if(Math.abs(x-len/2)<.001)ps.setX(j,x+right*z);}g.computeVertexNormals();const m=new THREE.Matrix4().makeRotationY(f.yaw);m.setPosition(f.x,0,f.z);b.geom(k,g,m);g.dispose();return f;}
function openWindow(b,K,f,x,y,z,w,h,{balcony=false,bars=false}={}){for(const s of[-1,1])f.box(b,K('wood'),x+s*(w-.065)/2,y+h/2,z,.065,h,.10);for(const s of[0,1])f.box(b,K('wood'),x,y+h*s,z,w,.07,.10);f.box(b,K('wood'),x,y+h/2,z,.055,h,.10);f.box(b,K('glass'),x,y+h/2,z+.02,w-.1,h-.09,.025);f.box(b,K('trim'),x,y-.07,z-.13,w+.2,.14,.40);if(bars){for(let i=1;i<7;i++)f.box(b,K('metal'),x-w/2+i*w/7,y+h/2,z-.18,.022,h+.1,.022);for(const yy of[y+.15,y+h-.15])f.box(b,K('metal'),x,yy,z-.18,w+.18,.03,.035);}if(balcony){f.box(b,K('stone'),x,y-.16,z-.45,w+.55,.16,.98);railing(b,K,f.world(x-w/2-.24,z-.9),f.world(x+w/2+.24,z-.9),y-.06,.98);for(const s of[-1,1])railing(b,K,f.world(x+s*(w/2+.24),z-.9),f.world(x+s*(w/2+.24),z-.05),y-.06,.98);}}
function plinth(b,K,f,u,y,v,w=.7,d=.65,h=.95){f.box(b,K('displayWood'),u,y+h/2,v,w,h,d);f.box(b,K('wood'),u,y+h+.018,v,w+.018,.035,d+.018);f.box(b,K('label'),u,y+h*.85,v-d/2-.015,w*.62,.12,.012);}
function caseBox(b,K,f,u,y,v,w=1.1,d=.7,h=.8){plinth(b,K,f,u,y,v,w,d,.82);for(const s of[-1,1]){f.box(b,K('glass'),u+s*(w/2-.016),y+.82+h/2,v,.018,h,d);f.box(b,K('glass'),u,y+.82+h/2,v+s*(d/2-.016),w,h,.018);}f.box(b,K('glass'),u,y+.82+h,v,w,.018,d);}
function vessel(b,k,f,u,y,v,scale=1,seed=0){const profile=[[.0,0],[.12,.02],[.15,.12],[.31,.33],[.34,.57],[.26,.77],[.14,.88],[.13,1.02],[.20,1.04],[.21,1.09],[.14,1.11]].map(([x,z])=>new THREE.Vector2(x*scale,z*scale)),g=new THREE.LatheGeometry(profile,22);b.geom(k,g,new THREE.Matrix4().makeTranslation(...f.p(u,y,v)),.83+noise(seed)*.24);g.dispose();for(const side of[-1,1]){const pts=[];for(let i=0;i<=12;i++){const a=i*PI/12;pts.push(f.p(u+side*(.18+.20*Math.sin(a))*scale,y+(.88-.40*i/12)*scale,v));}for(let i=0;i<pts.length-1;i++)b.beam(k,pts[i],pts[i+1],.027*scale,1,6);}}
function head(b,k,f,u,y,v,s=.45){ellipsoid(b,k,f.p(u,y+s*.68,v),[s*.47,s*.61,s*.44],2,1);ellipsoid(b,k,f.p(u,y+s*.08,v),[s*.23,s*.28,s*.22],8,0);ellipsoid(b,k,f.p(u,y+s*.67,v-.39*s),[s*.15,s*.24,s*.14],7,0);for(const side of[-1,1])ellipsoid(b,k,f.p(u+side*s*.46,y+s*.65,v),[s*.10,s*.18,s*.07],4+side,0);}
function bull(b,K,f,u,y,v){plinth(b,K,f,u,y,v,1.68,.85,.63);const yy=y+.91;ellipsoid(b,K('warmstone'),f.p(u,yy+.30,v),[.65,.43,.32],30,1);ellipsoid(b,K('warmstone'),f.p(u+.56,yy+.32,v),[.25,.37,.30],31,1);ellipsoid(b,K('warmstone'),f.p(u+.72,yy+.10,v-.03),[.28,.19,.23],32,1);for(const s of[-1,1]){b.beam(K('warmstone'),f.p(u+.56,yy+.58,v+s*.20),f.p(u+.50,yy+.86,v+s*.35),.055,.98,7);ellipsoid(b,K('warmstone'),f.p(u-.40,yy-.06,v+s*.20),[.17,.22,.14],38+s,0);}b.beam(K('warmstone'),f.p(u-.65,yy+.36,v+.20),f.p(u-.68,yy+.08,v+.23),.045,.9,6);}

/** Documented current house/museum. Every position within the shell is an
 * attributed interpretation of published plans, never a metric interior survey. */
export function createMuseo({record,project=projectDefault,heightAt,visitData={},contextData={}}){
 const group=new THREE.Group();group.name='Casa del Mestre Penya · museo, dos plantas y patio';
 const resources={materials:[],geometries:[],textures:[]},textures=Object.fromEntries(['plaster','stone','ashlar','brick','tiles','paving','marble','wood','portalstone','portalwood','floorboards','slab','archstone','conservedLime'].map(id=>[id,texture(id)]));resources.textures.push(...Object.values(textures));
 const origin=project(-.277985,39.6785225),yaw=1.5313044297461058,f=frame(origin.x,origin.z,yaw),base=58.62,upper=base+4.88,ceiling=base+9.27;
 const ground=(x,z)=>Number.isFinite(heightAt?.(x,z))?heightAt(x,z):base-.2;
 const core=(contextData.coreBuildings||CORE_FOOTPRINTS).filter(p=>p.id.includes('3558701')).map(p=>({...p,poly:clean(p.coordinates,project)}));
 const local=p=>{const dx=p.x-origin.x,dz=p.z-origin.z;return{u:dx*Math.cos(yaw)-dz*Math.sin(yaw),v:dx*Math.sin(yaw)+dz*Math.cos(yaw)};};
 const full=clean(record?.footprint||[[-.2779896,39.6784329],[-.2779804,39.6786121],[-.2777692,39.6785365],[-.2777997,39.6784049]],project),fullLocal=full.map(p=>local(p));
 const principal=[[-9.982,0],[9.982,0],[5.31,11.18],[-11.651,11.05]].map(p=>f.world(...p)),principalInner=insetPolygon(principal,-.34),annex=[[-11.651,11.05],[5.31,11.18],[2.287,18.413],[-12.454,16.38]].map(p=>f.world(...p));
 const patio=rectPoly(f,-5.78,14.30,4.0,4.3),stairHole=rectPoly(f,-.20,14.48,5.10,4.90);
 const b=new Batch(),fb=new Batch(),rb=new Batch(),eb=new Batch(),key=(batch,c,p='estructura')=>kind=>batch.key(c,p,kind),K=(c,p)=>key(b,c,p),F=(c,p)=>key(fb,c,p),R=(c,p)=>key(rb,c,p),E=(c,p)=>key(eb,c,p);
 const passages=[],upperOpenings=[],glazedOpenings=[],diaphragms=[],dolorsSill=[];
 // A sealed pavement over the archaeological substrate. No invented basement.
 closedSlab(b,K('suelo-bajo')('floorStone'),full,base,.22);
 for(let i=0;i<full.length;i++){const a=full[i],c=full[(i+1)%full.length];wall(b,K('cimientos','casa')('stone'),a,c,Math.min(ground(a.x,a.z),ground(c.x,c.z),base)-.32,base,.48);}
 // ARAV 07 (finished lower gallery 09, plan 10 and room 14): the grey
 // route reaches past reception and meets the continuous timber rooms flush.
 // The outline is a registered interpretation, not a measured floor takeoff.
 const floorY=base+.023;
 const approach=[[-.55,.37],[3.25,.37],[3.25,5.74],[-3.40,5.74],[-3.40,3.48],[-.55,3.48]].map(p=>f.world(...p));
 flat(b,K('tarima-baja')('galleryWoodFloor'),principalInner,floorY,.98,[approach]);
 flat(b,K('acogida','rehabilitacion')('gallerySlate'),approach,floorY);
 const frontWindows=[{u:6.72,w:1.05,y:5.53,h:1.64,balcony:false},{u:1.65,w:1.20,y:5.16,h:2.13,balcony:true},{u:-3.67,w:1.19,y:5.16,h:2.13,balcony:true},{u:-8.08,w:1.03,y:5.16,h:2.13,balcony:true}];
 // Perimeter wall corners meet at a true mitre. Apertures are cut through it.
 const frontHoles=[rect(2.54,3.08,1.63,.015),arch(1.35,2.20,.675).map(([u,y])=>[u+5.15,y+.02]),rect(.92,1.70,-4.45,1.0),rect(.92,2.05,6.77,2.68),...frontWindows.map(w=>rect(w.w,w.h,w.u,w.y)),rect(.42,.62,-1.58,3.65),rect(.44,.72,-8.15,3.32)];
 shellWall(b,K('fachada','casa')('lime'),principal,0,base-.18,ceiling,.60,frontHoles.map(p=>p.map(([x,y])=>[x,y+base])));
 // Irregular exposed masonry around the paired doors of Castell, not
 // one skin wrapping the entire lower façade. The stone faces are authored.
 const fk=K('canteria','casa'),zones=[
  [7.6,9.82,3.98],[6.26,7.63,2.52],[4.28,6.27,1.98],
  [3.00,4.30,2.91],[2.65,3.03,1.35],[-9.87,-9.41,2.55],
 ];
 for(let band=0;band<zones.length;band++){
  const [u0,u1,maxY]=zones[band];
  for(let row=0,y=.08;y<maxY;row++){
   const h=Math.min(.29+.24*noise(band*22+row+4),maxY-y);
   for(let col=0,u=u0;u<u1;col++){
    const seed=band*197+row*27+col+31,width=Math.min(u1-u,.30+.50*noise(seed)),
      lower=y+.020,upper=y+h-.016;
    const clearance=(u0,u1,y0,y1)=>u+width>u0&&u<u1&&upper>y0&&lower<y1;
    const pass=clearance(.04,3.25,0,3.76)||clearance(4.15,6.15,0,2.33)||clearance(6.26,7.33,2.62,4.76);
    if(!pass&&width>.12&&h>.12){
     const notch=.028+.028*noise(seed+67),cross=.018*noise(seed+31),z=-.307-.009*noise(seed+109),p=[];
     const contour=[
      [u+.015,lower+notch],[u+.015+notch,lower],[u+width-.020-notch,lower+cross],[u+width-.018,lower+notch],
      [u+width-.015,upper-notch],[u+width-.020-notch,upper],[u+.019+notch,upper-cross],[u+.015,upper-notch],
     ].map(([x,y])=>f.p(x,base+y,z));
     for(let i=1;i<contour.length-1;i++)p.push(...contour[0],...contour[i],...contour[i+1]);
     b.raw(fk('portalStone'),p,.82+noise(seed+124)*.22);
    }
    u+=width;
   }
   y+=h;
  }
 }
 // The stones above the lintel are blind. Keep the existing rectangular hole;
 // stone faces and mortar below are surface geometry, not an opened historic arch.
 const Door=K('portada','casa'),Small=K('puerta-menor','casa'),mo=.009;
 const portalArch=(x,innerW,spring,rise,thick,kind,n)=>{
  const at=(a,outer,z)=>f.p(x+Math.cos(a)*(innerW+(outer?thick:0)),base+spring+Math.sin(a)*(rise+(outer?thick:0)),z);
  for(let j=0;j<n;j++){
   const a=j*PI/n,c=(j+1)*PI/n,aa=a+mo,cc=c-mo,p=[];
   quad(p,at(a,false,-.310),at(c,false,-.310),at(c,true,-.310),at(a,true,-.310));b.raw(kind('portalJoint'),p);
   const v=[],z=-.321-noise(j*33+x)*.008;
   quad(v,at(aa,false,z),at(cc,false,z),at(cc,true,z),at(aa,true,z));b.raw(kind('portalStone'),v,.91+noise(j*9+x)*.16);
  }
  for(const sign of[-1,1])for(let i=0,N=Math.ceil(spring/.37);i<N;i++){
   const h=spring/N;f.box(b,kind('portalStone'),x+sign*(innerW+thick*.50),base+(i+.50)*h,-.310,thick-.015,h-.014,.030,0,.91+noise(i*11+sign+x)*.16);
  }
 };
 portalArch(1.63,1.27,2.43,1.26,.36,Door,17);
 portalArch(5.15,.675,1.545,.675,.303,Small,11);
 // Weathered voussoirs over the rectangular opening, with joints starting
 // exactly above the lintel. The reveal stays dark and intact.
 {
  const x=1.63,yLintel=.015+3.08,spring=2.43,rx=1.27,ry=1.26;
  const a0=Math.asin((yLintel-spring)/ry),a1=PI-a0,n=9;
  for(let i=0;i<n;i++){
   const a=a0+(a1-a0)*i/n,c=a0+(a1-a0)*(i+1)/n;
   const at=(q,top,z)=>f.p(x+rx*Math.cos(q),base+(top?spring+ry*Math.sin(q):yLintel),z);
   const p=[],v=[];quad(p,at(a,false,-.310),at(c,false,-.310),at(c,true,-.310),at(a,true,-.310));
   quad(v,at(a+.011,false,-.319),at(c-.011,false,-.319),at(c-.011,true,-.319),at(a+.011,true,-.319));
   b.raw(Door('portalJoint'),p);b.raw(Door('portalStone'),v,.94+noise(i+21)*.11);
  }
 }
 shape(b,K('puerta-menor','casa')('portalWood'),arch(1.31,2.17,.655).map(([x,y])=>[x+5.15,y+.03]),f,base,-.07,.095);
 // Museum doors are folded to the jambs; the 2.54m entrance stays physically open.
 for(const s of[-1,1]){
  const cx=1.63+s*1.21,k=K('acceso','casa');
  f.box(b,k('portalWood'),cx,base+1.54,-.055,.10,3.04,.72);
  f.box(b,k('portalSteel'),cx,base+1.54,-.422,.103,3.04,.016);
  for(const y of[.35,1.19,1.96,2.77])f.box(b,k('metal'),cx,base+y,-.435,.047,.021,.014);
  f.box(b,k('portalSteel'),1.63+s*1.151,base+1.43,-.234,.025,.30,.047);
 }
 for(const w of frontWindows)openWindow(b,K('balcones','casa'),f,w.u,base+w.y,-.26,w.w,w.h,w);
 for(const w of[{u:-4.45,y:1,w:.92,h:1.7},{u:6.77,y:2.68,w:.92,h:2.05},{u:-1.58,y:3.65,w:.42,h:.62},{u:-8.15,y:3.32,w:.44,h:.72}])openWindow(b,K('rejas','casa'),f,w.u,base+w.y,-.26,w.w,w.h,{bars:true});
 for(const w of frontWindows){const p=[];quad(p,f.p(w.u-w.w/2-.13,base+w.y+w.h+.05,-.309),f.p(w.u+w.w/2+.13,base+w.y+w.h+.05,-.309),f.p(w.u+w.w/2+.08,base+w.y+w.h+.22,-.309),f.p(w.u-w.w/2-.08,base+w.y+w.h+.22,-.309));b.raw(K('dinteles','casa')('ochre'),p,.97);}
 f.box(b,K('rotulo','rehabilitacion')('steel'),-.18,base+1.63,-.40,.37,1.18,.035);for(let j=0;j<6;j++)f.box(b,K('rotulo','rehabilitacion')('label'),-.18,base+1.98-j*.12,-.424,.25,.016,.007);
 // Dolors front: two real pointed glazed arches. The glass is contemporary.
 const northA=principal[1],northB=principal[2],northF=edgeFrame(northA,northB),northLen=Math.hypot(northB.x-northA.x,northB.z-northA.z),northHoles=[];
 for(const x of[-northLen*.255,northLen*.245])northHoles.push(pointed(4.25,4.37,2.40).map(([u,y])=>[u+x,y+base+.03]));
 shellWall(b,K('dolors','casa')('lime'),principal,1,base-.18,ceiling,.58,northHoles);
 for(let i=0;i<northHoles.length;i++){const x=i===0?-northLen*.255:northLen*.245;pointedRing(b,K('arcos-dolors','casa')('stone'),northF,x,base+.03,0,4.25,4.37,2.40,.23,.65);shape(b,K('vidrios-dolors','rehabilitacion')('dolorsGlazing'),northHoles[i].map(([u,y])=>[u,y-base]),northF,base,-.07,.025);northF.box(b,K('vidrios-dolors','rehabilitacion')('metal'),x,base+1.45,-.095,.022,2.78,.025);glazedOpenings.push({id:'dolors-'+i,center:northF.p(x,base+1.65,0),width:4.25,height:4.37});}
 // The side photographs show a continuous stone lip outside the two
 // fixed glazed openings. It is not a new pedestrian threshold or stair.
 const first=-northLen*.255-2.37,last=northLen*.245+2.35,nDolors=17;
 const sillU=i=>first+(last-first)*i/nDolors;
 // A straight masonry course should not telegraph every little terrain
 // triangle. Use the supported grade, not the height of the photo camera.
 const face=-.657;
 const groundAt=(u,v)=>{const p=northF.world(u,v);return ground(p.x,p.z);};
 const samples=Array.from({length:nDolors+1},(_,i)=>groundAt(sillU(i),face));
 const ends=[samples[0],samples.at(-1)];
 const grade=i=>ends[0]+(ends[1]-ends[0])*i/nDolors;
 const allowance=Math.max(.247,...samples.map((y,i)=>y-grade(i)+.262));
 const sampleSill=i=>{
  const u=sillU(i),localGround=samples[i],y=grade(i)+allowance;
  const offset=i===0||i===nDolors?-.510:face;
  return {u,ground:localGround,offset,y,back:northF.p(u,y+.010,-.289),
    top:northF.p(u,y,offset+.025),bevel:northF.p(u,y-.023,offset),
    low:northF.p(u,Math.min(localGround,groundAt(u,offset))-.059,offset)};
 };
 for(let i=0;i<nDolors;i++){
  const a=sampleSill(i),c=sampleSill(i+1),top=[],bevel=[],front=[];
  quad(top,a.back,c.back,c.top,a.top);
  quad(bevel,a.top,c.top,c.bevel,a.bevel);
  quad(front,a.bevel,c.bevel,c.low,a.low);
  b.raw(K('basa-dolors','casa')('dolorsSill'),top,.98);
  b.raw(K('canto-dolors','casa')('trim'),bevel,1.04);
  b.raw(K('canto-dolors','casa')('dolorsSill'),front,.98);
  if(i===0||i===nDolors-1){
   const q=i===0?a:c,end=[];quad(end,q.back,northF.p(q.u,q.low[1],-.289),q.low,q.top);
   b.raw(K('canto-dolors','casa')('dolorsSill'),end);
  }
  dolorsSill.push({u:a.u,world:a.top,width:-.289-a.offset,localGround:a.ground}); 
 }
 // A visible grey downpipe anchors the transition between the two bodies.
 const downU=northLen*.49-.13,downV=-.337;
 const foot=northF.world(downU,downV),downStart=ground(foot.x,foot.z)+.025,downTop=base+8.29;
 b.beam(K('bajante-dolors','casa')('dolorsDrain'),northF.p(downU,downStart,downV),northF.p(downU,downTop,downV),.041,1,16);
 for(const y of[base+.31,base+1.67,base+3.46,base+5.33,base+7.13]){
  const p=northF.p(downU,y,downV);
  b.cylinder(K('bajante-dolors','casa')('metal'),p[0],p[1],p[2],.053,.053,.048,16);
  northF.box(b,K('bajante-dolors','casa')('metal'),downU,y,downV+.036,.032,.035,.092);
 }
 // South party wall and the wall separating the principal body from Dolors.
 shellWall(b,K('medianera','casa')('lime'),principal,3,base-.18,ceiling,.58,[]);
 const eastF=edgeFrame(principal[2],principal[3]),eastLen=Math.hypot(principal[3].x-principal[2].x,principal[3].z-principal[2].z),eastOpenX=-2.55;
 const eastHoles=[rect(2.0,2.60,eastOpenX,base+.01),rect(2.0,2.73,eastOpenX,upper+.01),rect(1.45,2.6,5.17,base+.01)];
 shellWall(b,K('muro-servicios','rehabilitacion')('wallPatina'),principal,2,base-.18,ceiling,.42,eastHoles);
 for(const yy of[base,upper])passages.push({id:'conexion-dolors-'+(yy===base?'baja':'alta'),center:eastF.p(eastOpenX,yy+1.50,0),normal:[Math.sin(eastF.yaw),0,Math.cos(eastF.yaw)],width:2,height:2.6});
 // Four structural bays: three historic diaphragm lines, each with two arches.
 const fractions=[.25,.50,.75];
 for(let j=0;j<3;j++){
  const t=fractions[j],a=f.world(-9.982+19.964*t,.32),c=f.world(-11.651+(5.31+11.651)*t,10.83),af=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z),w=(len-1.40)/2,h=4.45,rise=2.55,centers=[-(len-.40)/4,(len-.40)/4],holes=centers.map(x=>pointed(w,h+.145,rise).map(([u,y])=>[u+x,y-.12]));
  shape(b,K('arcos-diafragma')('galleryLime'),rect(len,4.79,0,-.25),af,base,0,.54,holes);
  for(let n=0;n<centers.length;n++){
   const x=centers[n],lo=pointed(w,h,rise),hi=pointed(w+.46,h+.23,rise+.23),stone=K('dovelas')('galleryArchStone');
   // The joints now follow the two actual arcs of each pointed arch on
   // both walls of the room; they do not cross the plaster diagonally.
   pointedRing(b,stone,af,x,base+.025,0,w,h,rise,.23,.60);
   for(let idx=4;idx<lo.length-2;idx+=3)for(const side of[-1,1]){
    const a=lo[idx],c=hi[idx],dx=c[0]-a[0],dy=c[1]-a[1],dn=Math.hypot(dx,dy),off=.0035,z=side*.301;
    if(dn<.04)continue;
    const px=off*-dy/dn,py=off*dx/dn,P=(u,y)=>af.p(x+u,base+.025+y,z),ps=[];
    quad(ps,P(a[0]+px,a[1]+py),P(c[0]+px,c[1]+py),P(c[0]-px,c[1]-py),P(a[0]-px,a[1]-py));
    b.raw(K('juntas-arcos')('galleryArchJoint'),ps,.88+noise(j*31+n*8+idx)*.14);
   }
   passages.push({id:'arcada-'+j+'-'+n,center:af.p(x,base+1.60,0),normal:[Math.sin(af.yaw),0,Math.cos(af.yaw)],width:w,height:h});
  }
  diaphragms.push({id:j,from:geo(a),to:geo(c),frame:{x:af.x,z:af.z,yaw:af.yaw},length:len,archCenters:centers});
  // Upstairs, the same bearing walls have broad rectangular circulation openings.
  const slot=len*.31,upHoles=[rect(2.15,3.30,slot,-.05)];shape(eb,E('muros-planta-alta','estructura')('wallPatina'),rect(len,ceiling-upper+.10,0,-.10),af,upper,0,.48,upHoles);
  upperOpenings.push({id:'paso-alto-'+j,center:af.p(slot,upper+1.65,0),normal:[Math.sin(af.yaw),0,Math.cos(af.yaw)],width:2.15,height:3.24});
  // Documented material character of a retained upper plaster face.
  // ARAV and the photographed gallery guide the palette, not the exact
  // registration of marks. Do not copy contours or add speculative openings.
  if(j===1){
   const z=-.247,plaster=E('estratos','casa')('upperRedLime'),repair=E('juntas-recuperadas','casa')('upperRepairLime');
   const left=-len/2+.05,right=len/2-.06,sl=slot-1.10,sr=slot+1.10;
   const lower=.023,top=3.96;
   const skin=(key,lo,hi,y0,y1,tint)=>{
    if(hi-lo<.08||y1-y0<.04)return;
    const P=(u,y,v=z)=>af.p(u,upper+y,v),p=[];
    quad(p,P(lo,y0),P(hi,y0),P(hi,y1-.055),P(lo,y1));eb.raw(key,p,tint);
   };
   skin(plaster,left,sl,lower,top,1);
   skin(plaster,sr,right,lower,top,.97);
   skin(plaster,sl,sr,3.28,top,.955);
   // Broaden the foot of the two repair traces. Their shape is indicative,
   // not a tracing or a claim about a removed construction.
   for(const sign of[-1,1]){
    const x=-len*.114,y=[.83,1.71,2.52,3.98],u=[x+sign*.47,x+sign*.46,x+sign*.181,x+sign*.16];
    for(let i=0;i<3;i++){
     if(u[i]<left+.09||u[i+1]>sl-.09)continue;
     const P=(u,y)=>af.p(u,upper+y,z-.006),p=[],w=.022+noise(x+i*7+sign)*.030;
     quad(p,P(u[i]-w,y[i]),P(u[i]+w,y[i]),P(u[i+1]+w,y[i+1]+.015),P(u[i+1]-w,y[i+1]));
     eb.raw(repair,p,.88+noise(x+i*7+sign)*.14);
    }
   }
  }else{
   // Adjacent rooms retain their neutral colour and the structural openings.
   for(const x of[-len*.35,-len*.12])for(const side of[-1,1])af.box(eb,E('estratos','casa')('ochre'),x,upper+1.75,side*.246,1.12,2.6,.012,0,.82+noise(j+x)*.21);
  }
 }
 // Recoverable wooden alfarje: beams, close joists and a closed first floor.
 closedSlab(fb,F('forjado','estructura')('galleryBeam'),principal,upper,.23);
 for(let v=.42;v<10.9;v+=.43){const min=-9.982-.1495*v+.35,max=9.982-.4179*v-.35;f.box(fb,F('viguetas','estructura')('galleryBeam'),(min+max)/2,upper-.37,v,max-min,.23,.135,0,.82+noise(v)*.17);}
 for(const j of[0,1,2]){const t=fractions[j];for(let v=.7;v<10.6;v+=1.55){const u=-9.982-.1495*v+(19.964-.2684*v)*t;f.box(b,K('canecillos')('stone'),u,upper-.54,v,.76,.27,.30);}}
 // Four upper galleries retain a long display screen near the western façade.
 f.box(eb,E('pantalla-museografica','coleccion')('lime'),-1.1,upper+1.56,2.35,15.3,3.12,.12);
 for(const u of[-7.7,-2.8,2.5,6.9]){f.box(eb,E('cartelas-altas','coleccion')('label'),u,upper+1.78,2.275,.70,.53,.018);for(let j=0;j<5;j++)f.box(eb,E('cartelas-altas','coleccion')('grey'),u,upper+1.96-j*.072,2.261,.50,.012,.006);}
 // Contemporary Dolors strip, all inside the same registered parcel.
 const annTop=base+8.45,annInner=insetPolygon(annex,-.26);
 for(let i=0;i<annex.length;i++){if(i===0)continue;const ef=edgeFrame(annex[i],annex[(i+1)%annex.length]),len=Math.hypot(annex[i].x-annex[(i+1)%annex.length].x,annex[i].z-annex[(i+1)%annex.length].z),holes=[];if(i===1){holes.push(rect(1.75,2.58,0,base+.02),rect(1.0,1.90,0,upper+.64));}shellWall(b,K('anexo-dolors','rehabilitacion')('lime'),annex,i,base-.15,annTop,.42,holes);if(i===1){openWindow(b,K('balcon-dolors','casa'),ef,0,upper+.64,-.21,1,1.9,{balcony:true});ef.box(b,K('puerta-dolors','casa')('wood'),0,base+1.3,0,1.70,2.56,.12);}}
 // Registered slab with two permanent holes. The top is split once into
 // non-overlapping material polygons, echoing ARAV 07 (photo 11)'s wood
 // on the opening's window side, while the path and bridge stay stone.
 const landingFace=F('forjado-dolors','rehabilitacion'),landingHoles=[stairHole,patio];
 closedSlab(fb,landingFace('floorStone'),annInner,upper,.22,1,landingHoles,false);
 {
  const shapePts=poly=>poly.map(p=>new THREE.Vector2(p.x,-p.z)),
   triangles=THREE.ShapeUtils.triangulateShape(shapePts(annInner),landingHoles.map(shapePts)),
   vertices=[...annInner,...landingHoles.flat()],wood=[],slate=[],cut=-2.75;
  const clip=(tri,sign)=>{
   const q=[];
   for(let i=0;i<tri.length;i++){
    const a=tri[i],b=tri[(i+1)%tri.length],v0=sign*(local(a).u-cut),v1=sign*(local(b).u-cut);
    if(v0>=0)q.push(a);
    if((v0<0&&v1>0)||(v0>0&&v1<0)){
     const t=v0/(v0-v1);q.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
    }
   }
   return q;
  };
  for(const ix of triangles){
   const tri=ix.map(i=>vertices[i]);
   for(const [sign,arr]of[[-1,slate],[1,wood]]){
    const q=clip(tri,sign);
    for(let i=1;i<q.length-1;i++){const [a,b,c]=[q[0],q[i],q[i+1]];
     if(Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))>1.e-7)arr.push(a.x,upper,a.z,b.x,upper,b.z,c.x,upper,c.z);
    }
   }
  }
  fb.raw(landingFace('gallerySlate'),slate);
  fb.raw(landingFace('galleryWoodFloor'),wood);
 }
 for(let i=0;i<patio.length;i++){const a=patio[i],c=patio[(i+1)%patio.length],ef=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z);if(i===0)continue;shape(b,K('patio','rehabilitacion')('lime'),rect(len,7.9,0,0),ef,base,0,.23,i===1?[rect(1.35,2.52,0,.01)]:[]);}
 // Switchback stair and glass guard follow the published two-flight arrangement.
 const steps=15,rise=(upper-base)/30,tread=.255,start=-2.26,sz=13.25,landingU=start+steps*tread;
 for(let i=0;i<steps;i++){const u=start+(i+.5)*tread;f.box(b,K('escalera','rehabilitacion')('floorStone'),u,base+(i+1)*rise-.07,sz,.275,.14,1.20);}
 f.box(b,K('descansillo','rehabilitacion')('floorStone'),landingU+.40,base+steps*rise-.08,14.00,.92,.16,2.70);
 for(let i=0;i<steps;i++){const u=landingU-(i+.5)*tread;f.box(b,K('escalera','rehabilitacion')('floorStone'),u,base+(steps+i+1)*rise-.07,14.75,.275,.14,1.20);}
 for(const [v,y0,y1,ua,ub]of[[12.61,base,base+2.44,start,landingU],[15.39,upper,base+2.44,start,landingU]]){const q=[];quad(q,f.p(ua,y0+.08,v),f.p(ub,y1+.08,v),f.p(ub,y1+1.06,v),f.p(ua,y0+1.06,v));b.raw(K('barandilla-escalera','rehabilitacion')('glass'),q);b.beam(K('barandilla-escalera','rehabilitacion')('metal'),f.p(ua,y0+1.08,v),f.p(ub,y1+1.08,v),.025,1,7);}
 // A landing bridges the 0.48m between the return flight and the slab edge.
 f.box(fb,F('rellano-superior','rehabilitacion')('floorStone'),-2.51,upper-.11,14.75,.48,.22,1.20);
 for(const [a,c]of[[[-2.75,12.03],[-2.75,14.12]],[[-2.75,15.38],[-2.75,16.93]],[[-2.75,16.93],[2.35,16.93]],[[2.35,16.93],[2.35,12.03]],[[2.35,12.03],[-2.75,12.03]]])railing(eb,E('barandilla-alta','rehabilitacion'),f.world(...a),f.world(...c),upper,.98,{glass:true});
 // The upper stair photograph shows plaster above the fittings. Keep
 // that internal plane under the domestic roof, with the separate patio
 // still open to its existing glazed light. This ceiling belongs to the cut.
 const dolorsCeilingY=base+7.86;
 flat(rb,R('techo-dolors','rehabilitacion')('dolorsCeiling'),annInner,dolorsCeilingY,.99,[patio]);
 // Glass-covered patio/lantern above, distinct from archaeological fabric.
 const patioRoof=patio.map(p=>({...p}));flat(rb,R('lucernario','rehabilitacion')('glass'),patioRoof,base+8.14);for(let i=0;i<patioRoof.length;i++)wall(rb,R('marco-lucernario','rehabilitacion')('metal'),patioRoof[i],patioRoof[(i+1)%patioRoof.length],base+8.14,base+8.21,.07);
 // Restrained supports for the documented collection. Arrangement is illustrative.
 // The low warm-toned mounts echo the documented installation, without
 // using an archival photograph as an exhibit label or asserting its position.
 const bullKey=K('toro-iberico','coleccion');
 bull(b,kind=>bullKey(kind==='displayWood'?'galleryAmber':kind),f,5.8,base+.03,6.4);
 for(const [u,v,w,h]of[[-7.7,2.8,.75,1.02],[-2.3,3.2,.58,.90],[2.8,3.1,.78,1.10]]){plinth(b,K('epigrafia','coleccion'),f,u,base+.03,v,w+.13,.62,.72);f.box(b,K('epigrafia','coleccion')('stone'),u,base+.75+h/2,v,w,h,.24);for(let j=0;j<5;j++)for(let n=0;n<6;n++)f.box(b,K('huella-epigrafica','coleccion')('shadow'),u-w*.35+n*w*.13,base+.80+h*.75-j*.12,v-.124,.035,.038,.008,0,.8+noise(j*7+n)*.2);}
 for(const [u,v]of[[2.65,8.7],[-8.6,8.0]]){plinth(b,K('escultura','coleccion'),f,u,base+.03,v,.62,.62,1.02);head(b,K('escultura','coleccion')('warmstone'),f,u,base+1.10,v,.62);}
 // Low cases stay clear of the enfilade camera and the six physical passages.
 for(const [u,v]of[[-7.3,5.0],[-2.75,5.0],[1.55,5.0]]){caseBox(b,K('vitrinas-bajas','coleccion'),f,u,base+.03,v,1.45,.65,.57);for(let j=0;j<3;j++)vessel(b,K('ceramicas','coleccion')('brick'),f,u-.45+j*.45,base+.90,v,.34,j+u);}
 const info=K('recepcion','rehabilitacion');
 // The first installation shows a low neutral desk with a slim dark screen.
 // Keep it within the grey strip and well outside the rectangular door.
 f.box(b,info('gallerySlate'),.45,base+.887,3.78,1.40,.074,.65);
 f.box(b,info('steel'),.83,base+.462,3.86,.52,.824,.49);
 for(const u of[-.182,1.082])for(const v of[3.51,4.05])f.box(b,info('steel'),u,base+.463,v,.041,.849,.041);
 f.box(b,info('metal'),.28,base+1.085,3.97,.37,.31,.043);
 f.box(b,info('metal'),.28,base+.929,3.95,.22,.025,.13);
 // Upper trade/domestic-life types: amphora, lead-anchor profile, geometric mosaic.
 for(const [u,v]of[[-9.60,5.5],[-3.1,5.5],[1.1,5.5]]){caseBox(eb,E('vitrinas-altas','coleccion'),f,u,upper,v,1.25,.80,1.25);vessel(eb,E('anforas','coleccion')('brick'),f,u,upper+.86,v,.91,u);}
 plinth(eb,E('comercio','coleccion'),f,-3.0,upper,7.2,1.85,.65,.69);f.box(eb,E('ancla','coleccion')('grey'),-3,upper+.78,7.2,1.55,.14,.20);for(const s of[-1,1])f.box(eb,E('ancla','coleccion')('grey'),-3+s*.64,upper+.88,7.2,.14,.25,.20);
 f.box(eb,E('mosaico','coleccion')('stone'),-8.3,upper+.93,7.15,1.35,1.40,.10);for(let row=0;row<11;row++)for(let col=0;col<10;col++)f.box(eb,E('teselas','coleccion')(row%2===col%2?'darkmarble':'marble'),-8.88+col*.129,upper+.30+row*.126,7.09,.12,.117,.018);
 for(const [u,v]of[[6.50,5.3],[6.25,8.2]]){plinth(eb,E('retratos','coleccion'),f,u,upper,v,.67,.65,1.10);head(eb,E('retratos','coleccion')('marble'),f,u,upper+1.20,v,.57);}
 // Modern thin metal roof, with raised glazed band and lightweight steel trusses.
 const roofPoly=insetPolygon(principal,1.02),roofY=(x,z)=>{const q=local({x,z});return base+10.68+.058*q.u-.014*q.v;};
 flat(rb,R('cubierta-metalica','rehabilitacion')('steel'),roofPoly,roofY,.97);flat(rb,R('soffit-metalico','rehabilitacion')('eaveSoffit'),roofPoly,(x,z)=>roofY(x,z)-.10,.83);
 for(let i=0;i<roofPoly.length;i++){const a=roofPoly[i],c=roofPoly[(i+1)%roofPoly.length],pts=[];quad(pts,[a.x,roofY(a.x,a.z),a.z],[c.x,roofY(c.x,c.z),c.z],[c.x,roofY(c.x,c.z)-.10,c.z],[a.x,roofY(a.x,a.z)-.10,a.z]);rb.raw(R('borde-cubierta','rehabilitacion')('eaveRim'),pts);}
 flat(rb,R('techo-alto','rehabilitacion')('grey'),principal,ceiling+.04);
 for(let i=0;i<principal.length;i++){const a=principal[i],c=principal[(i+1)%principal.length],ef=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z),points=[];quad(points,[a.x,ceiling,a.z],[c.x,ceiling,c.z],[c.x,roofY(c.x,c.z)-.19,c.z],[a.x,roofY(a.x,a.z)-.19,a.z]);rb.raw(R('banda-luz','rehabilitacion')(i===0?'clerestoryFace':'clerestoryBlue'),points);for(let k=0;k<=Math.ceil(len/.95);k++){const t=k/Math.ceil(len/.95),x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t;rb.beam(R('montantes-cubierta','rehabilitacion')('eaveDark'),[x,ceiling,z],[x,roofY(x,z)-.12,z],.023,.88,6);}}
 for(let v=1.5;v<10;v+=3.6){const min=-9.982-.1495*v,max=9.982-.4179*v,n=6;for(let i=0;i<n;i++){const u=min+(max-min)*i/n,uu=min+(max-min)*(i+1)/n,p=f.world(u,v),q=f.world(uu,v);rb.beam(R('cerchas','rehabilitacion')('steel'),[p.x,ceiling+.12,p.z],[q.x,ceiling+.12,q.z],.035,.86,6);rb.beam(R('cerchas','rehabilitacion')('steel'),[p.x,roofY(p.x,p.z)-.15,p.z],[q.x,ceiling+.12,q.z],.032,.87,6);rb.beam(R('cerchas','rehabilitacion')('steel'),[q.x,ceiling+.12,q.z],[q.x,roofY(q.x,q.z)-.15,q.z],.026,.87,6);}}
 for(let u=-10.5;u<10.7;u+=.62){const p=f.world(u,-.97),q=f.world(u,.35);rb.beam(R('nervios-alero','rehabilitacion')('metal'),[p.x,roofY(p.x,p.z)-.105,p.z],[q.x,roofY(q.x,q.z)-.105,q.z],.012,.9,5);}
 // Dolors tiled roof and terrace are lower and remain domestic in scale.
 const domestic=[[-.10,11.4],[5.20,11.4],[2.22,18.30],[-3.0,17.58]].map(p=>f.world(...p));flat(rb,R('cubierta-dolors','casa')('tiles'),domestic,(x,z)=>{const q=local({x,z});return base+8.82-(q.v-11.4)*.13;});for(let u=-2.6;u<4.8;u+=.24){const q=[];for(let v=11.5;v<17.7;v+=.40){const p=f.world(u,v);if(u>9.982-.4179*v-.15)continue;f.box(rb,R('tejas-dolors','casa')('tiles'),u,base+8.82-(v-11.4)*.13+.035,v,.21,.07,.43,0,.85+noise(u*13+v)*.22);}}
 const terrace=rectPoly(f,-10.0,13.85,3.6,3.85);closedSlab(rb,R('terraza-tecnica','rehabilitacion')('paving'),terrace,base+8.35,.18);polygonBand(b,K('peto-terraza','rehabilitacion')('lime'),terrace,base+8.35,base+9.05,.22);
 // Warm track lighting, not a replacement for the preserved construction.
 for(const yy of[base+4.24,upper+3.84])for(const u of[-7,-2.5,2.4]){f.box(yy>upper?eb:b,(yy>upper?E:K)('carriles-luz','rehabilitacion')('metal'),u,yy,6,.028,.03,7.8);for(const v of[2.7,5.3,8.4]){const p=f.p(u,yy-.15,v);(yy>upper?eb:b).cylinder((yy>upper?E:K)('focos-luz','rehabilitacion')('steel'),p[0],p[1],p[2],.06,.06,.18,10);}}
 for(const[u,v,yy,power]of[[-7,5.5,base+3.90,35],[-2.5,6,base+3.90,42],[3,6,base+3.9,34],[-7,6,upper+3.5,34],[-2,6,upper+3.5,38],[3,7,upper+3.5,30],[-.4,14.0,upper+2.9,22]]){const light=new THREE.PointLight('#ffe6c0',power,13,2);light.position.set(...f.p(u,yy,v));light.name='Museo · iluminación de exposición';group.add(light);}
 // ARAV 07 picture 11: slim luminous tubes suspended individually over
 // the void, not miniature spotlights on the walking line. The precise
 // fixture count/installation date is not inferred from this oblique photo.
 const stairLights=[
  [-1.76,13.43,2.77,.68],[-1.42,13.56,2.74,.90],[-1.08,13.70,2.89,.82],
  [-.73,13.84,2.63,1.08],[-.39,13.97,2.97,.94],[-.04,14.12,2.72,1.12],
  [.30,14.27,3.05,.91],[.65,14.41,2.92,1.03],[1.00,14.57,3.12,.98],
  [1.35,14.72,3.12,.93]
 ];
 const stairFixture=E('lamparas-escalera','rehabilitacion');
 for(const [u,v,offset,len]of stairLights){
  const y=upper+offset-.30-len/2,p=f.p(u,y,v),top=y+len/2;
  eb.cylinder(stairFixture('stairOpal'),p[0],p[1],p[2],.067,.067,len,12);
  for(const z of[top,y-len/2]){const k=f.p(u,z,v);eb.cylinder(stairFixture('steel'),k[0],k[1],k[2],.070,.070,.018,10);}
  eb.beam(stairFixture('metal'),f.p(u,top+.011,v),f.p(u,dolorsCeilingY+.020,v),.0055,.85,5);
 }
 const roofGroup=new THREE.Group(),floorGroup=new THREE.Group(),upperGroup=new THREE.Group();roofGroup.name='Museo · cubierta desmontable';floorGroup.name='Museo · forjado intermedio desmontable';upperGroup.name='Museo · planta alta desmontable';group.add(roofGroup,floorGroup,upperGroup);b.finish(group,resources,textures);rb.finish(roofGroup,resources,textures);fb.finish(floorGroup,resources,textures);eb.finish(upperGroup,resources,textures);
 const meshes=[];group.traverse(m=>{if(m.isMesh&&m.userData.museoFabric)meshes.push(m);});group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(group),state={selected:'museo-conjunto',readingMode:'materials',sectionOpen:false};
 const rotate=o=>[o[0]*Math.cos(yaw)+o[2]*Math.sin(yaw),o[1],-o[0]*Math.sin(yaw)+o[2]*Math.cos(yaw)];
 const definitions=[
 ['conjunto','Casa del Mestre Penya y museo',-1,7,base+5.1,[22,17,-25],[16,12,-20],['fachada','arcos-dolors','cubierta-metalica'],'casa','casa',false,null,44],
 ['plaza','La replaza del Castell',1,-3,base+1.0,[8,6,-11],[6,3,-8],['fachada','portada'],'barrio','barrio',false,null,50],
 ['fachada','Fachada del carrer del Castell',0,0,base+5.4,[2,2,-20],[1,.5,-15],['fachada','canteria','balcones','portada'],'casa','casa',false,null,54],
 ['acceso','Dos puertas, un acceso público',2.7,0,base+2.0,[2,.2,-7],[1,.1,-5],['portada','puerta-menor','acceso'],'casa','casa',false,0,55],
 ['balcones','Balcones y vida doméstica',-2.2,-.4,base+6.2,[-1,0,-13],[0,.1,-8.4],['balcones','dinteles','rejas'],'casa','casa',false,null,50],
 ['cubierta','La cubierta ligera contemporánea',-.5,5,base+10.65,[19,9,-16],[12,6,-10],['cubierta-metalica','banda-luz','cerchas','nervios-alero'],'estructura','rehabilitacion',false,null,48],
 ['planta-baja','Cuatro crujías bajo el alfarje',2.6,7.7,base+2.15,[-10.8,-.40,.05],[-8.2,-.40,.05],['arcos-diafragma','tarima-baja','viguetas','forjado'],'estructura','estructura',true,0,74],
 ['arcos','Arcos apuntados de piedra',.0,7.9,base+2.48,[-7.6,-.62,.0],[-5.7,-.62,0],['arcos-diafragma','dovelas','canecillos'],'estructura','estructura',true,0,72],
 ['canteria','Materia y huellas de la casa',-4.45,8.0,base+2.37,[-2.4,-.65,.35],[-1.65,-.65,.1],['canteria','dovelas','juntas-arcos'],'casa','casa',true,0,67],
 ['epigrafia','La ciudad escrita en piedra',-2.3,3.2,base+1.40,[0,.28,-1.75],[0,.15,-1.2],['epigrafia','huella-epigrafica'],'coleccion','coleccion',true,0,68],
 ['escultura','Toro ibérico y escultura antigua',5.8,6.4,base+1.25,[-.8,.45,2.0],[-.45,.35,1.45],['toro-iberico','escultura'],'coleccion','coleccion',true,0,70],
 ['planta-alta','Las salas de la primera planta',2.5,8.6,upper+1.68,[-10.6,.03,.0],[-7.4,.03,0],['muros-planta-alta','estratos','juntas-recuperadas','pantalla-museografica'],'estructura','estructura',true,1,74],
 ['comercio','Saguntum y el Mediterráneo',-3.0,6.4,upper+1.18,[.25,.50,3.1],[.15,.45,2.3],['anforas','comercio','ancla'],'coleccion','coleccion',true,1,69],
 ['vida-privada','El interior de la ciudad romana',-8.3,6.6,upper+1.50,[.0,.22,-2.7],[.0,.20,-2.1],['mosaico','teselas','vitrinas-altas'],'coleccion','coleccion',true,1,69],
 ['dolors','El cuerpo doméstico de Dolors',3.5,14.6,base+4.4,[11,3,3],[8,1,2],['anexo-dolors','balcon-dolors','puerta-dolors','basa-dolors','bajante-dolors','vidrios-dolors'],'rehabilitacion','rehabilitacion',false,null,54],
 ['patio','Patio, escalera y circulación',0,13.25,base+1.75,[-1.8,.10,2.65],[-1.5,.10,2.15],['patio','escalera','barandilla-escalera','lamparas-escalera'],'rehabilitacion','rehabilitacion',true,0,74],
 ['rehabilitacion','Conservar y adaptar la casa',-.5,5,base+10.62,[18,11,-16],[12,8,-11],['cubierta-metalica','forjado','arcos-diafragma','anexo-dolors'],'rehabilitacion','rehabilitacion',false,null,46],
 ['arco','El arco frente al museo',3,-17,base+2.0,[6,6,-6],[4,3,-4],[],'barrio','barrio',false,null,56],
 ['juderia','La conexión con la judería',1,-12,base+1.0,[8,9,-8],[6,5,-6],[],'barrio','barrio',false,null,55],
 ['entorno','Una casa en la trama medieval',0,7,base+4,[25,23,-26],[20,16,-21],['fachada','anexo-dolors'],'barrio','barrio',false,null,48]
 ];
 const focuses={};for(const[short,label,u,v,y,offset,close,components,regionId,readingLayer,interiorView,floor,fov]of definitions){const id='museo-'+short,p=f.world(u,v),target=new THREE.Vector3(p.x,y,p.z);focuses[id]={id,label,coordinates:geo(p),target,bounds:new THREE.Box3(target.clone().addScalar(-2),target.clone().addScalar(2)),offset:rotate(offset),closeOffset:rotate(close),components,regionId,readingLayer,kind:short==='conjunto'?'overview':'feature',requiresSection:false,interiorView,floor,minDistance:interiorView?.35:1.25,fov,fitBounds:false,closeScale:false,sourceConfidence:interiorView?'published-plan-and-photographs-approximate-registration':'registered-exterior'};}
 // Street-constrained views tested against the retained neighbouring houses.
 const cameraPlacements={
  'museo-fachada':{far:[-6,64.25678024,60],near:[-5,60.34876938,56],fov:80},
  'museo-balcones':{far:[-6,65.09924240,59],near:[-6.5,60.31373444,55],fov:68},
  'museo-dolors':{target:[14.10,62.70,48.65],far:[3,61.86106873,40],near:[6,60.07809601,42],fov:62}
 };
 for(const[id,c]of Object.entries(cameraPlacements)){const q=focuses[id];if(c.target){q.target.set(...c.target);q.coordinates=geo({x:c.target[0],z:c.target[2]});q.bounds=new THREE.Box3(q.target.clone().addScalar(-2),q.target.clone().addScalar(2));}q.offset=c.far.map((v,i)=>v-q.target.getComponent(i));q.closeOffset=c.near.map((v,i)=>v-q.target.getComponent(i));q.fov=c.fov;}
 focuses['museo-conjunto'].bounds=bounds.clone();focuses['museo-conjunto'].fitBounds=true;
 const planComponents=[{id:'principal',label:'Cuerpo principal · cuatro crujías',period:'estructura',coordinates:principal.map(geo),kind:'building',floors:[0,1],interpretive:true},{id:'dolors',label:'Franja de Dolors y servicios',period:'rehabilitacion',coordinates:annex.map(geo),kind:'building',floors:[0,1],interpretive:true},{id:'patio',label:'Patio interior / lucernario',period:'rehabilitacion',coordinates:patio.map(geo),kind:'courtyard',floors:[0,1],interpretive:true},{id:'escalera',label:'Escalera contemporánea',period:'rehabilitacion',coordinates:stairHole.map(geo),kind:'stairs',floors:[0,1],interpretive:true},{id:'acceso',label:'Umbral del museo',period:'casa',coordinates:rectPoly(f,1.63,0,2.54,.70).map(geo),kind:'forecourt',floors:[0],interpretive:true}];
 for(const d of diaphragms){planComponents.push({id:'arcada-'+d.id,label:'Línea de arcos '+(d.id+1),period:'estructura',coordinates:[d.from,d.to],kind:'wall',floors:[0],interpretive:true});planComponents.push({id:'muro-alto-'+d.id,label:'Muro portante superior '+(d.id+1),period:'estructura',coordinates:[d.from,d.to],kind:'wall',floors:[1],interpretive:true});}
 const plan={id:'museo',label:'Casa del Mestre Penya · museo y barrio',coordinate:record?.coordinate||geo(center(full)),outline:full.map(geo),components:planComponents,stops:Object.values(focuses).map(q=>({id:q.id,label:q.label,coordinates:q.coordinates,regionId:q.regionId,readingLayer:q.readingLayer,floor:q.floor,sourceConfidence:q.sourceConfidence})),floors:[{id:0,label:'Planta baja',elevation:base},{id:1,label:'Primera planta',elevation:upper}],contextOwnership:{coreBuildingIds:core.map(p=>p.id),sharedLandmarks:[{id:'arco-museo',owner:'juderia',meshDuplicated:false}]},note:'Huella OSM/Catastro de la parcela3558701; planta baja, primera y cubierta del proyecto GVA2025; alzados, secciones y fotografías de los arquitectos. Alturas y encaje interior aproximados. Las piezas y su disposición son interpretaciones tipológicas de una colección documentada, no réplicas ni inventario museográfico actual.'};
 const updateSection=()=>{roofGroup.visible=!state.sectionOpen;floorGroup.visible=!state.sectionOpen;upperGroup.visible=!state.sectionOpen;};
 const setSection=open=>{state.sectionOpen=!!open;updateSection();return state.sectionOpen;};
 function repaint(){for(const m of meshes){const u=m.userData,mat=m.material;mat.color.copy(u.baseColor);mat.map=u.baseMap;mat.bumpMap=u.baseBumpMap;if(state.readingMode==='periods'){mat.color.set(PERIODS[u.period]||'#b3afa3');mat.map=null;mat.bumpMap=null;}const selected=focuses[state.selected]?.components.includes(u.component);mat.emissive.copy(u.baseEmissive);
   if(state.readingMode==='periods'){mat.emissive.set(selected?'#a5824c':'#000000');mat.emissiveIntensity=selected?.035:0;}
   else if(u.baseEmissiveIntensity>0){mat.emissiveIntensity=u.baseEmissiveIntensity+(selected?.035:0);}
   else{mat.emissive.set(selected?'#a5824c':'#000000');mat.emissiveIntensity=selected?.035:0;}
   mat.needsUpdate=true;}}
 const selectFocus=id=>{state.selected=id&&focuses[id]?id:null;updateSection();repaint();return state.selected?focuses[state.selected]:null;};
 const setReadingMode=mode=>{state.readingMode=mode==='periods'?'periods':'materials';repaint();};
 const bindGround=finalHeightAt=>{if(typeof finalHeightAt!=='function')return;for(const focus of Object.values(focuses)){if(focus.interiorView)continue;for(const key of['offset','closeOffset']){const o=focus[key],g=finalHeightAt(focus.target.x+o[0],focus.target.z+o[2]);if(Number.isFinite(g)&&focus.target.y+o[1]<g+.7)o[1]=g+.7-focus.target.y;}}};
 const stats={modelVersion:'v17',sourceBuildings:core.length,storeys:2,structuralBays:4,diaphragmLines:3,pointedInteriorOpenings:6,glazedDolorsArches:2,principalBalconies:3,currentModernRoof:true,stairFlights:2,stops:definitions.length,sharedArchDuplicated:false,undergroundExcavation:false,archaeologicalObjects:'schematic-documented-types',meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),survey:false};
 const qa={baseY:base,upperY:upper,ceilingY:ceiling,frame:{x:origin.x,z:origin.z,yaw},coreBuildingIds:core.map(p=>p.id),principalPolygon:principal,annexPolygon:annex,passages:[...passages,...upperOpenings,{id:'entrada',center:f.p(1.63,base+1.55,0),normal:rotate([0,0,1]),width:2.54,height:3.08}],glazedOpenings,diaphragms,dolorsSill,stairLanding:{center:f.p(-2.51,upper,14.75),normal:rotate([1,0,0]),width:1.20,bridgeLength:.48},interiorFloors:[0,1],floorRays:[f.p(-9.6,base+16,8.0),f.p(0,base+16,8.0)],roofClearance:Math.min(...principal.map(p=>roofY(p.x,p.z)-ceiling)),sectionRemoved:['modern-roof','upper-ceiling','intermediate-floor-and-joists','upper-partitions-and-exhibits'],sectionRetained:['ground-pavement','ground-arches','perimeter-walls','stair'],sourceDrawings:'GVA conservation project, inspection14Jul2025 pp9–11; architect-authored ARAV07 plans, sections and completed photographs'};
 const visit={focuses,bounds,plan,stats,qa,periods:museoPeriods,selectFocus,setReadingMode,setSection,bindGround,getState:()=>({...state}),sectionAvailable:true,metadata:{model:'source-based-interpretation',interiorSurvey:false,footprints:'OSM203064640 and cadastral3558701, two parts; neighbouring3558702 excluded from museum',interior:'Four bays, pointed arches, alfarje and upper bearing walls from2025 plans and published photographs; dimensions proportionally registered',collection:'Iberian bull, inscriptions, amphorae, anchor and mosaic types documented; simplified original geometry, no exact current case placement or facsimile inscriptions',section:'Removes modern roof, upper ceiling, intermediate floor/joists and upstairs partitions/exhibits; lower pavement remains closed',restoration:'2004–2005 adaptation shown;2026 proposed maintenance not represented as completed'},renderStops:['museo-conjunto','museo-fachada','museo-dolors','museo-planta-baja','museo-arcos','museo-planta-alta','museo-comercio','museo-patio']};
 group.userData.visit=visit;group.userData.resources=resources;group.userData.ownedResources=resources;group.userData.landmarkId='museo';
 const exclusions=core.map(p=>p.poly),patches=core.map(p=>({id:p.id+'-interior',polygon:p.poly,coordinates:p.coordinates,height:base-.16,margin:.06})),excludedBuildingIds=[...new Set([...core.map(p=>p.id),'203064640'])];
 repaint();return{group,point:focuses['museo-conjunto'].target.clone(),exclusions,patches,view:{target:focuses['museo-conjunto'].target.clone(),offset:focuses['museo-conjunto'].offset,closeOffset:focuses['museo-conjunto'].closeOffset},roof:roofGroup,setSection,visit,excludedBuildingIds,excludedRoadIds:[]};
}
