import * as THREE from 'three';

// V15: documented architectural interpretation. Registered exterior footprints;
// the 2001 Ribelles team drawings inform the interior, updated to the 2024 work.
const PI=Math.PI,UP=new THREE.Vector3(0,1,0),ID=new THREE.Matrix4(),LON=111320*Math.cos(39.679*PI/180);
const noise=n=>{const v=Math.sin(n*127.13+34.19)*43758.5453;return v-Math.floor(v);};
const geo=p=>[-.278+p.x/LON,39.679-p.z/111320];
const projectDefault=(lon,lat)=>({x:(lon+.278)*LON,z:(39.679-lat)*111320});
export const sangrePeriods=[{id:'exterior',label:'Plaza y fachada barroca',color:'#d7b36b'},{id:'architecture',label:'Cruz latina y espacio interior',color:'#b6c593'},{id:'art',label:'Arte y devoción',color:'#c99bba'},{id:'memory',label:'Cofradía, archivo y museo',color:'#7fb7c4'},{id:'context',label:'Restauración y entorno',color:'#80aa85'}];
const PERIODS=Object.fromEntries(sangrePeriods.map(p=>[p.id,p.color]));
const DEFS={lunettePanel:{color:'#c6bea9',roughness:.99},lunetteGrid:{color:'#6b6251',roughness:.92},plasterGeom:{color:'#a7aaa9',roughness:.93,map:'plaster'},plasterRelief:{color:'#c6c8c8',roughness:.94,map:'plaster'},presbOpal:{color:'#fff2d6',roughness:.36},presbBrown:{color:'#ffffff',roughness:.71,map:'presbBrown'},presbLip:{color:'#ddd5bf',roughness:.60,map:'marble'},presbSide:{color:'#ccc8bf',roughness:.56,map:'marble'},retabloVerde:{color:'#546a60',roughness:.62,map:'marble'},retabloFondo:{color:'#ad9267',roughness:.72,map:'marble'},bellBrick:{color:'#b8a18a',roughness:.98,map:'brick'},bellYoke:{color:'#673936',roughness:.88},rodenoEscalera:{color:'#ffffff',roughness:1,map:'rodenoEscalera'},chapaCruz:{color:'#ffffff',roughness:.80,metalness:.27,map:'chapaCruz'},chapaPaloma:{color:'#ffffff',roughness:.80,metalness:.27,map:'chapaPaloma'},marcoVentanaHoja:{color:'#a59d84',roughness:.76,metalness:.24},huecoVentanaHoja:{color:'#272926',roughness:.95},lime:{color:'#eeeae0',roughness:.96,map:'plaster'},plaster:{color:'#deded8',roughness:.92,map:'plaster'},grey:{color:'#a8aaa9',roughness:.93,map:'plaster'},smoke:{color:'#747b7c',roughness:.94,map:'plaster'},stone:{color:'#a8a59b',roughness:.98,map:'stone'},trim:{color:'#c4c1b5',roughness:.95,map:'stone'},brick:{color:'#ad765e',roughness:.98,map:'brick'},tiles:{color:'#887d57',roughness:.96,map:'tiles'},blue:{color:'#2552a1',roughness:.32,metalness:.05,map:'glaze'},paving:{color:'#a99c8b',roughness:.96,map:'paving'},redstone:{color:'#a16961',roughness:.94,map:'stone'},marble:{color:'#dad5c6',roughness:.43,map:'marble'},darkmarble:{color:'#5c6260',roughness:.42,map:'marble'},wood:{color:'#73533b',roughness:.88,map:'wood'},metal:{color:'#3b3934',roughness:.59,metalness:.5},bronze:{color:'#4d514a',roughness:.63,metalness:.5},gold:{color:'#c4a65a',roughness:.4,metalness:.55},red:{color:'#8f3133',roughness:.78},purple:{color:'#543d67',roughness:.94},glass:{color:'#88a1aa',roughness:.22,metalness:.10,opacity:.38},shadow:{color:'#303b3d',roughness:1},sculpture:{color:'#80725f',roughness:.74,metalness:.12},hair:{color:'#443b32',roughness:.94},painting:{color:'#9c9381',roughness:.96,map:'plaster'},fresco:{color:'#c2b6a0',roughness:.95,map:'plaster'},hypothesis:{color:'#a3aeac',roughness:.91}};
function texture(type){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 // Original rodeno texture. A tread and the strip immediately below its
 // nosing share the same joints, even at the curved corners. Atlas pixels
 // are authored from projected model coordinates, not photographs.
 if(type==='rodenoEscalera'){
  c.width=1536;c.height=2048;const w=c.width,h=c.height;
  x.fillStyle='#9b7370';x.fillRect(0,0,w,h);
  const palette=['#a47c78','#9b716c','#a67b73','#aa817e','#a17873','#966d65','#b28b86','#9e7561','#98756f'];
  const dark=['#8a615d','#835c57','#93675f','#98716d','#8e635e','#805950','#9c756f','#896052','#846459'];
  for(let i=0;i<7;i++){
   const L=rodenoLayout(i), y0=i*256, X=u=>10+(u-L.left)/L.width*(w-20), Y=v=>y0+8+(v-L.front)/L.depth*166;
   const R=t=>10+t/L.length*(w-20);
   x.fillStyle=palette[(i+2)%palette.length];x.fillRect(0,y0,w,181);
   x.fillStyle=dark[(i+2)%dark.length];x.fillRect(0,y0+182,w,72);
   const stones=rodenoStones(L,i);
   for(const [a,b,n]of stones){
    const c=(i*19+n*71+7),j=Math.floor(noise(c)*palette.length),path=[];
    for(let k=0;k<=7;k++){const t=a+(b-a)*k/7,p=L.at(t);path.push([X(p.x),Y(p.z)]);}
    for(let k=7;k>=0;k--){const t=a+(b-a)*k/7,p=L.at(t),n=L.normal(t),f=.42+.10*noise(c+k);path.push([X(p.x+n.x*f),Y(p.z+n.z*f)]);}
    x.beginPath();x.moveTo(...path[0]);for(const p of path.slice(1))x.lineTo(...p);x.closePath();x.fillStyle=palette[j];x.fill();
    x.lineWidth=1.65;x.strokeStyle='rgba(52,41,38,.50)';x.stroke();
    x.fillStyle=dark[j];x.fillRect(R(a),y0+183,Math.max(1,R(b)-R(a)),66);
   }
   for(let q=0;q<21000;q++){
    const u=noise(q*3+i*293+11)*w,v=noise(q*17+i*29+5)*247+y0;
    x.fillStyle=q%2?'rgba(75,55,49,.15)':'rgba(208,177,163,.16)';x.fillRect(u,v,.85+noise(q+2)*2.8,.65+noise(q*5+19)*1.25);
   }
   // Worn warm-grey rim; no borrowed paint stripe on the adjoining street.
   const lip=x.createLinearGradient(0,y0+183,0,y0+248);
   lip.addColorStop(0,'rgba(226,199,179,.33)');lip.addColorStop(.21,'rgba(216,191,173,.075)');lip.addColorStop(.80,'rgba(0,0,0,0)');lip.addColorStop(1,'rgba(65,49,44,.20)');
   x.fillStyle=lip;x.fillRect(0,y0+183,w,66);
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 }
 // Brown veined marble, authored without reproducing photograph pixels.
 if(type==='presbBrown'){
  const N=512;c.width=c.height=N;x.fillStyle='#87624d';x.fillRect(0,0,N,N);
  for(let n=0;n<11500;n++){
   const k=n*11+45; x.fillStyle=n%2?'rgba(234,197,158,.097)':'rgba(51,34,27,.119)';
   x.fillRect(noise(k)*N,noise(k+8)*N,.5+noise(k+6)*3.2,.6+noise(k+9)*2.5);
  }
  for(let i=0;i<32;i++){
   const k=i*211+91,phase=noise(k+2)*8,y0=-103+noise(k)*620,m=.16+noise(k+8)*.22,A=4+noise(k+5)*19;
   x.beginPath();
   for(let j=0;j<=96;j++){
    const u=j*N/96,v=y0+m*u+A*Math.sin(j*.123+phase)+.36*A*Math.cos(j*.41+phase*.49)+1.55*Math.sin(j*.83+i);
    if(j)x.lineTo(u,v);else x.moveTo(u,v);
   }
   x.lineWidth=.6+noise(k+9)*2.55;x.strokeStyle=i%3?'rgba(239,219,182,.24)':'rgba(57,42,37,.39)';x.stroke();
  }
  const t=new THREE.CanvasTexture(c);t.name='Sang · màrmol bru vetat';t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 // Original material for the two clad leaves. The radial panels and
 // hammered lower field are drawn here, not taken from photographic pixels.
 if(type==='chapaCruz'||type==='chapaPaloma'){
  c.width=512;c.height=1024;
  const w=c.width,h=c.height,cy=226,cx=256, b=x.createLinearGradient(0,0,w,h);
  b.addColorStop(0,'#79716a');b.addColorStop(.32,'#69635c');b.addColorStop(.77,'#605e58');b.addColorStop(1,'#716960');
  x.fillStyle=b;x.fillRect(0,0,w,h);
  for(let i=0;i<4450;i++){
   const k=i*137,xx=noise(k)*w,yy=noise(k+721)*h,rx=3+noise(k+8)*17;
   const glow=x.createRadialGradient(xx,yy,0,xx,yy,rx);
   glow.addColorStop(0,i%5?'rgba(147,114,82,.08)':'rgba(55,103,103,.13)');glow.addColorStop(1,'rgba(79,71,57,0)');
   x.fillStyle=glow;x.fillRect(xx-rx,yy-rx,rx*2,rx*2);
  }
  for(const [x0,y0,ww,hh] of [[15,18,482,504],[24,28,464,484]]){
   x.lineWidth=2.2;x.strokeStyle='rgba(28,27,24,.76)';x.strokeRect(x0+1,y0+2,ww,hh);
   x.strokeStyle='rgba(170,148,114,.38)';x.strokeRect(x0,y0,ww,hh);
  }
  x.save();x.beginPath();x.rect(27,30,458,480);x.clip();
  for(let i=0;i<38;i++){
   const a=i/38*PI*2,dx=Math.cos(a),dy=Math.sin(a);
   for(const [z,color,wid] of [[-1.6,'rgba(34,28,22,.55)',2.9],[1.3,'rgba(172,144,107,.42)',1.55]]){
    x.strokeStyle=color;x.lineWidth=wid;x.beginPath();x.moveTo(cx+dx*35+z,cy+dy*35+z);x.lineTo(cx+dx*365+z,cy+dy*365+z);x.stroke();
   }
  }
  x.restore();
  function line(color,width,points){x.beginPath();x.moveTo(...points[0]);for(const p of points.slice(1))x.lineTo(...p);x.strokeStyle=color;x.lineWidth=width;x.stroke();}
  for(const side of [-1,1])for(let row=0;row<8;row++){
   const xx=cx+side*213,yy=56+row*56,p=[];
   for(let i=0;i<=26;i++){const a=i/26*PI*2.15,r=24-i*.70;p.push([xx+side*(Math.cos(a)*r),yy+Math.sin(a)*r]);}
   line('rgba(40,34,26,.59)',2.8,p.map(([a,b])=>[a+1.6,b+1.0]));line('rgba(168,147,114,.37)',1.8,p);
  }
  x.fillStyle='#62584b';x.beginPath();x.ellipse(cx,cy,34,37,0,0,2*PI);x.fill();
  x.lineWidth=1.5;x.strokeStyle='rgba(165,141,108,.57)';x.stroke();
  if(type==='chapaCruz'){
   line('#40382f',7,[[cx+1,cy-24],[cx+1,cy+25]]);line('#40382f',7,[[cx-16,cy-7],[cx+16,cy-7]]);
   line('#9a815f',2.2,[[cx-1,cy-25],[cx-1,cy+24]]);line('#9a815f',2.2,[[cx-17,cy-9],[cx+15,cy-9]]);
  }else{
   const dove=[[cx-27,cy-11],[cx-13,cy-9],[cx-24,cy-23],[cx-11,cy-19],[cx+0,cy-7],[cx+10,cy-23],[cx+23,cy-24],[cx+21,cy-10],[cx+12,cy-1],[cx+15,cy+10],[cx+8,cy+20],[cx+5,cy+9],[cx-8,cy+13],[cx-17,cy+22],[cx-16,cy+9],[cx-3,cy+6],[cx-4,cy+1],[cx-17,cy+3]];
   line('rgba(35,29,25,.75)',5,dove.map(([a,b])=>[a+1.0,b+1.0]));line('#a0876b',2.0,[...dove,dove[0]]);
  }
  for(let row=0;row<42;row++)for(let col=-1;col<37;col++){
   const k=row*111+col*13,xx=(col+(row%2)*.5)*14,yy=514+row*12;
   x.beginPath();x.moveTo(xx,yy+7);x.quadraticCurveTo(xx+5,yy+1+noise(k)*4,xx+12,yy+5);
   x.strokeStyle='rgba(26,26,23,'+(.055+noise(k+3)*.10)+')';x.lineWidth=1.25;x.stroke();
   x.beginPath();x.moveTo(xx+1,yy+8);x.quadraticCurveTo(xx+5,yy+3+noise(k)*4,xx+12,yy+6);
   x.strokeStyle='rgba(180,164,137,'+(.10+noise(k+8)*.04)+')';x.lineWidth=1.15;x.stroke();
  }
  for(const [xx,yy,ww,hh] of [[51,533,410,463],[13,13,486,998]]){
   x.strokeStyle='#343332';x.lineWidth=2.5;x.strokeRect(xx,yy,ww,hh);
   x.strokeStyle='rgba(137,124,102,.72)';x.lineWidth=1.3;x.strokeRect(xx+3,yy+2,ww-6,hh-4);
  }
  for(let i=0;i<5300;i++){const k=i*11+23;x.fillStyle=i%2?'rgba(40,38,34,.10)':'rgba(208,183,148,.105)';x.fillRect(noise(k)*w,noise(k+16)*h,1.3,.86);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 }
x.fillStyle=type==='glaze'?'#e0e6ec':type==='marble'?'#efeee7':'#dfdbcf';x.fillRect(0,0,256,256);if(type==='marble'){for(let j=0;j<28;j++){x.beginPath();x.moveTo(-20,j*12);for(let i=0;i<=16;i++)x.lineTo(i*18,j*12+Math.sin(i*.6+j)*8+noise(i+j*39)*5);x.strokeStyle='rgba(86,86,83,'+(.025+noise(j)*.065)+')';x.lineWidth=.5+noise(j+40);x.stroke();}}else if(type==='wood'){for(let i=0;i<85;i++){x.fillStyle='rgba(49,34,20,'+(.07+noise(i)*.23)+')';x.fillRect(i*3,0,.5+noise(i+12)*1.1,256);}}else if(type==='tiles'||type==='brick'){for(let row=0;row<16;row++)for(let j=-1;j<20;j++){const xx=j*26+(row%2?13:0),yy=row*16;x.fillStyle='rgba(67,39,24,'+(.04+noise(row*73+j)*.21)+')';x.fillRect(xx+.6,yy+.6,24.8,14.8);x.fillStyle='rgba(240,224,202,.38)';x.fillRect(xx,yy,26,1);x.fillRect(xx,yy,1,16);}}for(let i=0;i<6800;i++){const n=noise(i+9);x.fillStyle=(i%2?'rgba(49,42,30,':'rgba(255,249,231,')+(.045+n*.15)+')';x.fillRect(noise(i)*256,noise(i+411)*256,type==='stone'?1.7:.8,type==='paving'?1.5:.8);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
class Batch{
 constructor(){this.parts=new Map();this.cube=new THREE.BoxGeometry(1,1,1).toNonIndexed();}
 key(component,period,kind){return[component,period,kind].join('|');}
 geom(key,geo,m=ID,tint=1){const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();let a=this.parts.get(key);if(!a){a={p:[],n:[],u:[],c:[]};this.parts.set(key,a);}const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m),kind=key.split('|')[2];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();a.p.push(v.x,v.y,v.z);a.n.push(nv.x,nv.y,nv.z);const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z),scale=kind==='brick'?1.6:kind==='paving'?2.0:kind==='wood'||kind==='deck'?2.8:3.1;a.u.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale,(ay>ax&&ay>az?v.z:v.y)/scale);a.c.push(tint,tint,tint);}if(g!==geo)g.dispose();}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;this.geom(k,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(k,p,tint=1){if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geom(k,g,ID,tint);g.dispose();}
 cylinder(k,x,y,z,rt,rb,h,n=16,tint=1){const g=new THREE.CylinderGeometry(rt,rb,h,n);this.geom(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 beam(k,a,c,r=.035,tint=1,n=8){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...c),v=vb.clone().sub(va);if(v.length()<.001)return;const g=new THREE.CylinderGeometry(r,r,v.length(),n),m=new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1));this.geom(k,g,m,tint);g.dispose();}
 finish(group,resources,textures){for(const[key,a]of this.parts){const[component,period,kind]=key.split('|'),def=DEFS[kind],mat=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map:def.map?textures[def.map]:null,vertexColors:true,side:THREE.DoubleSide,transparent:!!def.opacity,opacity:def.opacity??1,depthWrite:!def.opacity});if(def.map&&kind!=='paving'){mat.bumpMap=textures[def.map];mat.bumpScale=kind==='ashlar'?.045:kind==='stone'||kind==='rubble'?.028:.012;}const g=new THREE.BufferGeometry();for(const[n,arr,size]of[['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(arr,size));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,mat);mesh.name='Sangre · '+component+' · '+kind;mesh.castShadow=kind!=='glass';mesh.receiveShadow=true;mesh.userData={sangreFabric:true,component,period,materialKind:kind,baseColor:mat.color.clone(),baseMap:mat.map,baseBumpMap:mat.bumpMap};group.add(mesh);resources.materials.push(mat);resources.geometries.push(g);}this.cube.dispose();}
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
function cypress(b,K,x,y,z,h,seed){b.cylinder(K('bark'),x,y+h*.35,z,.055,.12,h*.7,10);for(let i=0;i<9;i++){const r=(i<3?.48+i*.06:.66-(i-3)*.075);ellipsoid(b,K(i%3?'leaf':'leafLight'),[x+(noise(seed+i)-.5)*.14,y+h*(.22+i*.085),z+(noise(seed+31+i)-.5)*.12],[r,h*.12,r*.84],seed+i);}}

const XZ=(x,z)=>({x,z});
function subFrame(f,u,v,rotation=0){const p=f.world(u,v);return frame(p.x,p.z,f.yaw+rotation);}
function rectPoly(f,x,z,w,d){return[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].map(p=>f.world(...p));}
function ellipse(w,h,cy=0,n=48){return Array.from({length:n},(_,i)=>[Math.cos(i*2*PI/n)*w/2,cy+Math.sin(i*2*PI/n)*h/2]);}
function torus(b,k,f,u,y,v,r,t=.045,rx=1,ry=1,orientation='vertical',arc=PI*2){const g=new THREE.TorusGeometry(r,t,6,Math.max(20,Math.ceil(r*28)),arc);if(orientation==='horizontal')g.rotateX(PI/2);const m=new THREE.Matrix4().compose(new THREE.Vector3(...f.p(u,y,v)),new THREE.Quaternion().setFromAxisAngle(UP,f.yaw),new THREE.Vector3(rx,ry,1));b.geom(k,g,m);g.dispose();}
function profileBeam(b,k,f,points,z,r=.06){for(let i=0;i<points.length-1;i++)b.beam(k,f.p(points[i][0],points[i][1],z),f.p(points[i+1][0],points[i+1][1],z),r,1,6);}
function rosette(b,K,f,u,y,v,r=.17,orientation='vertical',seed=0){const center=f.p(u,y,v),g=new THREE.SphereGeometry(r*.32,8,5);b.geom(K('gold'),g,new THREE.Matrix4().makeTranslation(...center));g.dispose();for(let i=0;i<8;i++){const a=i*PI/4,p=orientation==='horizontal'?f.p(u+Math.cos(a)*r*.63,y,v+Math.sin(a)*r*.63):f.p(u+Math.cos(a)*r*.63,y+Math.sin(a)*r*.63,v);ellipsoid(b,K('gold'),p,orientation==='horizontal'?[r*.28,r*.11,r*.41]:[r*.30,r*.39,r*.14],seed+i,0);}}
// Keep the restored plaster palette distinct in the fluted shafts, mouldings and foliate relief.
function pilaster(b,K,f,u,y,v,w,h){f.box(b,K('grey'),u,y+h/2,v,w,h,.25);f.box(b,K('darkmarble'),u,y+.62,v-.04,w+.12,1.24,.32);for(let j=-3;j<=3;j++)f.box(b,K('plasterGeom'),u+j*w/.95/9,y+1.38+(h-1.95)/2,v-.15,.045,h-1.95,.055);for(const[yy,ww,hh,dd]of[[.08,w+.30,.16,.38],[1.24,w+.17,.13,.36],[h-.46,w+.15,.10,.37],[h-.13,w+.37,.20,.46],[h+.03,w+.45,.14,.52]])f.box(b,K('plasterGeom'),u,y+yy,v-.05,ww,hh,dd);for(const side of[-1,1])torus(b,K('plasterRelief'),f,u+side*w*.40,y+h-.32,v-.24,.14,.045,.8,1);for(let j=-2;j<=2;j++){const p=f.p(u+j*w/5,y+h-.36,v-.24);ellipsoid(b,K('plasterRelief'),p,[.07,.16,.05],80+j,0);}}
function barrel(b,K,f,y,w,len,{lunets=[],thickness=.17,kind='plaster'}={}){const radius=w/2,rows=30,cols=Math.ceil(len/.22),p=[];for(let iz=0;iz<cols;iz++){const z0=-len/2+iz*len/cols,z1=z0+len/cols,zm=(z0+z1)/2;for(let j=0;j<rows;j++){const a=j*PI/rows,c=(j+1)*PI/rows,mid=(a+c)/2,x=radius*Math.cos(mid);if(lunets.some(v=>Math.abs(zm-v)<1.12&&Math.abs(x)>radius-1.08+Math.pow((zm-v)/1.12,2)*.88))continue;const at=(a,z,r=radius)=>f.p(Math.cos(a)*r,y+Math.sin(a)*r,z);quad(p,at(a,z0),at(c,z0),at(c,z1),at(a,z1));quad(p,at(c,z0,radius+thickness),at(a,z0,radius+thickness),at(a,z1,radius+thickness),at(c,z1,radius+thickness));}}b.raw(K(kind),p);for(const z of lunets){for(const side of[-1,1]){const lf=subFrame(f,side*(radius-.7),z,PI/2),pp=[];for(let j=0;j<16;j++){const a=j*PI/16,c=(j+1)*PI/16;quad(pp,lf.p(Math.cos(a)*1.12,y+.08+Math.sin(a)*1.55,-.70),lf.p(Math.cos(c)*1.12,y+.08+Math.sin(c)*1.55,-.70),lf.p(Math.cos(c)*.12,y+2.55,.70),lf.p(Math.cos(a)*.12,y+2.55,.70));}b.raw(K(kind),pp);}}}
// A single sewn surface represents the union of the longitudinal barrel and
// the four transverse lunettes. Surfaces meet where their heights agree:
// no checkerboard cutout, overlapping cone or opening through the vault.
function naveBarrel(b,K,f,spring,R,length,centers){
 const halfWidth=1.12,rise=2.15,rows=52,depth=.17;
 // Explicitly include the edges and axes of each lunette in the depth grid.
 const cuts=[-length/2,...centers.flatMap(z=>[z-halfWidth,z,z+halfWidth]),length/2].sort((a,b)=>a-b);
 const zs=[cuts[0]];
 for(let k=1;k<cuts.length;k++){
  const a=cuts[k-1],len=cuts[k]-a,n=Math.ceil(len/.116);
  for(let i=1;i<=n;i++)zs.push(a+len*i/n);
 }
 const pos=[],ix=[];
 for(const upper of[false,true]){
  const off=pos.length/3,rr=R+(upper?depth:0);
  for(const z of zs)for(let j=0;j<=rows;j++){
   const a=j*PI/rows,x=rr*Math.cos(a),normal=rr*Math.sin(a);
   let cut=0;
   for(const c of centers){const k=(z-c)/halfWidth;if(Math.abs(k)<1)cut=Math.max(cut,rise*Math.sqrt(Math.max(0,1-k*k)));}
   // Rise and reveal are interpreted from the elevations, not measured profiles.
   const y=spring+Math.max(normal,cut+(upper&&cut>0?depth:0));
   pos.push(...f.p(x,y,z));
  }
  for(let iz=0;iz+1<zs.length;iz++)for(let j=0;j<rows;j++){
   const a=off+iz*(rows+1)+j,c=a+rows+1;
   if(!upper)ix.push(a,c,a+1,a+1,c,c+1);
   else ix.push(a,a+1,c,a+1,c+1,c);
  }
 }
 // The soffit and the outer skin keep independent normals; the perimeter
 // remains behind the masonry already present on both sides.
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setIndex(ix);g.computeVertexNormals();b.geom(K('plaster'),g);g.dispose();
}
function roof(b,K,f,w,len,eave,rise,{skipCircle=null}={}){const rows=Math.ceil(len/.58),cols=Math.ceil(w/.25),p=[];for(const side of[-1,1]){quad(p,f.p(side*w/2,eave,-len/2),f.p(0,eave+rise,-len/2),f.p(0,eave+rise,len/2),f.p(side*w/2,eave,len/2));for(let row=0;row<rows;row++)for(let j=0;j<cols/2;j++){const x=side*(j+.5)*w/cols,z=-len/2+(row+.5)*len/rows;if(skipCircle&&Math.hypot(x-skipCircle.x,z-skipCircle.z)<skipCircle.r)continue;const y=eave+rise*(1-Math.abs(x)/(w/2)),q=[];for(let a=0;a<4;a++){const t0=a*PI/4,t1=(a+1)*PI/4,r=.112,z0=z-len/rows/2,z1=z+len/rows/2;quad(q,f.p(x+Math.cos(t0)*r,y+Math.sin(t0)*r,z0),f.p(x+Math.cos(t1)*r,y+Math.sin(t1)*r,z0),f.p(x+Math.cos(t1)*r,y+Math.sin(t1)*r,z1),f.p(x+Math.cos(t0)*r,y+Math.sin(t0)*r,z1));}b.raw(K('tiles'),q,.78+noise(j*73+row)*.36);}}if(!skipCircle)b.raw(K('tiles'),p);for(const side of[-1,1]){f.box(b,K('brick'),side*(w/2+.02),eave-.12,0,.24,.22,len+.16);const p=[];p.push(...f.p(-w/2,eave,side*len/2),...f.p(w/2,eave,side*len/2),...f.p(0,eave+rise,side*len/2));b.raw(K('lime'),p);}for(let z=-len/2;z<len/2;z+=.44)b.beam(K('tiles'),f.p(0,eave+rise+.12,z),f.p(0,eave+rise+.12,Math.min(len/2,z+.46)),.14,.94,8);}
function dome(b,K,f,y,r,h,{inside=false,octagonal=false}={}){const cols=inside?72:96,rows=inside?25:28,p=[];function at(t,a,inflate=0){const rad=Math.cos(t)*r*(octagonal?Math.cos(PI/8)/Math.cos(((a+PI/8)%(PI/4))-PI/8):1),yy=Math.sin(t)*h;return f.p(Math.cos(a)*(rad+inflate),y+yy,Math.sin(a)*(rad+inflate));}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=i*2*PI/cols,c=(i+1)*2*PI/cols,t0=j*PI/2/rows,t1=(j+1)*PI/2/rows;quad(p,at(t0,a),at(t0,c),at(t1,c),at(t1,a));if(!inside&&j<rows-1){const seam=[];quad(seam,at(t0,a,.014),at(t0,a+.008,.014),at(t1,a+.008,.014),at(t1,a,.014));b.raw(K('blue'),seam,.68+noise(j*113+i)*.24);if(i%2===0){const edge=[];quad(edge,at(t0,a,.022),at(t0,c,.022),at(t0+.004,c,.022),at(t0+.004,a,.022));b.raw(K('blue'),edge,.58);}}}b.raw(K(inside?'plaster':'blue'),p);}
function sail(b,K,f,y,w,d,rise){const p=[],n=14;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const at=(i,j)=>{const x=-w/2+i*w/n,z=-d/2+j*d/n;return f.p(x,y+rise*Math.sqrt(Math.max(0,1-(x/(w*.71))**2-(z/(d*.71))**2)),z);};quad(p,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));}b.raw(K('plaster'),p);}
function roundedSteps(f,cx,front,back,w,r){const p=[[cx-w/2,back],[cx+w/2,back],[cx+w/2,front+r]];for(let i=1;i<=12;i++){const a=-i*PI/2/12;p.push([cx+w/2-r+Math.cos(a)*r,front+r+Math.sin(a)*r]);}p.push([cx-w/2+r,front]);for(let i=1;i<=12;i++){const a=-PI/2-i*PI/2/12;p.push([cx-w/2+r+Math.cos(a)*r,front+r+Math.sin(a)*r]);}return p.map(([u,v])=>f.world(u,v));}
function rodenoLayout(i){
 const width=7.6-i*.40,front=-11.45+i*.33,back=-8.72,r=Math.max(.38,1.13-i*.10),left=-width/2;
 const poly=roundedSteps(frame(0,0),0,front,back,width,r),dists=[0];
 for(let k=0;k<poly.length;k++){const a=poly[k],b=poly[(k+1)%poly.length];dists.push(dists[k]+Math.hypot(b.x-a.x,b.z-a.z));}
 const length=dists.at(-1),at=t=>{
  const q=Math.max(0,Math.min(length,t));let k=0;
  while(k<poly.length-1&&q>dists[k+1])k++;
  const a=poly[k],b=poly[(k+1)%poly.length],j=(q-dists[k])/Math.max(1e-8,dists[k+1]-dists[k]);
  return{x:a.x+j*(b.x-a.x),z:a.z+j*(b.z-a.z)};
 };
 const normal=t=>{const a=at(t-.034),b=at(t+.034),du=b.x-a.x,dv=b.z-a.z,len=Math.hypot(du,dv)||1;return{x:dv/len,z:-du/len};};
 return {width,front,back,depth:back-front,left,length,poly,dists,at,normal};
}
function rodenoStones(L,i){
 const result=[],gap=.018;
 let run=L.dists[1],j=0; // the rear edge is hidden under the next tread
 while(run<L.length-.02){
  const next=Math.min(L.length,run+.56+noise(i*163+j*19+2)*.49);
  if(next-run>gap*2)result.push([run+gap/2,next-gap/2,j]);
  run=next;j++;
 }
 return result;
}
function rodenoStep(batch,key,poly,top,f,cx,i){
 const L=rodenoLayout(i), prev=batch.parts.get(key)?.p.length/3||0;
 slab(batch,key,poly,top,.20,.975+noise(i)*.055);
 const a=batch.parts.get(key),N=a.p.length/3,n=poly.length,firstSide=N-n*6,y0=i*256;
 const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
 for(let j=prev;j<N;j++){
  const dx=a.p[j*3]-f.x,dz=a.p[j*3+2]-f.z,y=a.p[j*3+1],u=dx*c-dz*s-cx,v=dx*s+dz*c;
  let sx,sy;
  if(j<firstSide){
   sx=10+(u-L.left)/L.width*(1536-20);sy=y0+8+(v-L.front)/L.depth*166;
  }else{
   const edge=Math.floor((j-firstSide)/6),a=L.poly[edge],b=L.poly[(edge+1)%n],du=b.x-a.x,dv=b.z-a.z;
   const t=Math.max(0,Math.min(1,((u-a.x)*du+(v-a.z)*dv)/Math.max(1e-8,du*du+dv*dv)));
   const run=L.dists[edge]+t*(L.dists[edge+1]-L.dists[edge]);
   sx=10+run/L.length*(1536-20);sy=y0+183+(top-y)/.20*64;
  }
  a.u[j*2]=sx/1536;a.u[j*2+1]=1-sy/2048;
 }
}
function framedPainting(b,K,f,u,y,v,w,h){f.box(b,K('shadow'),u,y+h/2,v,w+.12,h+.12,.06);f.box(b,K('painting'),u,y+h/2,v-.05,w,h,.045);for(const s of[-1,1])f.box(b,K('gold'),u+s*(w/2+.025),y+h/2,v-.09,.055,h+.15,.075);for(const yy of[0,h])f.box(b,K('gold'),u,y+yy,v-.09,w+.16,.065,.075);}
function curtain(b,K,f,u,y,v,w,h,kind='purple'){const p=[],n=Math.ceil(w/.09);for(let j=0;j<n;j++){const x0=u-w/2+j*w/n,x1=x0+w/n,at=(x,yy)=>f.p(x,yy,v+Math.cos((x-u)*PI*10)*.045);quad(p,at(x0,y),at(x1,y),at(x1,y+h),at(x0,y+h));}b.raw(K(kind),p);for(const yy of[y,y+h])b.beam(K('gold'),f.p(u-w/2,yy,v),f.p(u+w/2,yy,v),.025,1,6);}
function floralPanel(b,K,f,u,y,v,w,h){
 for(const side of[-1,1])f.box(b,K('gold'),u+side*w/2,y+h/2,v,.035,h+.05,.045);for(const yy of[y,y+h])f.box(b,K('gold'),u,yy,v,w+.05,.035,.045);
 b.beam(K('gold'),f.p(u,y+.13,v-.015),f.p(u,y+h-.13,v-.015),.018,1,6);
 for(let j=0;j<3;j++){const yy=y+.19+j*(h-.35)/2;for(const side of[-1,1]){const pts=[];for(let i=0;i<=20;i++){const a=i/20*PI*1.8,r=w*.17*(1-i/28);pts.push([u+side*(w*.18+Math.cos(a)*r),yy+Math.sin(a)*r]);}profileBeam(b,K('gold'),f,pts,v-.025,.016);ellipsoid(b,K('gold'),f.p(u+side*w*.20,yy+.10,v-.035),[w*.095,.068,.026],j+90,0);}}
}
function ecceFigure(b,K,f,u,y,v){
 const at=(x,yy,z)=>f.p(u+x,y+yy,v+z);
 // A standing, restrained pose and draped cloth, without copied facial detail.
 ellipsoid(b,K('sculpture'),at(0,1.50,0),[.265,.385,.145],611,2);ellipsoid(b,K('sculpture'),at(0,1.105,.01),[.225,.235,.15],612,1);
 b.beam(K('sculpture'),at(0,1.80,0),at(-.014,1.94,-.01),.080,1,12);
 ellipsoid(b,K('sculpture'),at(-.018,2.06,-.018),[.152,.214,.138],613,2);
 ellipsoid(b,K('hair'),at(-.018,2.10,.065),[.175,.212,.115],614,2);
 for(const side of[-1,1]){for(let j=0;j<3;j++)ellipsoid(b,K('hair'),at(-.018+side*(.147-.012*j),2.13-j*.095,.012),[.046,.092,.053],615+j+side,1);ellipsoid(b,K('sculpture'),at(side*.143,2.045,-.025),[.030,.052,.035],620+side,0);}
 ellipsoid(b,K('sculpture'),at(-.018,2.068,-.157),[.032,.053,.048],622,1);ellipsoid(b,K('hair'),at(-.018,1.946,-.119),[.093,.073,.043],623,1);
 torus(b,K('bronze'),f,u-.018,y+2.18,v-.01,.158,.014,1,1,'horizontal');
 for(const side of[-1,1]){const shoulder=at(side*.235,1.75,-.012),elbow=at(side*.31,1.405,-.08),wrist=at(-side*.075,1.315,-.237);b.beam(K('sculpture'),shoulder,elbow,.071,1,12);b.beam(K('sculpture'),elbow,wrist,.055,1,12);ellipsoid(b,K('sculpture'),wrist,[.049,.070,.041],625+side,1);b.beam(K('sculpture'),at(side*.112,1.04,.018),at(side*.12,.58,-.01),.077,1,10);b.beam(K('sculpture'),at(side*.12,.58,-.01),at(side*.11,.16,-.02),.056,1,10);ellipsoid(b,K('sculpture'),at(side*.105,.095,-.10),[.081,.059,.165],628+side,1);}
 const cloth=[],rows=16,cols=48;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const point=(j,i)=>{const t=j/rows,a=i*2*PI/cols,r=(.345-.10*t)+Math.sin(a*9+t*.65)*(.022+.010*(1-t));return at(Math.cos(a)*r,.18+t*1.08+.025*Math.sin(a*4)*(1-t),Math.sin(a)*r*.65+.025);};quad(cloth,point(j,i),point(j,i+1),point(j+1,i+1),point(j+1,i));}b.raw(K('purple'),cloth);
 const mantle=[];quad(mantle,at(-.25,1.78,.06),at(-.27,1.04,.10),at(.28,1.09,.13),at(.24,1.70,.12));b.raw(K('purple'),mantle);
 for(const side of[-1,1])b.beam(K('bronze'),at(side*.09,1.31,-.29),at(side*.02,1.37,-.29),.014,1,6);
}

/** Registered footprints, documentary drawing and a reversible architectural section. */
export function createSangre({record,project=projectDefault,heightAt,visitData={},contextData={}}){
 const group=new THREE.Group();group.name='Ermita de la Sangre · plaza, nave y cúpula';
 const resources={materials:[],geometries:[],textures:[]},textures=Object.fromEntries(['plaster','stone','brick','tiles','glaze','paving','marble','wood','chapaCruz','chapaPaloma','rodenoEscalera','presbBrown'].map(id=>[id,texture(id)]));resources.textures.push(...Object.values(textures));
 const base=65.28,yaw=1.23,anchor=project(...(record?.coordinate||record?.coordinates||[-.27730776,39.67818601])),f=frame(anchor.x,anchor.z,yaw),cx=1.72,cz=2.85,front=-8.57,back=13.02,naveRadius=3.91,spring=base+7.02,domeBase=base+12.78;
 const ground=(x,z)=>Number.isFinite(heightAt?.(x,z))?heightAt(x,z):64.5;
 const mainPoly=clean(record?.footprint||[[-.2773708,39.6782821],[-.2771283,39.678224],[-.2771895,39.6780864],[-.277418,39.6781721]],project);
 const parts=(contextData.coreBuildings||[]).map(p=>({...p,poly:clean(p.coordinates,project)})),part=n=>parts.find(p=>p.id.includes('part'+n+'-'));
 const b=new Batch(),rb=new Batch(),vb=new Batch(),db=new Batch(),cutb=new Batch(),mb=new Batch();
 const key=(batch,component,period='architecture')=>kind=>batch.key(component,period,kind),K=(c,p)=>key(b,c,p),R=(c,p)=>key(rb,c,p),V=(c,p)=>key(vb,c,p),D=(c,p)=>key(db,c,p),C=(c,p)=>key(cutb,c,p),M=(c,p)=>key(mb,c,p);
 const floor=base+.025,presbyteryY=base+1.26,annexFloor=base+1.72,museumFloor=base+4.86;
 slab(b,K('suelo')('marble'),mainPoly,floor,.22);for(let v=front+.6;v<7.8;v+=.62){for(let u=-4.25;u<8.3;u+=.62){const inMain=u>-2.1&&u<5.6||v<-.9&&u>-4.45&&u<8.1||v>-.8&&v<7.4&&u>-5.1&&u<8.6;if(!inMain)continue;f.box(b,K('suelo')('marble'),u,base+.04,v,.608,.025,.608,0,.94+noise(u*27+v*7)*.11);}}
 f.box(b,K('suelo')('redstone'),cx,base+.06,-.48,1.00,.035,15.2);f.box(b,K('suelo')('redstone'),cx,base+.06,2.85,13.5,.035,.88);
 // The complete exterior wall follows the registered outline. Its front is a
 // separate shape with real door/window apertures and the documented curved crown.
 const local=p=>{const dx=p.x-anchor.x,dz=p.z-anchor.z;return{u:dx*Math.cos(yaw)-dz*Math.sin(yaw),v:dx*Math.sin(yaw)+dz*Math.cos(yaw)};};
 for(let i=0;i<mainPoly.length;i++){const a=mainPoly[i],c=mainPoly[(i+1)%mainPoly.length],la=local(a),lc=local(c);if(la.v<front+.4&&lc.v<front+.4)continue;const v=(la.v+lc.v)/2,top=base+(v<-.9?8.18:10.63),bottom=Math.min(base-.25,ground(a.x,a.z)-.1,ground(c.x,c.z)-.1),passage=la.u< -5.1&&la.u> -5.8&&lc.u< -5.1&&lc.u> -5.8&&Math.min(la.v,lc.v)<4.68&&Math.max(la.v,lc.v)>4.68;
  if(passage){const ef=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z),door=f.world(-5.47,4.68),du=(door.x-ef.x)*Math.cos(ef.yaw)-(door.z-ef.z)*Math.sin(ef.yaw);shape(b,K('muros')('lime'),rect(len,top-bottom),ef,bottom,0,.40,[arch(1.14,2.50,.57).map(([u,y])=>[u+du,y+base-bottom])]);for(const[start,end]of[[-len/2,du-.57],[du+.57,len/2]])if(end>start)ef.box(b,K('zocalo')('stone'),(start+end)/2,base+.365,0,end-start,.93,.44);
  }else{wall(b,K('muros')('lime'),a,c,bottom,top,.40);wall(b,K('zocalo')('stone'),a,c,base-.10,base+.83,.44);}
 }
 // Façade contour sampled from the municipal front elevation photograph.
 const half=[[-6.48,0],[-6.48,8.15],[-6.14,8.15],[-5.78,8.24],[-5.48,8.48],[-5.28,8.82],[-5.13,9.35],[-4.72,9.35],[-4.62,9.92],[-4.33,10.47],[-3.92,10.93],[-3.48,11.31],[-3.03,11.62],[-2.70,12.02],[-2.30,12.02],[-1.76,12.12],[-1.20,12.32],[-.74,12.65],[-.48,13.03],[0,13.05]],profile=[...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x+cx,y]);
 const portalW=3.65,portalH=4.82,doorHole=rect(portalW,portalH,cx,0),windowHole=rect(1.47,1.88,cx,9.02);
 shape(b,K('fachada','exterior')('lime'),profile,f,base,front,.44,[doorHole,windowHole]);
 for(const side of[-1,1]){for(let j=0;j<18;j++)f.box(b,K('sillares','exterior')('stone'),cx+side*(6.43-(j%2)*.14),base+.22+j*.45,front-.255,.45+(j%2)*.28,.38,.18,0,.86+noise(j+side)*.16);f.box(b,K('zocalo','exterior')('stone'),cx+side*4.17,base+.39,front-.25,4.63,.78,.17);}
 const border=profile.slice(1,-1).filter(([u,y])=>y>7);profileBeam(b,K('cornisa','exterior')('brick'),f,border.map(([u,y])=>[u,base+y+.06]),front-.02,.087);
 profileBeam(b,K('cornisa','exterior')('trim'),f,border.map(([u,y])=>[u,base+y-.06]),front-.07,.044);
 // Seven 1915 red-stone steps, curved at the two forward corners.
 const steps=[];for(let i=0;i<7;i++){const w=7.6-i*.40,v=-11.45+i*.33,top=base-1.26+(i+1)*.18,poly=roundedSteps(f,cx,v,-8.72,w,Math.max(.38,1.13-i*.10));rodenoStep(b,K('escalinata','exterior')('rodenoEscalera'),poly,top,f,cx,i);steps.push({index:i+1,top,polygon:poly});}
 slab(b,K('umbral','exterior')('redstone'),rectPoly(f,cx,-8.70,4.82,.40),base,.22);
 // Cut stone portal: two plain shafts and alternated engaged ashlar joints.
 for(const side of[-1,1]){const x=cx+side*(portalW/2+.37);f.box(b,K('portada','exterior')('stone'),x,base+2.33,front-.38,.54,4.66,.36);f.box(b,K('portada','exterior')('trim'),x,base+.24,front-.41,.76,.48,.43);for(const yy of[1.12,4.69])f.box(b,K('portada','exterior')('trim'),x,base+yy,front-.45,.81,.18,.52);for(let j=0;j<11;j++)f.box(b,K('portada','exterior')('stone'),x+side*.28,base+.22+j*.42,front-.25,j%2?.91:.65,.19,.19,0,.83+noise(j*9)*.17);}
 for(const[y,w,h,d]of[[4.91,4.98,.28,.52],[5.17,5.36,.16,.66],[5.30,5.62,.12,.75]])f.box(b,K('portada','exterior')('stone'),cx,base+y,front-.40,w,h,d);
 for(const side of[-1,1]){const p=f.p(cx+side*2.39,base+5.69,front-.39);b.cylinder(K('pinaculos','exterior')('stone'),...p,.045,.14,.62,4);f.box(b,K('pinaculos','exterior')('trim'),cx+side*2.39,base+5.42,front-.39,.37,.12,.39);const q=f.p(cx+side*6.36,base+8.62,front-.01);b.cylinder(K('pinaculos','exterior')('stone'),...q,.01,.19,.80,4);f.box(b,K('pinaculos','exterior')('trim'),cx+side*6.36,base+8.24,front,.43,.12,.44);}
 // Preserve both closed structural leaves and add the documented cladding
 // on the face visible from Sang Nova. Upper radial panels are not door bars.
 for(const side of[-1,1]){
  const x=cx+side*portalW/4,w=portalW/2-.018,h=portalH-.03;
  const leaf=K('puerta','exterior'),kk=side>0?'chapaCruz':'chapaPaloma';
  f.box(b,leaf('bronze'),x,base+portalH/2,front+.07,w,h,.11);
  const a=x-w/2,D=x+w/2,y=base+.015,Y=base+portalH-.015,z=front+.011,skin=[];
  quad(skin,f.p(a,y,z),f.p(D,y,z),f.p(D,Y,z),f.p(a,Y,z));
  b.raw(leaf(kk),skin);
  // Two rectangular openings inset into the small low wicket panels.
  const tw=.51,th=.245,wy=base+1.53;
  f.box(b,leaf('huecoVentanaHoja'),x,wy,front+.004,tw,th,.014);
  for(const o of[-1,1]){
   f.box(b,leaf('marcoVentanaHoja'),x+o*tw/2,wy,front-.009,.021,th+.021,.018);
   f.box(b,leaf('marcoVentanaHoja'),x,wy+o*th/2,front-.009,tw+.018,.021,.018);
  }
 }
 // Brick edicule, oval niche, double broken pediment and Ecce Homo bust.
 shape(b,K('edicula','exterior')('brick'),rect(2.83,2.28,cx,5.35),f,base,front-.36,.38,[ellipse(1.05,1.61,6.42).map(([x,y])=>[x+cx,y])]);
 shape(b,K('edicula','exterior')('lime'),ellipse(1.06,1.62,6.42).map(([x,y])=>[x+cx,y]),f,base,front-.13,.05);
 torus(b,K('edicula','exterior')('trim'),f,cx,base+6.42,front-.59,.50,.065,1,1.55);
 for(const side of[-1,1]){f.box(b,K('edicula','exterior')('brick'),cx+side*1.19,base+6.46,front-.61,.28,2.18,.27);for(let j=0;j<14;j++)f.box(b,K('edicula','exterior')('brick'),cx+side*1.19,base+5.46+j*.145,front-.76,.33,.04,.06);for(const yy of[5.46,7.49])f.box(b,K('edicula','exterior')('trim'),cx+side*1.19,base+yy,front-.64,.48,.15,.36);b.beam(K('edicula','exterior')('brick'),f.p(cx+side*1.61,base+7.68,front-.36),f.p(cx+side*.60,base+8.12,front-.36),.12,1,6);torus(b,K('edicula','exterior')('brick'),f,cx+side*1.47,base+5.73,front-.42,.18,.08);}
 f.box(b,K('edicula','exterior')('brick'),cx,base+7.62,front-.40,3.35,.20,.71);
 ellipsoid(b,K('eccehomo','art')('trim'),f.p(cx,base+6.44,front-.52),[.16,.23,.13],2,1);ellipsoid(b,K('eccehomo','art')('trim'),f.p(cx,base+6.08,front-.52),[.29,.33,.14],3,1);for(const side of[-1,1])b.beam(K('eccehomo','art')('trim'),f.p(cx+side*.24,base+6.18,front-.53),f.p(cx+side*.10,base+5.98,front-.67),.068,1,7);
 // Rectangular stained window, curved brick hood, and the small 1950 bell.
 window(b,K('ventanal','exterior'),f,cx,base+9.02,front-.26,1.47,1.88,{bars:true});f.box(b,K('ventanal','exterior')('trim'),cx,base+10.02,front-.22,1.73,2.15,.06);window(b,K('ventanal','exterior'),f,cx,base+9.02,front-.29,1.47,1.88,{bars:true});
 const hood=[];for(let i=0;i<=20;i++){const u=-1.16+i*2.32/20;hood.push([cx+u,base+11.04+.25*(1-(u/1.16)**2)]);}profileBeam(b,K('ventanal','exterior')('brick'),f,hood,front-.29,.12);
 const bellF=subFrame(f,cx,front),bellBottom=base+12.52,B=K('espadana','exterior'),Bell=K('campana','exterior');
 // A single visible bell. The catalogue's second bell, Avisadoret, is inside
 // the temple, not in a second opening of the espadaña.
 const sill=.23,apertureW=.76,apertureH=1.45,crownRise=.38;
 const sides=[[-.85,0],[.85,0],[.85,1.85],[.67,1.98],[.62,2.14],[.52,2.31],[.40,2.42],[.39,2.18],[.35,2.00],[-.35,2.00],[-.39,2.18],[-.40,2.42],[-.52,2.31],[-.62,2.14],[-.67,1.98],[-.85,1.85]];
 shape(b,B('bellBrick'),sides,bellF,bellBottom,0,.52,[arch(apertureW,apertureH,crownRise).map(([u,y])=>[u,y+sill])]);
 ring(b,B('bellBrick'),bellF,0,bellBottom+sill,-.20,apertureW,apertureH,crownRise,.13,.20);
 for(const [y,w,h,d]of [[.03,1.88,.12,.64],[.145,1.95,.075,.69],[1.84,1.83,.085,.68],[1.96,1.93,.085,.74]])bellF.box(b,B('bellBrick'),0,bellBottom+y,-.04,w,h,d);
 for(const side of[-1,1]){
  // Stepped exposed brick corbels under the sill and projecting jamb pilasters.
  for(let i=0;i<5;i++)bellF.box(b,B('bellBrick'),side*(.56+.014*i),bellBottom-.36+i*.077,-.213-i*.011,.27+i*.049,.072,.294+i*.04,0,.91+i*.027);
  const x=side*.665;
  bellF.box(b,B('bellBrick'),x,bellBottom+ .98,-.272,.235,1.59,.186);
  for(const yy of[.22,1.75,1.81])bellF.box(b,B('bellBrick'),x,bellBottom+yy,-.299,.282,.069,.25);
 }
 // Brick sill lining conceals the underlying white façade skin.
 bellF.box(b,B('bellBrick'),0,bellBottom+.382,-.224,.757,.314,.071,0,.91);
 // Closed rear compartment with the small maintenance aperture noted in 2010.
 // Depth and opening are interpreted, not survey dimensions.
 for(const x of[-.552,.552])bellF.box(b,B('bellBrick'),x,bellBottom+.88,.40,.122,1.43,.55,0,.90);
 bellF.box(b,B('bellBrick'),0,bellBottom+1.62,.38,1.21,.161,.55,0,.92);
 shape(b,B('bellBrick'),rect(1.09,1.40,0,.23),bellF,bellBottom,.655,.111,[rect(.27,.33,0,.695)]);
 for(const [y,w,h,d]of [[2.08,.48,.12,.47],[2.34,.35,.46,.39],[2.581,.43,.075,.46]])bellF.box(b,B('bellBrick'),0,bellBottom+y,-.027,w,h,d);
 // The forged cross rests on this socket, with narrow iron braces.
 const root=bellBottom+2.60;
 for(const x of[-.16,.16])b.beam(K('cruz','exterior')('metal'),bellF.p(x,root,-.01),bellF.p(0,root+.18,-.01),.014,1,7);
 // Salvador, Roses Hermanos 1950. The bronze mouth is 28 cm across.
 const bellProfile=[[.124,0],[.140,.009],[.139,.021],[.129,.032],[.118,.052],[.106,.084],[.091,.127],[.086,.164],[.076,.181],[.054,.191],[.036,.192],[.036,.173],[.057,.172],[.069,.161],[.075,.137],[.083,.116],[.097,.071],[.108,.039],[.124,.006],[.124,0]];
 const g=new THREE.LatheGeometry(bellProfile.map(([r,y])=>new THREE.Vector2(r,y)),44);
 const bp=bellF.p(0,bellBottom+.73,.105);
 b.geom(Bell('bronze'),g,new THREE.Matrix4().makeTranslation(...bp),.97);g.dispose();
 for(const x of[-.205,.205])bellF.box(b,Bell('metal'),x,bellBottom+1.06,.105,.17,.028,.052);
 for(const [y,w,h,d]of [[.975,.235,.085,.112],[1.047,.33,.083,.15],[1.122,.29,.070,.151]])bellF.box(b,Bell('bellYoke'),0,bellBottom+y,.105,w,h,d);
 for(const x of[-.083,.083])bellF.box(b,Bell('metal'),x,bellBottom+1.032,.021,.014,.194,.024);
 b.beam(Bell('metal'),bellF.p(0,bellBottom+.80,.105),bellF.p(0,bellBottom+.704,.105),.011,1,8);
 
 const crosses=[[cx,base+15.47,front,.72],[cx,base+19.25,cz,1.12]];for(const[x,y,z,h]of crosses){f.box(x===cx&&z===cz?rb:b,(x===cx&&z===cz?R:K)('cruz','exterior')('metal'),x,y,z,.045,h,.045);f.box(x===cx&&z===cz?rb:b,(x===cx&&z===cz?R:K)('cruz','exterior')('metal'),x,y+h*.12,z,h*.52,.04,.045);}
 // Two bays of genuine chapel openings on each side of the longitudinal nave.
 const chapels=[],bayZ=[-6.35,-2.90],innerSides=[cx-naveRadius,cx+naveRadius];
 for(const side of[-1,1]){const x=cx+side*naveRadius,sf=subFrame(f,x,-4.75,side<0?-PI/2:PI/2),len=7.63,holes=bayZ.map(z=>arch(2.68,4.90,1.34).map(([u,y])=>[u+(side<0?-(z+4.75):(z+4.75)),y]));shape(b,K('capillas')('plaster'),rect(len,7.13),sf,base,0,.38,holes);for(const z of bayZ){const a=subFrame(f,x,z,PI/2);ring(b,K('arcos-capillas')('grey'),a,0,base,0,2.68,4.90,1.34,.17,.43);const chx=x+side*1.10,ch=subFrame(f,chx,z);sail(vb,V('bovedas-capillas'),ch,base+4.35,2.12,2.88,.84);chapels.push({side,center:ch.world(0,0),opening:f.p(x,base+2.45,z),normal:[Math.cos(yaw),0,-Math.sin(yaw)]});const outX=side<0?-4.56:8.23;for(const dz of[-1.65,1.65]){const mid=(x+outX)/2;f.box(b,K('contrafuertes')('plaster'),mid,base+2.65,z+dz,Math.abs(outX-x)+.25,5.3,.36);}}for(const z of[-8.26,-4.69,-1.21]){const pf=subFrame(f,x,z,side<0?-PI/2:PI/2);pilaster(b,K('pilastras'),pf,0,base,-.19,.61,6.63);}for(const yy of[6.73,6.93,7.07])f.box(b,K('cornisas')('grey'),x,base+yy,-4.70,.49,.11,7.85);}
 // Navy barrel with true intersections cut out for the transverse lunette shells.
 naveBarrel(vb,V('boveda-nave'),subFrame(f,cx,-4.75),spring,naveRadius,7.63,[-1.60,1.80]);
 for(const z of[-8.25,-4.68,-1.0])ring(vb,V('fajones')('grey'),f,cx,spring-3.91,z,7.82,7.82,3.91,.14,.22,false);
 // Opaque simulated windows, not openings. The 2001 section establishes two
 // per flank and the restoration photographs show the light grid with rocaille.
 // Model the reading of the restored ornament, not the lost precise stucco relief.
 for (const side of [-1,1]) {
  f.box(b,K('muros-altos')('plaster'),cx+side*4.13,base+8.36,-4.75,.42,2.46,7.63);
  for (const [i,z] of bayZ.entries()) {
   const wf=subFrame(f,cx+side*3.86,z,side<0?-PI/2:PI/2);
   const L=K('lunetos'),y=base+8.12,hw=.617,hh=.67;
   const ground=(i===0?1:1.13), frame=-.038;
   // The pale opaque surface is in front of the solid wall and behind the grid.
   wf.box(b,L('lunettePanel'),0,y,-.009,hw*2,hh*2,.021);
   for (const s of [-1,1]) {
    wf.box(b,L('plasterGeom'),s*(hw+.064),y,-.038,.106,hh*2+.18,.080);
    wf.box(b,L('lunetteGrid'),s*hw,y,frame,.022,hh*2+.03,.019);
    wf.box(b,L('plasterGeom'),0,y+s*(hh+.063),-.038,hw*2+.235,.104,.080);
    wf.box(b,L('lunetteGrid'),0,y+s*hh,frame,hw*2+.034,.024,.019);
   }
   for(let c=1;c<5;c++)wf.box(b,L('lunetteGrid'),(c/5*2-1)*hw,y,frame,.019,hh*2,.020);
   for(let r=1;r<6;r++)wf.box(b,L('lunetteGrid'),0,y+(r/6*2-1)*hh,frame,hw*2,.019,.020);
   const curve=(coords,r,kind='plasterRelief')=>{
    for(let j=1;j<coords.length;j++){const [x0,h0]=coords[j-1],[x1,h1]=coords[j];b.beam(L(kind),wf.p(x0*ground,y+h0,-.091),wf.p(x1*ground,y+h1,-.091),r,1,7);}
   };
   for(const s of [-1,1]){
    curve([[.68,.67],[.76,.75],[.69,.84],[.58,.85],[.46,.90],[.36,1.01],[.22,.96],[.13,1.07],[0,1.05]].map(([x,h])=>[s*x,h]),.028);
    curve([[.72,-.70],[.89,-.64],[.96,-.50],[.92,-.42],[.83,-.44],[.81,-.53],[.89,-.56]].map(([x,h])=>[s*x,h]),.036);
    curve([[.88,-.73],[.78,-.77],[.69,-.88],[.58,-.92],[.46,-.84],[.33,-.94],[.17,-.99],[0,-1.00]].map(([x,h])=>[s*x,h]),.032,'plasterGeom');
    curve([[.78,-.67],[.72,-.74],[.63,-.83],[.51,-.85],[.42,-.80],[.28,-.88],[.14,-.94],[0,-.94]].map(([x,h])=>[s*x,h]),.028);
   }
   for(let k=-2;k<=2;k++){
    const u=k*.057,v=-.873+Math.abs(k)*.017;
    ellipsoid(b,L('plasterRelief'),wf.p(u,y+v,-.098),[.044,.086-Math.abs(k)*.013,.028],k+19,0);
   }
  }
 }
 // Transept, four great arches, pendentives and the double-shell dome.
 const crossingRadius=4.25,archHeight=11.0,crossingFrames=[subFrame(f,cx,cz-crossingRadius),subFrame(f,cx,cz+crossingRadius),subFrame(f,cx-crossingRadius,cz,PI/2),subFrame(f,cx+crossingRadius,cz,PI/2)];
 crossingFrames.forEach((cf,i)=>{ring(b,K('arcos-torales')('grey'),cf,0,base,0,7.85,archHeight,3.925,.26,.50);for(const side of[-1,1])pilaster(b,K('pilastras-crucero'),cf,side*4.18,base,-.08,.72,6.63);});
 for(const side of[-1,1]){const tf=subFrame(f,cx+side*5.60,cz,PI/2);barrel(vb,V('boveda-crucero'),tf,spring,7.82,2.90);const wf=subFrame(f,side<0?-5.22:8.78,cz,PI/2);window(b,K('ventanas-crucero'),wf,0,base+8.2,side<0?.24:-.24,1.18,1.75,{bars:true});
  // The lateral barrels spring from the partitions shown on the source plan.
  // Close only the panels below their front/rear spring lines; without these,
  // the curved intrados appears to hang freely over the adjoining rooms.
  const inner=cx+side*naveRadius,outer=side<0?-5.28:8.92,u=(inner+outer)/2,w=Math.abs(outer-inner);
  for(const end of[-1,1]){const v=cz+end*(naveRadius+.25);f.box(b,K('cierres-crucero')('plaster'),u,(base+spring+.13)/2,v,w,spring+.09-base,.50);f.box(b,K('cierres-crucero')('darkmarble'),u,base+.61,v,w,1.18,.54);}
 }
 // Curved triangular pendentive surfaces occupy the square-to-circle transition.
 for(let k=0;k<4;k++){const a0=PI/4+k*PI/2,verts=[];for(let j=0;j<12;j++)for(let i=0;i<14;i++){const at=(j,i)=>{const t=j/12,ang=a0-PI/4+i*PI/2/14,rr=crossingRadius*(1+(1-t)*(.414*Math.sin((ang-(a0-PI/4))*2))),y=base+10.90+t*1.88;return f.p(cx+Math.cos(ang)*rr,y,cz+Math.sin(ang)*rr);};quad(verts,at(j,i),at(j+1,i),at(j+1,i+1),at(j,i+1));}b.raw(K('pechinas','art')('fresco'),verts,.92+noise(k)*.12);}
 const df=subFrame(f,cx,cz);for(const[yy,rr,t]of[[domeBase-.34,4.34,.10],[domeBase-.12,4.31,.12],[domeBase+.04,4.33,.12]])torus(b,K('anillo-cupula')('grey'),df,0,yy,0,rr,t,1,1,'horizontal');
 for(let j=0;j<112;j++){const a=j*2*PI/112,p=df.p(Math.cos(a)*4.27,domeBase-.29,Math.sin(a)*4.27);b.box(K('anillo-cupula')('plaster'),p[0],p[1],p[2],.09,.13,.16,yaw-a);}
 // Low octagonal drum follows the cadastral dome footprint rather than a tower.
 const oct=part(6)?.poly||Array.from({length:8},(_,i)=>df.world(Math.cos(PI/8+i*PI/4)*4.73,Math.sin(PI/8+i*PI/4)*4.73));for(let i=0;i<oct.length;i++)wall(rb,R('tambor','exterior')('lime'),oct[i],oct[(i+1)%oct.length],base+11.30,domeBase+.11,.30);
 dome(rb,R('cupula-azul','exterior'),df,domeBase+.10,4.72,5.61,{octagonal:true});dome(db,D('cupula-interior'),df,domeBase-.05,4.25,5.35,{inside:true});
 // 2024 restoration: cool grey/white shell, eight radial cartouches, sixteen
 // lobes and gilded rosettes. No obsolete hanging central chandelier is added.
 const crownY=domeBase+5.30;torus(db,D('clave-2024','art')('gold'),df,0,crownY-.035,0,.86,.065,1,1,'horizontal');torus(db,D('clave-2024','art')('grey'),df,0,crownY-.025,0,1.14,.045,1,1,'horizontal');
 for(let j=0;j<16;j++){const a=j*2*PI/16,x=Math.cos(a)*1.10,z=Math.sin(a)*1.10;torus(db,D('clave-2024','art')('gold'),df,x,crownY-.07,z,.19,.027,1,1,'horizontal');rosette(db,D('clave-2024','art'),df,Math.cos(a)*.99,crownY-.12,Math.sin(a)*.99,.11,'horizontal',100+j);}
 for(let j=0;j<8;j++){const a=j*PI/4,r=2.65,y=domeBase+5.35*Math.sqrt(1-(r/4.25)**2)-.045,p=df.world(Math.cos(a)*r,Math.sin(a)*r),cf=frame(p.x,p.z,yaw-a+PI/2);
  // Subdivide before bending: a two-triangle plate would remain a chord of
  // the dome and conceal the relief even though all its corners were correct.
  const plate=(kind,u,yy,v,w,h,d)=>{const g=new THREE.BoxGeometry(w,h,d,2,1,12),m=new THREE.Matrix4().makeRotationY(cf.yaw);m.setPosition(...cf.p(u,yy,v));db.geom(D('cartelas-2024','art')(kind),g,m);g.dispose();};
  plate('grey',0,y,0,.46,.075,1.23);for(const side of[-1,1]){plate('plaster',side*.26,y-.04,0,.05,.03,1.33);plate('plaster',0,y-.04,side*.64,.57,.03,.05);}
  for(const k of[-1,0,1])rosette(db,D('cartelas-2024','art'),cf,0,y-.07,k*.34,.13,'horizontal',j*5+k);
 }
 // Small central chalice and abstracted wing volumes mark the documented key.
 const chalice=df.p(0,crownY-.10,0);db.cylinder(D('clave-2024','art')('gold'),chalice[0],chalice[1]-.03,chalice[2],.16,.055,.18,18);db.cylinder(D('clave-2024','art')('gold'),chalice[0],chalice[1]-.19,chalice[2],.025,.025,.15,10);db.cylinder(D('clave-2024','art')('gold'),chalice[0],chalice[1]-.28,chalice[2],.12,.12,.035,16);for(const side of[-1,1])ellipsoid(db,D('clave-2024','art')('gold'),df.p(side*.36,crownY-.12,0),[.31,.055,.18],jseed(side),1);
 function jseed(s){return s>0?8:7;}
 // Exterior ceramic roofs flank the dome. Ridge tiles and individual channels
 // use original procedural ageing; no photo is projected onto the building.
 // The plain roof gable is an internal closure behind the baroque front wall.
 // Keep the rear roof junction fixed and trim only the plaza-facing end: its
 // old overhang projected a false triangular pediment onto the real façade.
 roof(rb,R('tejado-nave','exterior'),subFrame(f,cx,-4.6125),13.08,7.375,base+8.17,3.74);roof(rb,R('tejado-presbiterio','exterior'),subFrame(f,.95,10.35),16.50,5.85,base+10.63,1.10);
 for(const side of[-1,1])roof(rb,R('tejado-crucero','exterior'),subFrame(f,cx+side*5.68,cz,PI/2),9.15,3.55,base+10.63,1.26);
 // Raised presbytery: seven marble steps and a polygonal interior end wall.
 const presPoly=[[cx-3.81,7.15],[cx-2.225,7.15],[cx-1.88,9.065],[cx+1.88,9.065],[cx+2.225,7.15],[cx+3.81,7.15],[cx+3.81,12.95],[cx-3.81,12.95]].map(([u,v])=>f.world(u,v));slab(b,K('presbiterio','art')('marble'),presPoly,presbyteryY,.18);for(let i=0;i<presPoly.length;i++)wall(b,K('zocalo-presbiterio','art')('presbSide'),presPoly[i],presPoly[(i+1)%presPoly.length],base+.04,presbyteryY-.16,.14);const presSteps=[];for(let i=0;i<7;i++){const z=7.30+i*.27,w=4.45-i*.115,y=base+(i+1)*.18;// The photographed brown treads have contrasting continuous pale nosings. Keep all seven previous walking elevations.
 const stepK=K('gradas','art'),lip=.022;
 f.box(b,stepK('presbBrown'),cx,y-(.20+lip)/2,z,w,.20-lip,.29);
 f.box(b,stepK('presbLip'),cx,y-lip/2,z,w,lip,.29);presSteps.push({index:i+1,y,z,width:w});}
 const end=[[cx-3.85,12.72],[cx-3.02,12.10],[cx+3.02,12.10],[cx+3.85,12.72]];for(let i=0;i<end.length-1;i++)wall(b,K('cabecera')('plaster'),f.world(...end[i]),f.world(...end[i+1]),presbyteryY,base+10.55,.28);
 for(const side of[-1,1]){const sf=subFrame(f,cx+side*4.04,10.2,PI/2);shape(b,K('dependencias')('plaster'),rect(5.55,8.15),sf,presbyteryY,0,.32,[rect(1.05,2.25,side>0?-1.55:1.55,0)]);for(const zz of[8.21,11.82])pilaster(b,K('pilastras-presbiterio'),subFrame(f,cx+side*3.84,zz,side<0?-PI/2:PI/2),0,presbyteryY,-.12,.65,6.30);}
 barrel(vb,V('boveda-presbiterio','art'),subFrame(f,cx,10.35),spring,7.82,5.25,{kind:'fresco'});
 const altarZ=11.70;f.box(b,K('retablo','art')('darkmarble'),cx,presbyteryY+.70,altarZ,3.65,1.40,.77);f.box(b,K('retablo','art')('retabloVerde'),cx,presbyteryY+.69,altarZ-.415,3.36,1.18,.065);for(const side of[-1,1]){f.box(b,K('retablo','art')('gold'),cx+side*1.63,presbyteryY+.70,altarZ-.46,.08,1.28,.06);for(const u of[1.40,1.77]){const x=cx+side*u,q=f.p(x,presbyteryY+3.21,altarZ);b.cylinder(K('columnas-retablo','art')('gold'),q[0],q[1],q[2],.103,.125,3.53,20);for(const yy of[1.48,4.92])f.box(b,K('columnas-retablo','art')('gold'),x,presbyteryY+yy,altarZ,.31,.18,.36);for(let j=0;j<16;j++){const a=j*1.14;ellipsoid(b,K('columnas-retablo','art')('gold'),f.p(x+Math.cos(a)*.104,presbyteryY+1.72+j*.19,altarZ+Math.sin(a)*.104),[.042,.07,.035],j+70,0);}}}
 f.box(b,K('retablo','art')('retabloFondo'),cx,presbyteryY+3.26,altarZ+.25,3.73,3.57,.14);
 shape(b,K('retablo','art')('red'),arch(2.25,3.62,1.12).map(([u,y])=>[u+cx,y+1.44]),f,presbyteryY,altarZ+.13,.15);ring(b,K('retablo','art')('gold'),f,cx,presbyteryY+1.44,altarZ-.03,2.25,3.62,1.12,.07,.15);for(const[yy,w,h]of[[1.40,4.03,.17],[5.02,4.28,.26],[5.30,4.51,.16]])f.box(b,K('retablo','art')('gold'),cx,presbyteryY+yy,altarZ,w,h,.56);shape(b,K('retablo','art')('retabloVerde'),[[cx-2.18,5.38],[cx+2.18,5.38],[cx,6.24]],f,presbyteryY,altarZ,.24);
 shape(b,K('retablo','art')('red'),[[cx-1.42,5.53],[cx+1.42,5.53],[cx,6.08]],f,presbyteryY,altarZ-.139,.028);
 for(const side of[-1,1])b.beam(K('retablo','art')('gold'),f.p(cx+side*1.72,presbyteryY+5.48,altarZ-.165),f.p(cx,presbyteryY+6.16,altarZ-.165),.026,1,7);for(const side of[-1,1])b.beam(K('retablo','art')('gold'),f.p(cx+side*2.26,presbyteryY+5.37,altarZ-.16),f.p(cx,presbyteryY+6.25,altarZ-.16),.072,1,8);
 // Present Ecce Homo is indicated by a discrete volume, without fabricating
 // the face or copying the 1981 sculpture's precise iconography.
 const sk=K('eccehomo-interior','art');f.box(b,sk('trim'),cx,presbyteryY+1.51,altarZ-.04,.89,.12,.60);ecceFigure(b,sk,f,cx,presbyteryY+1.57,altarZ-.08);
 // Scrollwork, mouldings and tabernacle observed in the official presbytery
 // photographs. Small pictorial subjects remain deliberately unpainted.
 const rk=K('retablo','art');
 f.box(b,rk('retabloVerde'),cx,presbyteryY+5.11,altarZ-.302,3.83,.24,.036);
 rosette(b,rk,f,cx,presbyteryY+5.76,altarZ-.178,.150,'vertical',231);
 for(const side of[-1,1]){f.box(b,rk('red'),cx+side*1.48,presbyteryY+.71,altarZ-.46,.61,1.04,.035);floralPanel(b,rk,f,cx+side*1.48,presbyteryY+.20,altarZ-.50,.60,1.02);}
 for(let j=0;j<9;j++){const u=cx-1.70+j*.425;torus(b,rk('gold'),f,u,presbyteryY+5.13,altarZ-.32,.116,.018,1,.68);ellipsoid(b,rk('gold'),f.p(u+.14,presbyteryY+5.12,altarZ-.335),[.077,.027,.027],640+j,0);}
 for(let j=0;j<29;j++)f.box(b,rk('gold'),cx-2.03+j*.145,presbyteryY+5.39,altarZ-.22,.061,.083,.16);
 for(const side of[-1,1])for(let j=0;j<4;j++){const u=cx+side*(.18+j*.30),y=presbyteryY+5.68-j*.095;torus(b,rk('gold'),f,u,y,altarZ-.20,.095,.018,1,.65);}
 const tz=altarZ-.64,tk=K('sagrario','art');f.box(b,tk('trim'),cx,presbyteryY+.91,tz,.63,.93,.39);shape(b,tk('trim'),[[-.42,0],[.42,0],[.30,.20],[0,.45],[-.30,.20]],subFrame(f,cx,tz),presbyteryY+1.37,0,.43);shape(b,tk('gold'),arch(.32,.55,.16).map(([u,y])=>[u+cx,y]),f,presbyteryY+.52,tz-.22,.055);for(const side of[-1,1])f.box(b,tk('gold'),cx+side*.26,presbyteryY+.93,tz-.24,.045,.94,.04);f.box(b,tk('trim'),cx,presbyteryY+1.88,tz,.025,.22,.028);f.box(b,tk('trim'),cx,presbyteryY+1.93,tz,.15,.024,.028);
 f.box(b,K('mesa-altar','art')('darkmarble'),cx,presbyteryY+.83,9.89,2.10,.16,.85);for(const x of[cx-.78,cx+.78])f.box(b,K('mesa-altar','art')('gold'),x,presbyteryY+.42,9.89,.16,.81,.60);const ak=K('mesa-altar','art');f.box(b,ak('darkmarble'),cx,presbyteryY+.42,9.47,2.10,.72,.07);f.box(b,ak('red'),cx,presbyteryY+.42,9.42,1.76,.52,.035);for(const side of[-1,1])floralPanel(b,ak,f,cx+side*.60,presbyteryY+.16,9.39,.47,.52);torus(b,ak('gold'),f,cx,presbyteryY+.42,9.35,.235,.035);shape(b,ak('trim'),ellipse(.39,.39,presbyteryY+.42).map(([u,y])=>[u+cx,y]),f,0,9.385,.025);
 for(const side of[-1,1]){const bf=subFrame(f,cx+side*2.76,11.36);curtain(b,K('estandartes','art'),bf,0,presbyteryY+1.50,-.09,.72,1.90);b.beam(K('estandartes','art')('gold'),bf.p(0,presbyteryY+1.0,0),bf.p(0,presbyteryY+4.01,0),.026,1,8);f.box(b,K('baranda','art')('gold'),cx+side*3.01,presbyteryY+1.01,8.74,1.42,.06,.06);for(let j=0;j<7;j++)f.box(b,K('baranda','art')('gold'),cx+side*(2.36+j*.22),presbyteryY+.53,8.74,.035,.94,.035);}
 // Two side lamps of the presbytery are visible in the September 2024
 // photograph. They are distinct from the removed central dome lamp.
 for(const side of[-1,1]){
  const lk=K('lamparas-presbiterio','art'),lx=cx+side*2.67,lz=10.60,y=presbyteryY+3.42;
  const roofY=spring+Math.sqrt(3.91**2-2.67**2)-.08;
  const swing=subFrame(f,lx,lz),p=(u,yy,v)=>swing.p(u,yy,v);
  const hub=p(0,y-.055,0);
  b.cylinder(lk('gold'),...hub,.250,.134,.15,26);
  b.cylinder(lk('gold'),...p(0,y+.021,0),.273,.274,.021,28);
  ellipsoid(b,lk('gold'),p(0,y-.169,0),[.071,.13,.073],229+side,0);
  b.beam(lk('gold'),p(0,y+.89,0),p(0,roofY,0),.010,1,7);
  for(let i=0;i<6;i++){
   const a=i*PI/3,dx=Math.cos(a),dz=Math.sin(a);
   b.beam(lk('gold'),p(dx*.172,y-.068,dz*.172),p(dx*.36,y+.041,dz*.36),.022,1,9);
   b.cylinder(lk('gold'),...p(dx*.365,y+.059,dz*.365),.067,.057,.024,12);
   b.cylinder(lk('trim'),...p(dx*.365,y+.101,dz*.365),.035,.035,.073,12);
   ellipsoid(b,lk('presbOpal'),p(dx*.365,y+.181,dz*.365),[.050,.078,.050],285+i,0);
   if(i%2===0)b.beam(lk('gold'),p(dx*.23,y+.012,dz*.23),p(0,y+.89,0),.007,1,5);
  }
 }
 // Framed works stay neutral: placement and frame type are documented; painted
 // subjects are explained in the visit, not invented by procedural imagery.
 for(const side of[-1,1])framedPainting(b,K('pinturas','art'),subFrame(f,cx+side*3.83,10.5,side<0?-PI/2:PI/2),0,presbyteryY+2.6,-.17,1.10,1.55);
 // Vera Cruz, retained before 1936, in the second Gospel-side chapel.
 const vf=subFrame(f,7.94,-2.89,PI/2),vk=K('veracruz','art');vf.box(b,vk('darkmarble'),0,base+.72,0,2.13,1.44,.52);vf.box(b,vk('wood'),0,base+3.0,-.15,.12,3.14,.11);vf.box(b,vk('wood'),0,base+3.58,-.15,1.49,.12,.11);ellipsoid(b,vk('wood'),vf.p(0,base+3.26,-.27),[.115,.16,.10],29,1);vf.box(b,vk('wood'),0,base+2.81,-.27,.20,.64,.12);for(const side of[-1,1])b.beam(vk('wood'),vf.p(side*.08,base+3.07,-.27),vf.p(side*.63,base+3.51,-.25),.043,1,7);curtain(b,vk,vf,0,base+.06,-.32,2.12,.97,'red');
 // Other processional furnishings are sober, non-iconographic display volumes.
 for(const[side,z]of[[-1,-6.35],[-1,-2.90],[1,-6.35]]){const af=subFrame(f,side<0?-4.20:7.94,z,side<0?-PI/2:PI/2),ak=K('andas','art');af.box(b,ak('wood'),0,base+.80,0,2.14,.32,1.05);curtain(b,ak,af,0,base+.05,-.54,2.22,.68,'red');for(const s of[-1,1])af.box(b,ak('gold'),s*.92,base+1.03,-.06,.16,.18,1.15);for(let j=-3;j<=3;j++)rosette(b,ak,af,j*.27,base+.91,-.58,.078,'vertical',j+25);}
 // Sacristy and archive align with the two rooms in the Ribelles ground plan.
 const sacPoly=part(3)?.poly||rectPoly(f,7.52,10.25,2.70,5.3),archivePoly=part(5)?.poly||rectPoly(f,-4.78,10.35,4.12,5.50);slab(b,K('sacristia','memory')('paving'),sacPoly,presbyteryY+.17,.20);slab(b,K('archivo','memory')('paving'),archivePoly,presbyteryY+.39,.20);sail(vb,V('boveda-sacristia','memory'),subFrame(f,7.53,10.28),base+6.3,2.70,5.10,.91);
 const sacF=subFrame(f,7.45,12.31);sacF.box(b,K('sacristia','memory')('wood'),0,presbyteryY+.76,0,1.68,1.11,.59);for(const x of[-.45,.45]){sacF.box(b,K('sacristia','memory')('trim'),x,presbyteryY+.79,-.32,.64,.75,.05);sacF.box(b,K('sacristia','memory')('metal'),x,presbyteryY+.83,-.36,.09,.025,.025);}framedPainting(b,K('sacristia','memory'),sacF,0,presbyteryY+1.80,0,1.14,1.47);
 for(let i=0;i<4;i++)f.box(b,K('archivo','memory')('brick'),-3.55,presbyteryY+.10+i*.13,8.51+i*.25,1.04,.20,.28);f.box(b,K('archivo','memory')('wood'),-5.72,presbyteryY+1.55,12.31,1.66,2.30,.38);for(let j=0;j<4;j++)f.box(b,K('archivo','memory')('wood'),-5.72,presbyteryY+.67+j*.5,12.06,1.55,.065,.49);
 // The 1957 annex and 1995 upper museum follow their cadastral outlines.
 // Display cabinets are typological and deliberately empty rather than falsely
 // fixing today's collection to a layout described in 2001.
 const annexes=[part(7),part(8),part(2)].filter(Boolean),museumPoly=part(7)?.poly||rectPoly(f,-11.6,4.1,6.8,9.8);
 for(const ap of annexes){const small=ap.id.includes('part2-'),annexTop=small?base+7.1:ap.id.includes('part8-')?base+8.04:base+9.80,afloor=small?base+3.8:annexFloor;slab(b,K('anexo','memory')('paving'),ap.poly,afloor,.23);for(let i=0;i<ap.poly.length;i++){const a=ap.poly[i],c=ap.poly[(i+1)%ap.poly.length],ef=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z);if(len<.05)continue;shape(b,K('anexo','memory')('lime'),rect(len,annexTop-afloor),ef,afloor,0,.30,small?[]:[rect(.92,1.35,0,4.2)]);if(!small&&len>2.0)window(b,K('anexo','memory'),ef,0,afloor+4.2,-.18,.92,1.35,{bars:true});}const mid=center(ap.poly),bounds=ap.poly.map(local),width=Math.max(...bounds.map(p=>p.u))-Math.min(...bounds.map(p=>p.u)),depth=Math.max(...bounds.map(p=>p.v))-Math.min(...bounds.map(p=>p.v));roof(rb,R('tejado-anexo','memory'),frame(mid.x,mid.z,yaw),width+.14,depth+.14,annexTop,.79);const lm=local(mid);for(let i=0;i<ap.poly.length;i++){const a=ap.poly[i],c=ap.poly[(i+1)%ap.poly.length],ef=edgeFrame(a,c),len=Math.hypot(c.x-a.x,c.z-a.z),top=[];for(let j=8;j>=0;j--){const t=j/8,u=local({x:a.x+(c.x-a.x)*t,z:a.z+(c.z-a.z)*t}).u,h=.79*Math.max(0,1-Math.abs(u-lm.u)/((width+.14)/2));top.push([-len/2+len*t,h+.018]);}shape(rb,R('cierres-anexo','memory')('lime'),[[-len/2,0],[len/2,0],...top],ef,annexTop-.01,0,.31);}}
 slab(cutb,C('forjado-museo','memory')('paving'),museumPoly,museumFloor,.22);
 for(let j=0;j<3;j++){const u=-13.64+j*1.81,v=7.56,ck=M('vitrinas','memory');f.box(mb,ck('wood'),u,museumFloor+.30,v,1.30,.60,.70);f.box(mb,ck('glass'),u,museumFloor+1.15,v,1.28,1.12,.67);for(const x of[u-.64,u+.64])f.box(mb,ck('metal'),x,museumFloor+1.17,v-.33,.025,1.17,.025);f.box(mb,ck('metal'),u,museumFloor+1.76,v,1.35,.035,.72);}
 const storageF=subFrame(f,-11.55,6.80);for(const z of[1.4,4.2])storageF.box(b,K('almacen','memory')('wood'),0,annexFloor+.62,z-4,3.43,.42,1.74);
 // One real arched connection from the SW transept into the service passage.
 const accessF=subFrame(f,-5.37,4.68,PI/2);shape(b,K('pasaje','memory')('plaster'),rect(2.7,5.25),accessF,base,0,.33,[arch(1.14,2.50,.57)]);ring(b,K('pasaje','memory')('grey'),accessF,0,base,0,1.14,2.5,.57,.13,.38);
 // Decoration is conformed to the curved intrados before batching. Flat
 // cartouche planes would otherwise pierce both the inner and blue outer shell.
 const intradosY=r=>domeBase-.05+5.35*Math.sqrt(Math.max(0,1-(r/4.25)**2));
 for(const[k,a]of db.parts){const component=k.split('|')[0];if(!['cartelas-2024','clave-2024'].includes(component))continue;for(let i=0;i<a.p.length;i+=3){const r=Math.hypot(a.p[i]-df.x,a.p[i+2]-df.z);a.p[i+1]+=component==='cartelas-2024'?intradosY(r)-intradosY(2.65)-.085:intradosY(r)-crownY-.035;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.computeVertexNormals();a.n=Array.from(g.attributes.normal.array);g.dispose();}
 const roofGroup=new THREE.Group(),vaultGroup=new THREE.Group(),domeInterior=new THREE.Group(),floorCut=new THREE.Group(),museumGroup=new THREE.Group();roofGroup.name='Sangre · cubiertas exteriores desmontables';vaultGroup.name='Sangre · bóvedas desmontables';domeInterior.name='Sangre · intradós restaurado2024';floorCut.name='Sangre · forjado desmontable';museumGroup.name='Sangre · museo, disposición interpretativa';group.add(roofGroup,vaultGroup,domeInterior,floorCut,museumGroup);b.finish(group,resources,textures);rb.finish(roofGroup,resources,textures);vb.finish(vaultGroup,resources,textures);db.finish(domeInterior,resources,textures);cutb.finish(floorCut,resources,textures);mb.finish(museumGroup,resources,textures);
 const meshes=[];group.traverse(m=>{if(m.isMesh&&m.userData.sangreFabric)meshes.push(m);});
 // Only the seven outdoor treads and door sill support the pedestrian.
 // Keep the leaves closed; this does not add a route across the interior.
 for(const m of meshes)if(['escalinata','umbral'].includes(m.userData.component))m.userData.publicWalkingSurface=true;
group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(group);
 const state={selected:'sangre-conjunto',readingMode:'materials',sectionOpen:false};
 const definitions=[
 ['sangre-conjunto','La Sangre y su plaza',cx,1.0,base+8.6,[20,19,-27],[13,14,-22],['fachada','cupula-azul','escalinata'],'exterior',false,38],
 ['sangre-plaza','La plaza y sus accesos',cx,-12.3,base+.8,[5,7,-12],[1,2,-6],['escalinata','fachada'],'exterior',false,44],
 ['sangre-escalinata','Siete escalones de rodeno',cx,-10.17,base-.4,[2,3,-6],[0,1.8,-3.2],['escalinata','umbral'],'exterior',false,49],
 ['sangre-portada','Portada y edículo',cx,front-.38,base+4.6,[0,3,-12],[0,.5,-7.4],['portada','edicula','eccehomo','puerta'],'exterior',false,43],
 ['sangre-espadana','Espadaña y campana',cx,front,base+13.45,[0,2,-9],[0,.9,-5.4],['espadana','campana'],'exterior',false,44],
 ['sangre-nave','La nave y sus capillas',cx,1.2,base+3.2,[0,-.7,-7.4],[0,-1,-5.6],['pilastras','arcos-capillas','suelo','lunetos'],'architecture',true,64],
 ['sangre-capillas','Dos tramos de capillas',5.85,-4.5,base+2.55,[-4.10,-.3,-1.20],[-2.3,-.3,-.15],['capillas','arcos-capillas','andas'],'architecture',true,65],
 ['sangre-crucero','El crucero',cx,cz,base+6.6,[0,-3.8,-7.0],[0,-3.0,-4.0],['arcos-torales','pilastras-crucero','pechinas'],'architecture',true,65],
 ['sangre-cupula','La cúpula y su clave',cx,cz,base+16.8,[0,-10.8,-1.8],[0,-8.2,-.6],['cupula-interior','clave-2024','cartelas-2024','anillo-cupula'],'architecture',true,66],
 ['sangre-pechinas','Las cuatro pechinas',cx+3.4,cz+3.4,base+11.5,[-3.9,-5.3,-5.3],[-2.7,-3.4,-3.2],['pechinas','anillo-cupula'],'art',true,61],
 ['sangre-presbiterio','Presbiterio y retablo',cx,11.50,presbyteryY+2.8,[0,-1.2,-8.1],[0,-.65,-5.3],['retablo','columnas-retablo','gradas','mesa-altar','estandartes'],'art',true,58],
 ['sangre-veracruz','La Vera Cruz',7.84,-2.89,base+2.9,[-5.25,-.40,-.35],[-2.95,-.30,0],['veracruz'],'art',true,56],
 ['sangre-sacristia','La sacristía y el archivo',7.45,11.88,presbyteryY+2.20,[-.12,-.5,-2.48],[0,-.35,-1.70],['sacristia','boveda-sacristia','archivo'],'memory',true,70],
 ['sangre-museo','Almacén y Museo de la Cofradía',-11.75,6.90,museumFloor+1.15,[1.2,.1,-5.3],[.2,.1,-3.6],['museo','vitrinas','almacen','anexo'],'memory',true,67],
 ['sangre-conservacion','Restauración y continuidad',cx,cz,base+16.4,[0,-10.2,-1.6],[0,-8.0,-.4],['clave-2024','cartelas-2024','cupula-interior'],'context',true,64],
 ['sangre-entorno','La plaza en la ladera',cx,2.0,base+6.1,[27,26,-24],[19,17,-19],['muros','anexo','fachada'],'context',false,42]
 ];
 const rotate=o=>[o[0]*Math.cos(yaw)+o[2]*Math.sin(yaw),o[1],-o[0]*Math.sin(yaw)+o[2]*Math.cos(yaw)],focuses={};
 for(const[id,label,u,v,y,offset,close,components,regionId,requiresSection,fov]of definitions){const p=f.world(u,v),target=new THREE.Vector3(p.x,y,p.z),bnd=new THREE.Box3(target.clone().add(new THREE.Vector3(-2,-2,-2)),target.clone().add(new THREE.Vector3(2,2,2)));focuses[id]={id,label,coordinates:geo(p),target,bounds:bnd,offset:rotate(offset),closeOffset:rotate(close),components,regionId,readingLayer:regionId,kind:id==='sangre-conjunto'?'overview':'feature',requiresSection,minDistance:requiresSection?.55:1.35,fov,fitBounds:false,closeScale:false,sourceConfidence:requiresSection?'documented-plan-approximate-elevation':'registered-exterior'};}
 const normalInteriorIds=['sangre-nave','sangre-capillas','sangre-crucero','sangre-cupula','sangre-pechinas','sangre-presbiterio','sangre-veracruz','sangre-conservacion'];for(const id of normalInteriorIds){focuses[id].interiorView=true;focuses[id].requiresSection=false;}focuses['sangre-conjunto'].bounds=bounds.clone();focuses['sangre-conjunto'].fitBounds=true;
 const planComponents=[{id:'nave',label:'Nave con dos tramos',period:'architecture',coordinates:rectPoly(f,cx,-4.75,7.82,7.63).map(geo),kind:'building',interpretive:true},{id:'crucero',label:'Crucero',period:'architecture',coordinates:rectPoly(f,cx,cz,14.0,8.72).map(geo),kind:'building',interpretive:true},{id:'cupula',label:'Tambor octogonal',period:'architecture',coordinates:oct.map(geo),kind:'building'},{id:'presbiterio',label:'Presbiterio elevado',period:'art',coordinates:presPoly.map(geo),kind:'building',interpretive:true},{id:'sacristia',label:'Sacristía',period:'memory',coordinates:sacPoly.map(geo),kind:'building'},{id:'archivo',label:'Archivo',period:'memory',coordinates:archivePoly.map(geo),kind:'building'},{id:'museo',label:'Anexo y museo',period:'memory',coordinates:museumPoly.map(geo),kind:'building'},{id:'escalinata',label:'Siete escalones de rodeno',period:'exterior',coordinates:steps[0].polygon.map(geo),kind:'stairs'}];for(const[side,index]of[-1,1].flatMap(s=>bayZ.map((v,i)=>[s,i]))){const p=rectPoly(f,side<0?-3.51:7.02,bayZ[index],2.40,3.08);planComponents.push({id:'capilla-'+side+'-'+index,label:'Capilla lateral',period:'architecture',coordinates:p.map(geo),kind:'building',interpretive:true});}
 const plan={id:'sangre',label:'Ermita de la Sangre y su plaza',coordinate:geo(anchor),outline:mainPoly.map(geo),components:planComponents,stops:Object.values(focuses).map(q=>({id:q.id,label:q.label,coordinates:q.coordinates,regionId:q.regionId,sourceConfidence:q.sourceConfidence})),contextOwnership:{coreBuildingIds:parts.map(p=>p.id),stairEnvelope:rectPoly(f,cx,-10.085,7.6,2.73).map(geo)},note:'Contornos de OSM y Catastro. Planta y secciones contrastadas con Ribelles y equipo (2001). Interior y ornamentación simplificados; acabado de la cúpula actualizado con la restauración de 2024. No es un levantamiento métrico.'};
 function updateSection(){roofGroup.visible=!state.sectionOpen;vaultGroup.visible=!state.sectionOpen;floorCut.visible=!state.sectionOpen||state.selected==='sangre-museo';domeInterior.visible=!state.sectionOpen||['sangre-cupula','sangre-pechinas','sangre-conservacion'].includes(state.selected);museumGroup.visible=!state.sectionOpen||state.selected==='sangre-museo';}
 function setSection(open){state.sectionOpen=!!open;updateSection();return state.sectionOpen;}
 function repaint(){for(const m of meshes){const u=m.userData,mat=m.material;mat.color.copy(u.baseColor);mat.map=u.baseMap;mat.bumpMap=u.baseBumpMap;if(state.readingMode==='periods'){mat.color.set(PERIODS[u.period]||'#b3afa3');mat.map=null;mat.bumpMap=null;}const selected=focuses[state.selected]?.components.includes(u.component);mat.emissive.set(selected?'#a5824c':'#000000');mat.emissiveIntensity=selected?.045:0;mat.needsUpdate=true;}}
 function selectFocus(id){state.selected=id&&focuses[id]?id:null;updateSection();repaint();return state.selected?focuses[state.selected]:null;}
 function setReadingMode(mode){state.readingMode=mode==='periods'?'periods':'materials';repaint();}
 function bindGround(finalHeightAt){if(typeof finalHeightAt!=='function')return;for(const focus of Object.values(focuses)){if(focus.requiresSection||focus.interiorView)continue;for(const key of['offset','closeOffset']){const o=focus[key],g=finalHeightAt(focus.target.x+o[0],focus.target.z+o[2]);if(Number.isFinite(g)&&focus.target.y+o[1]<g+.65)o[1]=g+.65-focus.target.y;}}}
 for(const m of meshes){
  const k=m.userData.materialKind;if(k==='rodenoEscalera')m.material.userData.bakeColor=0xa27873;if(k==='presbBrown')m.material.userData.bakeColor=0x85604d;if(k==='presbOpal'){m.material.emissive.set(0xddbd86);m.material.emissiveIntensity=.20;}if(k!=='chapaCruz'&&k!=='chapaPaloma')continue;
  const side=k==='chapaCruz'?1:-1,c=cx+side*portalW/4,w=portalW/2-.018;
  const p=m.geometry.attributes.position,uv=m.geometry.attributes.uv;
  for(let i=0;i<p.count;i++){
   const loc=local({x:p.getX(i),z:p.getZ(i)});
   uv.setXY(i,1-(loc.u-c+w/2)/w,(p.getY(i)-base-.015)/(portalH-.03));
  }
  m.material.userData.bakeColor=0x6d665d;
 }
 const stats={modelVersion:'v15',sourceBuildings:parts.length,stops:definitions.length,chapelBays:2,sideChapels:4,entranceSteps:7,presbyterySteps:7,retabloColumns:4,domeSides:8,domeRestorationYear:2024,hasLantern:false,obsoleteCentralChandelier:false,meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),survey:false};
 const qa={baseY:base,presbyteryY,museumFloor,frame:{x:anchor.x,z:anchor.z,yaw},portal:{center:f.p(cx,base+2.4,front),width:portalW,height:portalH,frameYaw:yaw},chapels,entranceSteps:steps,presbyterySteps:presSteps,dome:{center:f.world(cx,cz),springY:domeBase,radius:4.25,crownY},floorRays:[f.p(cx,base+23,-5.7),f.p(cx,base+23,cz)],coreBuildingIds:parts.map(p=>p.id),stairEnvelope:rectPoly(f,cx,-10.085,7.6,2.73),sectionRemoved:['roof','vaults','dome-shell','museum-floor'],sourceDrawings:'Ribelles and team, Cofradía2001 pp166–170'};
 const visit={focuses,bounds,plan,stats,qa,periods:sangrePeriods,selectFocus,setReadingMode,setSection,bindGround,getState:()=>({...state}),sectionAvailable:true,metadata:{model:'source-based-interpretation',sourceDrawingsYear:2001,interiorRestorationYear:2024,interiorSurvey:false,iconography:'Original schematic volumes, not exact reproductions of paintings or sculptures',museumLayout:'Typological cabinets in the documented upper annex; not an inventory or current exhibition survey',section:'Architectural roofs and vaults only; does not reveal hypothetical underground remains'},renderStops:['sangre-conjunto','sangre-nave','sangre-presbiterio','sangre-cupula']};
 group.userData.visit=visit;group.userData.resources=resources;group.userData.ownedResources=resources;group.userData.landmarkId='sangre';
 const exclusions=[mainPoly,...annexes.map(p=>p.poly),steps[0].polygon],patches=[{id:'sangre-interior',polygon:mainPoly,coordinates:mainPoly.map(geo),height:base-.12,margin:.12},{id:'sangre-escalinata',polygon:steps[0].polygon,coordinates:steps[0].polygon.map(geo),height:base-1.36,margin:.05},...annexes.map(p=>({id:p.id,polygon:p.poly,coordinates:p.coordinates,height:p.id.includes('part2-')?base+3.68:annexFloor-.12,margin:.08}))],excludedBuildingIds=[...new Set([...(contextData.coreExcludedBuildingIds||parts.map(p=>p.id)),'203084352','1303709333'])];
 repaint();return{group,point:focuses['sangre-conjunto'].target.clone(),exclusions,patches,view:{target:focuses['sangre-conjunto'].target.clone(),offset:focuses['sangre-conjunto'].offset,closeOffset:focuses['sangre-conjunto'].closeOffset},roof:roofGroup,setSection,visit,excludedBuildingIds,excludedRoadIds:[]};
}
