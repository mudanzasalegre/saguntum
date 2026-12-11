import * as THREE from 'three';

// V21 · Two separate places on the castle hillside. The cemetery enclosure is
// cartographic; individual graves and the cave interiors are typological. The
// iron menorah belongs to a modern rupestrian closure, never a medieval gate.
const PI=Math.PI,UP=new THREE.Vector3(0,1,0),IDENTITY=new THREE.Matrix4();
const LON=111320*Math.cos(39.679*PI/180);
const projectDefault=(lon,lat)=>({x:(lon+.278)*LON,z:(39.679-lat)*111320});
const geo=p=>[-.278+p.x/LON,39.679-p.z/111320];
const noise=n=>{const q=Math.sin(n*127.13+34.19)*43758.5453;return q-Math.floor(q);};
const key=(component,period,kind)=>[component,period,kind].join('|');
const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
export const necropolisPeriods=[
 {id:'funeraria',label:'Fosas y losas',color:'#c9b58d'},
 {id:'rupestre',label:'Roca y cavidades',color:'#b1aaa0'},
 {id:'transformaciones',label:'Transformaciones y niveles',color:'#b88c76'},
 {id:'contemporanea',label:'Accesos y paisaje actual',color:'#80a7ac'},
 {id:'interpretacion',label:'Restitución e hipótesis',color:'#b6a1bf'}
];
const MATERIALS={
 limestone:{color:'#bab5a5',texture:'limestone',roughness:1},
 warmStone:{color:'#b9a589',texture:'limestone',roughness:1},
 rock:{color:'#ada994',texture:'rock',roughness:1},
 innerRock:{color:'#93917e',texture:'rock',roughness:1},
 mortar:{color:'#8f8570',texture:'earth',roughness:1},
 earth:{color:'#937860',texture:'earth',roughness:1},
 graveFill:{color:'#817267',texture:'fineGravel',roughness:1},
 cemeteryGravel:{color:'#8d8073',texture:'fineGravel',roughness:1},
 cemeteryWalk:{color:'#b8ae98',texture:'fineGravel',roughness:1},
 lidLimestone:{color:'#adafa8',texture:'weatheredLid',roughness:1},
 lidWarm:{color:'#b0aa9d',texture:'weatheredLid',roughness:1},
 gravel:{color:'#b6a58a',texture:'gravel',roughness:1},
 silt:{color:'#a99579',texture:'earth',roughness:1},
 dark:{color:'#5c5e51',texture:'rock',roughness:1},
 metal:{color:'#5e4d3d',roughness:.74,metalness:.3},
 coping:{color:'#c3bca9',texture:'limestone',roughness:1},
 leaf:{color:'#727961',roughness:.98},
 trunk:{color:'#71654e',texture:'wood',roughness:1},
 label:{color:'#c5bba5',roughness:.88},
 hypothesis:{color:'#b6a1bf',roughness:.9,opacity:.38}
};
function texture(kind){
 if(typeof document==='undefined'){const t=new THREE.DataTexture(new Uint8Array([219,217,204,255]),1,1);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;}
 const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#ddd8ca';q.fillRect(0,0,256,256);
 if(kind==='rock')for(let i=0;i<45;i++){const yy=i*5.8+noise(i)*2;q.beginPath();q.moveTo(0,yy);for(let x=0;x<=256;x+=8)q.lineTo(x,yy+Math.sin(x*.041+i)*1.35);q.strokeStyle='rgba(69,65,49,'+(.07+noise(i+1)*.17)+')';q.lineWidth=.4+noise(i+3)*1.5;q.stroke();}
 if(kind==='limestone')for(let i=0;i<32;i++){const x=noise(i+3)*256,y=noise(i+12)*256;q.beginPath();q.moveTo(x,y);q.lineTo(x+9+noise(i)*27,y-3+noise(i+2)*7);q.strokeStyle=i%3?'rgba(65,60,45,.10)':'rgba(255,250,228,.34)';q.lineWidth=.6+noise(i)*1.7;q.stroke();}
 if(kind==='fineGravel')for(let i=0;i<1450;i++){
  const x=noise(i+71)*256,y=noise(i+159)*256,r=.37+noise(i+351)*1.76;
  q.fillStyle=i%3?'rgba(75,63,56,.20)':'rgba(242,229,210,.43)';
  q.beginPath();q.moveTo(x-r,y-.25*r);q.lineTo(x+.1*r,y-.83*r);q.lineTo(x+r,y+.12*r);q.lineTo(x-.16*r,y+.57*r);q.closePath();q.fill();
 }
 if(kind==='weatheredLid')for(let i=0;i<210;i++){
  const x=noise(i+31)*256,y=noise(i+163)*256,r=1.5+noise(i+342)*8.8;
  q.fillStyle=i%3?'rgba(76,75,68,.10)':'rgba(251,249,230,.16)';
  q.beginPath();q.moveTo(x-r,y);q.lineTo(x-.58*r,y-.55*r);q.lineTo(x+r,y-.29*r);q.lineTo(x+.6*r,y+.42*r);q.closePath();q.fill();
 }
 if(kind==='wood')for(let i=0;i<80;i++){q.fillStyle='rgba(55,39,22,.08)';q.fillRect(i*3.4,0,.4+noise(i)*1.8,256);}
 for(let i=0;i<7000;i++){const light=i%3===0;q.fillStyle=(light?'rgba(255,250,229,':'rgba(51,45,32,')+(.025+noise(i+4)*.12)+')';const r=.5+noise(i+11)*(kind==='gravel'?3.5:1.45);q.fillRect(noise(i)*256,noise(i+47)*256,r,r*.7);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
class Batch{
 constructor(){this.parts=new Map();const g=new THREE.BoxGeometry(1,1,1);this.cube=g.toNonIndexed();g.dispose();}
 geom(k,geometry,matrix=IDENTITY,tint=1){const g=geometry.index?geometry.toNonIndexed():geometry;if(!g.attributes.normal)g.computeVertexNormals();let a=this.parts.get(k);if(!a){a={p:[],n:[],u:[],c:[]};this.parts.set(k,a);}const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(matrix);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(matrix);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();a.p.push(v.x,v.y,v.z);a.n.push(nv.x,nv.y,nv.z);const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z);a.u.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/2.1,(ay>ax&&ay>az?v.z:v.y)/2.1);a.c.push(tint,tint,tint);}if(g!==geometry)g.dispose();}
 raw(k,p,tint=1){if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geom(k,g,IDENTITY,tint);g.dispose();}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(Math.min(w,h,d)<=0)return;this.geom(k,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 beam(k,a,b,r=.025,sides=6,tint=1){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v);if(d.length()<.001)return;const g=new THREE.CylinderGeometry(r,r,d.length(),sides);this.geom(k,g,new THREE.Matrix4().compose(v.add(w).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()),new THREE.Vector3(1,1,1)),tint);g.dispose();}
 finish(group,resources,textures){for(const[k,a]of this.parts){const[component,period,kind]=k.split('|'),def=MATERIALS[kind],map=def.texture?textures[def.texture]:null;const mat=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map,vertexColors:true,side:THREE.DoubleSide,transparent:def.opacity!==undefined,opacity:def.opacity??1,depthWrite:def.opacity===undefined});if(map){mat.bumpMap=map;mat.bumpScale=kind.includes('Rock')||kind==='rock'?.047:.027;}
   const g=new THREE.BufferGeometry();for(const[n,array,size]of[['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(array,size));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,mat);mesh.name='Necrópolis · '+component+' · '+kind;mesh.castShadow=kind!=='hypothesis';mesh.receiveShadow=true;mesh.userData={necropolisFabric:true,archaeologicalSite:'necropolis',component,period,materialKind:kind,baseColor:mat.color.clone(),baseMap:mat.map,baseBumpMap:mat.bumpMap,baseOpacity:mat.opacity};group.add(mesh);resources.geometries.push(g);resources.materials.push(mat);}
  this.cube.dispose();}
}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)yes=!yes;}return yes;}
function surface(b,k,poly,holes,y,tint=1,step=.75){const all=[...poly,...holes.flat()],tri=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p.x,-p.z)),holes.map(h=>h.map(p=>new THREE.Vector2(p.x,-p.z)))),p=[];
 function emit(a,c,d,level=0){const e=[[a,c,d],[c,d,a],[d,a,c]].sort((u,v)=>Math.hypot(v[1].x-v[0].x,v[1].z-v[0].z)-Math.hypot(u[1].x-u[0].x,u[1].z-u[0].z))[0];if(typeof y==='function'&&Math.hypot(e[1].x-e[0].x,e[1].z-e[0].z)>step&&level<16){const m={x:(e[0].x+e[1].x)/2,z:(e[0].z+e[1].z)/2};emit(e[0],m,e[2],level+1);emit(m,e[1],e[2],level+1);return;}for(const v of[a,c,d])p.push(v.x,typeof y==='function'?y(v.x,v.z):y,v.z);}
 for(const t of tri)emit(...t.map(i=>all[i]));b.raw(k,p,tint);}
function skirt(b,k,poly,top,bottom,tint=1,skipEdge=null){const p=[],at=(h,v)=>typeof h==='function'?h(v.x,v.z):h;for(let i=0;i<poly.length;i++){const a=poly[i],c=poly[(i+1)%poly.length];if(skipEdge?.(a,c))continue;const n=typeof top==='function'||typeof bottom==='function'?Math.max(1,Math.ceil(Math.hypot(c.x-a.x,c.z-a.z)/.24)):1;for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,s={x:a.x+(c.x-a.x)*u,z:a.z+(c.z-a.z)*u},t={x:a.x+(c.x-a.x)*v,z:a.z+(c.z-a.z)*v};quad(p,[s.x,at(top,s),s.z],[t.x,at(top,t),t.z],[t.x,at(bottom,t),t.z],[s.x,at(bottom,s),s.z]);}}b.raw(k,p,tint);}
const rectangle=(x,z,w,d)=>[{x:x-w/2,z:z-d/2},{x:x+w/2,z:z-d/2},{x:x+w/2,z:z+d/2},{x:x-w/2,z:z+d/2}];
function clipAtZ(poly,z,below){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ai=below?a.z<=z:a.z>=z,bi=below?b.z<=z:b.z>=z;if(ai)out.push(a);if(ai!==bi){const t=(z-a.z)/(b.z-a.z);out.push({x:a.x+(b.x-a.x)*t,z});}}return out;}
function chipped(b,k,x,y,z,w,h,d,seed=0,yaw=0,rough=.035){const cut=Math.min(w,d)*.13,raw=[[-w/2+cut,-d/2],[w/2-cut*.8,-d/2],[w/2,-d/2+cut],[w/2,d/2-cut],[w/2-cut,d/2],[-w/2+cut*.8,d/2],[-w/2,d/2-cut*.7],[-w/2,-d/2+cut]],co=Math.cos(yaw),si=Math.sin(yaw),at=(p,yy)=>[x+p[0]*co+p[1]*si,yy,z-p[0]*si+p[1]*co],lo=raw.map(p=>at(p,y)),hi=raw.map((p,i)=>at([p[0]*(.95+noise(seed+i)*.055),p[1]*(.95+noise(seed+i+18)*.055)],y+h+(noise(seed+i+36)-.5)*rough)),v=[];
 for(let i=1;i<7;i++)v.push(...hi[0],...hi[i],...hi[i+1],...lo[0],...lo[i+1],...lo[i]);for(let i=0;i<8;i++)quad(v,lo[i],lo[(i+1)%8],hi[(i+1)%8],hi[i]);b.raw(k,v,.82+noise(seed+20)*.22);}
function stoneWall(b,component,a,c,ground,height=.62,width=.32,seed=0){
 const dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx),nx=-dz/len,nz=dx/len;
 const at=(d,offset=0)=>({x:a.x+dx*d/len+nx*offset,z:a.z+dz*d/len+nz*offset});
 const K=kind=>key(component,'contemporanea',kind),baseN=Math.ceil(len/.47),faceN=Math.ceil(len/.42);
 const grade=d=>{const p=at(d);return ground(p.x,p.z);};
 // One uninterrupted backing, keeping the cartographic wall line and its
 // height envelope. The exposed joints do not line up between courses.
 for(let i=0;i<baseN;i++){
  const u=len*i/baseN,v=len*(i+1)/baseN,lo=Math.min(grade(u),grade(v))-.09,hi=Math.min(grade(u),grade(v))+height*.94,p=at((u+v)/2);
  b.box(K('mortar'),p.x,(lo+hi)/2,p.z,v-u+.008,hi-lo,width*.71,angle,.84);
 }
 for(let r=0;r<4;r++){
  const n=r===3?faceN-1:faceN+(r%2),edges=[0];
  for(let i=1;i<n;i++)edges.push((i+(noise(seed+r*97+i)-.50)*.63+(r%2?.18:-.14))*len/n);
  edges.push(len);
  for(let i=0;i<n;i++){
   const u=edges[i],v=edges[i+1],d=(u+v)/2,j=seed+i+r*89;
   if(v-u<.055)continue;
   const shift=(noise(j+44)-.5)*.043,p=at(d,shift),y=grade(d);
   const cap=r===3,h=cap?.105:height/3,coal=cap?height:r*height/3,w=width*(cap?.99:.99+noise(j+23)*.1);
   const kind=cap?(i%4?'coping':'limestone'):((i+r*3)%5?'warmStone':'limestone');
   chipped(b,K(kind),p.x,y+coal+(noise(j+58)-.5)*.035,p.z,v-u-.014,h*(.84+.19*noise(j+77)),w,j,angle+(noise(j+64)-.5)*.05,cap?.041:.047);
  }
 }
}

function roughPanel(b,k,a,c,bottom,top,seed=0,rough=.055){const len=Math.hypot(c.x-a.x,c.z-a.z),nx=-(c.z-a.z)/len,nz=(c.x-a.x)/len,cols=Math.max(3,Math.ceil(len/.24)),rows=8,p=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const at=(u,v)=>{const f=u/cols,t=v/rows,e=u===0||u===cols||v===0||v===rows?0:(Math.sin(u*.9+v*1.7+seed)*.55+Math.sin(v*3.1+u*.3)*.45)*rough;return[a.x+(c.x-a.x)*f+nx*e,bottom+(top-bottom)*t+(v===0||v===rows?0:Math.sin(u*1.3+v*.8+seed)*rough*.32),a.z+(c.z-a.z)*f+nz*e];};quad(p,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));}b.raw(k,p,.86+noise(seed)*.12);}
function scatter(b,poly,ground,holes=[],seed=0,count=110){const xs=poly.map(p=>p.x),zs=poly.map(p=>p.z),minX=Math.min(...xs),minZ=Math.min(...zs),w=Math.max(...xs)-minX,d=Math.max(...zs)-minZ;for(let i=0;i<count;i++){const x=minX+noise(seed+i)*w,z=minZ+noise(seed+i+181)*d;if(!inside({x,z},poly)||holes.some(h=>inside({x,z},h)))continue;const y=ground(x,z);if(i%9===0){const p=[];for(let n=0;n<3;n++){const a=n*PI/3+.4,r=.06+noise(i)*.1,h=.12+noise(i+12)*.15;p.push(x-Math.cos(a)*r,y,z-Math.sin(a)*r,x+Math.cos(a)*r,y,z+Math.sin(a)*r,x,y+h,z);}b.raw(key('vegetacion','contemporanea','leaf'),p,.83+noise(i)*.15);}else chipped(b,key('suelo','contemporanea','rock'),x,y,z,.06+noise(i)*.09,.035,.05+noise(i+20)*.09,seed+i,noise(i)*PI,.02);}}
function olive(b,p,ground,seed=0){const y=ground(p.x,p.z),K=kind=>key('olivos','contemporanea',kind);b.beam(K('trunk'),[p.x,y,p.z],[p.x+.07,y+1.4,p.z],.09,8);for(let i=0;i<5;i++){const a=i*PI*2/5,tx=p.x+Math.cos(a)*.68,tz=p.z+Math.sin(a)*.68;b.beam(K('trunk'),[p.x+.04,y+.8,p.z],[tx,y+1.7,tz],.04);const g=new THREE.IcosahedronGeometry(.72,1);g.scale(1,.83,.92);b.geom(K('leaf'),g,new THREE.Matrix4().makeTranslation(tx,y+1.8,tz),.83+noise(seed+i)*.15);g.dispose();}}
function pitPolygon(t){const{x,z,w,length}=t;return[{x:x-w*.34,z:z-length*.5},{x:x+w*.34,z:z-length*.5},{x:x+w*.50,z:z+length*.43},{x:x+w*.34,z:z+length*.5},{x:x-w*.34,z:z+length*.5},{x:x-w*.50,z:z+length*.43}];}
function tombLids(lids,t){
 const n=3+t.seed%2,weights=Array.from({length:n},(_,i)=>.8+noise(t.seed+i*31)*.4),total=weights.reduce((a,b)=>a+b,0);let run=t.z-t.length*.50;
 for(let j=0;j<n;j++){
  const v=j/(n-1),span=weights[j]*t.length/total,zz=run+.5*span,ww=t.w*(.74+.27*v),seed=t.seed+300+j;
  const kind=(t.seed+j*3)%5?'lidLimestone':'lidWarm',yaw=(noise(t.seed+j+22)-.5)*.084;
  chipped(lids,key('losas','funeraria',kind),t.x+(noise(t.seed+j)-.5)*.09,t.y+.085,zz,ww+.20,.15+noise(t.seed+j+9)*.12,span*.954,seed,yaw,.095);
  run+=span;
 }
}
function tomb(b,lids,fill,t,closed=true){const poly=pitPolygon(t),floor=t.y-.78,K=kind=>key('fosas','funeraria',kind);surface(b,K('dark'),poly,[],floor,.85);skirt(b,K('mortar'),poly,t.y+.10,floor,.87);for(let i=0;i<poly.length;i++){const a=poly[i],c=poly[(i+1)%poly.length],len=Math.hypot(c.x-a.x,c.z-a.z),count=Math.max(1,Math.ceil(len/.44)),yaw=-Math.atan2(c.z-a.z,c.x-a.x);for(let row=0;row<3;row++)for(let j=0;j<count;j++){const f=(j+.5)/count;chipped(b,key('mamposteria','funeraria',j%3?'limestone':'warmStone'),a.x+(c.x-a.x)*f,floor+.035+row*.28,a.z+(c.z-a.z)*f,len/count*.96,.26,.22,t.seed+i*31+j+row*113,yaw,.035);}}
 surface(fill,key('rellenos','contemporanea','graveFill'),poly,[],t.y-.055,.96);
 if(closed)tombLids(lids,t);
 return{poly,floor};}
function gate(b,a,c,ground){const dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),x=(a.x+c.x)/2,z=(a.z+c.z)/2,y=ground(x,z),K=kind=>key('acceso','contemporanea',kind);for(const p of[a,c])b.box(K('metal'),p.x,ground(p.x,p.z)+.67,p.z,.055,1.34,.055);for(const h of[.18,1.08])b.box(K('metal'),x,y+h,z,len,.035,.035,yaw);for(let i=1;i<8;i++){const f=i/8;b.box(K('metal'),a.x+dx*f,y+.64,a.z+dz*f,.018,1.19,.018);}return{x,z,y};}
function cameraFocus(id,label,p,y,offset,closeOffset,components,period,mode,archFocus,interior=false,fov=55){const target=new THREE.Vector3(p.x,y,p.z);return{id:'necro-'+id,label,target,coordinates:geo(p),offset,closeOffset,components,period,regionId:period,readingLayer:period,recommendedMode:mode,requiresSection:mode==='cut',archFocus,mapScope:archFocus,floor:interior?-1:0,interiorView:interior,kind:id==='conjunto'||id==='hipogeos'?'overview':'feature',bounds:new THREE.Box3(target.clone().addScalar(-1.7),target.clone().addScalar(1.7)),fitBounds:false,minDistance:interior?.2:.7,fov,closeScale:false,sourceConfidence:archFocus==='hipogeos'?'typological-interior-and-photographic-exterior':'cartographic-enclosure-and-typological-graves'};}
function worldBounds(poly,minY,maxY){return new THREE.Box3().setFromPoints(poly.flatMap(p=>[new THREE.Vector3(p.x,minY,p.z),new THREE.Vector3(p.x,maxY,p.z)]));}

export function createNecropolis({record={},project=projectDefault,heightAt=()=>50,visitData={},contextData={}}={}){
 const coordinate=record.coordinate||[-.2794151,39.67643805],secondary=record.secondaryLocations?.[0]?.coordinate||[-.2771781,39.6766811],cem=project(...coordinate),hyp=project(...secondary),resources={geometries:[],materials:[],textures:[]},textures={};for(const t of new Set(Object.values(MATERIALS).map(v=>v.texture).filter(Boolean))){textures[t]=texture(t);resources.textures.push(textures[t]);}
 const group=new THREE.Group(),remains=new THREE.Group(),reconstruction=new THREE.Group(),hypotheses=new THREE.Group();group.name='Necrópolis judía · cementerio y cavidades separadas';remains.name='Necrópolis · fábrica y roca conservadas';reconstruction.name='Necrópolis · lecturas históricas';hypotheses.name='Necrópolis · hipótesis opcionales';group.add(remains,reconstruction,hypotheses);
 const cemBase=new THREE.Group(),cemModern=new THREE.Group(),cemLids=new THREE.Group(),cemFill=new THREE.Group(),cemHistorical=new THREE.Group(),cemSection=new THREE.Group(),cemSectionCover=new THREE.Group(),cemHypotheses=new THREE.Group(),cemApron=new THREE.Group();cemBase.name='Cementerio · fosas y terreno';cemModern.name='Cementerio · acondicionamiento actual';cemLids.name='Cementerio · losas conservadas';cemFill.name='Cementerio · rellenos de protección';cemHistorical.name='Cementerio · losas restituidas';cemSection.name='Cementerio · secuencia analítica';cemSectionCover.name='Cementerio · superficie del corte analítico';cemApron.name='Cementerio · enlace con ladera';remains.add(cemBase,cemModern,cemLids,cemFill,cemSection,cemSectionCover,cemApron);reconstruction.add(cemHistorical);hypotheses.add(cemHypotheses);
 const fallback=[[-10.084,.785],[-9.818,4.547],[.111,4.859],[10.375,-2.032],[9.724,-6.329],[-.308,-1.831]],cemOutline=record.footprint?.length?record.footprint.map(p=>project(...p)):fallback.map(([x,z])=>({x:cem.x+x,z:cem.z+z}));
 if(cemOutline.length>2&&Math.hypot(cemOutline[0].x-cemOutline.at(-1).x,cemOutline[0].z-cemOutline.at(-1).z)<.01)cemOutline.pop();
 const cemMask={center:{x:cem.x,z:cem.z-.65},width:23,depth:14,yaw:0,clipContext:false,clipTerrain:false,permanent:true},cemWindow=rectangle(cemMask.center.x,cemMask.center.z,cemMask.width,cemMask.depth),rawTop=(x,z)=>heightAt(x,z)+.055;
 const positions=[[-8.3,2.55,.85,1.9],[-6.55,2.45,.90,2.15],[-4.75,2.28,.82,1.95],[-2.9,2.30,.88,2.15],[-1.05,2.2,.90,2.02],[.8,1.4,.86,2.1],[2.65,.3,.85,2.04],[4.5,-.85,.88,2.13],[6.35,-2,.82,1.92],[8.15,-3.4,.82,1.9],[-2.45,-.25,.72,1.53],[.05,-.55,.71,1.56]];
 const tombs=positions.map(([x,z,w,length],i)=>({id:'tumba-'+(i+1),x:cem.x+x,z:cem.z+z,w,length,y:rawTop(cem.x+x,cem.z+z),seed:1100+i*121,covered:![2,7,10].includes(i)}));
 const cemTop=(x,z)=>{let y=rawTop(x,z);for(const t of tombs){const dx=Math.max(0,Math.abs(x-t.x)-t.w*.62),dz=Math.max(0,Math.abs(z-t.z)-t.length*.55),d=Math.hypot(dx,dz);if(d<.65){const f=1-THREE.MathUtils.smoothstep(d,0,.65);y=y*(1-f)+t.y*f;}}return y;};
 const sectionAt={x:cem.x-8.6,z:cem.z+4.12},sectionY=cemTop(sectionAt.x,sectionAt.z),sectionBox=rectangle(sectionAt.x,sectionAt.z,1.45,.56),sectionFloor=sectionY-1.12;
 const a=new Batch(),m=new Batch(),l=new Batch(),fl=new Batch(),hl=new Batch(),sec=new Batch(),sc=new Batch(),ap=new Batch(),cemHoles=tombs.map(pitPolygon);
 // A solid strip separates the illustrative cut from the grave field. Separate
 // triangulations avoid a long hole bridge crossing a neighbouring grave.
 surface(a,key('suelo','funeraria','cemeteryGravel'),clipAtZ(cemOutline,cem.z+3.72,true),cemHoles,cemTop,.97,.23);surface(a,key('suelo','funeraria','cemeteryGravel'),clipAtZ(cemOutline,cem.z+3.72,false),[sectionBox],cemTop,.97,.23);surface(ap,key('cem-apron','contemporanea','earth'),cemWindow,[cemOutline],rawTop,.97);surface(sc,key('suelo','funeraria','cemeteryGravel'),sectionBox,[],cemTop,.97);
 cemMask.floorY=Math.min(...cemWindow.map(p=>heightAt(p.x,p.z)))-1.3;
 // Grave structure exists beneath protective fills, so opening does not replace
 // painted dark polygons with a fictitious interior. Individual positions remain
 // a typological sample inside the cartographic enclosure.
 const graveQA=[];for(const t of tombs){const q=tomb(a,l,fl,t,t.covered);tombLids(hl,t);graveQA.push({...t,polygon:q.poly,floor:q.floor});}
 const north=[cemOutline[4],cemOutline[5],cemOutline[0]],south=[cemOutline[1],cemOutline[2],cemOutline[3]];for(let i=0;i<north.length-1;i++)stoneWall(m,'cerramiento',north[i],north[i+1],rawTop,.54,.34,900+i*100);for(let i=0;i<south.length-1;i++)stoneWall(m,'contencion',south[i],south[i+1],rawTop,.48,.32,1300+i*100);
 const gateA={x:cem.x+9.77,z:cem.z-4.85},gateB={x:cem.x+10.12,z:cem.z-3.25},gatePoint=gate(m,gateA,gateB,rawTop);
 for(const p of[{x:cem.x-8.8,z:cem.z+.65},{x:cem.x+7.8,z:cem.z-5.1}])olive(m,p,rawTop,p.x*7);
 // A short interior strip, between the north enclosure and the visible
 // rows. It is an approximate registration of the compacted path alongside
 // the cypresses, not a mapped route or a new connection through the gate.
 const walkA=north[0],walkB=north[1],walkL=Math.hypot(walkB.x-walkA.x,walkB.z-walkA.z);
 const walkPoint=(t,h)=>({x:walkA.x+(walkB.x-walkA.x)*t+(walkB.z-walkA.z)*h/walkL,z:walkA.z+(walkB.z-walkA.z)*t-(walkB.x-walkA.x)*h/walkL});
 const walkClip=[[.155,.34],[.32,.32],[.56,.36],[.74,.35],[.86,.42],[.88,.70],[.85,.99],[.71,1.04],[.52,.98],[.34,1.00],[.18,.92]].map(([t,h])=>walkPoint(t,h));
 const walkY=(x,z)=>cemTop(x,z)+.021;
 const walkK=key('sendero-interior','contemporanea','cemeteryWalk');
 surface(m,walkK,walkClip,[],walkY,.99,.23);
 scatter(m,cemOutline,cemTop,[...cemHoles,sectionBox,walkClip],2200,95);

 // Two conceptual earth bands explain the reported raising of the burial level.
 // The small section and its thickness are didactic, never a surveyed trench.
 surface(sec,key('niveles','transformaciones','earth'),sectionBox,[],sectionFloor,.90);
 skirt(sec,key('niveles','transformaciones','silt'),sectionBox,cemTop,sectionY-.55,.92);skirt(sec,key('niveles','transformaciones','earth'),sectionBox,sectionY-.55,sectionFloor,.88);
 for(let row=0;row<2;row++)for(let i=0;i<3;i++)chipped(sec,key('niveles','transformaciones','limestone'),sectionAt.x-.43+i*.38,sectionY-.94+row*.58,sectionAt.z+.22,.34,.13,.12,3900+i+row*100,0,.025);
 a.finish(cemBase,resources,textures);m.finish(cemModern,resources,textures);l.finish(cemLids,resources,textures);fl.finish(cemFill,resources,textures);hl.finish(cemHistorical,resources,textures);sec.finish(cemSection,resources,textures);sc.finish(cemSectionCover,resources,textures);ap.finish(cemApron,resources,textures);
 // Surface shading follows the continuous grade already used to build the
 // terrace instead of emphasizing every triangle edge as a ridge. The
 // terrain receives shadows from the masonry, but does not self-shadow
 // across the shallow overlap with a contemporary path.
 for(const g of[cemBase,cemModern,cemSectionCover])for(const mesh of g.children){
  if(!['cemeteryGravel','cemeteryWalk'].includes(mesh.userData.materialKind))continue;
  const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal,rad=.23;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),dx=(cemTop(x+rad,z)-cemTop(x-rad,z))/(2*rad),dz=(cemTop(x,z+rad)-cemTop(x,z-rad))/(2*rad);
   const length=Math.hypot(dx,1,dz);
   n.setXYZ(i,-dx/length,1/length,-dz/length);
  }
  n.needsUpdate=true;mesh.castShadow=false;
 }


 const hypoBase=new THREE.Group(),hypoRoof=new THREE.Group(),hypoSection=new THREE.Group(),hypoModern=new THREE.Group(),hypoHistory=new THREE.Group(),hypoSpec=new THREE.Group(),hypoApron=new THREE.Group();hypoBase.name='Hipogeos · roca y cámaras tipológicas';hypoRoof.name='Hipogeos · cubierta de roca desmontable';hypoSection.name='Hipogeos · caras analíticas del corte de roca';hypoModern.name='Hipogeos · cierre contemporáneo';hypoHistory.name='Hipogeos · interpretación de usos';hypoSpec.name='Hipogeos · cierre propuesto sin inscripción';hypoApron.name='Hipogeos · contacto con la ladera';remains.add(hypoBase,hypoRoof,hypoSection,hypoModern,hypoApron);reconstruction.add(hypoHistory);hypotheses.add(hypoSpec);
 const floor=heightAt(hyp.x,hyp.z)+.12,faceX=hyp.x+1.8,topOfRock=(x,z)=>Math.max(floor+2.32,heightAt(x,z)+.09)+Math.sin(x*3.1+z*.7)*.032,hypMask={center:{x:hyp.x+2,z:hyp.z},width:16,depth:12,yaw:0,clipContext:false,clipTerrain:false,permanent:true},hypWindow=rectangle(hypMask.center.x,hypMask.center.z,hypMask.width,hypMask.depth);hypMask.floorY=Math.min(...hypWindow.map(p=>heightAt(p.x,p.z)))-.4;
 const rockOutline=[{x:faceX,z:hyp.z-5.35},{x:hyp.x+7.95,z:hyp.z-5.35},{x:hyp.x+9.15,z:hyp.z-4.35},{x:hyp.x+9.15,z:hyp.z+5.25},{x:faceX,z:hyp.z+5.25}];
 // The small entry landing grades only the west-facing mouths. Every outside
 // edge and the rear apron retain the hillside elevation, closing the terrain
 // window instead of exposing the background through a vertical height gap.
 const approachWeight=(x,z)=>THREE.MathUtils.smoothstep(x,hyp.x-1.3,faceX)*(1-THREE.MathUtils.smoothstep(x,faceX,faceX+.85))*(1-THREE.MathUtils.smoothstep(Math.abs(z-hyp.z),4.6,5.65));
 const approach=(x,z)=>{const native=heightAt(x,z)+.045,t=approachWeight(x,z);return native*(1-t)+(floor-.035)*t;};
 const hb=new Batch(),hr=new Batch(),hc=new Batch(),hm=new Batch(),hh=new Batch(),hs=new Batch(),ha=new Batch(),roofPolys=[],chambers=[];
 const chamberDefs=[{id:'oeste',x:4.65,z:-3.35,w:2.45,d:4.4,y:floor,niche:false},{id:'central',x:4.90,z:-.10,w:2.25,d:4.7,y:floor+.10,niche:true},{id:'sur',x:4.32,z:3.10,w:2.30,d:3.4,y:floor+.02,niche:false}];
 for(let i=0;i<chamberDefs.length;i++){
  const d=chamberDefs[i],x=hyp.x+d.x,z=hyp.z+d.z,west=x-d.d/2,east=x+d.d/2,north=z-d.w/2,south=z+d.w/2,ceiling=d.y+2.08,doorW=i===1?.89:1.04,doorH=i===1?1.68:1.56;
  const poly=[{x:west,z:north+.15},{x:west+.18,z:north},{x:east-.17,z:north+.04},{x:east,z:north+.16},{x:east+.03,z:south-.13},{x:east-.14,z:south},{x:west+.14,z:south-.03},{x:west,z:south-.15}],K=kind=>key('camara','rupestre',kind);
  surface(hb,K('innerRock'),poly,[],(xx,zz)=>d.y+.012*Math.sin(xx*3.3+zz*.9),.94,.5);
  roughPanel(hb,K('innerRock'),{x:west,z:north+.15},{x:west,z:z-doorW/2},d.y,ceiling,5000+i,.045);roughPanel(hb,K('innerRock'),{x:west,z:z+doorW/2},{x:west,z:south-.15},d.y,ceiling,5100+i,.045);roughPanel(hb,K('innerRock'),{x:west,z:z-doorW/2},{x:west,z:z+doorW/2},d.y+doorH,ceiling,5200+i,.03);
  for(let n=0;n<poly.length-1;n++){const aa=poly[n],bb=poly[n+1];if(Math.abs(aa.x-west)<.001&&Math.abs(bb.x-west)<.001)continue;if(d.niche&&n===3)continue;roughPanel(hb,K('innerRock'),aa,bb,d.y,ceiling,5300+i*30+n,.052);}
  // Replace the back wall segment by a genuine, unassigned recess.
  let niche=null;if(d.niche){const nx=east+.015,nz=z+.12,nw=.78,ny=d.y+.47,nh=.74,nd=.46;roughPanel(hb,key('hornacina','transformaciones','innerRock'),{x:nx,z:north+.16},{x:nx,z:nz-nw/2},d.y,ceiling,5601,.03);roughPanel(hb,key('hornacina','transformaciones','innerRock'),{x:nx,z:nz+nw/2},{x:nx,z:south-.13},d.y,ceiling,5602,.03);roughPanel(hb,key('hornacina','transformaciones','innerRock'),{x:nx,z:nz-nw/2},{x:nx,z:nz+nw/2},d.y,ny,5603,.02);roughPanel(hb,key('hornacina','transformaciones','innerRock'),{x:nx,z:nz-nw/2},{x:nx,z:nz+nw/2},ny+nh,ceiling,5604,.02);const pp=[],A=[nx,ny,nz-nw/2],B=[nx+nd,ny,nz-nw/2],C=[nx+nd,ny,nz+nw/2],D=[nx,ny,nz+nw/2];quad(pp,A,B,C,D);quad(pp,A,[nx,ny+nh,nz-nw/2],[nx+nd,ny+nh,nz-nw/2],B);quad(pp,D,C,[nx+nd,ny+nh,nz+nw/2],[nx,ny+nh,nz+nw/2]);quad(pp,[nx,ny+nh,nz-nw/2],[nx,ny+nh,nz+nw/2],[nx+nd,ny+nh,nz+nw/2],[nx+nd,ny+nh,nz-nw/2]);quad(pp,B,[nx+nd,ny+nh,nz-nw/2],[nx+nd,ny+nh,nz+nw/2],C);hb.raw(key('hornacina','transformaciones','innerRock'),pp,.83);niche={x:nx,z:nz,y:ny,width:nw,height:nh,depth:nd};}
  const hall=rectangle((faceX+west)/2,z,west-faceX,doorW);surface(hb,key('umbral','rupestre','innerRock'),hall,[],d.y,.94);roughPanel(hb,key('entradas','rupestre','innerRock'),hall[0],hall[1],d.y,d.y+doorH,5800+i,.025);roughPanel(hb,key('entradas','rupestre','innerRock'),hall[3],hall[2],d.y,d.y+doorH,5900+i,.025);
  const roofPoly=[{x:faceX,z:z-doorW/2},{x:west,z:z-doorW/2},{x:west,z:north+.15},...poly.slice(1),{x:west,z:z+doorW/2},{x:faceX,z:z+doorW/2}];roofPolys.push(roofPoly);surface(hr,key('techo','rupestre','rock'),roofPoly,[],topOfRock,.99,.45);surface(hr,key('techo','rupestre','innerRock'),poly,[],(xx,zz)=>ceiling+.024*Math.sin(xx*2.2+zz),.89,.45);surface(hr,key('techo','rupestre','innerRock'),hall,[],d.y+doorH,.84);const fixedFront=(a,b)=>Math.abs(a.x-faceX)<.001&&Math.abs(b.x-faceX)<.001;skirt(hr,key('techo','rupestre','rock'),roofPoly,topOfRock,(xx,zz)=>xx<west+.02?d.y+doorH:ceiling,.94,fixedFront);skirt(hc,key('seccion-roca','rupestre','rock'),roofPoly,topOfRock,(xx,zz)=>xx<west+.02?d.y+doorH:ceiling,.91,fixedFront);
  chipped(hb,key('umbral','rupestre','rock'),faceX-.19,d.y-.12,z,.63,.13,doorW+.16,6000+i,0,.045);
  chambers.push({id:d.id,center:{x,z},floor:d.y,ceiling,width:d.w,depth:d.d,west,east,north,south,door:{x:faceX,z,width:doorW,height:doorH,floor:d.y},polygon:poly,roofPolygon:roofPoly,niche});
 }
 // Perforated rock face with three irregular mouths; no black door decals.
 const faceNorth=hyp.z-5.35,faceSouth=hyp.z+5.25,faceOuter=[[faceNorth,floor-.15],[faceSouth,floor-.15],...Array.from({length:49},(_,i)=>{const z=faceSouth-(faceSouth-faceNorth)*i/48;return[z,topOfRock(faceX,z)];})],mouths=chambers.map((c,i)=>{const w=c.door.width,z=c.door.z,y=c.floor,h=c.door.height;return[[z-w*.49,y],[z-w*.54,y+h*.55],[z-w*.39,y+h*.94],[z-w*.18,y+h+.08],[z+w*.32,y+h],[z+w*.52,y+h*.73],[z+w*.48,y]];}),fv=[...faceOuter,...mouths.flat()],ft=THREE.ShapeUtils.triangulateShape(faceOuter.map(p=>new THREE.Vector2(...p)),mouths.map(h=>h.map(p=>new THREE.Vector2(...p)))),fp=[];
 function rockFaceX(z,y){const mouthFade=Math.min(...chambers.map(c=>THREE.MathUtils.smoothstep(Math.max(0,Math.abs(z-c.door.z)-c.door.width*.64,y-c.floor-c.door.height-.2),0,.22))),roofFade=THREE.MathUtils.smoothstep(topOfRock(faceX,z)-y,0,.22),sideFade=THREE.MathUtils.smoothstep(Math.min(z-faceNorth,faceSouth-z),0,.22),r=(Math.sin(z*2.9+y*.8)*.10+Math.sin(y*19+z*.4)*.045)*mouthFade*roofFade*sideFade;return faceX-r;}
 function faceTriangle(a,b,c,depth=0){const es=[[a,b,c],[b,c,a],[c,a,b]].sort((u,v)=>Math.hypot(v[1][0]-v[0][0],v[1][1]-v[0][1])-Math.hypot(u[1][0]-u[0][0],u[1][1]-u[0][1]))[0];if(Math.hypot(es[1][0]-es[0][0],es[1][1]-es[0][1])>.24&&depth<14){const mid=[(es[0][0]+es[1][0])/2,(es[0][1]+es[1][1])/2];faceTriangle(es[0],mid,es[2],depth+1);faceTriangle(mid,es[1],es[2],depth+1);return;}for(const[z,y]of[a,b,c])fp.push(rockFaceX(z,y),y,z);}
 for(const t of ft)faceTriangle(...t.map(i=>fv[i]));
 // Use a continuous field for normals rather than the disconnected
 // subdivided triangles. The perforation and all vertex locations stay fixed.
 const rockFrontGeometry=new THREE.BufferGeometry(),rockFrontNormals=[];
 rockFrontGeometry.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));
 for(let i=0;i<fp.length;i+=9){
  const direction=(fp[i+4]-fp[i+1])*(fp[i+8]-fp[i+2])-(fp[i+5]-fp[i+2])*(fp[i+7]-fp[i+1])>=0?1:-1;
  for(let j=i;j<i+9;j+=3){
   const y=fp[j+1],z=fp[j+2],rad=.115;
   const sy=(rockFaceX(z,y+rad)-rockFaceX(z,y-rad))/(2*rad),sz=(rockFaceX(z+rad,y)-rockFaceX(z-rad,y))/(2*rad);
   const length=Math.hypot(1,sy,sz);
   rockFrontNormals.push(direction/length,-direction*sy/length,-direction*sz/length);
  }
 }
 rockFrontGeometry.setAttribute('normal',new THREE.Float32BufferAttribute(rockFrontNormals,3));
 const rockFrontKey=key('roca','rupestre','rock');
 hb.geom(rockFrontKey,rockFrontGeometry,IDENTITY,.96);rockFrontGeometry.dispose();
 const rockTones=hb.parts.get(rockFrontKey).c;
 for(let i=0;i<fp.length;i+=3){
  const y=fp[i+1]-floor,z=fp[i+2]-hyp.z;
  const lamina=y-.021*z+.021*Math.sin(z*1.6),mix=Math.sin(lamina*24)+.36*Math.sin(lamina*45+.47*z),bedding=.024*Math.sin(lamina*4.6-.25);
  const relief=.955+bedding+mix*.028;
  rockTones[i]=relief;rockTones[i+1]=relief*(.995+mix*.005);rockTones[i+2]=relief*(.983+mix*.009);
 }

 surface(hb,key('roca','rupestre','rock'),rockOutline,roofPolys,topOfRock,.97,.48);for(let i=0;i<rockOutline.length-1;i++){const aa=rockOutline[i],bb=rockOutline[i+1],n=Math.ceil(Math.hypot(bb.x-aa.x,bb.z-aa.z)/.45),p=[];for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,a={x:aa.x+(bb.x-aa.x)*u,z:aa.z+(bb.z-aa.z)*u},b={x:aa.x+(bb.x-aa.x)*v,z:aa.z+(bb.z-aa.z)*v};quad(p,[a.x,floor-.2,a.z],[b.x,floor-.2,b.z],[b.x,topOfRock(b.x,b.z),b.z],[a.x,topOfRock(a.x,a.z),a.z]);}hb.raw(key('roca','rupestre','rock'),p,.94);}
 // Complete the terrain window. The public path remains outside the cave core.
 surface(ha,key('hipo-apron','contemporanea','earth'),hypWindow,[rockOutline],approach,.96,.55);
 // Feather the joint of the narrow model window into the site terrain.
 // The subsoil face behind the overlap prevents a background slit at a
 // shallow viewing angle without changing the rectangular cut or the path.
 const collarWidth=.58,collarOuter=rectangle(hypMask.center.x,hypMask.center.z,hypMask.width+2*collarWidth,hypMask.depth+2*collarWidth),collarKey=key('hipo-junta','contemporanea','earth');
 const collarDist=(x,z)=>Math.max(0,Math.abs(x-hypMask.center.x)-hypMask.width*.5,Math.abs(z-hypMask.center.z)-hypMask.depth*.5);
 const collarTop=(x,z)=>heightAt(x,z)+.045*(1-THREE.MathUtils.smoothstep(collarDist(x,z),0,collarWidth));
 const collarP=[];
 for(let i=0;i<4;i++){
  const a=hypWindow[i],b=hypWindow[(i+1)%4],A=collarOuter[i],B=collarOuter[(i+1)%4];
  const n=Math.ceil(Math.hypot(B.x-A.x,B.z-A.z)/.24);
  const position=(t,w)=>{
   const x=(a.x+(b.x-a.x)*t)*(1-w)+(A.x+(B.x-A.x)*t)*w,z=(a.z+(b.z-a.z)*t)*(1-w)+(A.z+(B.z-A.z)*t)*w;
   return[x,collarTop(x,z),z];
  };
  for(let j=0;j<n;j++)for(let row=0;row<2;row++)quad(collarP,position(j/n,row/2),position((j+1)/n,row/2),position((j+1)/n,(row+1)/2),position(j/n,(row+1)/2));
 }
 ha.raw(collarKey,collarP,.95);
 skirt(ha,collarKey,hypWindow,collarTop,(x,z)=>heightAt(x,z)-.39,.90);
skirt(hb,key('roca','rupestre','innerRock'),rockOutline,(x,z)=>Math.min(topOfRock(x,z),floor),hypMask.floorY,.94);
 const door=chambers[0].door,metalX=door.x-.045,dy=door.floor+.035,dw=door.width*.88,dh=door.height*.91,hmK=kind=>key('puerta-moderna','contemporanea',kind);
 // Modern steel leaf with an open central field and a seven-branched menorah.
 hm.box(hmK('metal'),metalX,dy+dh/2,door.z-dw/2+.08,.052,dh,.16);hm.box(hmK('metal'),metalX,dy+dh/2,door.z+dw/2-.08,.052,dh,.16);hm.box(hmK('metal'),metalX,dy+.09,door.z,.052,.18,dw);hm.box(hmK('metal'),metalX,dy+dh-.10,door.z,.052,.20,dw);
 const stemBottom=dy+.22,stemTop=dy+dh-.23;hm.beam(hmK('metal'),[metalX,stemBottom,door.z],[metalX,stemTop,door.z],.014,8);for(let n=1;n<=3;n++){const spread=n*dw*.105,low=stemBottom+.055+(3-n)*.11;for(const sign of[-1,1]){hm.beam(hmK('metal'),[metalX,low,door.z],[metalX,low+.10,door.z+sign*spread],.014,8);hm.beam(hmK('metal'),[metalX,low+.10,door.z+sign*spread],[metalX,stemTop,door.z+sign*spread],.014,8);}}
 hm.beam(hmK('metal'),[metalX,stemBottom,door.z-.17],[metalX,stemBottom,door.z+.17],.018,8);for(const yy of[dy+.30,dy+dh-.28])hm.box(hmK('metal'),metalX-.025,yy,door.z+dw/2+.025,.10,.075,.08);hm.box(hmK('metal'),metalX-.06,dy+.68,door.z-dw/2+.12,.055,.12,.035);
 // The contemporary low interpretive panel is visible on the public landing
 // below the rock in the 2024–2026 views. Use approximate dimensions and
 // neutral color blocks rather than copying the artwork or misplacing a plaque.
 const board={x:faceX-2.40,z:door.z+.98}, boardH=.91, paperK=kind=>key('panel-actual','contemporanea',kind);
 const table=(u,v)=>[board.x+u,approach(board.x,board.z)+boardH+u*.36,board.z+v];
 const rim=[];quad(rim,table(-.23,-.52),table(.23,-.52),table(.23,.52),table(-.23,.52));hm.raw(paperK('metal'),rim,.61);
 const field=(u,v)=>{const a=table(u,v);a[1]+=.008;return a;},fill=(u0,u1,v0,v1,kind,tint)=>{const p=[];quad(p,field(u0,v0),field(u1,v0),field(u1,v1),field(u0,v1));hm.raw(paperK(kind),p,tint);};
 fill(-.213,.21,-.495,.495,'leaf',1.22);
 fill(.136,.209,-.493,.493,'dark',.62);
 for(let i=0;i<3;i++){const v=-.45+i*.323;fill(-.17,-.014,v,v+.25,'label',i===1?.79:.97);}
 for(const v of[-.445,.445]){let[x,y,z]=table(.02,v);hm.beam(paperK('metal'),[x,approach(x,z)-.025,z],[x,y-.012,z],.019,8,.65);}
 // Present rock aprons appear on the licensed close view and the 2026
 // approach. Use one low, broken ledge beside the menorah threshold;
 // it does not bridge the modern path or prescribe a visit on foot.
 const shelfBase=[[-1.88,-1.93],[-2.00,-1.65],[-1.96,-1.34],[-1.81,-1.12],[-1.88,-.97],[-1.57,-.77],[-1.12,-.68],[-.65,-.75],[-.15,-.76],[.06,-.83],[.07,-1.93],[-.63,-1.99],[-1.24,-1.90],[-1.44,-1.99]].map(([x,z])=>({x:faceX+x,z:door.z+z}));
 const shelfUpper=[[-1.32,-1.74],[-1.37,-1.52],[-1.26,-1.29],[-1.12,-1.21],[-1.03,-1.04],[-.68,-.95],[-.27,-1.09],[.033,-1.13],[.035,-1.72],[-.51,-1.83],[-.87,-1.78],[-.94,-1.88]].map(([x,z])=>({x:faceX+x,z:door.z+z}));
 const shelfY=(x,z)=>approach(x,z)+.12+.043*Math.sin((x-faceX)*3.3+(z-door.z)*.4)+.012*Math.sin((z-door.z)*11+(x-faceX)*5);
 const shelfHigh=(x,z)=>shelfY(x,z)+.11+.034*Math.sin((z-door.z)*4.1);
 const shelfK=key('repisa-rocosa','contemporanea','rock');
 surface(hm,shelfK,shelfBase,[shelfUpper],shelfY,.86,.20);skirt(hm,shelfK,shelfBase,shelfY,(x,z)=>approach(x,z)-.028,.77);
 surface(hm,shelfK,shelfUpper,[],shelfHigh,.95,.20);skirt(hm,shelfK,shelfUpper,shelfHigh,shelfY,.81);

 // A closure stone illustrates one possibility, never a dated reconstruction.
 chipped(hs,key('cierre','interpretacion','hypothesis'),faceX-.15,door.floor+.02,door.z,.18,1.22,.90,8100,0,.05);
 scatter(hm,rockOutline,topOfRock,roofPolys,8300,70);hb.finish(hypoBase,resources,textures);hr.finish(hypoRoof,resources,textures);hc.finish(hypoSection,resources,textures);hm.finish(hypoModern,resources,textures);hh.finish(hypoHistory,resources,textures);hs.finish(hypoSpec,resources,textures);ha.finish(hypoApron,resources,textures);

 const cemBounds=worldBounds(cemOutline,Math.min(...tombs.map(t=>t.y))-.9,Math.max(...tombs.map(t=>t.y))+1.6),hipBounds=worldBounds(rockOutline,floor-.25,Math.max(...rockOutline.map(p=>topOfRock(p.x,p.z)))+.3),focuses={};
 const add=(...args)=>{const q=cameraFocus(...args);focuses[q.id]=q;return q;},main=tombs[4],open=tombs[2],central=chambers[1];
 add('conjunto','El cementerio en la ladera',cem,cemTop(cem.x,cem.z)+.4,[-7,30,-18],[-4.7,20,-12],['fosas','losas','cerramiento'],'contemporanea','current','cementerio',false,51).bounds=cemBounds.clone();focuses['necro-conjunto'].fitBounds=true;
 add('acceso','El acceso contemporáneo',{x:gatePoint.x,z:gatePoint.z},gatePoint.y+.7,[5,5,-7],[3,3.1,-4.7],['acceso','cerramiento'],'contemporanea','current','cementerio');
 add('fosas','La forma de una sepultura',{x:open.x,z:open.z},open.y-.25,[-.5,4.4,-2.6],[-.3,2.9,-1.5],['fosas','mamposteria'],'funeraria','cut','cementerio',false,54);
 add('losas','Losas, juntas y pérdidas',{x:main.x,z:main.z},main.y+.18,[-2.2,3.1,-2.8],[-1.4,2.0,-1.8],['losas'],'funeraria','current','cementerio',false,55);
 add('mamposteria','Las paredes de la fosa',{x:open.x+.35,z:open.z},open.y-.34,[-.9,1.9,-1.4],[-.6,1.35,-1.0],['mamposteria'],'funeraria','cut','cementerio',true,58);
 add('orientacion','Sepulturas orientadas norte–sur',{x:main.x,z:main.z},main.y+.1,[.6,11,-3.0],[.4,7.3,-2],['fosas','losas'],'funeraria','current','cementerio',false,52);
 add('niveles','Dos momentos funerarios',sectionAt,sectionY-.4,[-.35,2.8,-.95],[-.24,1.9,-.64],['niveles'],'transformaciones','cut','cementerio',false,55);
 add('limites','El sector conservado',cem,cemTop(cem.x,cem.z)+.25,[-10,18,-20],[-7,12,-13],['cerramiento','contencion','sendero-interior'],'contemporanea','current','cementerio',false,52);
 add('historica','Una lectura del cementerio medieval',cem,cemTop(cem.x,cem.z)+.35,[-8,24,-22],[-5.3,16,-15],['fosas','losas'],'interpretacion','historical','cementerio',false,52).bounds=cemBounds.clone();focuses['necro-historica'].fitBounds=true;
 add('ladera','La necrópolis y el castillo',cem,cemTop(cem.x,cem.z)+1,[-18,29,-33],[-12,20,-22],['contencion'],'contemporanea','current','cementerio',false,52);
 add('hipogeos','Las cavidades en la roca',{x:faceX+2,z:hyp.z},floor+1.1,[-15,13,-14],[-10,8.7,-9.5],['roca','entradas'],'rupestre','current','hipogeos',false,53).bounds=hipBounds.clone();focuses['necro-hipogeos'].fitBounds=true;
 add('entradas','Tres bocas rupestres',{x:faceX,z:hyp.z-.1},floor+1.05,[-8,4.8,-4.5],[-5.4,3.2,-3.0],['entradas','puerta-moderna'],'rupestre','current','hipogeos',false,57);
 add('umbral','El espesor de la entrada',{x:faceX+.45,z:central.door.z},central.floor+.48,[-2.5,1.4,-.45],[-1.7,1.1,-.30],['umbral','entradas'],'rupestre','current','hipogeos',true,62);
 add('camara','Una cámara cuadrangular',{x:central.east-.55,z:central.center.z},central.floor+1.05,[-2.6,.22,-.12],[-1.6,.14,-.08],['camara'],'rupestre','current','hipogeos',true,67);
 add('hornacina','Una transformación sin fecha segura',{x:central.niche.x+central.niche.depth,z:central.niche.z},central.niche.y+.35,[-2.2,.30,-.12],[-1.45,.22,-.07],['hornacina'],'transformaciones','current','hipogeos',true,59);
 add('roca','Estratos, talla y erosión',{x:faceX,z:hyp.z+1.65},floor+1.35,[-3.3,2.2,-1.5],[-2.2,1.5,-1.0],['roca'],'rupestre','current','hipogeos',true,57);
 add('techo','Abrir la cubierta de roca',{x:central.center.x,z:central.center.z},central.floor+.55,[-3.5,10,-5.4],[-2.4,6.7,-3.7],['techo','camara','hornacina'],'rupestre','cut','hipogeos',false,55);
 add('transformaciones','Posibles usos de las cavidades',{x:faceX+1.8,z:hyp.z},floor+1.1,[-14,14,-15],[-9.5,9.5,-10],['roca','camara','cierre'],'interpretacion','historical','hipogeos',false,53).bounds=hipBounds.clone();focuses['necro-transformaciones'].fitBounds=true;
 add('contexto','Entre el teatro y la ladera',hyp,floor+.6,[-23,20,-20],[-15,13,-13],['roca','panel-actual','repisa-rocosa'],'contemporanea','current','hipogeos',false,52);
 add('memoria','Una señal contemporánea de memoria',{x:metalX,z:door.z},dy+dh*.54,[-3.6,1.15,-1.8],[-2.4,.78,-1.2],['puerta-moderna'],'contemporanea','current','hipogeos',true,56);
 const components=[{id:'recinto',label:'Sector visitable del cementerio',period:'contemporanea',coordinates:cemOutline.map(geo),kind:'room',stopId:'necro-conjunto',scope:'cementerio',closed:true,interpretive:false},...graveQA.map((t,i)=>({id:t.id,label:'Sepultura tipológica '+(i+1),period:'funeraria',coordinates:t.polygon.map(geo),kind:'room',stopId:t.covered?'necro-losas':'necro-fosas',scope:'cementerio',closed:true,interpretive:true})),{id:'cerramiento',label:'Murete y acceso actuales',period:'contemporanea',coordinates:north.map(geo),kind:'wall',stopId:'necro-limites',scope:'cementerio',interpretive:true},{id:'acceso',label:'Acceso contemporáneo',period:'contemporanea',coordinates:[gateA,gateB].map(geo),kind:'wall',stopId:'necro-acceso',scope:'cementerio',interpretive:true},{id:'niveles',label:'Lectura analítica de los niveles',period:'transformaciones',coordinates:sectionBox.map(geo),kind:'room',stopId:'necro-niveles',scope:'cementerio',closed:true,interpretive:true},{id:'afloramiento',label:'Afloramiento con cavidades',period:'rupestre',coordinates:rockOutline.map(geo),kind:'room',stopId:'necro-hipogeos',scope:'hipogeos',closed:true,interpretive:true},...chambers.map(c=>({id:'camara-'+c.id,label:'Cámara tipológica · '+c.id,period:'rupestre',coordinates:c.polygon.map(geo),kind:'room',stopId:c.niche?'necro-camara':'necro-techo',scope:'hipogeos',closed:true,interpretive:true})),...chambers.map(c=>({id:'boca-'+c.id,label:'Boca rupestre',period:'rupestre',coordinates:rectangle(c.door.x,c.door.z,.44,c.door.width).map(geo),kind:'room',stopId:c.id==='oeste'?'necro-memoria':'necro-umbral',scope:'hipogeos',closed:true,interpretive:true})),{id:'hornacina',label:'Hornacina interpretativa',period:'transformaciones',coordinates:rectangle(central.niche.x+central.niche.depth/2,central.niche.z,central.niche.depth,central.niche.width).map(geo),kind:'room',stopId:'necro-hornacina',scope:'hipogeos',closed:true,interpretive:true}];
 const plan={id:'necropolis',label:'Necrópolis judía e hipogeos · dos ámbitos separados',coordinate,outline:cemOutline.map(geo),sectors:[{id:'cementerio',label:'Cementerio · sector visitable',outline:cemOutline.map(geo),coordinate},{id:'hipogeos',label:'Hipogeos · registro aproximado',outline:rockOutline.map(geo),coordinate:secondary}],components,stops:Object.values(focuses).map(q=>({id:q.id,label:q.label,coordinates:q.coordinates,period:q.period,readingLayer:q.readingLayer,regionId:q.regionId,floor:q.floor,archFocus:q.archFocus,mapScope:q.mapScope})),note:'Dos ámbitos separados, sin excavación continua entre ellos. El contorno del cementerio es cartográfico; tumbas y cámaras son muestras tipológicas, con cotas interpretativas. La puerta de menorá es una referencia contemporánea, no una pieza medieval.'};
 const state={selected:'necro-conjunto',archFocus:'cementerio',readingMode:'materials',mode:'current',active:false,opening:1,coverShown:true,roofOpen:false,hypotheses:true},meshes=[];group.traverse(q=>{if(q.isMesh)meshes.push(q);});
 const colors=Object.fromEntries((visitData.readingLegend?.length?visitData.readingLegend:necropolisPeriods).map(p=>[p.id,p.color]));
 function repaint(){for(const mesh of meshes){const d=mesh.userData,mat=mesh.material;mat.color.copy(d.baseColor);mat.map=d.baseMap;mat.bumpMap=d.baseBumpMap;if(state.readingMode==='periods'){mat.color.set(colors[d.period]||'#aaa697');mat.map=null;mat.bumpMap=null;}mat.emissive.set(focuses[state.selected]?.components?.includes(d.component)?'#ac925f':'#000000');mat.emissiveIntensity=.042;mat.needsUpdate=true;}}
 function moveCover(parent,amount,rise,shown=true){parent.position.y=rise*amount;parent.visible=shown;parent.traverse(q=>{if(!q.isMesh)return;const base=q.userData.baseOpacity;q.material.opacity=base*(1-.88*amount);q.material.transparent=amount>0||base<1;q.material.depthWrite=amount<.03&&base===1;q.material.needsUpdate=true;});}
 function setPresentation(settings={}){for(const name of['mode','opening','coverShown','roofOpen','hypotheses'])if(settings[name]!==undefined)state[name]=settings[name];if(settings.selected!==undefined)state.active=!!settings.selected;if(settings.focusId==='cementerio'||settings.focusId==='hipogeos')state.archFocus=settings.focusId;const active=state.active?state.archFocus:null,historic=state.mode==='historical',cut=state.mode==='cut',amount=cut?THREE.MathUtils.smoothstep(state.opening,0,1):historic&&state.roofOpen?1:0;
  remains.visible=true;reconstruction.visible=historic;hypotheses.visible=historic&&state.hypotheses;cemBase.visible=hypoBase.visible=true;cemModern.visible=!(active==='cementerio'&&historic);hypoModern.visible=!(active==='hipogeos'&&historic);cemSection.visible=active==='cementerio'&&cut;cemSectionCover.visible=!cemSection.visible;cemHistorical.visible=active==='cementerio'&&historic;hypoHistory.visible=active==='hipogeos'&&historic;cemHypotheses.visible=false;hypoSpec.visible=active==='hipogeos'&&historic&&state.hypotheses;
  const cOpen=active==='cementerio'?amount:0,hOpen=active==='hipogeos'?amount:0;hypoSection.visible=hOpen>.001;moveCover(cemLids,cOpen,2.5,!(active==='cementerio'&&historic)&&!(active==='cementerio'&&cut&&!state.coverShown));moveCover(cemFill,cOpen,2.5,!(active==='cementerio'&&historic)&&!(active==='cementerio'&&cut&&!state.coverShown));moveCover(cemHistorical,cOpen,2.5,active==='cementerio'&&historic&&(!state.roofOpen||state.coverShown));moveCover(hypoRoof,hOpen,4.6,!(active==='hipogeos'&&((cut&&!state.coverShown)||(historic&&state.roofOpen&&!state.coverShown))));group.updateMatrixWorld(true);return{...state};}
 const selectFocus=id=>{state.selected=id&&focuses[id]?id:null;if(focuses[id])state.archFocus=focuses[id].archFocus;repaint();return focuses[id]||null;};
 const getFocus=(id,mode=state.mode)=>{const q=focuses[id];if(!q)return null;if(id==='necro-conjunto'&&mode==='historical')return{...focuses['necro-historica'],id,label:q.label};if(id==='necro-hipogeos'&&mode==='historical')return{...focuses['necro-transformaciones'],id,label:q.label};if(id==='necro-hipogeos'&&mode==='cut')return{...q,offset:[-4.5,20,-9],closeOffset:[-3,13.5,-6.2],target:new THREE.Vector3(hyp.x+4.5,floor+.8,hyp.z)};return q;};
 const setReadingMode=mode=>{state.readingMode=mode==='periods'?'periods':'materials';repaint();};
 const bindGround=sample=>{if(typeof sample!=='function')return;for(const parent of[cemApron,hypoApron])parent.traverse(mesh=>{if(!mesh.isMesh)return;const p=mesh.geometry.attributes.position,base=mesh.userData.originalPositions||(mesh.userData.originalPositions=new Float32Array(p.array));for(let i=0;i<p.count;i++){const x=base[i*3],z=base[i*3+2],fade=parent===hypoApron?1-approachWeight(x,z):1;p.setY(i,base[i*3+1]+(sample(x,z)-heightAt(x,z))*fade);}p.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();});for(const q of Object.values(focuses)){if(q.interiorView)continue;for(const k of['offset','closeOffset']){const o=q[k],ground=sample(q.target.x+o[0],q.target.z+o[2]);if(q.target.y+o[1]<ground+1.55)o[1]=ground+1.55-q.target.y;}}};
 const cemeterySector={id:'cementerio',label:'Cementerio · fosas y losas',period:'Siglos XIV–XV · restitución tipológica',point:focuses['necro-conjunto'].target.clone(),views:{offset:focuses['necro-conjunto'].offset,closeOffset:focuses['necro-conjunto'].closeOffset},currentMask:cemMask,cut:{...cemMask,permanent:false},historicalMask:{...cemMask,permanent:false},remains:cemBase,reconstruction:cemHistorical,hypotheses:cemHypotheses,cutObjects:[],roofControl:true,interpretation:'Contorno cartográfico; sepulturas, cotas y espesores tipológicos. El corte retira losas y rellenos con intención didáctica.'},hypogeaSector={id:'hipogeos',label:'Hipogeos · bocas y cámaras',period:'Cronología no determinada · interpretación de uso',point:focuses['necro-hipogeos'].target.clone(),views:{offset:focuses['necro-hipogeos'].offset,closeOffset:focuses['necro-hipogeos'].closeOffset},currentMask:hypMask,cut:{...hypMask,permanent:false},historicalMask:{...hypMask,permanent:false},remains:hypoBase,reconstruction:hypoHistory,hypotheses:hypoSpec,cutObjects:[],roofControl:true,interpretation:'Registro aproximado junto a la Senda dels Lladres. Las tres cámaras y la hornacina son una muestra tipológica; la puerta de menorá es un cierre contemporáneo.'};
 const qa={cemetery:{coordinate,outline:cemOutline,mask:cemMask,tombs:graveQA,individualSurvey:false,orientation:'N–S, wider head end to south',internalWalk:{outline:walkClip,measured:false,connectedToGate:false},currentProtectiveFills:true,gate:gatePoint,analyticalProfile:{point:sectionAt,outline:sectionBox,floor:sectionFloor,depth:1.12,measured:false,conceptualBands:2}},hypogea:{coordinate:secondary,mask:hypMask,outline:rockOutline,rockFaceX:faceX,floor,chambers,modernDoor:{...door,menorah:true,ancient:false,individualLocationVerified:false},observedShelf:{outline:shelfBase,registered:false,pedestrianLink:false},interiorSurvey:false},sectors:[{id:'cementerio',outline:cemOutline,currentMask:cemMask},{id:'hipogeos',outline:rockOutline,currentMask:hypMask}],separationMetres:Math.hypot(cem.x-hyp.x,cem.z-hyp.z),continuousExcavation:false,sourcePlan:'Hinojosa (2008), p.29; Civera (2003); Red de Juderías, Sagunto guide pp.30–31; UPV visit study pp.23,61,65. No metrically registered excavation plan obtained.',archaeologyElevationSurvey:false};
 const stats={modelVersion:'v21',surfaceTombs:tombs.length,coveredCurrentTombs:tombs.filter(t=>t.covered).length,representativeChambers:chambers.length,geographicFocuses:2,stops:Object.keys(focuses).length,meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0),currentEnclosureArea:110.689695948,continuousExcavation:false,interpretiveGeometry:true,interiorSurvey:false,modernMenorahDoor:true,humanRemains:false};
 const visit={focuses,bounds:cemBounds.clone(),plan,stats,qa,periods:necropolisPeriods,getFocus,selectFocus,setReadingMode,setPresentation,bindGround,setSection:open=>setPresentation({mode:open?'cut':'current'}),getState:()=>({...state}),sectionAvailable:true,metadata:{model:'documented-interpretation',interiorSurvey:false,sourcePlan:qa.sourcePlan,modern:'Muretes y acceso contemporáneos en el cementerio; cierre metálico con menorá observado en el conjunto rupestre, con posición interpretativa.',historical:'Fosas del cementerio en una lectura XIV–XV; en las cavidades sólo se ensaya una posibilidad de uso sin extenderles esa cronología.',evidence:'Orientación y construcción de sepulturas documentadas; coordenadas individuales, cámaras, hornacina, cierres y espesores no son un levantamiento.'},renderStops:['necro-conjunto','necro-losas','necro-fosas','necro-hipogeos','necro-camara','necro-techo','necro-memoria']};
 group.userData.visit=visit;group.userData.resources=resources;group.userData.ownedResources=resources;group.userData.landmarkId='necropolis';repaint();setPresentation();
 return{id:'necropolis',group,remains,reconstruction,hypotheses,point:cemeterySector.point,views:cemeterySector.views,view:{target:cemeterySector.point,...cemeterySector.views},focuses:[cemeterySector,hypogeaSector],currentMasks:[cemMask,hypMask],currentMask:cemMask,cut:cemeterySector.cut,historicalMask:cemeterySector.historicalMask,cutObjects:[],roofControl:true,visit,stats,setPresentation,containsSubsurface:(x,z)=>inside({x,z},state.archFocus==='hipogeos'?hypWindow:cemWindow),exclusions:[cemWindow,hypWindow],vegetationExclusions:[cemWindow,hypWindow],patches:[],excludedBuildingIds:[],excludedRoadIds:[]};
}
