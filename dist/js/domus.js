import * as THREE from 'three';
// V19 — Domus dels Peixos. Measured rooms from Antoni et al. (2002),
// checked against the complete excavation plan published in 2021.
// Georeferencing, missing elevations, furnishings and modern interior details
// are interpretations; they are not a laser survey of the excavated house.
const PI=Math.PI,UP=new THREE.Vector3(0,1,0),ID=new THREE.Matrix4(),LON=111320*Math.cos(39.679*PI/180);
const noise=n=>{const v=Math.sin(n*127.13+34.19)*43758.5453;return v-Math.floor(v);};
const geo=p=>[-.278+p.x/LON,39.679-p.z/111320];
const projectDefault=(lon,lat)=>({x:(lon+.278)*LON,z:(39.679-lat)*111320});
export const domusPeriods=[
 {id:'residencial',label:'La casa romana',color:'#d5b77d'},
 {id:'reforma',label:'Reformas y uso del agua',color:'#b8a1bf'},
 {id:'pintura',label:'Pintura y decoración',color:'#ad685d'},
 {id:'interpretacion',label:'Restitución e hipótesis',color:'#7db9ba'},
 {id:'contemporanea',label:'Museo y ciudad actual',color:'#86a7b1'}
];
const DEFS={
 stone:{color:'#b6a790',roughness:.98,map:'stone'},ashlar:{color:'#a5a69e',roughness:.95,map:'stone'},
 rubble:{color:'#b8a48a',roughness:1,map:'rubble'},earth:{color:'#8f7b61',roughness:1,map:'earth'},
 gravel:{color:'#cdbd9f',roughness:1,map:'gravel'},hydraulic:{color:'#d3b8a0',roughness:.98,map:'plaster'},
 lime:{color:'#d8cbb3',roughness:.97,map:'plaster'},plaster:{color:'#e0d4ba',roughness:.96,map:'plaster'},
 tile:{color:'#aa6d4e',roughness:.97,map:'tiles'},
 atriumCeramic:{color:'#a66e53',roughness:1,map:'plaster'},atriumBedding:{color:'#a69a82',roughness:1,map:'plaster'},brick:{color:'#a57457',roughness:.98,map:'tiles'},
 wood:{color:'#6a4c35',roughness:.85,map:'wood'},metal:{color:'#282b29',roughness:.66,metalness:.24},
 black:{color:'#2e302d',roughness:.96,map:'plaster'},concrete:{color:'#898d86',roughness:.97,map:'plaster'},
 shadow:{color:'#252d2f',roughness:1},glass:{color:'#a8c2bf',roughness:.22,metalness:.06,opacity:.20},
 steel:{color:'#899493',roughness:.6,metalness:.48},label:{color:'#d6c8a8',roughness:.96},
 hypothesis:{color:'#7dbbbe',roughness:.87,opacity:.32},roof:{color:'#a29a85',roughness:.98,map:'tiles'},
 light:{color:'#ffe2b4',roughness:.45},water:{color:'#6d9f9f',roughness:.16,metalness:.13,opacity:.4},
 red:{color:'#974436',roughness:.94,map:'plaster'},blue:{color:'#477a8c',roughness:.95,map:'plaster'},
 green:{color:'#5f7964',roughness:.94,map:'plaster'},ochre:{color:'#b6a06a',roughness:.96},
 fresco:{color:'#ffffff',roughness:.98,map:'fresco'},frescoWorn:{color:'#ffffff',roughness:1,map:'frescoWorn',opacity:1},frescoWornGhost:{color:'#ffffff',roughness:1,map:'frescoWornGhost',opacity:1},
 valenciaBrick:{color:'#bb855e',roughness:.95,map:'tiles'},valenciaFin:{color:'#ccaa71',roughness:.89,map:'plaster'},
 valenciaCap:{color:'#8b8274',roughness:.86,map:'plaster'},valenciaTrim:{color:'#d2b58b',roughness:.90,map:'plaster'},
 valenciaBase:{color:'#695044',roughness:.95,map:'plaster'},valenciaSlate:{color:'#595857',roughness:.87,map:'stone'},
 valenciaBlind:{color:'#bebbb0',roughness:.72},valenciaReveal:{color:'#333335',roughness:.86},
 valenciaLouvers:{color:'#ffffff',roughness:.88,map:'valenciaLouvers'},valenciaMetal:{color:'#665950',roughness:.68,metalness:.18},
 marbling:{color:'#ffffff',roughness:.98,map:'marbling'},
 tablinumWorn:{color:'#ffffff',roughness:.98,opacity:1,map:'tablinumWorn'},
 tablinumWornGhost:{color:'#ffffff',roughness:1,opacity:1,map:'tablinumWornGhost'},panels:{color:'#ffffff',roughness:.98,map:'panels'}
};
function texture(type){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=type==='gravel'?'#eeece4':type==='wood'?'#d8c2a2':'#dfdbcf';x.fillRect(0,0,256,256);
 if(type==='ashlar'){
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
const isPreservedPaint=kind=>kind?.startsWith('frescoWorn')||kind?.startsWith('tablinumWorn');
class Batch{
 constructor(){this.parts=new Map();const cube=new THREE.BoxGeometry(1,1,1);this.cube=cube.toNonIndexed();cube.dispose();}
 key(component,period,kind){return[component,period,kind].join('|');}
 geom(key,geo,m=ID,tint=1,ownUV=false){const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();let a=this.parts.get(key);if(!a){a={p:[],n:[],u:[],c:[]};this.parts.set(key,a);}const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m),kind=key.split('|')[2];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();a.p.push(v.x,v.y,v.z);a.n.push(nv.x,nv.y,nv.z);const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z),scale=kind==='brick'?1.6:kind==='paving'?2.0:kind==='wood'||kind==='deck'?2.8:3.1;if(ownUV&&g.attributes.uv)a.u.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));else a.u.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale,(ay>ax&&ay>az?v.z:v.y)/scale);a.c.push(tint,tint,tint);}if(g!==geo)g.dispose();}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;this.geom(k,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(k,p,tint=1){if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geom(k,g,ID,tint);g.dispose();}
 cylinder(k,x,y,z,rt,rb,h,n=16,tint=1){const g=new THREE.CylinderGeometry(rt,rb,h,n);this.geom(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 beam(k,a,c,r=.035,tint=1,n=8){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...c),v=vb.clone().sub(va);if(v.length()<.001)return;const g=new THREE.CylinderGeometry(r,r,v.length(),n),m=new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1));this.geom(k,g,m,tint);g.dispose();}
 finish(group,resources,textures){for(const[key,a]of this.parts){const[component,period,kind]=key.split('|'),def=DEFS[kind],mat=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map:def.map?textures[def.map]:null,vertexColors:true,side:THREE.DoubleSide,transparent:!!def.opacity,opacity:def.opacity??1,depthWrite:!def.opacity});if(def.map&&kind!=='paving'&&!isPreservedPaint(kind)){mat.bumpMap=textures[def.map];mat.bumpScale=kind==='ashlar'?.045:kind==='stone'||kind==='rubble'?.028:.012;}const g=new THREE.BufferGeometry();for(const[n,arr,size]of[['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(arr,size));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,mat);mesh.name='Domus dels Peixos · '+component+' · '+kind;mesh.castShadow=kind!=='glass'&&!isPreservedPaint(kind);mesh.receiveShadow=true;if(kind==='light'){mat.emissive.set('#ffe1ac');mat.emissiveIntensity=.65;}mesh.userData={domusFabric:true,component,period,materialKind:kind,baseColor:mat.color.clone(),baseMap:mat.map,baseBumpMap:mat.bumpMap};group.add(mesh);resources.materials.push(mat);resources.geometries.push(g);}this.cube.dispose();}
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
// Low, worn rubble is built as actual irregular solids; the published plans are
// registered proportionally. Individual joints and losses are interpretations.
function chippedBlock(b,k,f,x,y,z,w,h,d,seed=0,angle=0){const pts=[],c=Math.cos(angle),s=Math.sin(angle),outline=[[-.5,-.5],[.30,-.5],[.5,-.31],[.5,.35],[.30,.5],[-.40,.5],[-.5,.29]];const top=outline.map(([u,v],i)=>{const xx=x+(u*w)*c+(v*d)*s,zz=z-(u*w)*s+(v*d)*c;return f.p(xx,y+h*(.93+noise(seed+i)*.07),zz);}),bottom=outline.map(([u,v])=>f.p(x+(u*w)*c+(v*d)*s,y,z-(u*w)*s+(v*d)*c));for(let i=1;i<top.length-1;i++)pts.push(...top[0],...top[i],...top[i+1]);for(let i=0;i<top.length;i++)quad(pts,bottom[i],bottom[(i+1)%top.length],top[(i+1)%top.length],top[i]);b.raw(k,pts,.82+noise(seed)*.24);}
function ruinWall(b,K,f,a,c,y,h=.65,width=.5,seed=0){const len=Math.hypot(c[0]-a[0],c[1]-a[1]),ang=-Math.atan2(c[1]-a[1],c[0]-a[0]),n=Math.max(1,Math.ceil(len/.5)),rows=Math.max(1,Math.round(h/.22));f.box(b,K('earth'),(a[0]+c[0])/2,y+h*.40,(a[1]+c[1])/2,len,h*.8,width*.86,ang);for(let row=0;row<rows;row++)for(let i=0;i<n;i++){const t=(i+.5)/n,ch=h/rows*(.87+noise(seed+row*31+i)*.12);chippedBlock(b,K('rubble'),f,a[0]+(c[0]-a[0])*t,y+row*h/rows,a[1]+(c[1]-a[1])*t,len/n-.035,ch,width*(.84+noise(seed+i)*.13),seed+row*51+i,ang);}}
function stoneFloor(b,k,f,poly,y,depth=.12,seed=0){const points=poly.map(([u,v])=>f.world(u,v));slab(b,k,points,y,depth,.88+noise(seed)*.18);}
function polygonFloor(b,k,poly,y,holes=[]){flat(b,k,poly,y,1,holes);}
function atriumCeramicPatch(b,K,f,x,z,base,worn){
 // Excavation documents pieces of 6 cm, not the measured outline of this
 // displayed fragment. Model a diagonal net and leave the visible losses
 // as gaps in the coating, not a hole in the visitor floor.
 const side=.06,pitch=.064,theta=.53,alpha=1.48;
 const at=(u,v)=>[x+Math.cos(theta)*u+Math.cos(theta+alpha)*v,z+Math.sin(theta)*u+Math.sin(theta+alpha)*v];
 const rim=[[-.285,-.13],[-.21,-.205],[-.09,-.217],[.023,-.198],[.12,-.204],[.239,-.143],[.294,-.045],[.29,.072],[.236,.165],[.145,.187],[.032,.201],[-.071,.177],[-.196,.186],[-.263,.113],[-.301,.011]];
 slab(b,K('atriumBedding'),rim.map(([u,v])=>f.world(x+u,z+v)),base+.031,.014,.96);
 const inRim=(u,v)=>inside({x:u-x,z:v-z},rim.map(([x,z])=>({x,z})));
 const gaps=(i,j)=>(i===1&&(j===0||j===1||j===2))||(i===2&&(j===0||j===1))||(i===0&&j===1);
 for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
  const u=i*pitch,v=j*pitch,seed=i*73+j*41+325;
  const radius=side*.5,orig=[[-radius,-radius],[radius,-radius],[radius,radius],[-radius,radius]];
  if(!orig.every(([ds,dt])=>inRim(...at(u+ds,v+dt))))continue;
  if(worn&&(gaps(i,j)||(j===-2&&i===-3)||(j===3&&i===-2)))continue;
  const h=base+.047+(noise(seed)-.5)*.003,lower=base+.031,tint=.82+noise(seed+4)*.26;
  const chamfer=.0016+noise(seed+5)*.0025,small=radius-chamfer;
  const corner=[[-small,-radius],[small,-radius],[radius,-small],[radius,small],[small,radius],[-small,radius],[-radius,small],[-radius,-small]];
  const poly=corner.map(([a,c],n)=>{
   const [px,pz]=at(u+a,v+c);return f.p(px,h-(worn?noise(seed+n*7)*.0015:0),pz);
  });
  const a=[];for(let n=1;n<poly.length-1;n++)a.push(...poly[0],...poly[n+1],...poly[n]);
  for(let n=0;n<poly.length;n++){
   const p=poly[n],q=poly[(n+1)%poly.length];
   quad(a,q,p,[p[0],lower,p[2]],[q[0],lower,q[2]]);
  }
  b.raw(K('atriumCeramic'),a,tint);
 }
}
function localBounds(poly,local){const a=poly.map(local);return{minX:Math.min(...a.map(p=>p.x)),maxX:Math.max(...a.map(p=>p.x)),minZ:Math.min(...a.map(p=>p.z)),maxZ:Math.max(...a.map(p=>p.z))};}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],c=poly[j];if((a.z>p.z)!==(c.z>p.z)&&p.x<(c.x-a.x)*(p.z-a.z)/(c.z-a.z)+a.x)yes=!yes;}return yes;}
function darkWindow(b,K,f,u,y,v,w,h,balcony=false){f.box(b,K('shadow'),u,y+h/2,v,w,h,.035);for(const side of[-1,1])f.box(b,K('steel'),u+side*(w-.045)/2,y+h/2,v-.035,.045,h,.06);for(const t of[0,1])f.box(b,K('steel'),u,y+h*t,v-.035,w,.045,.06);f.box(b,K('glass'),u,y+h/2,v-.05,w-.07,h-.07,.02);f.box(b,K('plaster'),u,y-.055,v-.08,w+.18,.11,.26);if(balcony){f.box(b,K('concrete'),u,y-.15,v-.43,w+.55,.18,.90);railing(b,K,f.world(u-w/2-.22,v-.83),f.world(u+w/2+.22,v-.83),y-.04,1.02);}}
function gableRoof(b,K,f,x,z,w,d,y,rise=.9){const p=[];quad(p,f.p(x-w/2,y,z-d/2),f.p(x+w/2,y,z-d/2),f.p(x+w/2,y+rise,z),f.p(x-w/2,y+rise,z));quad(p,f.p(x-w/2,y+rise,z),f.p(x+w/2,y+rise,z),f.p(x+w/2,y,z+d/2),f.p(x-w/2,y,z+d/2));b.raw(K('tile'),p);}

function survivingPigment(c,x,readable){
 // Stand-alone, procedural pigment. Clear areas show the hydraulic plaster
 // underneath; the true positions and outlines are not a measured survey.
 const wash=(cx,cy,rx,ry,col,alpha,seed)=>{
  x.save();x.beginPath();
  for(let i=0;i<32;i++){
   const a=i/32*2*PI,r=.65+noise(seed+i)*.37,X=cx+Math.cos(a)*rx*r,Y=cy+Math.sin(a)*ry*r;
   i?x.lineTo(X,Y):x.moveTo(X,Y);
  }
  x.closePath();x.clip();x.translate(cx,cy);x.scale(rx,ry);
  const g=x.createRadialGradient(0,0,.03,0,0,1.08);
  g.addColorStop(0,'rgba('+col+','+alpha+')');g.addColorStop(.58,'rgba('+col+','+alpha*.67+')');g.addColorStop(1,'rgba('+col+',0)');
  x.fillStyle=g;x.fillRect(-1.1,-1.1,2.2,2.2);x.restore();
 };
 if(readable){
  wash(565,238,166,123,'119,126,133',.31,1101);
  wash(715,309,108,62,'115,132,142',.17,1213);
  wash(270,273,104,75,'149,110,87',.19,4116);
  // One modest, incomplete red-ochre trace for the documented reading angle.
  // Its scale and losses are illustrative, not copied from the photograph.
  x.save();x.translate(648,279);
  x.beginPath();x.moveTo(-26,0);x.bezierCurveTo(-9,-17,16,-14,48,1);
  x.bezierCurveTo(22,9,-2,8,-25,3);x.lineTo(-43,6);
  x.lineTo(-37,-6);x.closePath();x.fillStyle='rgba(153,89,61,.64)';x.fill();
  x.beginPath();x.moveTo(-8,-8);x.lineTo(12,-11);x.lineTo(26,-6);
  x.strokeStyle='rgba(120,76,57,.32)';x.lineWidth=2.1;x.stroke();x.restore();
 }else{
  wash(302,244,123,74,'131,125,124',.20,7024);
  wash(681,297,138,88,'157,121,99',.18,4013);
 }
 x.globalCompositeOperation='destination-out';
 for(let i=0;i<780;i++){
  const n=noise(i+65),u=1024*noise(i+294),v=512*noise(i+916);
  x.fillStyle='rgba(0,0,0,'+(.15+noise(i+215)*.72)+')';
  x.beginPath();x.ellipse(u,v,1.4+n*5,.7+n*2.8,noise(i+83)*PI,0,PI*2);x.fill();
 }
 x.globalCompositeOperation='source-over';
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;return t;
}

// The surviving skirting is not a continuous decorative scheme. Paint an
// original fragment with losses, not a tracing or an exact position survey.
function tablinumPigment(readable){
 const c=document.createElement('canvas');c.width=1024;c.height=256;
 const x=c.getContext('2d'),colors=['#9d5a50','#866851','#a88a5b','#797c62'];
 const path=(points)=>{
  x.beginPath();
  points.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));
  x.closePath();
 };
 const polygon=readable?[[40,199],[72,164],[105,174],[142,126],[198,143],[242,113],[292,127],[311,98],[393,74],[439,87],[461,60],[511,65],[570,34],[591,41],[640,27],[663,68],[696,42],[739,71],[787,51],[825,81],[856,63],[879,115],[925,134],[955,182],[982,187],[988,234],[914,231],[844,239],[787,218],[721,235],[672,215],[622,237],[586,213],[532,232],[454,218],[394,229],[337,212],[305,223],[215,210],[179,219],[133,205],[103,226],[64,211]]:
  [[120,205],[187,172],[248,184],[301,152],[345,165],[394,151],[447,187],[501,167],[542,184],[591,173],[644,199],[690,178],[773,186],[850,175],[922,224],[853,232],[775,216],[704,232],[605,220],[529,230],[442,218],[348,230],[273,210],[200,222]];
 x.save();path(polygon);x.clip();
 const gradient=x.createLinearGradient(46,8,925,254);
 gradient.addColorStop(0,readable?'rgba(181,149,111,.68)':'rgba(169,146,109,.38)');
 gradient.addColorStop(.54,readable?'rgba(206,180,132,.95)':'rgba(197,171,122,.54)');
 gradient.addColorStop(1,readable?'rgba(176,143,105,.83)':'rgba(161,138,111,.32)');
 x.fillStyle=gradient;x.fillRect(0,0,1024,256);
 if(readable){
  // Thin zigzags in the ochre field and interrupted warm framing survive at
  // much lower contrast than the complete didactic restitution.
  for(let i=0;i<33;i++){
   const off=i*32-176,seed=i+160; x.beginPath();
   for(let j=0;j<=28;j++){
    const u=off+j*22+(noise(seed+j*5)-.5)*22;
    const v=243-j*8.15+Math.sin(j*.71+seed)*7+(noise(seed+j*31)-.5)*6.5;
    j?x.lineTo(u,v):x.moveTo(u,v);
   }
   x.strokeStyle=colors[i%4];x.globalAlpha=.13+noise(i+197)*.25;
   x.lineWidth=1.1+noise(i+718)*2.1;x.stroke();
  }
  for(const [color,wide,alpha,pts] of [
   ['#795849',2.4,.50,[[122,170],[378,173],[579,106],[835,88]]],
   ['#aa7b51',2.1,.64,[[120,179],[381,182],[585,114],[843,95]]],
   ['#a45649',8.4,.67,[[218,210],[337,208],[392,194],[432,186]]],
   ['#8c5447',5.4,.43,[[610,155],[673,136],[706,132]]],
  ]){
   x.beginPath();pts.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));
   x.strokeStyle=color;x.globalAlpha=alpha;x.lineWidth=wide;x.stroke();
  }
 }
 for(let i=0;i<5300;i++){
  const n=noise(i+60);x.globalAlpha=.035+n*.19;
  x.fillStyle=i%3?'#d8c49d':'#7d6a53';
  x.fillRect(noise(i+125)*1024,noise(i+315)*256,.6+n*4,.35+n*2.8);
 }
 x.restore();x.globalCompositeOperation='destination-out';
 for(let i=0;i<430;i++){
  const seed=i+582,rx=1.5+noise(seed+1)*9,ry=.8+noise(seed+2)*4;
  x.globalAlpha=.15+noise(seed+57)*.62;x.beginPath();
  x.ellipse(noise(seed+19)*1024,noise(seed+27)*256,rx,ry,noise(seed+21)*PI,0,PI*2);x.fill();
 }
 for(const [u,v,rx,ry] of [[189,148,38,19],[471,90,30,11],[671,188,51,13],[792,110,24,10],[907,203,26,17]]){
  const g=x.createRadialGradient(u,v,1,u,v,rx);
  g.addColorStop(0,'rgba(0,0,0,.92)');g.addColorStop(.63,'rgba(0,0,0,.63)');g.addColorStop(1,'rgba(0,0,0,0)');
  x.globalAlpha=.85;x.fillStyle=g;x.beginPath();x.ellipse(u,v,rx,ry,-.35,0,PI*2);x.fill();
 }
 x.globalCompositeOperation='source-over';x.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;return t;
}
function paintTexture(type){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
 if(type.startsWith('frescoWorn'))return survivingPigment(c,x,type==='frescoWorn');
 x.fillStyle=type==='panels'?'#ded2ae':'#d0bea0';x.fillRect(0,0,c.width,c.height);
 if(type==='panels'){
  x.fillStyle='#557461';x.fillRect(0,0,1024,512);
  for(let i=0;i<4;i++){const l=i*256;x.fillStyle='#923e33';x.fillRect(l,0,35,512);x.strokeStyle='#cfbb82';x.lineWidth=4;x.strokeRect(l+53,28,185,452);x.strokeStyle='#e7dfba';x.lineWidth=2;x.strokeRect(l+60,35,171,438);}
 }else if(type==='marbling'){
  for(let i=0;i<34;i++){x.beginPath();for(let y=0;y<=512;y+=8){const xx=i*33+Math.sin(y*.015+i*.8)*17+Math.sin(y*.046+i)*4;y?x.lineTo(xx,y):x.moveTo(xx,y);}x.strokeStyle=['#96564a','#a88d52','#788578','#b88662'][i%4];x.lineWidth=2+noise(i)*5;x.globalAlpha=.4+noise(i+8)*.25;x.stroke();}x.globalAlpha=1;
 }else{
  // Original brush drawing of marine motifs, not a photograph or an exact facsimile.
  // The excavation documents fish and marine animals on the OUTER plaster faces.
  const fish=(cx,cy,l,h,seed,flip=1)=>{x.save();x.translate(cx,cy);x.scale(flip,1);x.rotate((noise(seed)-.5)*.20);x.beginPath();x.moveTo(-l*.46,0);x.bezierCurveTo(-l*.23,-h*.75,l*.33,-h*.65,l*.50,0);x.bezierCurveTo(l*.32,h*.57,-l*.24,h*.69,-l*.46,0);x.fillStyle=seed%2?'#a67e61':'#7c8270';x.globalAlpha=.62;x.fill();x.strokeStyle='#675d4b';x.globalAlpha=.8;x.lineWidth=2.1;x.stroke();x.beginPath();x.moveTo(-l*.43,0);x.lineTo(-l*.68,-h*.46);x.lineTo(-l*.65,h*.40);x.closePath();x.fillStyle='#9d7758';x.fill();x.stroke();x.beginPath();x.moveTo(-l*.08,-h*.45);x.lineTo(l*.07,-h*.80);x.lineTo(l*.25,-h*.35);x.stroke();x.beginPath();x.moveTo(l*.23,-h*.34);x.quadraticCurveTo(l*.08,0,l*.22,h*.32);x.stroke();x.beginPath();x.arc(l*.35,-h*.08,3.3,0,PI*2);x.fillStyle='#474c42';x.fill();for(let i=0;i<6;i++){x.beginPath();x.moveTo(-l*.30+i*l*.07,-h*.22);x.quadraticCurveTo(-l*.23+i*l*.07,0,-l*.3+i*l*.07,h*.25);x.lineWidth=1;x.stroke();}x.restore();};
  fish(184,180,180,62,4,1);fish(517,295,202,74,7,-1);fish(812,160,160,55,2,1);
  x.strokeStyle='#8c6c57';x.fillStyle='#a68866';x.lineWidth=3;
  x.save();x.translate(315,365);x.beginPath();x.moveTo(0,30);x.bezierCurveTo(-80,-47,-47,-70,0,-37);x.bezierCurveTo(58,-64,80,-28,0,30);x.closePath();x.globalAlpha=.56;x.fill();x.stroke();for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(0,30);x.quadraticCurveTo(i*10,-5,i*14,-35+Math.abs(i)*7);x.stroke();}x.restore();
  x.save();x.translate(692,379);x.globalAlpha=.57;x.beginPath();x.ellipse(0,-19,16,26,.1,0,PI*2);x.fill();for(let i=0;i<6;i++){x.beginPath();x.moveTo((i-2.5)*4,4);x.bezierCurveTo((i-2.5)*10,30,(i-2.5)*23,43,(i-2.5)*25,22);x.stroke();}x.restore();x.globalAlpha=1;
 }
 for(let i=0;i<12500;i++){const n=noise(i+73);x.fillStyle=(i%2?'rgba(61,45,29,':'rgba(245,235,208,')+(.018+n*.09)+')';x.fillRect(noise(i+29)*1024,noise(i+517)*512,.5+n*2,.5+n*1.3);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;return t;
}
function face(b,k,f,x,y,z,w,h,rotation=0){const g=new THREE.PlaneGeometry(w,h);b.geom(k,g,new THREE.Matrix4().compose(new THREE.Vector3(...f.p(x,y,z)),new THREE.Quaternion().setFromAxisAngle(UP,f.yaw+rotation),new THREE.Vector3(1,1,1)),1,true);g.dispose();}
// The cadastral edge fixes the frontage, not the fenestration survey.
const VALENCIA_HOST='cat-4057108YJ3945E_part7-0',VALENCIA_PODIUM='cat-4057108YJ3945E_part4-0';
const samePoint=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.10;
const sameEdge=(a,b,[p,q])=>(samePoint(a,p)&&samePoint(b,q))||(samePoint(a,q)&&samePoint(b,p));
function louversTexture(){
 const img=document.createElement('canvas');img.width=64;img.height=128;
 const x=img.getContext('2d');
 for(let y=0;y<128;y++){const t=y%8;x.fillStyle=['#45413d','#4d4840','#827764','#968571','#6d6458','#514a40','#3c3934','#383732'][t];x.fillRect(0,y,64,1);}
 const t=new THREE.CanvasTexture(img);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function valenciaFacade(b,K,f,len,surface,height,door,podium){
 const width=len-.22,lo=-width/2,street=1;
 const put=(mat,u,y,v,w,h,d)=>f.box(b,K(mat),u,surface+y,v*street,w,h,d);
 const from=(x)=>lo+x*width;
 // The short cadastral podium projects roughly 61 cm. Continue the same
 // cladding and louver runs at the correct depth, without a second facade.
 const spans=(a,c,y,h)=>{
  const left=from(a),right=from(c),low=y-h/2,high=y+h/2;
  if(!podium||low>=podium.height||right<=podium.lo||left>=podium.hi)return[[left,right,low,high,0]];
  const u=Math.max(left,podium.lo),v=Math.min(right,podium.hi),l=Math.min(high,podium.height),out=[];
  for(const [a0,b0,y0,y1,dz] of [[left,u,low,high,0],[u,v,low,l,podium.depth],[u,v,l,high,0],[v,right,low,high,0]])
   if(b0-a0>.005&&y1-y0>.005)out.push([a0,b0,y0,y1,dz]);
  return out;
 };
 const panel=(mat,a,c,y,h,v=.128,d=.075)=>{
  for(const [l,r,low,high,dz] of spans(a,c,y,h))put(mat,(l+r)/2,(low+high)/2,v+dz,r-l,high-low,d);
 };
 const rail=(a,c,y,h,v)=>{
  for(const [l,r,low,high,dz] of spans(a,c,y,h)){
   const u=(l+r)/2,w=r-l,yy=(low+high)/2;
   put('valenciaReveal',u,yy,v+dz,w+.012,high-low,.075);
   face(b,K('valenciaLouvers'),f,u,surface+yy,v+dz+.042,w,high-low);
  }
 };
 if(door){
  // The cut-out, frame and glass already modelled retain their location and size.
  const ranges=[[lo,door.u-door.w/2-.055],[door.u+door.w/2+.055,lo+width]];
  for(const [a,c] of ranges)if(c>a){const q=(a-lo)/width,r=(c-lo)/width;
   panel('valenciaBase',q,r,1.08,2.13,.185,.092);
   const railEnd=Math.min(r,.67);if(railEnd>q+.015)rail(q,railEnd,1.91,.37,.238);
   const slateStart=Math.max(q,.68);if(r>slateStart+.015)panel('valenciaSlate',slateStart,r,1.17,2.33,.246,.08);
  }
  return;
 }
 const scale=height/15.8,y=(v)=>v*scale;
 panel('valenciaBrick',0,1,(height+2.34)/2,height-2.34,.139,.11);
 panel('valenciaSlate',.68,.948,y(3.21),y(1.70),.224,.09);
 panel('valenciaTrim',0,.681,y(3.00),y(.75),.224,.10);
 // Two broad dark runs with brick between the upper interruptions.
 rail(.032,.683,y(3.80),y(.84),.264);
 rail(.049,.622,y(5.43),y(2.00),.246);
 for(const [a,c] of [[.762,.792],[.895,.917],[.956,.979]])rail(a,c,y(5.42),y(1.96),.246);
 for(const [a,c] of [[.80,.835],[.946,.967]])rail(a,c,y(3.37),y(1.50),.282);
 for(const [h,depth,mat] of [[.13,.52,'valenciaCap'],[.067,.55,'valenciaTrim'],[.105,.46,'valenciaCap']])
  panel(mat,0,1,y(4.40+h),y(h),depth/2+.10,depth);
 // Vertical piers, tall pale glazed lookout bays and asymmetrical balcony clusters.
 for(const at of [.156,.277,.408,.530,.626,.721,.824,.936]){
  const u=from(at);put('valenciaFin',u,y(10.73),.266,.25,y(7.23),.31);
  put('valenciaTrim',u-.07,y(10.76),.439,.08,y(7.20),.045);
 }
 const bay=(at,w,floor,large)=>{
  const u=from(at),base=y(floor),h=y(large?2.16:1.55),zz=large?.32:.227;
   b.box(K('valenciaReveal'),...f.p(u,surface+base+h/2,zz-.025),w+.08,h+.07,.11,f.yaw);
   b.box(K('valenciaBlind'),...f.p(u,surface+base+h*.40,zz+.046),w-.12,h*.58,.052,f.yaw);
   b.box(K('valenciaReveal'),...f.p(u,surface+base+h*.83,zz+.048),w-.12,h*.31,.039,f.yaw);
   b.box(K('glass'),...f.p(u,surface+base+h*.83,zz+.073),w-.17,h*.27,.02,f.yaw);
   for(const side of [-.5,.5])b.box(K('valenciaTrim'),...f.p(u+side*(w-.036),surface+base+h/2,zz+.075),.049,h+.06,.095,f.yaw);
   b.box(K('valenciaMetal'),...f.p(u,surface+base+h*.67,zz+.089),w,.05,.06,f.yaw);
   b.box(K('valenciaCap'),...f.p(u,surface+base-.029,zz+.091),w+.10,.081,.22,f.yaw);
 };
 for(const [at,w,large] of [[.112,1.48,false],[.217,2.19,true],[.344,1.29,false],[.467,2.16,true],[.575,1.79,true],[.671,1.60,true],[.779,2.10,true],[.879,1.86,true],[.968,1.03,false]])
  for(const level of [7.28,10.05,12.41])bay(at,w,level,large&&level!==7.28);
 function balcony(lo,hi,level,depth){
  const aa=from(lo),cc=from(hi),n=8,p=[],yy=y(level),profile=i=>depth+.20*Math.sin(i/n*PI)**1.5;
  for(let i=0;i<n;i++){const x=aa+(cc-aa)*i/n,xx=aa+(cc-aa)*(i+1)/n,v=profile(i),vv=profile(i+1);
   quad(p,f.p(x,surface+yy,.12),f.p(xx,surface+yy,.12),f.p(xx,surface+yy,vv),f.p(x,surface+yy,v));
   quad(p,f.p(x,surface+yy-.14,v),f.p(xx,surface+yy-.14,vv),f.p(xx,surface+yy,vv),f.p(x,surface+yy,v));
   const rise=level===7.18?.64:.80;
   for(const [dy,h,mat] of [[-.17,.048,'valenciaTrim'],[-.10,.052,'valenciaCap'],[-.046,.042,'valenciaTrim'],[rise,.046,'valenciaMetal']]){
    const yy0=surface+yy+dy,panel=[];
    quad(panel,f.p(x,yy0-h/2,v+.027),f.p(xx,yy0-h/2,vv+.027),
     f.p(xx,yy0+h/2,vv+.027),f.p(x,yy0+h/2,v+.027));
    if(dy===rise)quad(panel,f.p(x,yy0+h/2,v+.027),f.p(xx,yy0+h/2,vv+.027),
     f.p(xx,yy0+h/2,vv-.024),f.p(x,yy0+h/2,v-.024));
    b.raw(K(mat),panel);
   }
   put('valenciaMetal',x,yy+rise*.5,v-.02,.029,rise,.033);
  }
  b.raw(K('valenciaCap'),p);
  for(const x of [aa,cc]){put('valenciaCap',x,yy-.075,(depth+.12)/2,.095,.15,depth-.12);
   put('valenciaMetal',x,yy+.67,(depth+.12)/2,.046,.048,depth-.12);}
 }
 for(const [a,c,d] of [[.029,.302,.78],[.427,.672,.73],[.689,.984,.69]])balcony(a,c,7.18,d);
 balcony(.042,.147,10.0,.62);balcony(.041,.147,12.38,.63);
 for(const [h,t,d,mat] of [[.33,.16,.79,'valenciaCap'],[.26,.08,.91,'valenciaTrim'],[.14,.11,.95,'valenciaCap'],[.055,.046,.97,'valenciaTrim']])
  panel(mat,0,1,height-h,t,d/2+.095,d);
}
function rounded(w,d,r,n=7){const points=[];for(const[cx,cz,start]of[[w/2-r,d/2-r,0],[-w/2+r,d/2-r,PI/2],[-w/2+r,-d/2+r,PI],[w/2-r,-d/2+r,PI*1.5]])for(let j=0;j<=n;j++){const a=start+j*PI/2/n;points.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r]);}return points;}
function basin(b,K,f,x,z,y,{w=4.22,d=2.46,iw=3.06,id=1.56,h=.75,worn=false,fish=false}={}){
 const outer=rounded(w,d,.17),inner=rounded(iw,id,.15),v=[];
 for(let i=0;i<outer.length;i++){const j=(i+1)%outer.length,top=(ii)=>y+h-(worn?.018+noise(ii+42)*.038:0),p=(q,yy)=>f.p(x+q[0],yy,z+q[1]);quad(v,p(outer[i],y),p(outer[j],y),p(outer[j],top(j)),p(outer[i],top(i)));quad(v,p(outer[i],top(i)),p(outer[j],top(j)),p(inner[j],top(j)),p(inner[i],top(i)));quad(v,p(inner[j],y+.09),p(inner[i],y+.09),p(inner[i],top(i)),p(inner[j],top(j)));}
 b.raw(K('hydraulic'),v);slab(b,K('hydraulic'),inner.map(q=>f.world(x+q[0],z+q[1])),y+.095,.10);
 // Hydraulic half-round joints join the floor to each basin wall.
 for(const side of[-1,1])for(let j=0;j<5;j++){const a=j*PI/10,c=(j+1)*PI/10,zz=(d0,theta)=>z+side*(d0-.075+.075*Math.sin(theta)),yy=theta=>y+.095+.075*(1-Math.cos(theta)),p=[];quad(p,f.p(x-iw/2+.13,yy(a),zz(id/2,a)),f.p(x+iw/2-.13,yy(a),zz(id/2,a)),f.p(x+iw/2-.13,yy(c),zz(id/2,c)),f.p(x-iw/2+.13,yy(c),zz(id/2,c)));b.raw(K('hydraulic'),p);}
 if(fish){
  // The documented stop reads an exterior lateral face. Its fragment is
  // illustrative; do not mirror a miniature complete mural on all four sides.
  const key=kind=>['peces','pintura',kind].join('|'),gap=worn?.006:.005;
  for(const side of[-1,1])face(b,key(worn?(side===1?'frescoWorn':'frescoWornGhost'):'fresco'),f,x,y+h*.48,z+side*(d/2+gap),w-.30,h*.68,side<0?PI:0);
  for(const side of[-1,1])face(b,key(worn?'frescoWornGhost':'fresco'),f,x+side*(w/2+gap),y+h*.48,z,d-.27,h*.68,side>0?PI/2:-PI/2);
 }
}
function door(b,K,f,a,c,y,h,width=.5,opening=1,offset=0){const length=Math.hypot(c[0]-a[0],c[1]-a[1]),ux=(c[0]-a[0])/length,uz=(c[1]-a[1])/length,mid=length/2+offset;for(const[start,end]of[[0,mid-opening/2],[mid+opening/2,length]])if(end>start)wall(b,K('plaster'),f.world(a[0]+ux*start,a[1]+uz*start),f.world(a[0]+ux*end,a[1]+uz*end),y,y+h,width);wall(b,K('plaster'),f.world(a[0]+ux*(mid-opening/2),a[1]+uz*(mid-opening/2)),f.world(a[0]+ux*(mid+opening/2),a[1]+uz*(mid+opening/2)),y+2.12,y+h,width);}
function classicalColumn(b,K,f,x,z,y,height=3.05,{kind='plaster',paint=false}={}){f.box(b,K('ashlar'),x,y+.055,z,.44,.11,.47);const p=f.world(x,z);b.cylinder(K(kind),p.x,y+.16,p.z,.225,.225,.10,18);b.cylinder(K(kind),p.x,y+.26,p.z,.16,.21,.10,18);b.cylinder(K(kind),p.x,y+.33+(height-.73)/2,p.z,.13,.15,height-.73,20);b.cylinder(K(kind),p.x,y+height-.29,p.z,.195,.145,.18,18);f.box(b,K(kind),x,y+height-.10,z,.43,.15,.43);for(let i=0;i<8;i++){const an=i*PI/4;f.box(b,K(kind),x+Math.cos(an)*.16,y+height-.33,z+Math.sin(an)*.16,.06,.23,.09,-an);}
 if(paint){b.cylinder(K('red'),p.x,y+.55,p.z,.151,.153,.43,20);b.cylinder(K('blue'),p.x,y+height-.29,p.z,.197,.147,.178,18);}}
function pot(b,k,f,x,z,y,size=.7){const g=new THREE.LatheGeometry([[.07,0],[.11,.06],[.25,.30],[.24,.51],[.11,.69],[.09,.78],[.14,.81]].map(([a,h])=>new THREE.Vector2(a*size,h*size)),18);const m=new THREE.Matrix4().makeTranslation(...f.p(x,y,z));b.geom(k,g,m);g.dispose();}
function ringFloor(b,k,f,poly,holes,y){polygonFloor(b,k,poly.map(q=>f.world(...q)),y,holes.map(q=>q.map(p=>f.world(...p))));}
const FALLBACK_COORDINATE=[-.2724208162395955,39.677448167445206];
export function createDomus({record,project=projectDefault,heightAt=()=>30,visitData={},contextData={}}={}){
 const periods=domusPeriods.map(q=>({...q,...(visitData.readingLegend||[]).find(p=>p.id===q.id)})),COLORS=Object.fromEntries(periods.map(q=>[q.id,q.color]));
 const resources={materials:[],geometries:[],textures:[]},textures={};textures.valenciaLouvers=louversTexture();resources.textures.push(textures.valenciaLouvers);
 for(const k of['stone','rubble','earth','gravel','plaster','tiles','wood']){textures[k]=texture(k);resources.textures.push(textures[k]);}for(const k of['fresco','frescoWorn','frescoWornGhost','marbling','panels']){textures[k]=paintTexture(k);resources.textures.push(textures[k]);}
 for(const k of ['tablinumWorn','tablinumWornGhost']){textures[k]=tablinumPigment(k==='tablinumWorn');resources.textures.push(textures[k]);}
 const reg=contextData.registration||{},coordinate=reg.modelCoordinate||reg.coordinate||FALLBACK_COORDINATE,origin=project(...coordinate),yaw=reg.modelYaw??reg.yaw??.25,surface=heightAt(origin.x,origin.z),base=surface-(reg.baseDepth??1.15),ceiling=surface+2.35,deckY=base+.60,f=frame(origin.x,origin.z,yaw),c=Math.cos(yaw),s=Math.sin(yaw),local=p=>({x:(p.x-origin.x)*c-(p.z-origin.z)*s,z:(p.x-origin.x)*s+(p.z-origin.z)*c}),rotate=o=>[o[0]*c+o[2]*s,o[1],-o[0]*s+o[2]*c];
 const group=new THREE.Group();group.name='Domus dels Peixos · casa, museo y ciudad';const remains=new THREE.Group(),reconstruction=new THREE.Group(),hypotheses=new THREE.Group(),modern=new THREE.Group(),host=new THREE.Group(),ceilingGroup=new THREE.Group(),roof=new THREE.Group(),apronGroup=new THREE.Group(),modernShell=new THREE.Group();
 for(const[g,n]of[[remains,'restos y pintura conservada'],[reconstruction,'restitución de la vivienda romana'],[hypotheses,'hipótesis de alzados y usos'],[modern,'pasarelas y museografía'],[host,'edificio actual'],[ceilingGroup,'forjado e instalaciones'],[roof,'cubiertas romanas restituidas'],[apronGroup,'suelo exterior conservado'],[modernShell,'cerramiento actual']]){g.name='Domus · '+n;}
 group.add(remains,reconstruction,hypotheses,modern,host,ceilingGroup,apronGroup);reconstruction.add(roof);modern.add(modernShell);
 const a=new Batch(),r=new Batch(),h=new Batch(),m=new Batch(),u=new Batch(),ce=new Batch(),ro=new Batch(),shellBatch=new Batch();const K=(component,period='residencial')=>kind=>[component,period,kind].join('|'),box=(b,component,period,kind,x,y,z,w,hh,d,angle=0,tint=1)=>f.box(b,K(component,period)(kind),x,y,z,w,hh,d,angle,tint);
 const fallbackOutline=rectPoly(f,0,-.4,25,17),outline=contextData.coreOutline?clean(contextData.coreOutline,project):fallbackOutline,core=(contextData.coreBuildings||[]).map(q=>({...q,poly:clean(q.coordinates,project)}));
 const shells=(contextData.coreOutlines?.length?contextData.coreOutlines:[{parentId:'4057108YJ3945E',coordinates:outline.map(geo)}]).map(q=>({...q,poly:clean(q.coordinates,project),holes:(q.holes||[]).map(hole=>clean(hole,project))}));
 const archaeologicalPoly=[[-9.15,-7.75],[-4.2,-7.82],[.35,-7.65],[.65,-5.7],[2.7,-5.4],[9.65,-5.4],[10.0,4.25],[6.3,4.35],[6.1,5.05],[3.8,4.85],[3.3,2.7],[-9.5,2.7]],archaeologyWorld=archaeologicalPoly.map(q=>f.world(...q));
 // The broad excavation bed follows the contemporary shell. The measured house
 // occupies only its eastern core; the long western frontage is not a Roman room.
 for(const sh of shells){slab(a,K('limites')('earth'),sh.poly,base-.44,.35);polygonFloor(a,K('limites')('gravel'),sh.poly,base-.20,sh.holes);}
 slab(r,K('limites')('earth'),archaeologyWorld,base-.20,.38);
 // Dimensions remain metric; uncertain extents stop at archaeological limits.
 const rooms=[{id:'vestibulo',label:'Vestíbulo',x:-6.0,z:.1,w:4.1,d:3.6,period:'residencial'},
 {id:'taberna',label:'Posible taberna',x:-6.0,z:-4.86,w:4.1,d:4.90,period:'residencial'},
 {id:'cocina',label:'Cocina · estancia de servicio',x:-1.82,z:-5.45,w:3.44,d:3.70,period:'residencial'},
 {id:'atrio',label:'Patio central · atrio',x:0,z:0,w:7.31,d:3.50,period:'residencial'},
 {id:'tablinum',label:'Sala de recepción',x:7.06,z:0,w:4.26,d:5.50,period:'residencial'},
 {id:'balneum',label:'Baño o depósito',x:-2.32,z:-2.42,w:1.94,d:1.36,period:'reforma'}];
 for(const b of[a,r])for(const q of rooms){if(q.id==='balneum')continue;slab(b,K(q.id,q.period)(q.id==='taberna'?'earth':'lime'),rectPoly(f,q.x,q.z,q.w,q.d),base+(q.id==='tablinum'?.17:.02),q.id==='tablinum'?.20:.09);}
 for(const b of[a,r]){basin(b,K('impluvium','reforma'),f,0,0,base+.03,{worn:b===a,fish:true});basin(b,K('balneum','reforma'),f,-2.32,-2.42,base+.025,{w:1.94,d:1.36,iw:1.60,id:1.04,h:.27,worn:b===a});}
 const walls=[
 ['taberna',[-8.30,-7.55],[-3.72,-7.55],.51,.48],['taberna',[-8.30,-7.55],[-8.30,-2.18],.62,.50],['taberna',[-8.30,-2.18],[-3.72,-2.18],.44,.46],['taberna',[-3.72,-7.55],[-3.72,-2.18],.64,.50],
 ['cocina',[-3.72,-7.55],[.16,-7.55],.53,.50],['cocina',[.16,-7.55],[.16,-3.35],.65,.53],['cocina',[-3.72,-3.35],[-1.35,-3.35],.48,.50],['cocina',[-1.35,-3.35],[.16,-3.35],.48,.50],
 ['atrio',[-3.655,-1.75],[3.655,-1.75],.51,.32],['atrio',[-3.655,1.75],[3.655,1.75],.48,.32],['atrio',[-3.655,-1.75],[-3.655,-.80],.54,.34],['atrio',[-3.655,.80],[-3.655,1.75],.47,.34],['atrio',[3.655,-1.75],[3.655,-1.10],.48,.34],['atrio',[3.655,1.10],[3.655,1.75],.52,.34],
 ['tablinum',[4.93,-2.75],[9.19,-2.75],.65,.48],['tablinum',[9.19,-2.75],[9.19,2.75],.75,.51],['tablinum',[4.93,2.75],[9.19,2.75],.58,.48],['tablinum',[4.93,-2.75],[4.93,-1.12],.53,.48],['tablinum',[4.93,1.12],[4.93,2.75],.56,.48],
 ['limites',[.65,-5.3],[4.10,-5.3],.30,.40],['limites',[4.10,-5.3],[4.28,-3.30],.40,.45],['limites',[6.0,-4.38],[8.1,-4.42],.33,.39],['limites',[8.1,-4.42],[9.30,-3.53],.41,.43],['limites',[6.5,4.15],[9.30,3.65],.25,.43],['limites',[6.5,4.15],[6.2,3.1],.31,.39]
 ];
 for(let i=0;i<walls.length;i++){const[id,p,q,height,width]=walls[i];if(i===3){ruinWall(a,K(id),f,p,[-3.72,-5.16],base+.02,height,width,900+i*41);ruinWall(a,K(id),f,[-3.72,-4.15],q,base+.02,height,width,920+i*41);}else ruinWall(a,K(id),f,p,q,base+.02,height,width,900+i*41);}
 // Worn masonry, lost mortar and a few collapsed blocks remain local; there is
 // no uniformly tiled surface or invented regular grid of Roman dwellings.
 for(let i=0;i<45;i++){const row=walls[i%walls.length],p=row[1],q=row[2],t=noise(i+3),xx=p[0]+(q[0]-p[0])*t,zz=p[1]+(q[1]-p[1])*t;if(i%walls.length===3&&zz>-5.16&&zz<-4.15)continue;chippedBlock(a,K(row[0])('stone'),f,xx,base+row[3]-.045,zz,.12+noise(i+4)*.2,.08+noise(i+7)*.06,.11+noise(i+8)*.2,3020+i,noise(i)*PI);}
 // The two publications use different terms for the same small section.
 // Keep the 6 cm rhomboidal units, not an imposed repetitive herringbone.
 for(const b of[a,r])atriumCeramicPatch(b,K('spicatum'),f,-2.65,.88,base,b===a);
 for(const b of[a,r]){
  box(b,'taberna','residencial','stone',-7.86,base+.25,-4.55,.58,.50,1.12);
  box(b,'umbrales','residencial','ashlar',4.93,base+.245,0,.48,.15,2.24);for(const z of[-.93,.93])box(b,'umbrales','residencial','shadow',4.93,base+.327,z,.10,.008,.14);
  box(b,'umbrales','residencial','ashlar',-4.00,base+.13,.1,.40,.20,1.66);
  // A documented blocked connection can be read as a separate reform fabric.
  ruinWall(b,K('fases','reforma'),f,[-3.72,-5.16],[-3.72,-4.15],base+.03,b===a?.35:1.20,.49,6555);
 }
 const columns=[[-3.28,-1.50],[-3.28,1.50],[.12,1.50],[3.28,.10]];
 columns.forEach(([x,z],i)=>{box(a,'columnas','residencial','ashlar',x,base+.105,z,.44,.19,.47);const pp=f.world(x,z);if(i===2){a.cylinder(K('columnas')('plaster'),pp.x,base+.52,pp.z,.15,.15,.64,20);}else{a.cylinder(K('columnas')('shadow'),pp.x,base+.205,pp.z,.151,.151,.012,20);}classicalColumn(r,K('columnas','interpretacion'),f,x,z,base+.04,3.05,{paint:true});});
 // Fifth documented architectural element: fallen shaft and acanthus capital.
 const shaft=new THREE.CylinderGeometry(.15,.15,1.20,20);shaft.rotateZ(PI/2);a.geom(K('columnas')('plaster'),shaft,new THREE.Matrix4().makeRotationY(yaw+.12).setPosition(...f.p(2.13,base+.25,1.10)));shaft.dispose();for(const[xx,w,kind]of[[2.35,.42,'red'],[1.75,.22,'blue']]){const g=new THREE.CylinderGeometry(.151,.151,w,20);g.rotateZ(PI/2);a.geom(K('columnas','pintura')(kind),g,new THREE.Matrix4().makeRotationY(yaw+.12).setPosition(...f.p(xx,base+.25,1.10)));g.dispose();}
 box(a,'columnas','residencial','ashlar',2.96,base+.20,1.08,.43,.35,.43,.12);for(let i=0;i<6;i++)box(a,'columnas','residencial','plaster',2.80+i*.047,base+.37,1.08,.035,.13,.27,.2,.85+noise(i)*.1);
 function receptionRestitution(b){for(const side of[-1,1]){const z=side*2.498,rotation=side>0?PI:0;face(b,K('pinturas','pintura')('marbling'),f,7.04,base+.18+.62/2,z,3.81,.62,rotation);face(b,K('pinturas','pintura')('panels'),f,7.04,base+1.77,z,3.81,1.85,rotation);}face(b,K('pinturas','pintura')('marbling'),f,8.927,base+.48,0,4.98,.59,-PI/2);face(b,K('pinturas','pintura')('panels'),f,8.925,base+1.77,0,4.98,1.85,-PI/2);for(const z of[-2.50,2.50])box(b,'pinturas','pintura','ochre',7.04,base+.84,z,3.83,.035,.016);}
 const receptionFragment=K('pinturas','pintura');
 face(a,receptionFragment('tablinumWorn'),f,7.11,base+.399,-2.496,2.38,.426);
 face(a,receptionFragment('tablinumWornGhost'),f,7.54,base+.336,2.496,1.58,.27,PI);
 face(a,receptionFragment('tablinumWornGhost'),f,8.925,base+.347,.81,1.38,.33,-PI/2);
 // Full-height restitution uses the excavated alignments, with visibly separate
 // optional completions where no footprint survives. Heights are interpretive.
 for(const[id,p,q]of walls.slice(0,19)){if(id==='atrio')continue;if(id==='taberna'&&p[0]===-3.72&&q[0]===-3.72)continue;if(id==='cocina'&&p[0]===.16&&q[0]===.16)continue;if(id==='tablinum'&&p[0]===4.93&&q[0]===4.93)continue;wall(r,K(id)('stone'),f.world(...p),f.world(...q),base,base+.52,.49);wall(r,K(id,'interpretacion')('plaster'),f.world(...p),f.world(...q),base+.52,base+3.15,.46);}
 door(r,K('taberna','interpretacion'),f,[-3.72,-7.55],[-3.72,-2.18],base,3.15,.50,.94,.175);door(r,K('cocina','interpretacion'),f,[.16,-7.55],[.16,-3.35],base,3.15,.50,.88,.20);door(r,K('tablinum','interpretacion'),f,[4.93,-2.75],[4.93,2.75],base+.17,3.13,.48,2.24);
 for(const z of[-1.75,1.75])wall(r,K('atrio')('plaster'),f.world(-3.655,z),f.world(3.655,z),base,base+.55,.31);receptionRestitution(r);
 // A four-pitched roof has a real opening; roof geometry never seals the impluvium.
 const outer=[[-4.0,-2.25],[4.0,-2.25],[4.0,2.25],[-4.0,2.25]],inner=[[-2.18,-1.27],[2.18,-1.27],[2.18,1.27],[-2.18,1.27]];
 for(let i=0;i<4;i++){const j=(i+1)%4,p=[];quad(p,f.p(outer[i][0],base+3.57,outer[i][1]),f.p(outer[j][0],base+3.57,outer[j][1]),f.p(inner[j][0],base+3.16,inner[j][1]),f.p(inner[i][0],base+3.16,inner[i][1]));ro.raw(K('cubierta','interpretacion')('tile'),p);ro.beam(K('cubierta','interpretacion')('wood'),f.p(inner[i][0],base+3.09,inner[i][1]),f.p(inner[j][0],base+3.09,inner[j][1]),.075,1,8);for(let t=0;t<=1;t+=.125){const xx=outer[i][0]+(outer[j][0]-outer[i][0])*t,zz=outer[i][1]+(outer[j][1]-outer[i][1])*t,ix=inner[i][0]+(inner[j][0]-inner[i][0])*t,iz=inner[i][1]+(inner[j][1]-inner[i][1])*t;ro.beam(K('cubierta','interpretacion')('wood'),f.p(xx,base+3.51,zz),f.p(ix,base+3.10,iz),.037,1,8);}}
 gableRoof(ro,K('cubierta','interpretacion'),f,7.06,0,4.88,6.1,base+3.38,.95);gableRoof(ro,K('cubierta','interpretacion'),f,-6.0,-4.86,4.90,5.85,base+3.18,.70);gableRoof(ro,K('cubierta','interpretacion'),f,-1.82,-5.45,4.10,4.35,base+3.18,.65);
 classicalColumn(h,K('columnas','interpretacion'),f,3.28,-1.50,base+.04,3.05,{kind:'hypothesis'});classicalColumn(h,K('columnas','interpretacion'),f,.12,-1.50,base+.04,3.05,{kind:'hypothesis'});
 for(const[p,q]of[[[-8.6,2.3],[4.6,2.3]],[[-8.6,-1.9],[-8.6,2.3]]])wall(h,K('limites','interpretacion')('hypothesis'),f.world(...p),f.world(...q),base,base+2.9,.28);
 box(h,'impluvium','interpretacion','water',0,base+.37,0,2.98,.015,1.48);for(let i=0;i<5;i++)pot(h,K('taberna','interpretacion')('hypothesis'),f,-7.7+(i%3)*.45,-5.55+Math.floor(i/3)*.48,base+.06,.85);pot(h,K('cocina','interpretacion')('hypothesis'),f,-2.9,-6.5,base+.06,1.35);
 // Museum: warm excavation lighting, dark supports, timber deck and slender
 // metal railing interpreted from official photographs, not a certified route.
 const entryCoordinate=contextData.entry?.coordinate||contextData.focusCoordinates?.['domus-acceso']||[-.27229872,39.677419],entryPoint=project(...entryCoordinate);let entrySegment=null;for(let i=0;i<outline.length;i++){const aa=outline[i],cc=outline[(i+1)%outline.length],dx=cc.x-aa.x,dz=cc.z-aa.z,ll=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((entryPoint.x-aa.x)*dx+(entryPoint.z-aa.z)*dz)/ll)),point={x:aa.x+t*dx,z:aa.z+t*dz},distance=Math.hypot(point.x-entryPoint.x,point.z-entryPoint.z);if(!entrySegment||distance<entrySegment.distance)entrySegment={index:i,a:aa,b:cc,t,point,distance,length:Math.sqrt(ll)};}
 const localOutline=outline.map(local),bb={minX:Math.min(...localOutline.map(p=>p.x)),maxX:Math.max(...localOutline.map(p=>p.x)),minZ:Math.min(...localOutline.map(p=>p.z)),maxZ:Math.max(...localOutline.map(p=>p.z))};
 const deckSegments=[{x:-10.35,z:-.20,w:1.15,d:8.3},{x:-.4,z:3.45,w:19.7,d:1.15},{x:10.05,z:.7,w:1.15,d:6.7},{x:-4.9,z:-8.55,w:8.65,d:1.05}].filter(q=>rectPoly(f,q.x,q.z,q.w,q.d).every(p=>inside(p,outline)));
 for(const q of deckSegments){box(m,'pasarela','contemporanea','wood',q.x,deckY-.07,q.z,q.w,.14,q.d);const horizontal=q.w>q.d,aa=f.world(q.x-(horizontal?q.w/2:q.w/2),q.z-(horizontal?q.d/2:q.d/2)),bb0=f.world(q.x+(horizontal?q.w/2:-q.w/2),q.z+(horizontal?-q.d/2:q.d/2));railing(m,K('pasarela','contemporanea'),aa,bb0,deckY,1.02);const ef=edgeFrame(aa,bb0);ef.box(m,K('pasarela','contemporanea')('wood'),0,deckY+1.045,0,Math.hypot(aa.x-bb0.x,aa.z-bb0.z),.045,.055);}
 const supports=[];for(const[x,z]of[[-8.7,-1.55],[-4.7,3.0],[4.45,-3.36],[9.9,-3.25],[9.8,3.55],[-10.4,-5.6]])if(inside(f.world(x,z),outline)){const round=x<9&&z<3;supports.push({x,z,w:.38,d:.42,section:round?'circular':'rectangular'});if(round){const pp=f.world(x,z);m.cylinder(K('edificio','contemporanea')('black'),pp.x,(base+ceiling)/2,pp.z,.21,.21,ceiling-base,18);}else box(m,'edificio','contemporanea','black',x,(base+ceiling)/2,z,.38,ceiling-base,.42);box(ce,'edificio','contemporanea','black',x,ceiling-.17,-.2,.42,.34,9.4);}
 const frontCoordinates=contextData.entry?.frontage?.coordinates;
 const frontEdge=Array.isArray(frontCoordinates)&&frontCoordinates.length===2?frontCoordinates.map(q=>project(...q)):null;
 const mainFront=core.find(q=>q.id===VALENCIA_HOST),podiumPart=core.find(q=>q.id===VALENCIA_PODIUM);
 let valenciaFrontage=null,streetFrame=null,podium=null,doorU=0;
 if(frontEdge&&mainFront?.poly.some((a,i)=>sameEdge(a,mainFront.poly[(i+1)%mainFront.poly.length],frontEdge))
    &&entrySegment&&sameEdge(entrySegment.a,entrySegment.b,frontEdge)){
  const [p,q]=frontEdge,ff=edgeFrame(p,q),len=Math.hypot(q.x-p.x,q.z-p.z);
  const local=(p)=>[(p.x-ff.x)*Math.cos(ff.yaw)-(p.z-ff.z)*Math.sin(ff.yaw),(p.x-ff.x)*Math.sin(ff.yaw)+(p.z-ff.z)*Math.cos(ff.yaw)];
  if(len>24&&len<27&&ff.world(0,1).x>ff.x&&!inside(ff.world(0,1),outline)){
   streetFrame=ff;doorU=local(entrySegment.point)[0];
   const q2=podiumPart?.poly.map(local).sort((a,b)=>b[1]-a[1]);
   if(q2?.length&&q2[1][1]>.40&&q2[0][1]<.90&&Math.abs(q2[0][0]-q2[1][0])>5){
    const lo=Math.min(q2[0][0],q2[1][0]),hi=Math.max(q2[0][0],q2[1][0]);
    const depth=(q2[0][1]+q2[1][1])/2,ph=podiumPart.modelHeight??podiumPart.surfaceHeightEstimate??(Number(podiumPart.levels)||4)*3.05;
    podium={lo,hi,depth,height:ph,front:[ff.world(lo,depth),ff.world(hi,depth)]};
   }
   const probe=ff.world(0,1);
   valenciaFrontage={edge:frontCoordinates,part:VALENCIA_HOST,length:len,surface,
    outward:[probe.x-ff.x,probe.z-ff.z],evidence:'cadastral-plan-and-2014-frontage-photo',survey:false};
   if(podium){valenciaFrontage.podium={depth:podium.depth,span:podium.hi-podium.lo,height:podium.height};}
   valenciaFacade(shellBatch,K('acceso','contemporanea'),ff,len,surface,15.8,{u:doorU,w:5.2},podium);
  }
 }
 for(const sh of shells){polygonFloor(ce,K('edificio','contemporanea')('black'),sh.poly,ceiling,sh.holes);const area=sh.poly.reduce((v,p,i)=>v+p.x*sh.poly[(i+1)%sh.poly.length].z-sh.poly[(i+1)%sh.poly.length].x*p.z,0);
  for(let i=0;i<sh.poly.length;i++){const aa=sh.poly[i],cc=sh.poly[(i+1)%sh.poly.length],length=Math.hypot(cc.x-aa.x,cc.z-aa.z);if(length<.20)continue;const ef=edgeFrame(aa,cc,area>=0?1:-1),isEntrance=entrySegment&&Math.hypot(aa.x-entrySegment.a.x,aa.z-entrySegment.a.z)<.10&&Math.hypot(cc.x-entrySegment.b.x,cc.z-entrySegment.b.z)<.10;
   if(isEntrance&&length>6){const doorway=5.2,at=(entrySegment.t-.5)*length*(area>=0?1:-1);for(const[start,end]of[[-length/2,at-doorway/2],[at+doorway/2,length/2]])if(end>start)ef.box(shellBatch,K('edificio','contemporanea')('black'),(start+end)/2,(base-.18+ceiling)/2,0,end-start,ceiling-base+.18,.23);
    // Present entrance: glazed metal frame with masonry and a stone arch behind.
    // Photo-based proportions; no historical date is attributed to the arch.
    ef.box(shellBatch,K('acceso','contemporanea')('brick'),at+.66,surface+1.08,.12,3.42,2.16,.12);ring(shellBatch,K('acceso','contemporanea')('ashlar'),ef,at+.66,surface,.03,3.20,2.14,1.36,.24,.19,true);
    ef.box(shellBatch,K('acceso','contemporanea')('glass'),at,surface+1.10,-.28,doorway,2.18,.018);for(const xx of[-2.6,-1.35,.45,2.6])ef.box(shellBatch,K('acceso','contemporanea')('metal'),at+xx,surface+1.10,-.30,.055,2.20,.075);for(const yy of[0,1.42,2.20])ef.box(shellBatch,K('acceso','contemporanea')('metal'),at,surface+yy,-.30,doorway,.055,.075);ef.box(shellBatch,K('acceso','contemporanea')('steel'),at-1.7,surface+1.03,-.35,.035,.36,.035);ef.box(m,K('acceso','contemporanea')('ashlar'),at,surface-.065,0,doorway+.30,.13,1.05);ef.box(shellBatch,K('acceso','contemporanea')('black'),at,surface+2.27,-.25,doorway+.24,.13,.15);
   }else if(podium&&sh.id==='domus-host-2'){
    // This thin curbside volume used to draw an opaque black rectangle in
    // front of the registered entrance. Carry its original opening through
    // the outer skin, without moving the frame, glass, threshold or arch.
    const mat=K('edificio','contemporanea')('black');
    if(length>5){
     const depth=sameEdge(aa,cc,podium.front)?podium.depth:0;
     for(const [l,r] of [[podium.lo,Math.min(podium.hi,doorU-2.60)],[Math.max(podium.lo,doorU+2.60),podium.hi]])
      if(r>l)streetFrame.box(shellBatch,mat,(l+r)/2,(base-.18+ceiling)/2,depth,r-l,ceiling-base+.18,.22);
    }else{
     const probe=ef.world(0,0),x=probe.x-streetFrame.x,z=probe.z-streetFrame.z;
     const at=x*Math.cos(streetFrame.yaw)-z*Math.sin(streetFrame.yaw);
     wall(shellBatch,mat,aa,cc,base-.18,Math.abs(at-doorU)<2.60?surface:ceiling,.22);
    }
   }else wall(shellBatch,K('edificio','contemporanea')('black'),aa,cc,base-.18,ceiling,.22);ef.box(ce,K('edificio','contemporanea')('concrete'),0,ceiling+.13,0,length,.26,.26);
  }
 }
 // The museum installation is a separate modern layer. A small number
 // of warm light sources stays within the renderer's existing light budget.
 const installation=K('museografia','contemporanea');
 for(const [iz,z] of [-1.0,1.35].entries()){
  const y=ceiling-.19,points=[[-9.4,z],[-7.4,z],[2.65,z],[3.22,z+.145],[8.46,z+.145],[10,z+.145]];
  for(let i=1;i<points.length;i++){
   const [u,v]=points[i-1],[u1,v1]=points[i];
   ce.beam(installation('red'),f.p(u,y,v),f.p(u1,y,v1),iz===0?.033:.029,.94,10);
   ce.beam(installation('metal'),f.p(u,y-.10,v+.24),f.p(u1,y-.10,v1+.24),.023,.94,8);
  }
  for(const [u,v] of [[-8.2,z],[-4.0,z],[.1,z],[5.6,z+.145],[9.2,z+.145]]){
   box(ce,'museografia','contemporanea','metal',u,ceiling-.09,v+.12,.035,.16,.29);
   box(ce,'museografia','contemporanea','metal',u,ceiling-.021,v+.12,.097,.033,.24);
  }
 }
 const interiorLights=new THREE.Group();interiorLights.name='Domus · luz cálida del museo';modern.add(interiorLights);
 const museumFixtures=[[-5.5,.4,-4.1,.0,18],[0,2.3,.7,.13,26],[4.0,-1.8,4.85,-.65,22],[7.5,1.8,7.02,.52,19]];
 function fixtureCylinder(kind,position,direction,r0,r1,h){
  const g=new THREE.CylinderGeometry(r0,r1,h,14),m=new THREE.Matrix4().compose(position,new THREE.Quaternion().setFromUnitVectors(UP,direction),new THREE.Vector3(1,1,1));
  ce.geom(installation(kind),g,m);g.dispose();
 }
 for(const [u,z,targetU,targetZ,power] of museumFixtures){
  box(ce,'museografia','contemporanea','metal',u,ceiling-.20,z,.58,.047,.075);
  box(ce,'museografia','contemporanea','metal',u,ceiling-.29,z,.049,.156,.051);
  const pivot=new THREE.Vector3(...f.p(u,ceiling-.39,z));
  const direction=new THREE.Vector3(...f.p(targetU,base+.24,targetZ)).sub(pivot).normalize();
  fixtureCylinder('black',pivot,direction,.093,.083,.192);
  fixtureCylinder('metal',pivot.clone().addScaledVector(direction,.083),direction,.099,.098,.039);
  fixtureCylinder('light',pivot.clone().addScaledVector(direction,.108),direction,.066,.069,.009);
  // Point lights are supported by the same Atlas/Simulator layer transport.
  // Offset slightly toward each interpreted pool rather than washing the roof.
  const light=new THREE.PointLight('#ffd29b',power,8.5,2);
  light.position.copy(pivot).addScaledVector(direction,.46);interiorLights.add(light);
 }
 for(const[x,z]of[[-7.9,3.42],[2.8,3.42],[10.05,1.7]])if(inside(f.world(x,z),outline)){box(m,'pasarela','contemporanea','metal',x,deckY+.58,z,.045,1.16,.045);box(m,'pasarela','contemporanea','label',x,deckY+1.16,z,.58,.29,.028);}
 const upperRecords=core.length?core:[{id:'fallback',poly:outline,levels:5,surfaceHeightEstimate:16,holes:[]}],hostHeights=[];
 for(const part of upperRecords){const poly=part.poly;if(poly.length<3)continue;const levels=Number(part.levels)||4,estimate=part.surfaceHeightEstimate,raw=part.modelHeight??(levels===1&&estimate>7?3.05:estimate??levels*3.05),height=Math.max(3.0,Math.min(27,raw)),top=surface+height,holes=(part.holes||[]).map(q=>clean(q,project)),sgn=poly.reduce((v,p,i)=>v+p.x*poly[(i+1)%poly.length].z-poly[(i+1)%poly.length].x*p.z,0);hostHeights.push({id:part.id,height});polygonFloor(u,K('edificio','contemporanea')('roof'),poly,top,holes);
  for(let i=0;i<poly.length;i++){const aa=poly[i],cc=poly[(i+1)%poly.length],length=Math.hypot(cc.x-aa.x,cc.z-aa.z);if(length<.20)continue;wall(u,K('edificio','contemporanea')('plaster'),aa,cc,Math.min(top-.05,ceiling+.14),top,.17);if(valenciaFrontage&&part.id===VALENCIA_HOST&&sameEdge(aa,cc,frontEdge)){
    valenciaFacade(u,K('edificio','contemporanea'),streetFrame,valenciaFrontage.length,surface,height,null,podium);
    continue;
   }
   if(podium&&part.id===VALENCIA_PODIUM){
    if(!sameEdge(aa,cc,podium.front))wall(u,K('edificio','contemporanea')('valenciaSlate'),aa,cc,ceiling+.145,top,.179);
    continue;
   }
   const ef=edgeFrame(aa,cc,sgn>=0?1:-1),probe=ef.world(0,-.1),outer=!core.some(q=>q!==part&&inside(probe,q.poly));if(!outer)continue;wall(u,K('edificio','contemporanea')('concrete'),aa,cc,top-.13,top+.07,.24);const floors=Math.max(0,Math.floor((height-3.2)/2.85)),cols=Math.floor(length/2.6);for(let row=0;row<floors;row++)for(let col=0;col<cols;col++){const at=-length/2+(col+.5)*length/cols;darkWindow(u,K('edificio','contemporanea'),ef,at,surface+3.25+row*2.85,-.10,Math.min(1.32,length/cols-.68),1.48,row>0&&col%3===1&&length>8);}}
 }
 a.finish(remains,resources,textures);r.finish(reconstruction,resources,textures);h.finish(hypotheses,resources,textures);m.finish(modern,resources,textures);u.finish(host,resources,textures);ce.finish(ceilingGroup,resources,textures);ro.finish(roof,resources,textures);shellBatch.finish(modernShell,resources,textures);
 const apronData=contextData.surfaceApron;let apronMesh=null;if(apronData?.vertices?.length&&apronData?.indices?.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(apronData.vertices.flatMap(([x,z])=>[x,heightAt(x,z)+.004,z]),3));g.setIndex(apronData.indices.flat());g.computeVertexNormals();const mat=new THREE.MeshStandardMaterial({color:'#9b987e',roughness:1,side:THREE.DoubleSide});apronMesh=new THREE.Mesh(g,mat);apronMesh.name='Domus · restitución del suelo exterior';apronMesh.receiveShadow=true;apronMesh.userData={surfaceApron:true,domusFabric:true,component:'entorno',period:'contemporanea',baseColor:mat.color.clone(),baseMap:null,baseBumpMap:null};apronGroup.add(apronMesh);resources.geometries.push(g);resources.materials.push(mat);}
 const meshes=[];group.traverse(q=>{if(q.isMesh&&q.userData.domusFabric){q.userData.archaeologicalSite='domus';if(isPreservedPaint(q.userData.materialKind))q.material.alphaTest=q.userData.materialKind.startsWith('tablinum')?.084:.046;meshes.push(q);}});group.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(group),remainsBounds=new THREE.Box3().setFromObject(remains),state={selected:'domus-conjunto',readingMode:'materials',mode:'current',active:false,sectionOpen:false,hypotheses:true,roofOpen:true,coverShown:true,opening:1};
 const defs=[
 ['conjunto','La Domus bajo la ciudad',0,0,surface+5,[25,24,30],[18,17,21],['edificio'],'contemporanea',false,0,'current',50],
 ['acceso','El acceso desde la ciudad',-10,1,surface+.8,[-7,3,6],[-5,2,4],['acceso','edificio'],'contemporanea',false,0,'current',62],
 ['museo','El espacio musealizado',-.3,.3,base+.50,[-5.5,1.6,2.1],[-3.8,1.5,2.0],['pasarela','edificio','impluvium'],'contemporanea',true,-1,'current',72],
 ['vestibulo','Entrar en la vivienda',-5.8,.15,base+.15,[-4,5.4,5.2],[-3,3.5,3.6],['vestibulo','umbrales'],'residencial',false,-1,'cut',62],
 ['atrio','Patio central · atrio',0,0,base+.2,[5.5,7.5,6.8],[3.8,5.5,4.8],['atrio','impluvium','columnas'],'residencial',false,-1,'cut',58],
 ['impluvium','El impluvium y el agua',0,0,base+.35,[3.8,4.0,4.2],[2.8,2.9,3.1],['impluvium'],'reforma',false,-1,'cut',60],
 ['peces','Pinturas de peces y fauna marina',.2,1.24,base+.4,[1.4,1.4,1.55],[.6,.70,1.10],['peces','impluvium'],'pintura',true,-1,'cut',55],
 ['columnas','Columnas, huellas y color',.25,1.5,base+.5,[2.6,3.2,2.9],[1.9,2.2,2.3],['columnas'],'pintura',true,-1,'cut',60],
 ['compluvium','La abertura sobre el patio',0,0,base+2.4,[5.0,6.0,5.8],[3.8,4.8,4.5],['cubierta','columnas'],'interpretacion',false,-1,'historical',60],
 ['taberna','La posible taberna junto al acceso',-6,-4.86,base+.2,[-4.5,6.3,5.8],[-3.2,4.5,4],['taberna','fases'],'residencial',false,-1,'cut',60],
 ['cocina','Cocina y estancia de servicio',-1.82,-5.45,base+.16,[4.0,5.5,4.7],[2.8,3.8,3.3],['cocina'],'residencial',false,-1,'cut',60],
 ['balneum','Baño o depósito hidráulico',-2.32,-2.42,base+.15,[2.2,3.6,2.8],[1.5,2.6,2],['balneum'],'reforma',false,-1,'cut',59],
 ['tablinum','La sala de recepción',7.06,0,base+.27,[-4.6,6.5,5.8],[-3.3,4.5,4],['tablinum','pinturas'],'residencial',false,-1,'cut',60],
 ['pinturas','Verdes, rojos y mármoles pintados',7.1,-2.49,base+.48,[-1.8,1.1,3.4],[-1.1,.8,2.4],['pinturas'],'pintura',true,-1,'cut',58],
 ['umbrales','Umbrales y puertas',4.93,0,base+.24,[-2.0,2.8,2.5],[-1.4,2,1.8],['umbrales'],'residencial',true,-1,'cut',59],
 ['pavimentos','Pavimentos y opus spicatum',-2.65,.87,base+.07,[1.35,2.8,1.45],[.8,1.8,.95],['spicatum','atrio'],'residencial',true,-1,'cut',53],
 ['limites','Lo que la excavación deja abierto',6.5,4.32,base+.22,[5.5,6.8,6.2],[3.8,4.6,4.3],['limites'],'residencial',false,-1,'cut',61],
 ['fases','La casa se transforma',-3.72,-4.7,base+.3,[-3.3,4.3,3.3],[-2.2,3.2,2.3],['fases','balneum'],'reforma',false,-1,'cut',61],
 ['historica','Una restitución de la casa romana',.2,-.4,base+1.0,[3.5,36,4.2],[2,26,2.6],['atrio','tablinum','cubierta'],'interpretacion',false,-1,'historical',53],
 ['entorno','La Domus dentro de Sagunto',0,0,surface+5,[42,37,43],[30,26,31],[],'contemporanea',false,0,'current',48]
 ];
 const focuses={};for(const[short,label,x,z,y,offset,closeOffset,components,period,interiorView,floor,recommendedMode,fov]of defs){const id='domus-'+short,p=f.world(x,z),target=new THREE.Vector3(p.x,y,p.z);focuses[id]={id,label,target,coordinates:geo(p),offset:rotate(offset),closeOffset:rotate(closeOffset),components,regionId:period,readingLayer:period,period,kind:short==='conjunto'?'overview':'feature',bounds:new THREE.Box3(target.clone().addScalar(-2),target.clone().addScalar(2)),fitBounds:false,interiorView,floor,recommendedMode,requiresSection:recommendedMode==='cut',minDistance:interiorView?.3:1.1,fov,closeScale:false,sourceConfidence:floor===-1?'published-plan-proportionally-registered':'registered-urban-context'};}
 focuses['domus-conjunto'].bounds=bounds.clone();focuses['domus-conjunto'].fitBounds=true;focuses['domus-compluvium'].roofOpen=false;focuses['domus-historica'].bounds=new THREE.Box3().setFromPoints(archaeologyWorld.flatMap(p=>[new THREE.Vector3(p.x,base,p.z),new THREE.Vector3(p.x,base+3.5,p.z)]));focuses['domus-historica'].fitBounds=true;
 if(entrySegment){const q=focuses['domus-acceso'];q.target.set(entryPoint.x,surface+1.4,entryPoint.z);q.coordinates=geo(entryPoint);q.offset=[13,11,10];q.closeOffset=[3.4,.6,1.8];q.bounds=new THREE.Box3(q.target.clone().addScalar(-3),q.target.clone().addScalar(3));}
 const getFocus=(id,mode=state.mode)=>{const q=focuses[id];if(!q)return null;if(id==='domus-conjunto'&&mode!=='current'){const target=new THREE.Vector3(...f.p(0,base+.4,-.4));return{...q,target,bounds:new THREE.Box3().setFromPoints(archaeologyWorld.flatMap(p=>[new THREE.Vector3(p.x,base,p.z),new THREE.Vector3(p.x,base+3.5,p.z)])),offset:rotate([3.5,36,4.2]),closeOffset:rotate([2,26,2.6]),floor:-1,fitBounds:true};}return q;};
 const planComponents=[{id:'edificio',label:'Edificio actual sobre la Domus',period:'contemporanea',coordinates:outline.map(geo),kind:'building',floors:[0],interpretive:false}];for(const q of rooms)planComponents.push({id:q.id,label:q.label,period:q.period,coordinates:rectPoly(f,q.x,q.z,q.w,q.d).map(geo),kind:'room',stopId:'domus-'+q.id,closed:true,floors:[-1],interpretive:true});
 planComponents.push({id:'impluvium',label:'Impluvium',period:'reforma',coordinates:rectPoly(f,0,0,4.22,2.46).map(geo),kind:'room',stopId:'domus-impluvium',closed:true,floors:[-1],interpretive:false},{id:'spicatum',label:'Opus spicatum',period:'residencial',coordinates:rectPoly(f,-2.65,.88,.65,.43).map(geo),kind:'room',stopId:'domus-pavimentos',closed:true,floors:[-1],interpretive:true});
 for(let i=0;i<walls.length;i++){const[id,p,q]=walls[i];planComponents.push({id:'muro-'+i,label:'Muro conservado',period:'residencial',coordinates:[f.world(...p),f.world(...q)].map(geo),kind:'wall',stopId:'domus-'+(id==='limites'?'limites':id),floors:[-1],interpretive:true});}for(let i=0;i<columns.length;i++){const[x,z]=columns[i];planComponents.push({id:'columna-'+i,label:'Soporte documentado',period:'residencial',coordinates:rectPoly(f,x,z,.44,.47).map(geo),kind:'room',stopId:'domus-columnas',closed:true,floors:[-1],interpretive:true});}for(let i=0;i<deckSegments.length;i++){const q=deckSegments[i];planComponents.push({id:'pasarela-'+i,label:'Pasarela museográfica',period:'contemporanea',coordinates:rectPoly(f,q.x,q.z,q.w,q.d).map(geo),kind:'path',stopId:'domus-museo',closed:true,floors:[-1],interpretive:true});}
 const plan={id:'domus',label:'Domus dels Peixos · estancias y ciudad',coordinate:geo(origin),outline:outline.map(geo),archaeologyOutline:archaeologyWorld.map(geo),components:planComponents,stops:Object.values(focuses).map(q=>({id:q.id,label:q.label,coordinates:q.coordinates,regionId:q.regionId,readingLayer:q.readingLayer,floor:q.floor,sourceConfidence:q.sourceConfidence})),floors:[{id:-1,label:'Vivienda romana',elevation:base},{id:0,label:'Ciudad actual',elevation:surface}],note:'Dimensiones de Antoni, Hernández y De Antonio (2002); disposición contrastada con la planta de Hernández publicada por Hurtado Mullor (2021, fig. 1.2). Registro gráfico aproximado dentro de la parcela actual: no es un levantamiento georreferenciado del subsuelo. Baño y sala de recepción tienen interpretaciones funcionales en debate.'};
 function repaint(){for(const mesh of meshes){const d=mesh.userData,mat=mesh.material;mat.color.copy(d.baseColor);mat.map=d.baseMap;mat.bumpMap=d.baseBumpMap;if(state.readingMode==='periods'){mat.color.set(COLORS[d.period]||'#acae9c');if(!isPreservedPaint(d.materialKind))mat.map=null;mat.bumpMap=null;}mat.emissive.set(d.materialKind==='light'?'#ffe1ac':focuses[state.selected]?.components.includes(d.component)?'#ae8b55':'#000000');mat.emissiveIntensity=d.materialKind==='light'?.65:.038;mat.needsUpdate=true;}}
 function setPresentation(settings={}){for(const key of['mode','opening','coverShown','roofOpen','hypotheses'])if(settings[key]!==undefined)state[key]=settings[key];if(settings.selected!==undefined)state.active=!!settings.selected;state.sectionOpen=state.mode==='cut';const historic=state.mode==='historical',opened=state.mode==='cut';remains.visible=!historic;modern.visible=!historic;modernShell.visible=!opened;host.visible=!historic&&(!opened||state.coverShown);ceilingGroup.visible=!historic&&(!opened||state.coverShown);const raw=opened?Math.max(0,Math.min(1,state.opening)):0,t=raw*raw*(3-2*raw),view=rotate([-18,0,24]),away=new THREE.Vector3(-view[0],0,-view[2]).normalize().multiplyScalar(77*t);away.y=19*t;host.position.copy(away);ceilingGroup.position.copy(away);for(const parent of[host,ceilingGroup])parent.traverse(q=>{if(!q.isMesh)return;const mat=q.material,original=DEFS[q.userData.materialKind]?.opacity??1;mat.opacity=original*(1-.84*t);mat.transparent=mat.opacity<1;mat.depthWrite=t<.04&&original===1;mat.needsUpdate=true;});reconstruction.visible=historic;hypotheses.visible=historic&&!!state.hypotheses;roof.visible=!state.roofOpen;interiorLights.visible=state.active&&state.mode==='current';apronGroup.visible=state.active;group.updateMatrixWorld(true);return{...state};}
 const selectFocus=id=>{state.selected=id&&focuses[id]?id:null;repaint();return getFocus(id);},setReadingMode=mode=>{state.readingMode=mode==='periods'?'periods':'materials';repaint();},setSection=open=>{setPresentation({mode:open?'cut':'current'});return state.sectionOpen;};
 const bindGround=finalHeightAt=>{if(typeof finalHeightAt!=='function')return;if(apronMesh){const p=apronMesh.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,finalHeightAt(p.getX(i),p.getZ(i))+.004);p.needsUpdate=true;apronMesh.geometry.computeVertexNormals();}for(const focus of Object.values(focuses)){if(focus.floor===-1)continue;for(const key of['offset','closeOffset']){const v=focus[key],y=finalHeightAt(focus.target.x+v[0],focus.target.z+v[2]);if(Number.isFinite(y)&&focus.target.y+v[1]<y+1.2)v[1]=y+1.2-focus.target.y;}}};
 const cutSpec=apronData?.cut||contextData.cut,hostBounds=localBounds(shells.flatMap(q=>q.poly),local),cutCenter=f.world((hostBounds.minX+hostBounds.maxX)/2,(hostBounds.minZ+hostBounds.maxZ)/2),cut={center:cutSpec?.center||cutCenter,width:cutSpec?.width??hostBounds.maxX-hostBounds.minX+1.4,depth:cutSpec?.depth??hostBounds.maxZ-hostBounds.minZ+1.4,yaw:cutSpec?.yaw??yaw,floorY:base-.79,clipContext:false,permanent:false};
 const stats={modelVersion:'v19',atrium:[7.31,3.5],impluviumOuter:[4.22,2.46],impluviumInner:[3.06,1.56],impluviumHeight:.75,kitchen:[3.44,3.70],balneum:[1.94,1.36],tablinum:[4.26,5.50],bench:[.58,1.12],documentedArchitecturalElements:5,restitutedSupports:6,wallSegments:walls.length,stops:defs.length,selectableRooms:rooms.length+2,interiorViews:defs.filter(q=>q[9]).length,hostBuildings:core.length,interiorLights:interiorLights.children.length,meshes:meshes.length,triangles:meshes.reduce((n,q)=>n+(q.geometry.index?.count||q.geometry.attributes.position.count)/3,0),paint:'Huellas fragmentarias de pigmento exterior en actual y corte; figuras marinas ilustradas en histórica. En el tablinum se distingue el zócalo fragmentario de los paneles verdes restituidos.',hypocaust:false,phase:'Casa de época imperial; reformas y ocupaciones sucesivas',verticalPlacement:'interpretativa',survey:false};
 const qa={impluviumPaint:{traceFaces:1,ghostFaces:3,historicalIllustrationFaces:4,fieldSurvey:false,materialSamplesOnly:true,sourceIds:['dp-excavacion2002','dp-nino2019']},baseY:base,surfaceY:surface,ceilingY:ceiling,deckY,frame:{x:origin.x,z:origin.z,yaw},modelRegistration:{coordinate:geo(origin),yaw,baseDepth:surface-base,method:'Proportional registration of published plan inside contemporary cadastral outline; not an underground survey'},coreBuildingIds:core.map(q=>q.id),coreOutlines:shells.map(q=>({id:q.parentId,polygon:q.poly})),archaeologyOutline:archaeologyWorld,entry:entrySegment?{coordinate:geo(entrySegment.point),segment:[entrySegment.a,entrySegment.b],source:'Present entrance on Calle València; opening proportions interpreted from photography'}:null,rooms,columns,fallenColumn:{x:2.13,z:1.10,length:1.20,paint:['blue','red']},supports,deckSegments,hostHeights,sectionGroups:{host:host.name,ceiling:ceilingGroup.name},valenciaFrontage,museumFabric:{photoBased:true,fixtureCount:4,lightingApproximation:true,survey:false},atriumCeramic:{tileSideM:.06,fragileOnly:true,estimatedLayout:true},tablinumPaint:{documentedSkirting:true,fragmentsOnlyInRemains:true,repairsInHistoricalOnly:true,faceAndExtentSurveyed:false},sourcePlan:'Antoni, Hernández y De Antonio2002 fig8 + F. J. Hernández plan published in Hurtado Mullor2021 fig1.2; functional revisions Peñalver2019',archaeologyElevationSurvey:false};
 const visit={focuses,bounds,plan,stats,qa,periods,getFocus,selectFocus,setReadingMode,setSection,bindGround,getState:()=>({...state}),sectionAvailable:true,metadata:{model:'documented-interpretation',interiorSurvey:false,sourcePlan:qa.sourcePlan,modern:'Registered host footprint; museum decking, supports, services and lights interpreted from official photographs',historical:'Measured rooms and preserved arrangements; upper walls, roofs, additional columns, water and furnishings are interpretations',evidence:'The atrium, impluvium, reception room, kitchen and hydraulic basin retain published dimensions. Function of the basin and reception room remains debated.'},renderStops:['domus-conjunto','domus-museo','domus-atrio','domus-peces','domus-tablinum','domus-historica']};
 group.userData.visit=visit;group.userData.resources=resources;group.userData.ownedResources=resources;group.userData.landmarkId='domus';repaint();setPresentation();
 return{id:'domus',group,remains,reconstruction,hypotheses,modern,host,apron:apronGroup,ceiling:ceilingGroup,roofs:[{object:roof}],roof,point:focuses['domus-conjunto'].target.clone(),views:{offset:focuses['domus-conjunto'].offset,closeOffset:focuses['domus-conjunto'].closeOffset},view:{target:focuses['domus-conjunto'].target.clone(),offset:focuses['domus-conjunto'].offset,closeOffset:focuses['domus-conjunto'].closeOffset},cut,currentMask:{...cut},historicalMask:{...cut},containsSubsurface:(x,z)=>shells.some(q=>inside({x,z},q.poly)&&!q.holes.some(hole=>inside({x,z},hole))),stats,visit,setPresentation,setSection,exclusions:shells.map(q=>q.poly),patches:[],excludedBuildingIds:[...new Set([...core.map(q=>q.id),'203064322'])],excludedRoadIds:[]};
}
