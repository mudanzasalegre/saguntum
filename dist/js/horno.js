import {hornoSkipSideWeb} from './horno-skip-side-web.js';
import * as THREE from 'three';
import {emitHornoWorkDeckPavers,HORNO_WORK_DECK_PAVERS} from './horno-work-deck-pavers.js';
import {emitHornoSkipMesh,HORNO_SKIP_MESH} from './horno-skip-mesh.js';
import {HORNO_FRAME,HORNO_METRICS,HORNO_SECTION_PROFILE,HORNO_TOWER,HORNO_SKIP,HORNO_BLEEDERS} from './horno-profile.js';
export {HORNO_FRAME,HORNO_METRICS,HORNO_SECTION_PROFILE} from './horno-profile.js';

// V22 · Alto Horno n.º 2.  Metric anchors: BOE-A-2024-9526.  Geometry is
// registered to the architects' section and photographs, not a laser survey.
// The shell is hollow; the three modern visitor openings are genuine voids.
const PI=Math.PI,TAU=2*PI,UP=new THREE.Vector3(0,1,0),ID=new THREE.Matrix4();
const LON=111320*Math.cos(39.679*PI/180);
const projectDefault=(lon,lat)=>({x:(lon+.278)*LON,z:(39.679-lat)*111320});
const geo=p=>[-.278+p.x/LON,39.679-p.z/111320];
const n=v=>{const x=Math.sin(v*127.17+43.31)*43758.5453;return x-Math.floor(x);};
export const hornoPeriods=[
 {id:'conjunto',label:'El horno y su recinto',color:'#8ebbc2'},
 {id:'interior',label:'El vaso y su revestimiento',color:'#d4ac79'},
 {id:'proceso',label:'Aire, agua y materiales',color:'#93b18f'},
 {id:'estructura',label:'La torre y la carga',color:'#c29272'},
 {id:'memoria',label:'El trabajo y la conservación',color:'#b59ac7'}
];
const colors=Object.fromEntries(hornoPeriods.map(p=>[p.id,p.color]));
const MAT={
 frame:{color:'#6c7d7f',roughness:.65,metalness:.52,map:'paint'},
 plate:{color:'#8b9797',roughness:.57,metalness:.57,map:'paint'},
 silver:{color:'#b4bebd',roughness:.36,metalness:.72,map:'steel'},
 dark:{color:'#485354',roughness:.71,metalness:.43,map:'paint'},
 rust:{color:'#916d4d',roughness:.84,metalness:.32,map:'rust'},
 copper:{color:'#80634a',roughness:.76,metalness:.52,map:'rust'},
 concrete:{color:'#b2b0a0',roughness:.97,metalness:0,map:'concrete'},
 deckPaver:{color:HORNO_WORK_DECK_PAVERS.color,roughness:.98,metalness:0,map:'concrete'},
 refractory:{color:'#bb9b70',roughness:1,metalness:0,map:'brick'},
 carbon:{color:'#59554a',roughness:1,metalness:0,map:'slag'},
 liningbox:{color:'#a28d70',roughness:.95,metalness:.17,map:'rust'},
 cabinBlue:{color:'#536f8e',roughness:.52,metalness:.48,map:'paint'},
 cabinMesh:{color:HORNO_SKIP_MESH.color,roughness:.70,metalness:.32,map:'steel'},
 slag:{color:'#575246',roughness:1,metalness:0,map:'slag'},
 red:{color:'#a94741',roughness:.68,metalness:.35,map:'paint'},
 white:{color:'#dbdcd3',roughness:.68,metalness:.35,map:'paint'},
 cable:{color:'#3a4140',roughness:.70,metalness:.55},
 cut:{color:'#c3a781',roughness:.96,metalness:0,map:'brick'}
};
function texture(kind){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');c.fillStyle=kind==='slag'?'#ada694':kind==='rust'?'#c1a682':'#e0dfd6';c.fillRect(0,0,256,256);
 if(kind==='brick')for(let row=0;row<20;row++)for(let col=-1;col<10;col++){const x=col*31+(row%2)*15.5,y=row*12.8,g=154+n(row*31+col)*78;c.fillStyle=`rgb(${g},${g-4},${g-14})`;c.fillRect(x+.6,y+.6,29.6,11.6);c.fillStyle='rgba(255,241,209,.19)';c.fillRect(x+1,y+1,28,.8);}
 if(kind==='steel')for(let x=0;x<256;x++){c.fillStyle=`rgba(82,91,87,${.025+n(x)*.09})`;c.fillRect(x,0,.55,256);}
 if(kind==='paint'||kind==='rust')for(let i=0;i<68;i++){c.fillStyle=`rgba(77,63,43,${.025+n(i)*.06})`;c.fillRect(n(i+80)*256,n(i+160)*256,.6+n(i+30)*2,5+n(i+2)*35);}
 for(let i=0;i<5000;i++){const s=kind==='slag'?1+n(i+12)*3:.65+n(i+12),a=kind==='slag'?.10+n(i)*.21:.015+n(i)*.09;c.fillStyle=(i%2?'rgba(38,34,27,':'rgba(255,248,224,')+a+')';c.fillRect(n(i+1)*256,n(i+401)*256,s,s);}
 if(kind==='slag')for(let i=0;i<95;i++){c.fillStyle=`rgba(33,31,26,${.03+n(i+23)*.17})`;c.beginPath();c.ellipse(n(i+5)*256,n(i+45)*256,2+n(i)*8,1+n(i+2)*6,n(i)*TAU,0,TAU);c.fill();}
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
class Batch{
 constructor(){this.parts=new Map();const g=new THREE.BoxGeometry(1,1,1);this.cube=g.toNonIndexed();g.dispose();}
 geom(key,geometry,matrix=ID,tint=1){const g=geometry.index?geometry.toNonIndexed():geometry;if(!g.attributes.normal)g.computeVertexNormals();let out=this.parts.get(key);if(!out){out={p:[],n:[],u:[],c:[]};this.parts.set(key,out);}const p=g.attributes.position,no=g.attributes.normal,uv=g.attributes.uv,v=new THREE.Vector3(),nn=new THREE.Vector3(),normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(matrix);nn.fromBufferAttribute(no,i).applyMatrix3(normalMatrix).normalize();out.p.push(v.x,v.y,v.z);out.n.push(nn.x,nn.y,nn.z);if(g.userData.keepUV&&uv)out.u.push(uv.getX(i),uv.getY(i));else{const a=Math.abs(nn.x),b=Math.abs(nn.y),c=Math.abs(nn.z);out.u.push((b>a&&b>c?v.x:a>c?v.z:v.x)/2.6,(b>a&&b>c?v.z:v.y)/2.6);}out.c.push(tint,tint,tint);}if(g!==geometry)g.dispose();}
 raw(k,p,tint=1,uv=null){if(!p.length)return;const a=[],u=[];for(let i=0;i<p.length;i+=9){const ab=new THREE.Vector3(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]),ac=new THREE.Vector3(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]);if(ab.cross(ac).lengthSq()<1e-16)continue;a.push(...p.slice(i,i+9));if(uv)u.push(...uv.slice(i/3*2,i/3*2+6));}if(!a.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));if(uv){g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.userData.keepUV=true;}g.computeVertexNormals();this.geom(k,g,ID,tint);g.dispose();}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(Math.min(w,h,d)<=0)return;const q=new THREE.Quaternion().setFromAxisAngle(UP,yaw);this.geom(k,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,h,d)),tint);}
 cylinder(k,x,y,z,rt,rb,h,segments=32,tint=1){const g=new THREE.CylinderGeometry(rt,rb,h,segments);this.geom(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 beam(k,a,b,r=.035,segments=6,tint=1){const x=new THREE.Vector3(...a),y=new THREE.Vector3(...b),delta=y.clone().sub(x);if(delta.length()<1e-6)return;const g=new THREE.CylinderGeometry(r,r,delta.length(),segments);this.geom(k,g,new THREE.Matrix4().compose(x.add(y).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,delta.normalize()),new THREE.Vector3(1,1,1)),tint);g.dispose();}
 finish(group,resources,textures){for(const[key,d]of this.parts){const [component,period,kind]=key.split('|'),def=MAT[kind],material=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness,map:def.map?textures[def.map]:null,vertexColors:true,side:THREE.DoubleSide});if(def.map){material.bumpMap=textures[def.map];material.bumpScale=kind==='slag'?.075:kind==='refractory'?.025:kind==='concrete'?.025:.009;}const g=new THREE.BufferGeometry();for(const [name,data,itemSize]of[['position',d.p,3],['normal',d.n,3],['uv',d.u,2],['color',d.c,3]])g.setAttribute(name,new THREE.Float32BufferAttribute(data,itemSize));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,material);mesh.name='Alto Horno · '+component+' · '+kind;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={hornoFabric:true,component,period,materialKind:kind,baseColor:material.color.clone(),baseMap:material.map,baseBumpMap:material.bumpMap};group.add(mesh);resources.geometries.push(g);resources.materials.push(material);}this.cube.dispose();}
}
const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
const key=(component,period,material)=>[component,period,material].join('|');
function iBeam(b,k,a,c,width=.30,depth=.34,web=.045,tint=1){const av=new THREE.Vector3(...a),cv=new THREE.Vector3(...c),v=cv.clone().sub(av),length=v.length();if(length<.001)return;const shape=new THREE.Shape(),x=width/2,y=depth/2,f=web;const points=[[-x,-y],[x,-y],[x,-y+f],[f/2,-y+f],[f/2,y-f],[x,y-f],[x,y],[-x,y],[-x,y-f],[-f/2,y-f],[-f/2,-y+f],[-x,-y+f]];shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false,steps:1});const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),v.normalize());b.geom(k,g,new THREE.Matrix4().compose(av,q,new THREE.Vector3(1,1,1)),tint);g.dispose();}
function annulus(b,k,y,outer,inner,thickness=.09,from=0,to=TAU,segments=80){const p=[];for(let i=0;i<segments;i++){const a=from+(to-from)*i/segments,c=from+(to-from)*(i+1)/segments,at=(angle,r,h)=>[Math.sin(angle)*r,h,Math.cos(angle)*r];quad(p,at(a,outer,y),at(c,outer,y),at(c,inner,y),at(a,inner,y));quad(p,at(a,inner,y-thickness),at(c,inner,y-thickness),at(c,outer,y-thickness),at(a,outer,y-thickness));quad(p,at(a,outer,y-thickness),at(c,outer,y-thickness),at(c,outer,y),at(a,outer,y));quad(p,at(a,inner,y),at(c,inner,y),at(c,inner,y-thickness),at(a,inner,y-thickness));}if(to-from<TAU-.001)for(const a of[from,to])quad(p,[Math.sin(a)*inner,y,Math.cos(a)*inner],[Math.sin(a)*outer,y,Math.cos(a)*outer],[Math.sin(a)*outer,y-thickness,Math.cos(a)*outer],[Math.sin(a)*inner,y-thickness,Math.cos(a)*inner]);b.raw(k,p);}
function torus(b,k,x,y,z,r,t=.05,from=0,to=TAU,n=80){const g=new THREE.TorusGeometry(r,t,6,n,to-from);g.rotateX(-PI/2);g.rotateY(from-PI/2);g.translate(x,y,z);b.geom(k,g);g.dispose();}
function pipe(b,k,points,r=.4,{segments=40,radial=10,closed=false}={}){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');const g=new THREE.TubeGeometry(curve,segments,r,radial,false);b.geom(k,g);g.dispose();if(!closed){const g2=new THREE.TubeGeometry(curve,segments,r-.035,radial,false);b.geom(k,g2,ID,.58);g2.dispose();for(const t of[0,1]){const pos=curve.getPoint(t),normal=curve.getTangent(t),ring=new THREE.RingGeometry(r-.035,r,radial);b.geom(k,ring,new THREE.Matrix4().compose(pos,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal),new THREE.Vector3(1,1,1)));ring.dispose();}}}
function rail(b,component,period,a,c,y,height=1.05,spacing=1.3,infill=[.52]){const len=Math.hypot(c[0]-a[0],c[1]-a[1]),parts=Math.max(1,Math.ceil(len/spacing));for(let i=0;i<parts;i++){const t=i/parts,u=(i+1)/parts,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,xx=a[0]+(c[0]-a[0])*u,zz=a[1]+(c[1]-a[1])*u;const k=key(component,period,i%2?'white':'red');b.beam(k,[x,y+height,z],[xx,y+height,zz],.027);for(const h of infill)b.beam(k,[x,y+h,z],[xx,y+h,zz],.024);b.box(k,x,y+height/2,z,.045,height,.045);}b.box(key(component,period,'white'),c[0],y+height/2,c[1],.045,height,.045);}
function polygonSlab(b,k,poly,y,depth=.12){const shape=new THREE.Shape();shape.moveTo(poly[0].x,-poly[0].z);for(const p of poly.slice(1))shape.lineTo(p.x,-p.z);shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});g.rotateX(-PI/2);g.translate(0,y-depth,0);b.geom(k,g);g.dispose();}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],c=poly[j];if((a.z>p.z)!==(c.z>p.z)&&p.x<(c.x-a.x)*(p.z-a.z)/(c.z-a.z)+a.x)yes=!yes;}return yes;}
function grating(b,k,poly,y,pitch=.15,bar=.025){const xs=poly.map(p=>p.x),zs=poly.map(p=>p.z);for(let axis=0;axis<2;axis++){const lo=Math.min(...(axis?zs:xs)),hi=Math.max(...(axis?zs:xs));for(let at=Math.ceil(lo/pitch)*pitch;at<hi;at+=pitch){const cross=[];for(let i=0;i<poly.length;i++){const a=poly[i],c=poly[(i+1)%poly.length],aa=axis?a.z:a.x,cc=axis?c.z:c.x;if((aa<=at&&cc>at)||(cc<=at&&aa>at)){const t=(at-aa)/(cc-aa);cross.push(axis?a.x+(c.x-a.x)*t:a.z+(c.z-a.z)*t);}}cross.sort((a,c)=>a-c);for(let i=0;i+1<cross.length;i+=2){const l=cross[i+1]-cross[i];if(l<.02)continue;if(axis)b.box(k,(cross[i]+cross[i+1])/2,y-.035,at,l,.055,bar);else b.box(k,at,y-.045,(cross[i]+cross[i+1])/2,bar,.07,l);}}}}
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const roundPoly=(r,n=72)=>Array.from({length:n},(_,i)=>({x:Math.sin(i*TAU/n)*r,z:Math.cos(i*TAU/n)*r}));

export function createHorno({record,site,project=projectDefault,heightAt=()=>3.83,visitData={},contextData={}}={}){
 record=record||site||{};const origin=project(...(record.coordinate||HORNO_FRAME.coordinate)),base=heightAt(origin.x,origin.z),yaw=HORNO_FRAME.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
 const world=(x,z)=>({x:origin.x+x*c+z*s,z:origin.z-x*s+z*c}),world3=(x,y,z)=>{const p=world(x,z);return[p.x,base+y,p.z];},rotate=a=>[a[0]*c+a[2]*s,a[1],-a[0]*s+a[2]*c];
 const group=new THREE.Group();group.name='Alto Horno nº 2 · máquina, interior y estructura';group.position.set(origin.x,base,origin.z);group.rotation.y=yaw;
 const permanent=new THREE.Group(),front=new THREE.Group(),section=new THREE.Group();permanent.name='Horno · fábrica conservada';front.name='Horno · mitad desmontable';section.name='Horno · superficies del corte didáctico';group.add(permanent,front,section);
 const b=new Batch(),fb=new Batch(),sb=new Batch(),resources={geometries:[],materials:[],textures:[]},textures={};for(const kind of new Set(Object.values(MAT).map(m=>m.map).filter(Boolean))){textures[kind]=texture(kind);resources.textures.push(textures[kind]);}
 const profile=HORNO_SECTION_PROFILE.map(p=>({...p})),rAt=(y,key='outerRadius')=>{if(y<=profile[0].y)return profile[0][key];for(let i=1;i<profile.length;i++)if(y<=profile[i].y){const a=profile[i-1],c=profile[i],t=(y-a.y)/(c.y-a.y);return a[key]+(c[key]-a[key])*t;}return profile.at(-1)[key];};
 const wallKey=key('coraza','interior','plate'),refractoryKey=key('refractario','interior','refractory'),carbonKey=key('refractario-bajo','interior','carbon');
 const doorAngle=Math.atan2(.958*c-(-.287)*s,.958*s+(-.287)*c),doorAngles=[doorAngle,doorAngle+TAU/3,doorAngle+2*TAU/3],walkY=5.70,doorWidth=1.42,doorHeight=2.56,doorHalf=.186,tuyereY=6.72,tuyereHalf=.060;
 const tuyereAngles=Array.from({length:12},(_,i)=>doorAngle+PI/12+i*TAU/12);
 const doors=doorAngles.map((angle,i)=>({id:'puerta-'+(i+1),angle,width:doorWidth,height:doorHeight,bottom:walkY,center:world3(Math.sin(angle)*rAt(walkY),walkY+doorHeight/2,Math.cos(angle)*rAt(walkY)),normal:rotate([Math.sin(angle),0,Math.cos(angle)]),localCenter:[Math.sin(angle)*rAt(walkY),walkY+doorHeight/2,Math.cos(angle)*rAt(walkY)],interpretiveRegistration:true}));
 const archTop=(a,door)=>{const x=Math.sin(a-door)*3.84,r=doorWidth/2;return walkY+doorHeight-r+Math.sqrt(Math.max(0,r*r-x*x));};
 const angular=[...Array.from({length:145},(_,i)=>i*TAU/144),PI/2,3*PI/2];for(const [list,half,steps]of[[doorAngles,doorHalf,20],[tuyereAngles,tuyereHalf,16]])for(const d of list)for(let i=0;i<=steps;i++)angular.push(((d-half+2*half*i/steps)%TAU+TAU)%TAU);angular.sort((a,c)=>a-c);const angles=angular.filter((a,i)=>!i||a-angular[i-1]>1e-7);if(angles.at(-1)<TAU-1e-7)angles.push(TAU);
 function shellStrip(batch,ka,kb,a0,a1,y0a,y0c,y1a,y1c){y1a=Math.max(y1a,y0a);y1c=Math.max(y1c,y0c);if(Math.max(y1a-y0a,y1c-y0c)<1e-6)return;const pos=(a,y,inner=false)=>{const rough=inner&&y<12?(Math.sin(a*11+y*2.3)*.055+Math.cos(a*29-y*5)*.026):0;const r=rAt(y,inner?'innerRadius':'outerRadius')+rough;return[Math.sin(a)*r,y,Math.cos(a)*r];};const p=[],u=[],uv=(a,y)=>[a*3.2/1.8,y/1.8];quad(p,pos(a0,y0a),pos(a1,y0c),pos(a1,y1c),pos(a0,y1a));u.push(...uv(a0,y0a),...uv(a1,y0c),...uv(a1,y1c),...uv(a0,y0a),...uv(a1,y1c),...uv(a0,y1a));batch.raw(ka,p,1,u);const q=[],v=[];quad(q,pos(a1,y0c,true),pos(a0,y0a,true),pos(a0,y1a,true),pos(a1,y1c,true));v.push(...uv(a1,y0c),...uv(a0,y0a),...uv(a0,y1a),...uv(a1,y0c),...uv(a0,y1a),...uv(a1,y1c));batch.raw(kb,q,.93+.11*n(a0*31+y0a),v);}
 const boreHeight=(angle,axis)=>Math.sqrt(Math.max(0,.238**2-(Math.sin(angle-axis)*3.965)**2));
 for(let j=0;j<angles.length-1;j++){
  const a0=angles[j],a1=angles[j+1],mid=(a0+a1)/2,batch=Math.cos(mid)>0?fb:b,door=doorAngles.find(d=>Math.abs(angleDelta(mid,d))<doorHalf+1e-6),tuyere=tuyereAngles.find(d=>Math.abs(angleDelta(mid,d))<tuyereHalf+1e-6);
  const opening=door!==undefined?{lo:a=>walkY,hi:a=>archTop(a,door),kind:'dinteles-modernos',period:'memoria'}:tuyere!==undefined?{lo:a=>tuyereY-boreHeight(a,tuyere),hi:a=>tuyereY+boreHeight(a,tuyere),kind:'conducto-tobera',period:'proceso'}:null;
  for(let i=1;i<profile.length;i++){
   const low=profile[i-1].y,high=profile[i].y,ki=(low+high)/2<9?carbonKey:refractoryKey;
   if(!opening)shellStrip(batch,wallKey,ki,a0,a1,low,low,high,high);
   else{
    const la=opening.lo(a0),lc=opening.lo(a1),ha=opening.hi(a0),hc=opening.hi(a1);
    if(low<Math.max(la,lc))shellStrip(batch,wallKey,ki,a0,a1,low,low,Math.min(high,la),Math.min(high,lc));
    if(high>Math.min(ha,hc))shellStrip(batch,wallKey,ki,a0,a1,Math.max(low,ha),Math.max(low,hc),high,high);
   }
  }
  if(opening)for(const fn of [opening.lo,opening.hi]){const ya=fn(a0),yc=fn(a1),p=[],at=(a,y,inner)=>[Math.sin(a)*rAt(y,inner?'innerRadius':'outerRadius'),y,Math.cos(a)*rAt(y,inner?'innerRadius':'outerRadius')];quad(p,at(a0,ya,false),at(a1,yc,false),at(a1,yc,true),at(a0,ya,true));batch.raw(key(opening.kind,opening.period,'dark'),p);}
 }
 for(const door of doorAngles)for(const direction of[-1,1]){const a=door+direction*doorHalf,p=[],batch=Math.cos(a)>0?fb:b,at=(y,inner)=>[Math.sin(a)*rAt(y,inner?'innerRadius':'outerRadius'),y,Math.cos(a)*rAt(y,inner?'innerRadius':'outerRadius')];quad(p,at(walkY,false),at(walkY+doorHeight-doorWidth/2,false),at(walkY+doorHeight-doorWidth/2,true),at(walkY,true));batch.raw(key('jambas-modernas','memoria','dark'),p);}
 // A closed four-step foundation. Only its upper two reductions emerge above grade.
 const foundation=[{radius:15.5,bottom:-3.95,top:-1.85},{radius:12,bottom:-1.85,top:-.55},{radius:8.7,bottom:-.55,top:.60},{radius:5.5,bottom:.60,top:1.65}];
 for(const [i,f]of foundation.entries())b.cylinder(key('cimiento','conjunto','concrete'),0,(f.bottom+f.top)/2,0,f.radius,f.radius,f.top-f.bottom,96,.94+n(i)*.08);
 b.cylinder(key('fondo-crisol','interior','slag'),0,1.71,0,2.76,2.76,.12,96);
 for(let i=0;i<88;i++){const a=i*TAU/88,r=2.25+n(i+19)*.4,yy=1.77+n(i)*.16,g=new THREE.IcosahedronGeometry(.1+n(i+71)*.18,0);g.scale(1,.7,1);g.translate(Math.sin(a)*r,yy,Math.cos(a)*r);b.geom(key('adherencias','interior','slag'),g,ID,.83+n(i)*.2);g.dispose();}
 // Actual Y-shaped visitor walkway: grated floor, solid steel parapets, three exits.
 const wye=[];for(const a of doorAngles){const radial=[Math.sin(a),Math.cos(a)],t=[Math.cos(a),-Math.sin(a)],r=4.45,w=.72;wye.push({x:radial[0]*r-t[0]*w,z:radial[1]*r-t[1]*w},{x:radial[0]*r+t[0]*w,z:radial[1]*r+t[1]*w},{x:Math.sin(a+PI/3)*w*2/Math.sqrt(3),z:Math.cos(a+PI/3)*w*2/Math.sqrt(3)});}
 grating(b,key('pasarela-interior','memoria','dark'),wye,walkY,.11,.022);
 for(let i=0;i<wye.length;i++){const a=wye[i],c=wye[(i+1)%wye.length];iBeam(b,key('pasarela-interior','memoria','frame'),[a.x,walkY-.12,a.z],[c.x,walkY-.12,c.z],.12,.18,.025);if(i%3===0)continue;const len=Math.hypot(c.x-a.x,c.z-a.z),yaw=-Math.atan2(c.z-a.z,c.x-a.x);b.box(key('parapetos-interiores','memoria','silver'),(a.x+c.x)/2,walkY+.48,(a.z+c.z)/2,len,.96,.035,yaw);b.beam(key('parapetos-interiores','memoria','silver'),[a.x,walkY+.98,a.z],[c.x,walkY+.98,c.z],.024);}
 // Thick concrete work deck, with genuine openings for vessel and stair.
 const workShape=new THREE.Shape();for(const [i,p]of roundPoly(7.55,96).entries())i?workShape.lineTo(p.x,-p.z):workShape.moveTo(p.x,-p.z);workShape.closePath();
 const stairAperture=[{x:5.68,z:-2.55},{x:7.08,z:-2.55},{x:7.08,z:2.55},{x:5.68,z:2.55}];
 for(const poly of[roundPoly(3.84,72),stairAperture]){const path=new THREE.Path();for(const [i,p]of [...poly].reverse().entries())i?path.lineTo(p.x,-p.z):path.moveTo(p.x,-p.z);path.closePath();workShape.holes.push(path);}
 const deckGeometry=new THREE.ExtrudeGeometry(workShape,{depth:.42,bevelEnabled:false});deckGeometry.rotateX(-PI/2);deckGeometry.translate(0,walkY-.42,0);b.geom(key('plataforma-trabajo','conjunto','concrete'),deckGeometry);deckGeometry.dispose();
 emitHornoWorkDeckPavers(doorAngle,walkY,(vertices,tint)=>b.raw(key('plataforma-trabajo','conjunto','deckPaver'),vertices,tint));
 for(let i=0;i<12;i++){const a=i*TAU/12,x=Math.sin(a)*6.4,z=Math.cos(a)*6.4;b.box(key('soportes-base','conjunto','concrete'),x,walkY/2,z,.55,walkY,.55);b.box(key('placas-anclaje','conjunto','concrete'),x,.15,z,.85,.30,.85);}
 // Guardrails leave every visitor approach unobstructed.
 for(let i=0;i<72;i++){const a=i*TAU/72,c=(i+1)*TAU/72,mid=(a+c)/2;if(doorAngles.some((d,j)=>Math.abs(angleDelta(mid,d))<(j===0?.30:.2)))continue;const batch=Math.cos(mid)>0?fb:b;rail(batch,'barandilla-trabajo','conjunto',[Math.sin(a)*7.45,Math.cos(a)*7.45],[Math.sin(c)*7.45,Math.cos(c)*7.45],walkY,1.02,1.5);}
 // Refractory cut faces are separate, and appear only when the shell opens.
 for(const a of[PI/2,3*PI/2])for(let i=1;i<profile.length;i++){const p=[],lo=profile[i-1],hi=profile[i];quad(p,[Math.sin(a)*lo.outerRadius,lo.y,0],[Math.sin(a)*hi.outerRadius,hi.y,0],[Math.sin(a)*hi.innerRadius,hi.y,0],[Math.sin(a)*lo.innerRadius,lo.y,0]);sb.raw(key('cara-corte','interior',i<3?'carbon':'cut'),p);}
 for(const side of[0,1]){const batch=side?fb:b;annulus(batch,key('borde-tragante','estructura','dark'),26.15,2.78,1.63,.10,side?-PI/2:PI/2,side?PI/2:3*PI/2,48);}
 // The documented 315 cooling boxes, in 21 rows. The individual offsets are visual registration.
 const cooling=[];for(let row=0;row<21;row++){const y=9.25+row*.755,r=rAt(y);for(let col=0;col<15;col++){const a=col*TAU/15+(row%2)*.025,batch=Math.cos(a)>0?fb:b,x=Math.sin(a)*(r+.16),z=Math.cos(a)*(r+.16);batch.box(key('cajas-refrigeracion','proceso','rust'),x,y,z,.66,.24,.39,a,.9+n(row*17+col)*.16);batch.box(key('cajas-refrigeracion','proceso','silver'),Math.sin(a)*(r+.38),y+.015,Math.cos(a)*(r+.38),.58,.15,.05,a,.91+n(col+row)*.12);for(const side of[-1,1]){const tx=Math.sin(a)*(r+.40)+Math.cos(a)*side*.16,tz=Math.cos(a)*(r+.40)-Math.sin(a)*side*.16;batch.beam(key('racores-refrigeracion','proceso','copper'),[tx,y-.05,tz],[tx,y-.29,tz],.037,7);}
  const ri=rAt(y,'innerRadius')+(y<12?Math.sin(a*11+y*2.3)*.055+Math.cos(a*29-y*5)*.026:0),exposure=.035+n(row*19+col)*.035;batch.box(key('cajas-interiores','proceso','liningbox'),Math.sin(a)*(ri+.07-exposure),y,Math.cos(a)*(ri+.07-exposure),.40,.15,.14,a,.90+n(col+row*2)*.13);cooling.push({row,col,y,angle:a});}}
 // Plate seams, restrained patina and individual fastenings.
 for(const y of[2.1,5.52,7.92,10.48,13.3,16.4,19.5,22.2,24.9])for(const side of[0,1]){const batch=side?fb:b,from=side?-PI/2:PI/2,to=side?PI/2:3*PI/2;torus(batch,key('juntas-coraza','interior','dark'),0,y,0,rAt(y)+.015,.025,from,to,56);}
 for(let i=0;i<24;i++){const a=i*TAU/24,batch=Math.cos(a)>0?fb:b;for(const y of[2.15,5.47,8.03,10.57,13.36,16.46,19.56,22.26,24.96]){const r=rAt(y)+.075;batch.beam(key('remaches','interior','silver'),[Math.sin(a)*(r-.035),y,Math.cos(a)*(r-.035)],[Math.sin(a)*(r+.035),y,Math.cos(a)*(r+.035)],.045,6);}}
 // Twelve hot-air tuyere branches. The bustle pipe stays physically hollow at its inlet.
 const blastY=9.20,blastR=6.0,tuyeres=[];
 for(const side of[0,1])torus(side?fb:b,key('tubo-anular','proceso','silver'),0,blastY,0,blastR,.43,side?-PI/2:PI/2,side?PI/2:3*PI/2,80);
 for(let i=0;i<12;i++){const a=tuyereAngles[i],batch=Math.cos(a)>0?fb:b,at=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r],path=[at(blastR,blastY),at(6.2,8.86),at(6.14,8.0),at(5.45,7.25),at(4.16,tuyereY)];pipe(batch,key('toberas','proceso','silver'),path,.24,{segments:16,radial:9});const flange=new THREE.TorusGeometry(.37,.055,6,18);flange.rotateX(PI/2);flange.rotateZ(PI/2);const m=new THREE.Matrix4().makeRotationY(a);m.setPosition(...at(4.25,tuyereY));batch.geom(key('bridas-toberas','proceso','dark'),flange,m);flange.dispose();for(let j=0;j<8;j++){const aa=j*TAU/8,tan=.37*Math.sin(aa),p=at(4.31,tuyereY+.37*Math.cos(aa));p[0]+=Math.cos(a)*tan;p[2]-=Math.sin(a)*tan;batch.box(key('pernos-toberas','proceso','silver'),...p,.065,.065,.065,a);}
  const rInner=rAt(tuyereY,'innerRadius'),g=new THREE.CylinderGeometry(.22,.25,1.0,14,1,true);g.rotateZ(PI/2);g.rotateY(a+PI/2);g.translate(Math.sin(a)*(rInner+.3),tuyereY,Math.cos(a)*(rInner+.3));batch.geom(key('bocas-interiores','proceso','copper'),g);g.dispose();tuyeres.push({index:i,angle:a,center:world3(...at(4.16,tuyereY))});}
 // A photographed profile: two examples of the blind end on the exterior elbows.
 // The pair is registered to the existing toberas focus, not to measured doors.
 for(const i of [3,4]){
  const a=tuyereAngles[i],s=Math.sin(a),c=Math.cos(a),batch=c>0?fb:b,y=7.25;
  const k=key('toberas','proceso','silver'),q=new THREE.Quaternion().setFromUnitVectors(UP,new THREE.Vector3(s,0,c));
  for(const [r,len,radius] of [[5.74,.61,.185],[6.06,.065,.235]]){
   const g=new THREE.CylinderGeometry(radius,radius,len,18);
   batch.geom(k,g,new THREE.Matrix4().compose(new THREE.Vector3(r*s,y,r*c),q,new THREE.Vector3(1,1,1)));
   g.dispose();
  }
  const points=[[5.43,7.127],[6.06,7.094],[5.91,6.83]],p=[],at=([r,h],t)=>[s*r+c*t,h,c*r-s*t];
  p.push(...points.flatMap(d=>at(d,.027)),...[...points].reverse().flatMap(d=>at(d,-.027)));
  for(let j=0;j<3;j++){const v=points[j],w=points[(j+1)%3];quad(p,at(v,-.027),at(w,-.027),at(w,.027),at(v,.027));}
  batch.raw(k,p,.91);
 }
 const airInlet=[[-8.6,9.2,-2.0],[-7.3,9.2,-2.0],[-6.0,9.2,-1.2]];
 pipe(b,key('entrada-aire','proceso','silver'),airInlet,.43,{segments:16});
 // Photo-supported broad inner lining at the exposed end only. The existing model axis is unchanged.
 {const curve=new THREE.CatmullRomCurve3(airInlet.map(p=>new THREE.Vector3(...p)),false,'centripetal'),innerLip=new THREE.RingGeometry(.235,.43-.035,10);b.geom(key('entrada-aire','proceso','refractory'),innerLip,new THREE.Matrix4().compose(curve.getPoint(0),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),curve.getTangent(0)),new THREE.Vector3(1,1,1)),.88);innerLip.dispose();}
 for(const side of[0,1])annulus(side?fb:b,key('canal-refrigeracion','proceso','dark'),1.94,4.45,4.10,.18,side?-PI/2:PI/2,side?PI/2:3*PI/2,64);
 // Open grated maintenance platforms and diagonally braced brackets.
 const levels=[10.4,13.3,16.4,19.5,22.2,24.9,28.4],platforms=[];
 for(const [li,y]of levels.entries()){const inner=y<26?rAt(y)+.35:3.12,outer=y<26?Math.max(inner+1.06,5.35):5.65;platforms.push({y,innerRadius:inner,outerRadius:outer});for(let j=0;j<96;j++){const a=j*TAU/96,batch=Math.cos(a)>0?fb:b;batch.beam(key('rejilla-plataformas','estructura','dark'),[Math.sin(a)*inner,y-.045,Math.cos(a)*inner],[Math.sin(a)*outer,y-.045,Math.cos(a)*outer],.025,5);}for(let r=inner+.11;r<=outer;r+=.17)for(const side of[0,1])annulus(side?fb:b,key('rejilla-plataformas','estructura','dark'),y,r+.014,r-.014,.055,side?-PI/2:PI/2,side?PI/2:3*PI/2,72);if(y===24.9)for(const side of[0,1])annulus(side?fb:b,key('rejilla-plataformas','estructura','plate'),y+.045,outer,outer-.07,.24,side?-PI/2:PI/2,side?PI/2:3*PI/2,16);for(let j=0;j<32;j++){const a=j*TAU/32,c=(j+1)*TAU/32,batch=Math.cos((a+c)/2)>0?fb:b;rail(batch,'barandillas-plataformas','estructura',[Math.sin(a)*outer,Math.cos(a)*outer],[Math.sin(c)*outer,Math.cos(c)*outer],y,1.04,2,li>=levels.length-2?[.35,.70]:undefined);if(j%4===0)iBeam(batch,key('cartelas','estructura','frame'),[Math.sin(a)*(inner-.08),y-1.13,Math.cos(a)*(inner-.08)],[Math.sin(a)*(outer-.08),y-.08,Math.cos(a)*(outer-.08)],.13,.17,.027);}}
 // Lattice tower, I sections and bolted gusset plates.
 for(const x of[-HORNO_TOWER.x,HORNO_TOWER.x])for(const z of[-HORNO_TOWER.z,HORNO_TOWER.z])iBeam(b,key('torre','estructura','frame'),[x,HORNO_TOWER.bottom,z],[x,HORNO_TOWER.top,z],.34,.42,.055);
 const towerLevels=HORNO_TOWER.levels;
 for(const y of towerLevels){for(const z of[-3.85,3.85])iBeam(b,key('torre','estructura','frame'),[-4.75,y,z],[4.75,y,z],.28,.37,.045);for(const x of[-4.75,4.75])iBeam(b,key('torre','estructura','frame'),[x,y,-3.85],[x,y,3.85],.28,.37,.045);}
 for(let li=0;li<towerLevels.length-1;li++){const y=towerLevels[li],top=towerLevels[li+1];for(const z of[-3.85,3.85]){iBeam(b,key('arriostramiento','estructura','frame'),[-4.75,y,z],[4.75,top,z],.14,.20,.029);iBeam(b,key('arriostramiento','estructura','frame'),[4.75,y,z],[-4.75,top,z],.14,.20,.029);}for(const x of[-4.75,4.75])iBeam(b,key('arriostramiento','estructura','frame'),[x,y,-3.85],[x,top,3.85],.14,.20,.029);}
 for(const y of towerLevels)for(const x of[-4.75,4.75])for(const z of[-3.86,3.86]){b.box(key('uniones-torre','estructura','dark'),x,y,z,.65,.55,.06);for(const dx of[-.21,.21])for(const dy of[-.17,.17])b.box(key('pernos-estructura','estructura','silver'),x+dx,y+dy,z+.045,.06,.06,.08);}
 // Exterior service stair: genuinely open treads, landings and stringers.
 const stairX=6.38,stairLevels=[.05,2.9,5.7,10.4,13.3,16.4,19.5,22.2,24.9,28.4];
 for(const z of[-3.30,3.30])iBeam(b,key('escalera','estructura','frame'),[stairX,.25,z],[stairX,28.65,z],.18,.25,.034);
 for(let i=0;i<stairLevels.length-1;i++){const low=stairLevels[i],flight=stairLevels[i+1]-low,steps=Math.ceil(flight/.18),dir=i%2?-1:1,start=-dir*2.75,end=dir*2.75;for(let st=1;st<=steps;st++){const z=start+(end-start)*st/steps,y=low+flight*st/steps;b.box(key('peldaños','estructura','dark'),stairX,y-.04,z,1.20,.06,.30);}
  for(const side of[-1,1]){iBeam(b,key('zancas','estructura','frame'),[stairX+side*.60,low-.1,start],[stairX+side*.60,low+flight-.1,end],.105,.16,.026);b.beam(key('pasamanos-escalera','estructura','white'),[stairX+side*.63,low+1.0,start],[stairX+side*.63,low+flight+1.0,end],.025);for(let st=0;st<=steps;st+=4){const z=start+(end-start)*st/steps,y=low+flight*st/steps;b.box(key('montantes-escalera','estructura',st%8?'white':'red'),stairX+side*.63,y+.5,z,.035,1.0,.035);}}
  b.box(key('descansillos','estructura','dark'),stairX,low+flight-.07,end+dir*.40,1.55,.12,1.10);rail(b,'barandilla-escalera','estructura',[stairX-.76,end+dir*.94],[stairX+.76,end+dir*.94],low+flight,1.05,1.5);
 }
 // Two documented intermediate bars on the lower service flight. Stop at existing posts.
 {const low=stairLevels[2],rise=stairLevels[3]-low,steps=Math.ceil(rise/.18),t=Math.floor(steps/4)*4/steps;
  for(const side of[-1,1])for(const h of[.35,.67]){const x=stairX+side*.63;
   b.beam(key('pasamanos-escalera','estructura','white'),[x,low+h,-2.75],[x,low+rise*t+h,-2.75+5.5*t],.019);
  }
 }
 // Throat, real pair of closing bells, and the preserved mechanical crown.
 const throatBottom=26.15;for(const side of[0,1]){const batch=side?fb:b;const p=[];for(let i=0;i<48;i++){const a=(side?-PI/2:PI/2)+PI*i/48,c=a+PI/48,at=(angle,r,y)=>[Math.sin(angle)*r,y,Math.cos(angle)*r];quad(p,at(a,2.78,throatBottom),at(c,2.78,throatBottom),at(c,2.23,28.6),at(a,2.23,28.6));quad(p,at(a,2.23,28.6),at(c,2.23,28.6),at(c,1.45,31.8),at(a,1.45,31.8));}batch.raw(key('tragante','estructura','silver'),p);}
 b.cylinder(key('campanas','proceso','dark'),0,27.45,0,0,1.53,1.14,48);b.cylinder(key('campanas','proceso','dark'),0,30.10,0,0,1.16,.90,48);b.cylinder(key('eje-campanas','proceso','silver'),0,35.9,0,.08,.08,17.2,16);
 b.box(key('mecanismo-campanas','proceso','dark'),0,44.25,0,2.7,1.0,2.3);for(const z of[-1.4,1.4])b.cylinder(key('mecanismo-campanas','proceso','silver'),0,45.0,z,.23,.23,1.45,16);
 // Four 1.22 m uptakes merge into two high bleeder pipes. Lost external plant is omitted.
 const gasPaths=[];for(const z of[-2.0,2.0])for(const sign of[-1,1]){const points=[[sign*2.72,27.2,z],[sign*4.25,30.5,z],[sign*4.25,44.2,z],[sign*3.55,47.2,z],[0,50.85,z]];pipe(b,key('tubos-pantalon','proceso','silver'),points,.61,{segments:42,radial:12});gasPaths.push({id:"uptake-"+gasPaths.length,role:"uptake",points,radius:.61});}
 // The two visible joints on the northeast fork; no alteration to the gas paths.
 for(const {points} of gasPaths.filter(p=>p.points[0][2]===2)){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
  const g=new THREE.TorusGeometry(.626,.037,6,16),t=.89;
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),curve.getTangent(t)));
  g.translate(...curve.getPoint(t).toArray());b.geom(key('tubos-pantalon','proceso','silver'),g,ID,.86);g.dispose();
 }
 // Paired collars on the lower vertical run of the photographed near fork only.
 for(const {points} of gasPaths.filter(p=>p.points[0][2]===2)){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
  let lo=.25,hi=.50;
  for(let i=0;i<24;i++){const t=(lo+hi)/2;if(curve.getPoint(t).y<31.8)lo=t;else hi=t;}
  const t=(lo+hi)/2,pos=curve.getPoint(t),axis=curve.getTangent(t),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),axis);
  for(const off of[-.085,.085]){
   const g=new THREE.TorusGeometry(.623,.051,6,16);
   g.applyQuaternion(q);g.translate(...pos.clone().addScaledVector(axis,off).toArray());
   b.geom(key('tubos-pantalon','proceso','silver'),g,ID,.9);g.dispose();
  }
 }
 for(const z of HORNO_BLEEDERS.z){const {bottom,joint,cap:capY,radius}=HORNO_BLEEDERS,axis=[[0,bottom,z],[0,joint,z],[0,capY,z]];gasPaths.push({id:'purga-'+z,role:'bleeder',points:axis,radius},{id:'salida-'+z,role:'outlet',points:[[0,56.0,z],[1.0,55.4,z],[6.7,52.7,z]],radius:.65});pipe(b,key('purgas-gas','proceso','silver'),axis,radius,{segments:22,radial:16});const cap=new THREE.SphereGeometry(radius,18,10,0,TAU,0,PI/2);cap.translate(0,capY,z);b.geom(key('valvulas-gas','proceso','silver'),cap);cap.dispose();b.cylinder(key('valvulas-gas','proceso','frame'),0,63.25,z,.07,.07,1.55,10);b.box(key('balancines-valvula','proceso','frame'),0,64.10,z,3.72,.20,.15);b.beam(key('tirantes-valvula','proceso','dark'),[-1.72,64.05,z],[1.63,63.80,z],.035);for(const y of[51.2,55.6,60.5])torus(b,key('bridas-gas','proceso','dark'),0,y,z,.835,.055,0,TAU,32);pipe(b,key('salida-gas','proceso','silver'),[[0,56.0,z],[1.0,55.4,z],[6.7,52.7,z]],.65,{segments:22,radial:12});
  const poly=[{x:-1.6,z:z-1.5},{x:1.6,z:z-1.5},{x:1.6,z:z+1.5},{x:-1.6,z:z+1.5}];grating(b,key('plataformas-valvulas','estructura','dark'),poly,60.5,.19,.035);for(let i=0;i<4;i++){const a=poly[i],c=poly[(i+1)%4];rail(b,'barandillas-valvulas','estructura',[a.x,a.z],[c.x,c.z],60.5,1.05,1.6);}}
 // Reconstructed crane decks with visible cantilever triangles, rails and lifting trolley.
 const bridges=[];for(const [index,y,end]of[[0,42,16.45],[1,51,11.1]]){const start=-5.2,depth=8.1,poly=[{x:start,z:-depth/2},{x:end,z:-depth/2},{x:end,z:depth/2},{x:start,z:depth/2}];grating(b,key('puente'+(index?51:42),'estructura','dark'),poly,y,.24,.04);for(const z of[-depth/2,depth/2]){iBeam(b,key('puente'+(index?51:42),'estructura','frame'),[start,y-.23,z],[end,y-.23,z],.34,.62,.06);rail(b,'barandilla-puentes','estructura',[start,z],[end,z],y,1.08,1.35);iBeam(b,key('mensulas-puentes','estructura','frame'),[4.75,y-(index?6.0:9.0),z],[end-.12,y-.32,z],.28,.38,.05);iBeam(b,key('mensulas-puentes','estructura','frame'),[4.75,y-.35,z],[(4.75+end-.12)/2,y-((index?6.0:9.0)+.32)/2,z],.20,.28,.04);}if(index===0)b.box(key('puente42','estructura','frame'),end-.18,y-.26,0,.24,.42,depth);rail(b,'barandilla-puentes','estructura',[end,-depth/2],[end,depth/2],y,1.08,1.4);for(const z of[-2.65,2.65])iBeam(b,key('carriles-puentes','estructura','silver'),[start+.2,y+.12,z],[end-.3,y+.12,z],.12,.16,.025);const trolleyX=index?7.7:12.9;b.box(key('carros-grua','estructura','frame'),trolleyX,y+.48,0,1.25,.64,6.2);for(const z of[-2.65,2.65])b.cylinder(key('ruedas-grua','estructura','dark'),trolleyX,y+.29,z,.22,.22,.16,16);b.beam(key('cables-grua','estructura','cable'),[trolleyX,y+.25,0],[trolleyX,y-3.8,0],.022);bridges.push({id:index?'puente51':'puente42',elevation:y,extents:[start,end,depth]});}
 // Closing girder of the documented short upper bridge, inside its existing outline.
 {const upper=bridges[1],end=upper.extents[1],depth=upper.extents[2];
  b.box(key('puente51','estructura','frame'),end-.10,upper.elevation-.25,0,.20,.38,depth);
 }
 // Two primary longitudinal girders under the short bridge, from tower beam to end girder.
 {const upper=bridges[1],end=upper.extents[1],halfGauge=upper.extents[2]*.18,y=upper.elevation-.24;
  for(const z of[-halfGauge,halfGauge])iBeam(b,key('puente51','estructura','frame'),[HORNO_TOWER.x,y,z],[end-.10,y,z],.17,.45,.027);
 }
 // First photographed transverse member behind the short upper bridge nose. No grate or access change.
 {const upper=bridges[1],end=upper.extents[1]-.10,depth=upper.extents[2];
  b.box(key('puente51','estructura','frame'),end-(end-HORNO_TOWER.x)*.215,upper.elevation-.125,0,.115,.20,depth);
 }
 // Two primary longitudinal girders under the long bridge, separate from the edge trusses.
 {const lower=bridges[0],end=lower.extents[1],halfGauge=lower.extents[2]*.347,y=lower.elevation-.27;
  for(const z of[-halfGauge,halfGauge])iBeam(b,key('puente42','estructura','frame'),[HORNO_TOWER.x,y,z],[end-.18,y,z],.19,.50,.029);
 }
 // Alternating bracing confined to the two narrow bands under the long bridge.
 {const lower=bridges[0],depth=lower.extents[2],inner=depth*.347,outer=depth/2;
  const start=lower.extents[1]-.18,end=HORNO_TOWER.x,y=lower.elevation-.28,bays=11;
  for(const side of[-1,1])for(let i=0;i<bays;i++){
   const x0=start+(end-start)*i/bays,x1=start+(end-start)*(i+1)/bays;
   const z0=side*(i%2?outer:inner),z1=side*(i%2?inner:outer),dx=x1-x0,dz=z1-z0;
   b.box(key('puente42','estructura','frame'),(x0+x1)/2,y,(z0+z1)/2,Math.hypot(dx,dz),.12,.052,-Math.atan2(dz,dx));
  }
 }
 // A transverse profile joins the two existing middle joints of the lower cantilever.
 {const lower=bridges[0],x=(4.75+lower.extents[1]-.12)/2,y=lower.elevation-(9+.32)/2,z=lower.extents[2]/2;
  iBeam(b,key('mensulas-puentes','estructura','frame'),[x,y,-z],[x,y,z],.20,.28,.04);}
 // Reconstructed inclined loading structure. Registration follows the SE footprint.
 const {start:skipStart,end:skipEnd}=HORNO_SKIP,rise=skipEnd[1]-skipStart[1],run=skipEnd[0]-skipStart[0],skipLength=Math.hypot(rise,run),skipDir=new THREE.Vector3(run,rise,0).normalize();
 for(const z of[-1.90,1.90]){iBeam(b,key('skip-estructura','estructura','frame'),[skipStart[0],skipStart[1],z],[skipEnd[0],skipEnd[1],z],.25,.34,.045);iBeam(b,key('skip-estructura','estructura','frame'),[skipStart[0],skipStart[1]+2.05,z],[skipEnd[0],skipEnd[1]+2.05,z],.21,.28,.04);for(const [a,diagonal,tie] of hornoSkipSideWeb(skipStart,skipEnd,HORNO_SKIP.topChordOffset,z)){iBeam(b,key('skip-celosia','estructura','frame'),a,diagonal,.12,.16,.026);iBeam(b,key('skip-celosia','estructura','frame'),a,tie,.12,.16,.026);}}
 for(const z of[-1.46,-.64,.64,1.46])iBeam(b,key('skip-carriles','estructura','silver'),[skipStart[0],skipStart[1]+.17,z],[skipEnd[0],skipEnd[1]+.17,z],.105,.15,.024);
 for(let j=0;j<=50;j++){const t=j/50;b.beam(key('skip-travesaños','estructura','dark'),[skipStart[0]+run*t,skipStart[1]+rise*t,-1.95],[skipStart[0]+run*t,skipStart[1]+rise*t,1.95],.06,6);}
 for(const t of[.08,.35,.66]){const x=skipStart[0]+run*t,y=skipStart[1]+rise*t;for(const z of[-1.9,1.9]){iBeam(b,key('skip-pilares','estructura','frame'),[x,.17,z],[x,y,z],.2,.29,.036);b.box(key('skip-zapatas','conjunto','concrete'),x,.08,z,.8,.32,.8);}}
 // Static blue rehabilitation carriage, with the mesh documented at installation in 2015.
 // Its presence does not imply that the public can currently use this mechanism.
 const t=.54,px=skipStart[0]+run*t,py=skipStart[1]+rise*t+1.0;
 b.box(key('cabina-rehabilitacion','memoria','dark'),px,py-.48,0,1.85,.15,2.9);
 b.box(key('cabina-rehabilitacion','memoria','cabinBlue'),px,py+.09,0,1.82,1.02,2.86);
 b.box(key('cabina-rehabilitacion','memoria','cabinBlue'),px,py+2.06,0,1.90,.13,2.94);
 for(const x of[px-.89,px+.89])for(const z of[-1.39,1.39])b.box(key('cabina-rehabilitacion','memoria','silver'),x,py+1.26,z,.07,1.58,.07);
 emitHornoSkipMesh(px,py,vertices=>b.raw(key('cabina-rehabilitacion','memoria','cabinMesh'),vertices));
 for(const z of[-1.45,1.45])for(const x of[px-.6,px+.6]){const g=new THREE.CylinderGeometry(.22,.22,.15,14);g.rotateX(PI/2);g.translate(x,py-.43,z);b.geom(key('ruedas-skip','estructura','silver'),g);g.dispose();}
 for(const z of[-1.05,1.05])b.beam(key('cables-skip','estructura','cable'),[skipStart[0],skipStart[1]+.45,z],[skipEnd[0],skipEnd[1]+.45,z],.017);
 // Protective overhead mesh, visible in the interior photographs, with genuine apertures.
 const netY=11.35,netR=rAt(netY,'innerRadius')-.06;
 // Finer visual weave, not a measured opening size. Each strand uses two
 // narrow crossed strips instead of a solid plate or a cylindrical beam.
 {
  const pitch=.078,half=.0025,p=[],count=Math.floor(netR/pitch);
  for(const axis of[0,1])for(let i=-count;i<=count;i++){
   const v=i*pitch,l=Math.sqrt(Math.max(0,netR*netR-(Math.abs(v)+half)**2)),y=netY+(axis?.0017:-.0017);
   if(l<.1)continue;
   const at=(along,across,up)=>axis?[along,y+up,v+across]:[v+across,y+up,along];
   quad(p,at(-l,-half,0),at(l,-half,0),at(l,half,0),at(-l,half,0));
   quad(p,at(-l,0,-half),at(l,0,-half),at(l,0,half),at(-l,0,half));
  }
  b.raw(key('red-proteccion','memoria','cable'),p);
 }
 for(const y of[7.6,17.0]){const light=new THREE.PointLight('#e4cc9e',y<10?8:10,14,1.7);light.position.set(0,y,0);light.name='Horno · iluminación de lectura interior';group.add(light);}
 b.finish(permanent,resources,textures);fb.finish(front,resources,textures);sb.finish(section,resources,textures);
 const meshes=[];group.traverse(o=>{if(o.isMesh)meshes.push(o);});group.updateMatrixWorld(true);
 // Subtle cool cast limited to the photographed lower exterior shell. The
 // weight blends through existing vertices; it is not a surveyed paint edge.
 {
  const lower=new THREE.Color('#8798a0');
  for(const mesh of meshes)if(mesh.userData.component==='coraza'){
   const base=mesh.userData.baseColor,p=mesh.geometry.attributes.position,a=mesh.geometry.attributes.color;
   for(let i=0;i<p.count;i++){
    const y=p.getY(i),w=Math.max(0,Math.min(1,(y-3.1)/2.42,(10.48-y)/2.56));
    if(w>0)a.setXYZ(i,1+w*(lower.r/base.r-1),1+w*(lower.g/base.g-1),1+w*(lower.b/base.b-1));
   }
  }
 }
 const bounds=new THREE.Box3().setFromObject(group),state={sectionOpen:false,readingMode:'realistic',selected:null};
 const definitions=[
 ['conjunto','El Alto Horno y su recinto',[0,29,0],[-84,46,96],[-58,32,66],['torre','coraza','tubos-pantalon','skip-estructura'],'conjunto',false,false,47],
 ['cimentacion','La base de la máquina',[0,.9,0],[-20,12,24],[-13,8,15],['cimiento','soportes-base'],'conjunto',false,false,52],
 ['crisol','Crisol y bocas de sangría',[0,5.3,0],[14,8,19],[9.8,5.6,13.2],['coraza','refractario-bajo','bocas-interiores'],'interior',false,false,52],
 ['acceso','Tres aperturas para entrar',[Math.sin(doorAngle)*4.35,7.0,Math.cos(doorAngle)*4.35],[Math.sin(doorAngle)*9.5,2.2,Math.cos(doorAngle)*9.5],[Math.sin(doorAngle)*5.2,1.2,Math.cos(doorAngle)*5.2],['jambas-modernas','dinteles-modernos','pasarela-interior','plataforma-trabajo'],'conjunto',false,false,56],
 ['interior','Dentro de una máquina',[0,6.18,-.15],[Math.sin(doorAngle)*2.50,1.17,Math.cos(doorAngle)*2.50+.15],[Math.sin(doorAngle)*1.90,1.10,Math.cos(doorAngle)*1.90+.15],['pasarela-interior','parapetos-interiores','refractario-bajo','red-proteccion'],'interior',false,true,74],
 ['revestimiento','Refractario y huellas del uso',[0,15.8,0],[1.1,-7.5,1.2],[.72,-6.3,.79],['refractario','cajas-interiores','adherencias'],'interior',false,true,76],
 ['toberas','Doce entradas de aire',[5.35,7.25,.8],[9,4,13],[6,2.7,8.7],['toberas','bridas-toberas','bocas-interiores'],'proceso',false,false,54],
 ['anillo','El tubo anular',[0,9.2,0],[16,8,21],[11.3,5.6,14.8],['tubo-anular','entrada-aire','toberas'],'proceso',false,false,52],
 ['etalajes','El perfil de los etalajes',[0,9.8,0],[9.5,5.3,18],[6.9,3.8,13],['cara-corte','refractario-bajo','refractario','coraza'],'interior',true,false,52],
 ['cuba','La cuba hueca',[0,18.0,0],[11,6.8,21],[8,4.9,15.3],['cara-corte','refractario','coraza','cajas-interiores'],'proceso',true,false,52],
 ['refrigeracion','315 cajas de refrigeración',[2.8,18.1,2.0],[8,3.8,11],[5.8,2.7,8],['cajas-refrigeracion','racores-refrigeracion'],'proceso',false,false,54],
 ['plataformas','Pasarelas abiertas',[0,23.7,0],[17,11,22],[12,7.8,15.6],['rejilla-plataformas','barandillas-plataformas','cartelas'],'estructura',false,false,54],
 ['escaleras','Una estructura para ascender',[6.38,18.8,0],[12,5,12],[8.4,3.5,8.4],['escalera','peldaños','zancas','descansillos'],'estructura',false,false,54],
 ['tragante','La doble campana',[0,29.4,0],[12,6.3,16],[8.4,4.4,11.2],['tragante','campanas','eje-campanas'],'estructura',true,false,54],
 ['gases','Conductos y coronación',[0,54.5,0],[-24,10,32],[-17,7,22],['tubos-pantalon','purgas-gas','valvulas-gas','salida-gas'],'proceso',false,false,52],
 ['puente42','El puente grúa inferior',[8,42,0],[22,12,25],[15.4,8.4,17.5],['puente42','mensulas-puentes','carros-grua'],'estructura',false,false,52],
 ['puente51','El puente grúa superior',[5,51,0],[20,10,25],[14,7,17.5],['puente51','mensulas-puentes','barandilla-puentes'],'estructura',false,false,52],
 ['skip','El plano inclinado',[skipStart[0]+run*.45,skipStart[1]+rise*.45,0],[-27,13,31],[-19,9.1,21.8],['skip-estructura','skip-celosia','skip-carriles','cabina-rehabilitacion'],'estructura',false,false,54],
 ['entorno','Una máquina en la ciudad',[0,14,0],[-74,48,90],[-53,34,64],['cimiento','torre','plataforma-trabajo'],'conjunto',false,false,50],
 ['memoria','De la siderurgia al patrimonio',[0,30,0],[65,28,70],[46,20,49],['torre','puente42','puente51','skip-estructura'],'memoria',false,false,49]
 ];
 const focuses={};for(const [short,label,targetLocal,offset,closeOffset,components,period,requiresSection,interiorView,fov]of definitions){const id='horno-'+short,target=new THREE.Vector3(...world3(...targetLocal));focuses[id]={id,label,target,localTarget:targetLocal.slice(),elevation:targetLocal[1],coordinates:geo({x:target.x,z:target.z}),offset:rotate(offset),closeOffset:rotate(closeOffset),components,regionId:period,readingLayer:period,period,requiresSection,interiorView,floor:interiorView?1:0,fov,kind:short==='conjunto'?'overview':'feature',bounds:new THREE.Box3(target.clone().addScalar(-2),target.clone().addScalar(2)),fitBounds:false,minDistance:interiorView?.25:.8,closeScale:false,sourceConfidence:'published-dimensions-and-proportional-photographic-registration'};}
 focuses['horno-conjunto'].bounds=bounds.clone();focuses['horno-conjunto'].fitBounds=true;
 const levelsForPlan=[{id:'terreno',label:'Entorno',y:0},{id:'trabajo',label:'Plataforma y pasarela interior',y:walkY},{id:'cuba',label:'Pasarelas de la cuba',y:19.5},{id:'tragante',label:'Tragante y carga',y:32.8},{id:'puente42',label:'Puente grúa inferior',y:42,documented:true},{id:'puente51',label:'Puente grúa superior',y:51,documented:true},{id:'valvulas',label:'Válvulas de purga',y:60.5}];
 const component=(id,label,period,polygon,kind='building')=>({id,label,period,coordinates:polygon.map(p=>geo(world(p.x,p.z))),kind,interpretive:true});
 const foundationProfile=foundation.map(f=>({bottom:f.bottom,top:f.top,radius:f.radius})),skipProfile={start:skipStart.slice(),end:skipEnd.slice(),width:HORNO_SKIP.width,topChordOffset:HORNO_SKIP.topChordOffset,interpretiveRegistration:true},bridgeProfiles=bridges.map(q=>({...q}));
 const plan={id:'horno',label:'Alto Horno nº 2 · alzado y recinto',coordinate:record.coordinate||HORNO_FRAME.coordinate,outline:roundPoly(15.5).map(p=>geo(world(p.x,p.z))),profile,foundationProfile,skipProfile,gasPaths,bridgeProfiles,maintenancePlatforms:platforms.map(p=>({...p})),towerLevels:towerLevels.slice(),levels:levelsForPlan,sectionRegistration:{datum:"Local grade is model y=0; the architects’ +3.70 semibasement datum is registered approximately to grade",drawingLevels:[3.7,9.4,14.1,17,20.1,23.2,25.9,28.6,32.1,36.5,42.5,46.8,51.4,56.1,59.2,64.2],drawingLevelsAreNotAboveGroundHeights:true,bridgeLevelsSource:"BOE nominal 42/51 m; section labels 42.50/51.40 use a different datum",registrationApproximate:true},documentedMetrics:HORNO_METRICS,frame:{coordinate:record.coordinate||HORNO_FRAME.coordinate,x:origin.x,z:origin.z,yaw,baseY:base},components:[component('cimiento','Cimentación · diámetro documentado 31 m','conjunto',roundPoly(15.5)),component('coraza','Crisol, etalajes y cuba','interior',roundPoly(4.65)),component('trabajo','Plataforma de trabajo y accesos','conjunto',roundPoly(7.55)),component('skip','Plano inclinado reconstruido','memoria',[{x:-24.65,z:-2},{x:-1.55,z:-2},{x:-1.55,z:2},{x:-24.65,z:2}]),component('pasarela','Pasarela interior en Y','conjunto',wye,'walkway')],stops:Object.values(focuses).map(q=>({id:q.id,label:q.label,coordinates:q.coordinates,localTarget:q.localTarget,elevation:q.elevation,regionId:q.regionId,readingLayer:q.readingLayer,floor:q.floor,requiresSection:q.requiresSection})),floors:[{id:0,label:'Recinto y máquina',elevation:base},{id:1,label:'Interior · pasarela',elevation:base+walkY}],note:'Geometría proporcionada a partir del alzado y fotografías de los arquitectos. Las alturas totales y el número de elementos proceden del BOE; perfiles, espesores finos y registro de cotas son aproximados. El corte es didáctico y no representa una pérdida material. La cimentación de 5,6 m queda mayoritariamente enterrada.'};
 function repaint(){for(const m of meshes){const d=m.userData,mat=m.material;mat.color.copy(d.baseColor);mat.map=d.baseMap;mat.bumpMap=d.baseBumpMap;if(d.component==='coraza')mat.vertexColors=state.readingMode!=='periods';if(state.readingMode==='periods'){mat.color.set(colors[d.period]||'#b3b4a7');mat.map=null;mat.bumpMap=null;}mat.emissive.set(focuses[state.selected]?.components.includes(d.component)?'#b79b6a':'#000000');mat.emissiveIntensity=.055;mat.needsUpdate=true;}}
 const setSection=open=>{state.sectionOpen=!!open;front.visible=!state.sectionOpen;section.visible=state.sectionOpen;return state.sectionOpen;};
 const selectFocus=id=>{state.selected=id&&focuses[id]?id:null;repaint();return focuses[state.selected]||null;};
 const setReadingMode=mode=>{state.readingMode=mode==='periods'?'periods':'realistic';repaint();return state.readingMode;};
 const bindGround=sample=>{if(typeof sample!=='function')return;for(const q of Object.values(focuses)){if(q.interiorView)continue;for(const field of['offset','closeOffset']){const o=q[field],h=sample(q.target.x+o[0],q.target.z+o[2]);if(Number.isFinite(h)&&q.target.y+o[1]<h+1.3)o[1]=h+1.3-q.target.y;}}};
 const stats={modelVersion:'v22',meshes:meshes.length,triangles:meshes.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0),coolingBoxes:315,coolingRows:21,tuyeres:12,modernPortals:3,stops:20,documentedHeight:64.2,interiorHeight:24.5,openPlatforms:levels.length,resourcesOwned:true,interpretiveGeometry:true};
 const qa={baseY:base,frame:{x:origin.x,z:origin.z,yaw},profile,foundation,doors,stairAperture,stairLevels,walkway:{y:walkY,polygon:wye,worldPolygon:wye.map(p=>world(p.x,p.z)),grated:true},hearthFloor:1.77,netY,platforms,cooling,tuyeres,bridges,gasPaths,skip:{start:skipStart,end:skipEnd,interpretiveRegistration:true},sectionPlane:{localZ:0,removedPositiveZ:true},documentedMetrics:HORNO_METRICS,interiorSurvey:false,foundationTotalHeight:5.6,foundationBuriedShareInterpretative:true};
 const visit={focuses,bounds,plan,stats,qa,periods:hornoPeriods,selectFocus,setReadingMode,setSection,bindGround,getState:()=>({...state}),sectionAvailable:true,metadata:{model:'documented-interpretation',interiorSurvey:false,sourcePlan:'Gradolí, Herrero y Sanz; La Casa de la Arquitectura, section and site plan; BOE-A-2024-9526; Fundació leaflet; Besó2023 fig11',current:'Restored furnace, reconstructed skip and crane decks, three modern access voids and Y-shaped interior walkway. Lost Cowper stoves, chimneys and vanished factory are not reconstructed.',section:'Removes the front half of the shell, refractory and projecting circular platforms to reveal the industrial profile. Existing walkway and furnace floor remain.',dimensions:'64.20 m total, 24.5 m nominal internal height, 31 m foundation diameter, 315 cooling boxes and twelve tuyeres are documented. Fine profile radii, datum registration, stair details and finishes are proportional.',safety:'Virtual elevated and interior views do not describe public visitor access availability.'},renderStops:['horno-conjunto','horno-acceso','horno-interior','horno-revestimiento','horno-cuba','horno-skip','horno-gases']};
 group.userData={id:'horno',landmarkId:'horno',visit,resources,ownedResources:resources,documentedHeight:64.2,interpretation:true};setSection(false);repaint();
 const point=focuses['horno-conjunto'].target.clone(),views={offset:focuses['horno-conjunto'].offset,closeOffset:focuses['horno-conjunto'].closeOffset};return{id:'horno',group,point,views,view:{target:point.clone(),...views},visit,setSection,stats,patches:[],exclusions:[roundPoly(8.8).map(p=>world(p.x,p.z))],excludedBuildingIds:[],excludedRoadIds:[]};
}
