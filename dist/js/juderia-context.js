import {penyaFront,emitPenyaFront} from './sagunto-sector21-penya-front.js';
import {santRamonFront,emitSantRamonFront} from './sagunto-sector21-sant-ramon-fronts.js';
import {alcoi7Front,emitAlcoi7Front} from './sagunto-sector21-alcoi7-front.js';
import {applyContextFinish,setContextFinishReading} from './heritage-context-finish.js';
import * as THREE from 'three';
import {buildingOccupancy,pointInPolygon,segmentDistance} from './urban-surface.js';
import {addCastell38Facade} from './sagunto-castell38-facade.js';

// Source-registered surroundings of the Sagunto Jewish quarter. The ordinary houses
// are deliberately schematic: source footprints, patios, storeys and roof-height
// estimates are retained; individual domestic facades have not been surveyed.
const DEFAULT_COORDINATE=[-.27861,39.67823];
const projectDefault=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const geographical=(x,z)=>[-.278+x/(111320*Math.cos(39.679*Math.PI/180)),39.679-z/111320];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const noise=n=>{const x=Math.sin(n*127.17+31.7)*43758.5453;return x-Math.floor(x);};
const hash=s=>[...String(s)].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5381);
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]||0;
const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z;},0)/2;
const mid=p=>({x:p.reduce((s,a)=>s+a.x,0)/p.length,z:p.reduce((s,a)=>s+a.z,0)/p.length});
const clean=(coordinates,project)=>{const out=(coordinates||[]).map(c=>project(...c)).filter(p=>Number.isFinite(p.x+p.z));if(out.length>1&&Math.hypot(out[0].x-out.at(-1).x,out[0].z-out.at(-1).z)<.02)out.pop();return out;};
const color=c=>c?.isColor?c:new THREE.Color(c);
const scaleColor=(c,n)=>color(c).clone().multiplyScalar(n);
const rect=(x0,z0,x1,z1)=>[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];
const PERIOD_COLORS={medieval:'#d6bd8b',modern:'#d4a578',contemporary:'#77b8c7',mixed:'#be98d6',interpretation:'#929ba0'};

function makeTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 ctx.fillStyle=kind==='tile'?'#b8a58f':kind==='paving'?'#c3bbae':'#d6d0c3';ctx.fillRect(0,0,256,256);
 const rows=kind==='tile'?22:kind==='paving'?15:7,cols=kind==='tile'?16:kind==='paving'?8:4;
 const dx=256/cols,dy=256/rows;
 for(let r=0;r<rows;r++)for(let k=-1;k<cols;k++){
  const v=noise(r*47+k+128),x=k*dx+(r%2?dx/2:0),y=r*dy;
  ctx.fillStyle=kind==='tile'?`hsl(${29+v*5},${16+v*10}%,${66+v*12}%)`:`hsl(${34+v*5},${7+v*8}%,${75+v*12}%)`;ctx.fillRect(x+1,y+1,dx-1.8,dy-1.6);
  if(kind==='tile'){ctx.fillStyle='rgba(255,248,222,.18)';ctx.fillRect(x+dx*.22,y+1,dx*.18,dy-2);}
 }
 for(let n=0;n<950;n++){ctx.fillStyle=n%2?'rgba(30,25,19,.045)':'rgba(255,253,238,.08)';ctx.fillRect(noise(n+12)*256,noise(n+49)*256,1.6,.9);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

// Procedural irregular stone, not photography. The type and direction were
// compared to the dated public photographs of the threshold and Sang Vella.
const authoredSetts=k=>k==='setts-castell'||k==='setts-sang';
function walkingStone(kind){
 const c=document.createElement('canvas'),s=512,nx=23,ny=25;c.width=c.height=s;
 const ctx=c.getContext('2d'),dx=s/nx,dy=s/ny;
 const loop=(i,n)=>(i%n+n)%n, h=(x,y,k=0)=>noise(loop(x,nx)*113+loop(y,ny)*447+173+k*631);
 const cool=kind==='setts-sang';
 ctx.fillStyle=cool?'#89857b':'#868176';ctx.fillRect(0,0,s,s);
 for(let j=-1;j<ny+1;j++)for(let i=-1;i<nx+1;i++){
  const a=h(i,j),b=h(i,j,1),e=h(i,j,2),
   x=(i+(Math.sin(j/ny*Math.PI*4)*.26)+.5)*dx,y=(j+.5)*dy,
   left=dx*(.38+.07*a),ry=dy*(.38+.07*b),skew=(e-.5)*7;
  const points=[[-left*.61,-ry], [left*.65+skew,-ry*1.04],[left,-ry*.52],
   [left*.94,ry*.65],[left*.52,ry],[-left*.64,ry*.95],[-left,ry*.56],[-left*1.03,-ry*.53]];
  ctx.beginPath();for(let n=0;n<points.length;n++){
   const [u,v]=points[n],px=x+u+(h(i,j,3+n)-.5)*3.2,py=y+v+(h(i,j,17+n)-.5)*3.2;
   if(n===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }ctx.closePath();
  const warmth=cool?13:24,L=(cool?49:42)+a*22+(b>.92?4:0),S=(cool?6:9)+(e>.85?10:4)*b;
  ctx.fillStyle=`hsl(${warmth+e*16},${S}%,${L}%)`;ctx.fill();
  ctx.strokeStyle='rgba(59,49,42,.35)';ctx.lineWidth=1.1;ctx.stroke();
 }
 for(let i=0;i<7400;i++){
  ctx.fillStyle=i%2?'rgba(26,22,18,.10)':'rgba(250,248,237,.11)';
  ctx.fillRect(noise(i+651)*s,noise(i+319)*s,.65+noise(i+55)*1.5,.65+noise(i+188)*1.4);
 }
 const t=new THREE.CanvasTexture(c);t.name=kind+'-procedural';t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
class Batch{
 constructor(){this.parts=new Map();this.tints=new Map();}
 triangle(kind,a,b,c,tint='#ffffff'){
  let col=tint?.isColor?tint:this.tints.get(tint);
  if(!col){col=color(tint);this.tints.set(tint,col);}
  let d=this.parts.get(kind);if(!d){d={p:[],u:[],c:[]};this.parts.set(kind,d);}
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2];
  const nx=Math.abs(v*z-w*y),ny=Math.abs(w*x-u*z),nz=Math.abs(u*y-v*x);
  const horizontal=ny>=Math.max(nx,nz),s=horizontal||nz>=nx?0:2,t=horizontal?2:1;
  const repeat=authoredSetts(kind)?2.84:kind==='paving'?2.4:kind==='tile'?3:4;
  d.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  d.c.push(col.r,col.g,col.b,col.r,col.g,col.b,col.r,col.g,col.b);
  d.u.push(a[s]/repeat,a[t]/repeat,b[s]/repeat,b[t]/repeat,c[s]/repeat,c[t]/repeat);
 }
 quad(kind,a,b,c,d,tint){this.triangle(kind,a,b,c,tint);this.triangle(kind,a,c,d,tint);}
 box(kind,x,y,z,w,h,d,yaw=0,tint='#ffffff'){
  const co=Math.cos(yaw),si=Math.sin(yaw),p=[];
  for(const dy of[-h/2,h/2])for(const dz of[-d/2,d/2])for(const dx of[-w/2,w/2])p.push([x+dx*co+dz*si,y+dy,z-dx*si+dz*co]);
  for(const q of[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])this.quad(kind,...q.map(i=>p[i]),tint);
 }
 finish(name,component,period,resources,textures){
  const group=new THREE.Group();group.name=name;group.userData={component,period};
  for(const[k,d]of this.parts){
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(d.u,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(d.c,3));geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
   const ownPaving=authoredSetts(k),map=ownPaving?textures[k]:k==='tile'?textures.tile:['paving','stone'].includes(k)?textures[k]:null;
   const material=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map,roughness:k==='iron'?.62:k==='glass'?.73:.95,metalness:k==='iron'?.38:0,side:THREE.DoubleSide});
   const mesh=new THREE.Mesh(geo,material);mesh.name=name+' · '+k;mesh.castShadow=!ownPaving&&!['paving','joints'].includes(k);mesh.receiveShadow=true;
   mesh.userData={juderiaContext:true,component,period,materialKind:ownPaving?'paving':k,authoredPaving:ownPaving?k:null,baseColor:material.color.clone(),baseMap:map,schematicFacade:true};
   if(!ownPaving)applyContextFinish(mesh,resources.contextFinish??=new Map(),resources.textures);
    resources.geometries.push(geo);resources.materials.push(material);group.add(mesh);
  }
  return group;
 }
}

function triangles(outline,holes=[]){const all=[outline,...holes].flat(),ix=THREE.ShapeUtils.triangulateShape(outline.map(p=>new THREE.Vector2(p.x,-p.z)),holes.map(r=>r.map(p=>new THREE.Vector2(p.x,-p.z))));return ix.map(t=>t.map(i=>all[i]));}
function subdivide(a,b,c,callback,maxEdge=2.5,depth=0){
 const lengths=[Math.hypot(a.x-b.x,a.z-b.z),Math.hypot(b.x-c.x,b.z-c.z),Math.hypot(c.x-a.x,c.z-a.z)],long=Math.max(...lengths);
 if(long<=maxEdge||depth>8){callback(a,b,c);return;}
 const i=lengths.indexOf(long),v=[a,b,c],u=v[i],w=v[(i+1)%3],opposite=v[(i+2)%3],m={x:(u.x+w.x)/2,z:(u.z+w.z)/2};subdivide(u,m,opposite,callback,maxEdge,depth+1);subdivide(m,w,opposite,callback,maxEdge,depth+1);
}

// Rams 1, Catastro 3557210YJ3935H (30 June 2014); ICV door 707620.
 // Fix this surveyed edge only. The other doorway in the same picture is
 // shown without assigning a street number or a different parcel to it.
function addRams1Face(b,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part}){
 if(length<8.8||length>9.2||nx<.20||nz>-.82)return false;
 const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length,at=(u,y,v)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v];
 const gy=u=>ground(a.x+dx*u,a.z+dz*u)+.105,light='#e8dfd0',lip='#d5ccbd',dark='#59605a',iron='#a5a193';
 const cut=(u,w,y,h,arc=false)=>{
  const l=u-w/2,r=u+w/2,t=y+h;
  if(!arc)return[[l,y],[r,y],[r,t],[l,t]];
  const ry=Math.min(w*.55,.60),pts=[[l,y],[r,y],[r,t-ry]];
  for(let i=1;i<=16;i++){const o=Math.PI*i/16;pts.push([u+Math.cos(o)*w/2,t-ry+Math.sin(o)*ry]);}
  return pts;
 };
 const door=.575*length,window=.739*length,arch=.896*length,small=.784*length,upper=.65*length;
 const y1=gy(door),y2=gy(arch),yw=gy(window);
 const hs=[
  {id:'portal1',loop:cut(door,1.15,y1+.045,2.50),fill:'#65706d',bars:6},
  {id:'reja',loop:cut(window,1.34,yw+.61,1.43),fill:'#484a43',bars:8},
  {id:'arco',loop:cut(arch,1.28,y2+.035,2.35,true),fill:'#5d5a50',bars:0},
  {id:'ventana-alta',loop:cut(upper,.86,eave-2.27,1.18),fill:'#626756',bars:5},
  {id:'hueco-alto',loop:cut(small,.75,eave-2.11,1.05),fill:'#807668',bars:0}
 ];
 if(eave<Math.max(y1,y2,yw)+3.62)return false;
 const boundary=[[0,ya],[length,yc],[length,eave],[0,eave]],all=[boundary,...hs.map(o=>o.loop)].flat(),V=p=>new THREE.Vector2(...p);
 const wall=THREE.ShapeUtils.triangulateShape(boundary.map(V),hs.map(o=>o.loop.map(V)));
 for(const f of wall)b.triangle('plaster',...f.map(i=>at(...all[i],0)),light);
 for(const o of hs){
  const ring=o.loop,loop=ring.map(V);
  for(const f of THREE.ShapeUtils.triangulateShape(loop,[]))b.triangle('wood',...f.map(i=>at(...ring[i],-.16)),o.fill);
  for(let i=0;i<ring.length;i++){const l=ring[i],r=ring[(i+1)%ring.length];b.quad('plaster',at(...l,0),at(...r,0),at(...r,-.16),at(...l,-.16),i===0?dark:lip);}
  if(o.bars){
   const [l,h]=ring[0],r=ring[1][0],top=ring[2][1],front=o.id==='reja'?.049:-.035,angle=-Math.atan2(dz,dx);
   for(let i=0;i<o.bars;i++){const p=at(l+(r-l)*(i+.5)/o.bars,(h+top)/2,front);b.box('iron',...p,.026,top-h-.05,.024,angle,iron);}
   for(const t of(o.id==='portal1'?[.04,.47,.52,.96]:[.06,.94])){
    const p=at((l+r)/2,h+(top-h)*t,front);b.box('iron',...p,r-l-.035,.039,.037,angle,iron);
   }
  }
 }
 for(const v of[.0,.047]){
  const h=gy(length/2)+2.96+v;
  for(let i=0;i<7;i++){
   const l=length*i/7,r=length*(i+1)/7;
   b.quad('iron',at(l,h+.035*Math.sin(l),.035),at(r,h+.035*Math.sin(r),.035),at(r,h+.012+.035*Math.sin(r),.035),at(l,h+.012+.035*Math.sin(l),.035),dark);
  }
 }
 (qa.ramsFacades??=[]).push({part,edge:2,portal:'707620',frontLength:length,apertures:hs.map(o=>o.id),sourceDate:'2014-06-30',wallsAndRoofPreserved:true});return true;
}

// Cadastral part 3657302, western edge across from the gate. The Catastro
// exterior (2014) and the look back through the Portalet (2021) both show this
// lower bay is blind. Do not copy the adjacent doorway to this wall.
// Adjacent to the Magdalena, the visible bay at Castell 40 is only the
// north end of the registered street edge. The 42 overlaps the lateral
// remainder; do not make a second door or place ornaments in that seam.
function addCastell40Bay(b,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part}){
 if(length<4.54||length>4.76||nx<.93||nz<.20||nz>.34)return false;
 const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length;
 const P=(u,y,v)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v];
 const G=u=>ground(a.x+dx*u,a.z+dz*u);
 const Q=(k,u0,u1,y0,y1,v,t)=>b.quad(k,P(u0,y0,v),P(u1,y0,v),P(u1,y1,v),P(u0,y1,v),t);
 const box=(k,u,y,v,w,h,d,t)=>{const [x,,z]=P(u,y,v);b.box(k,x,y,z,w,h,d,-Math.atan2(dz,dx),t);};
 const mid=1.09,visible=2.19,base=G(mid)+.065,taper=base+2.32,top=base+2.99;
 if(eave<base+6.05)return false;
 const arch=(radius,y)=>Array.from({length:15},(_,i)=>{const t=i*Math.PI/14;return [mid+Math.cos(t)*radius,taper+y*Math.sin(t)];});
 const u0=mid-.78,u1=mid+.78,door=[[u0,base],[u1,base],...arch(.78,top-taper)];
 const win=[.63,1.58,base+4.41,base+5.73],band=base+3.99;
 const pts=q=>q.map(([x,z])=>({x,z}));
 const stone='#beaa8e',sand='#ccba9a',render='#e7e1d4',wood='#886749',iron='#4d5049';
 function polygon(k,poly,holes,v,t){
  for(const tri of triangles(pts(poly),holes.map(pts)))b.triangle(k,...tri.map(p=>P(p.x,p.z,v)),t);
 }
 const stoneLoop=[[0,ya],[length,yc],[length,band],[0,band]];
 polygon('stone',stoneLoop,[door],0,stone);
 const face=[[0,band],[length,band],[length,eave],[0,eave]],recess=[[win[0],win[2]],[win[1],win[2]],[win[1],win[3]],[win[0],win[3]]];
 polygon('plaster',face,[recess],0,render);
 for(const [ring,kind,t] of[[door,'stone',sand],[recess,'plaster','#bcb7a5']])for(let i=0;i<ring.length;i++){
  const [l,h]=ring[i],[r,y]=ring[(i+1)%ring.length];b.quad(kind,P(l,h,0),P(r,y,0),P(r,y,-.094),P(l,h,-.094),t);
 }
 polygon('wood',door,[],-.112,'#705a43');
 const fan=arch(.753,top-taper-.025);
 polygon('glass',[[mid-.753,taper+.016],[mid+.753,taper+.016],...fan],[],-.058,'#697c73');
 for(let i=0;i<9;i++){
  const u=u0+.12+i*(u1-u0-.24)/8;
  Q('wood',u-.039,u+.031,base+.048,taper-.05,-.068,i%3?'#94704c':'#a9845c');
  if(i!==4)box('iron',u,base+1.50,-.024,.016,1.32,.014,'#504940');
 }
 for(const y of[base+.84,base+2.04,taper]){
  box('wood',mid,y,-.023,1.48,.055,.049,wood);
 }
 box('wood',mid,base+1.18,-.021,.067,2.25,.04,'#725238');
 box('stone',mid,base-.037,.045,1.69,.11,.21,'#aa9c83');
 const inner=arch(.78,.67),outer=arch(.888,.79);
 for(let i=0;i<14;i++){
  const [l,h]=inner[i],[r,y]=inner[i+1],[R,Y]=outer[i+1],[L,H]=outer[i];
  b.quad('stone',P(l,h,.034),P(r,y,.034),P(R,Y,.033),P(L,H,.033),i%4?'#b19773':'#c5ad8b');
 }
 // Rendered upper storey and small iron balcony, as visible in both views.
 Q('wood',win[0],win[1],win[2],win[3],-.104,'#7a6950');
 Q('glass',win[0]+.12,win[1]-.12,win[2]+.16,win[3]-.17,-.082,'#625f50');
 for(const u of[win[0]+.057,(win[0]+win[1])/2,win[1]-.057]){
  box('wood',u,(win[2]+win[3])/2,-.045,.060,win[3]-win[2],.052,'#7d6146');
 }
 for(const y of[win[2]+.11,win[3]-.27])box('wood',mid,y,-.042,.90,.056,.073,'#7d6146');
 box('stone',mid,win[2]-.147,.198,1.64,.173,.51,'#b3a995');
 box('tile',mid,win[2]-.067,.218,1.54,.06,.47,'#9b694c');
 for(const y of[win[2]+.035,win[2]+.72])box('iron',mid,y,.447,1.56,.034,.028,iron);
 for(let i=0;i<9;i++)box('iron',mid-.745+i*.186,win[2]+.37,.449,.023,.70,.022,iron);
 for(const u of[mid-.757,mid+.757])for(const v of[.055,.248]){
  box('iron',u,win[2]+.37,v,.023,.70,.022,iron);
 }
 for(const y of[win[2]+.035,win[2]+.72])for(const u of[mid-.757,mid+.757]){
  box('iron',u,y,.25,.026,.030,.41,iron);
 }
 for(const y of[band+.018,band+.082])box('iron',visible*.5,y,.04,visible,.032,.037,'#6a6457');
 // Plain number tile and irregular patched cross, not a heraldic carving.
 Q('plaster',mid-.09,mid+.065,top+.105,top+.23,.025,'#dcd5c7');
 Q('stone',mid-.027,mid+.044,top+.36,top+.73,.014,'#c7b593');
 Q('stone',mid-.12,mid+.16,top+.49,top+.552,.014,'#c7b593');
 (qa.castell40Facades??=[]).push({part,edge:4,width:length,visibleBay:visible,doorClosed:true,documented:['arched twin door','glazed fanlight','upper iron balcony'],preserveRoof:true});
 return true;
}

// Castell 42, west of the Antigons arch. Municipal plate IV p.149 gives
// the 3.39 m frontage and proportions; colours and fittings are drawn
// from 2011/2018 photographs. The street geometry is not changed.
function insideMagdalenaFace(p){
 const a=p[2],c=p[3],w=Math.hypot(c.x-a.x,c.z-a.z),sgn=signedArea(p)>0?1:-1;
 const nx=(c.z-a.z)*sgn/w,nz=-(c.x-a.x)*sgn/w;
 return w>3.31&&w<3.55&&nx>.29&&nx<.62&&nz<-.77;
}
function addMagdalenaFace(b,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part}){
 if(length<3.31||length>3.55||nx<.29||nx>.62||nz>-.77)return false;
 const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length;
 const P=(u,y,v)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v];
 const G=u=>ground(a.x+dx*u,a.z+dz*u);
 const Q=(k,u0,u1,y0,y1,v,t)=>b.quad(k,P(u0,y0,v),P(u1,y0,v),P(u1,y1,v),P(u0,y1,v),t);
 const box=(k,u,y,v,w,h,d,t)=>{const [x,,z]=P(u,y,v);b.box(k,x,y,z,w,h,d,-Math.atan2(dz,dx),t);};
 const shape=(k,bound,holes,back,front,t)=>{
  for(const tri of triangles(bound,holes)){
   b.triangle(k,...tri.map(p=>P(p.x,p.z,front)),t);
   if(front!==back)b.triangle(k,...[...tri].reverse().map(p=>P(p.x,p.z,back)),t);
  }
  if(front!==back)for(const ring of[bound,...holes])for(let i=0;i<ring.length;i++){
   const l=ring[i],r=ring[(i+1)%ring.length];b.quad(k,P(l.x,l.z,front),P(r.x,r.z,front),P(r.x,r.z,back),P(l.x,l.z,back),t);
  }
 };
 const m=length*.50,base=G(m)+.11,doorH=2.65,w=length*.57,l=m-w/2,r=m+w/2;
 const white='#ede9df',framing='#874a34',dark='#333d3b',cornice='#a76342',step='#906c56';
 const lintel=base+doorH;
 shape('plaster',[{x:0,z:ya},{x:length,z:yc},{x:length,z:eave},{x:0,z:eave}],[rect(l,base,r,lintel)],0,0,white);
 // Recessed, shut door. Small grille in the leaf next to the arch; separate
 // pass-door in the far leaf. This does not grant physical access.
 Q('wood',l,r,base+.028,lintel-.034,-.088,dark);
 for(const u of[l+.026,m,r-.026])box('wood',u,base+doorH/2,-.038,.052,doorH,.07,u===m?'#59605a':framing);
 for(const y of[base+.025,lintel-.026])box('wood',m,y,-.021,w+.042,.053,.085,framing);
 for(const u of[l,r])b.quad('plaster',P(u,base,0),P(u,lintel,0),P(u,lintel,-.11),P(u,base,-.11),'#cbc2b0');
 b.quad('plaster',P(l,lintel,0),P(r,lintel,0),P(r,lintel,-.11),P(l,lintel,-.11),'#c4b8a6');
 box('stone',m,base-.035,.008,w+.16,.088,.19,step);
 const pass=m-w*.19,mesh=m+w*.23;
 Q('wood',pass-.21,pass+.21,base+.06,base+1.79,-.063,'#49524f');
 for(const u of[pass-.23,pass+.23])box('wood',u,base+.92,-.041,.025,1.76,.036,'#343c39');
 box('wood',pass,base+1.81,-.041,.48,.034,.035,'#343c39');
 box('iron',pass-.165,base+.95,-.018,.021,.10,.018,'#252b2a');
 Q('iron',mesh-.125,mesh+.125,base+.88,base+1.15,-.044,'#232a27');
 for(let i=0;i<5;i++){
  box('iron',mesh+(i-2)*.049,base+1.015,-.020,.012,.27,.024,'#616762');
  box('iron',mesh,base+.905+i*.055,-.015,.25,.012,.022,'#616762');
 }
 // Rótulo pequeño a la izquierda, azulejo central y placa conmemorativa
 // moderna a la derecha (como objeto, no un recorte fotográfico).
 const tile=(u,y,w,h,body,edge)=>{
  box('plaster',u,y,.015,w,h,.032,edge);
  Q('plaster',u-w/2+.016,u+w/2-.016,y-h/2+.016,y+h/2-.016,.033,body);
 };
 tile(length*.84,lintel-.093,.22,.25,'#d7c6a9','#806747');
 tile(length*.17,lintel-.087,.32,.20,'#d9d4bf','#ab8850');
 tile(length*.27,lintel-.085,.13,.14,'#5b6d84','#d8ccab');
 tile(m,lintel+.72,.37,.60,'#bea968','#925332');
 const picY=lintel+.47;
 // Muted polychrome silhouette; not a claim about the exact iconography.
 b.triangle('plaster',P(m-.077,picY+.04,.036),P(m+.075,picY+.04,.036),P(m+.028,picY+.33,.036),'#777a57');
 Q('plaster',m-.014,m+.051,picY+.32,picY+.40,.039,'#d0b98b');
 for(const [u,y,W,lines]of[[length*.84,lintel-.17,.13,3],[length*.17,lintel-.145,.215,4]]){
  for(let n=0;n<lines;n++)Q('plaster',u-W*(.40+n%2*.08),u+W*.46,y+n*.034,y+n*.034+.013,.038,'#746448');
 }
 Q('iron',.016,length-.016,lintel+.247,lintel+.269,.032,'#b7afa0');
 Q('iron',.016,length-.016,lintel+1.50,lintel+1.519,.025,'#aca598');
 for(const [dy,widen,h]of [[-.18,.02,.15],[-.105,.075,.11],[.008,.105,.061]])box('tile',m,eave+dy,.047,length+widen,h,.22,cornice);
 // Espadaña with a true arched void. Draw center span from the municipal
 // elevation, not from a guessed upper floor or a rooftop photo crop.
 const bellX=m+.025,foot=eave+.035,outer=.54,inner=.318,spring=foot+1.30;
 const arc=(rad)=>Array.from({length:13},(_,i)=>{const t=i*Math.PI/12;return {x:bellX+rad*Math.cos(t),z:spring+rad*Math.sin(t)};});
 const outerLoop=[{x:bellX-outer,z:foot},{x:bellX+outer,z:foot},...arc(outer)];
 const hole=[{x:bellX-inner,z:foot+.38},{x:bellX+inner,z:foot+.38},...arc(inner)];
 shape('plaster',outerLoop,[hole],-.42,.005,white);
 for(const u of[.64,length-.64])box('plaster',u,foot+.25,-.17,1.26,.50,.33,white);
 for(let i=0;i<12;i++){
  const lo=Math.PI*i/12,hi=Math.PI*(i+1)/12,C=(rad,t,v)=>P(bellX+rad*Math.cos(t),spring+rad*Math.sin(t),v);
  b.quad('tile',C(outer+.019,lo,.026),C(outer+.019,hi,.026),C(outer-.054,hi,.026),C(outer-.054,lo,.026),cornice);
  b.quad('tile',C(outer+.019,lo,-.46),C(outer+.019,hi,-.46),C(outer+.019,hi,.026),C(outer+.019,lo,.026),cornice);
 }
 box('iron',bellX,foot+1.44,-.21,.48,.037,.060,'#4e4b46');
 const bronze='#64564a';
 const cone=[[-.17,foot+.86],[.17,foot+.86],[.113,foot+.92],[.080,foot+1.16],[.056,foot+1.23],[-.056,foot+1.23],[-.080,foot+1.16],[-.113,foot+.92]];
 shape('iron',cone.map(([x,z])=>({x:bellX+x,z})),[],-.315,-.098,bronze);
 box('iron',bellX,foot+1.33,-.21,.040,.26,.040,'#4a433a');
 box('iron',bellX,foot+.813,-.21,.032,.17,.035,'#4a433a');
 const cross=spring+outer;
 box('iron',bellX,cross+.29,-.19,.039,.56,.035,'#514c45');
 box('iron',bellX,cross+.36,-.19,.29,.036,.035,'#514c45');
 for(const [u,y] of[[bellX-.132,cross+.36],[bellX+.132,cross+.36],[bellX,cross+.57]])box('iron',u,y,-.19,.052,.050,.037,'#514c45');
 (qa.magdalenaFacades??=[]).push({part,edge:2,frontWidth:length,frontHeight:eave-base,doorWidth:w,doorHeight:doorH,bellVoid:true,doorClosed:true,estimate:'municipal elevation proportion',laneUnchanged:true});return true;
}

function addCastellOppositeBay(b,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part}){
 if(length<4.19||length>4.27||nx>-.96)return false;
 const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length;
 const P=(u,y,v=.012)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v];
 const G=u=>ground(a.x+dx*u+nx*.025,a.z+dz*u+nz*.025);
 const Q=(k,u0,u1,y0,y1,v,t)=>b.quad(k,P(u0,y0,v),P(u1,y0,v),P(u1,y1,v),P(u0,y1,v),t);
 const lintel=Math.min(eave-.33,G(length*.47)+5.22),sill=lintel-.99;
 const u0=length*.35,u1=length*.54,wood='#7f5a43',inside='#594435';
 const outline=[{x:0,z:ya},{x:length,z:yc},{x:length,z:eave},{x:0,z:eave}];
 const hole=rect(u0,sill,u1,lintel);
 for(const tri of triangles(outline,[hole]))b.triangle('plaster',...tri.map(q=>P(q.x,q.z,0)),'#f1ede3');
 Q('plaster',u0,u1,sill,lintel,-.095,inside);
 for(const u of[u0+.038,(u0+u1)/2,u1-.038])Q('wood',u-.022,u+.022,sill+.022,lintel-.02,-.068,wood);
 for(const y of[sill+.03,sill+.43,lintel-.05])Q('wood',u0+.023,u1-.023,y-.019,y+.019,-.059,wood);
 for(let i=0;i<9;i++){
  const y=lintel-.076-i*.045;Q('wood',u0+.06,u1-.06,y-.017,y+.011,-.042,i%3?'#977554':'#aa8460');
 }
 const boxAt=(k,u,y,v,w,h,d,t)=>{
  const [x,,z]=P(u,y,v);b.box(k,x,y,z,w,h,d,-Math.atan2(dz,dx),t);
 };
 boxAt('plaster',(u0+u1)/2,sill-.022,.04,u1-u0+.13,.066,.147,'#c7bbb0');
 // Sloped painted joints beneath irregular dark-laid stones. No texture
 // comes from the source photographs; these polygons are procedurally varied.
 const baseY=-.45,high=.48,cols=10,rows=[-.46,-.15,.12,.48];
 for(let i=0;i<cols;i++){
  const l=length*i/cols,h=length*(i+1)/cols;
  b.quad('plaster',P(l,G(l)+baseY,.021),P(h,G(h)+baseY,.021),P(h,G(h)+high,.021),P(l,G(l)+high,.021),'#9d9686');
 }
 const tint=['#5f625e','#6e6f67','#676960','#787664','#565952','#83806d'];
 const node=(i,j)=>{
  const step=length/cols,u=clamp(step*(i+(i===0||i===cols?0:(noise(313+i*29+j*71)-.5)*.57)),0,length);
  return [u,rows[j]+(j===0||j===3?0:(noise(647+i*43+j*103)-.5)*.13)];
 };
 for(let i=0;i<cols;i++)for(let j=0;j<3;j++){
  const ps=[node(i,j),node(i+1,j),node(i+1,j+1),node(i,j+1)],center=ps.reduce(([x,y],[u,v])=>[x+u/4,y+v/4],[0,0]);
  const weight=.88+noise(823+i*17+j*167)*.048;
  const inner=ps.map(([x,y])=>[center[0]+(x-center[0])*weight,center[1]+(y-center[1])*weight]);
  const m=inner.map(([u,v])=>P(u,G(u)+v,.030+.005*noise(i*29+j+603)));
  b.quad('plaster',...m,tint[Math.floor(noise(i*13+j*31+29)*tint.length)]);
 }
 // Dressed stone below the corner, then staggered pieces with mortar. The
 // stone return is only this face, not the unknown facade around the corner.
 for(let i=0;i<Math.ceil((eave-G(length)-.48)/.25);i++){
  const w=.21+.075*noise(i+235),y=G(length)+.48+i*.25,y1=Math.min(eave,y+.227);
  if(y1-y>.011)Q('plaster',length-w,length,y,y1,.038,
    ['#b2a593','#bfb49f','#c4b8a4','#ab9f8c'][i%4]);
 }
 // Cable and downpipe stay narrow; neither crosses the roadway or changes
 // the corners used by the collision mesh.
 const ycable=G(length*.45)+2.25;
 for(let i=0;i<6;i++){
  const l=i*length/6,h=(i+1)*length/6;
  b.quad('iron',P(l,ycable-.009,.061),P(h,ycable-.01+(i%2?.02:0),.061),P(h,ycable+.014+(i%2?.02:0),.061),P(l,ycable+.014,.061),'#494039');
 }
 const u=.065,low=G(u)+.045;
 boxAt('iron',u,(eave+low)/2,.054,.047,eave-low,.039,'#645b4e');
 for(const y of[low+.28,ycable-.06,eave-.27])boxAt('iron',u,y,.061,.071,.036,.051,'#4e4b46');
 qa.castellOppositeFaces.push({part,edge:0,lengthM:length,groundDoors:0,upperOpenings:1,sourceDates:['2014-06-30','2021-07-28'],roofAndFootprintPreserved:true});
 return true;
}

export function createJuderiaContext({data={},landmarks={},project=projectDefault,heightAt=()=>0,contextData={},waitForGround=false,renderBuildingFront,roofProfile}={}){
 const coordinate=contextData.coordinate||DEFAULT_COORDINATE,center=project(...coordinate),outline=contextData.districtOutline||[];
 const sourceBuildings=contextData.buildings||[],sourceRoads=contextData.roads||[],sourceSurfaces=contextData.surfaces||[];
 const resources={geometries:[],materials:[],textures:[]},textures={stone:makeTexture('stone'),paving:makeTexture('paving'),tile:makeTexture('tile')};resources.textures.push(...Object.values(textures));
 const registerSetts=contextData.id==='juderia-context'&&contextData.pavementMesh?.coverage?.visita03CastellNorthApron;
 if(registerSetts)for(const kind of['setts-castell','setts-sang']){textures[kind]=walkingStone(kind);resources.textures.push(textures[kind]);}
 const group=new THREE.Group(),grounded=new THREE.Group();group.name='Judería de Sagunto · trama urbana y accesos';grounded.name='Contexto adaptado al terreno final';group.add(grounded);
 const exclusions=[],patches=[],excludedBuildingIds=new Set((contextData.excludedBuildingIds||sourceBuildings.map(b=>b.id)).map(String)),excludedRoadIds=new Set((contextData.excludedRoadIds||[]).map(String)),components=[];
 const stats={buildingParts:sourceBuildings.length,parentParcels:new Set(sourceBuildings.map(b=>b.parentId||b.id)).size,footprintsPreserved:true,courtyards:sourceBuildings.reduce((s,b)=>s+(b.holes?.length||0),0),sourceHeight:0,ignHeight:0,storeyHeight:0,fallbackHeight:0,streetSamples:0,roofCorrections:0,maximumRoofCorrectionM:0,preservedSantaMaria:true,preservedPlazaMayor:true};
 const qa={buildings:[],groundSamples:[],sourcePreservation:[],sourceKeys:(contextData.sources||[]).map(s=>s.id),limitations:[contextData.facadeNote,contextData.roofNote,contextData.pavingNote].filter(Boolean)};
 let selected=null,readingMode='materials',currentGround=heightAt,disposed=false;
 const sourcePolygons=sourceBuildings.map(b=>({record:b,p:clean(b.coordinates,project),holes:(b.holes||[]).map(r=>clean(r,project))})).filter(b=>b.p.length>=3);
 for(const b of sourcePolygons){exclusions.push(b.p);components.push({id:'context-'+b.record.id,coordinates:b.record.coordinates,holes:b.record.holes||[],kind:'context-building',period:'mixed',sourceId:b.record.id,interpretive:false});qa.sourcePreservation.push({id:b.record.id,vertices:b.record.coordinates.length,holes:b.record.holes?.length||0});}
 const nearby=(data.buildings||sourceBuildings).filter(b=>{const p=b.coordinates?.[0]&&project(...b.coordinates[0]);return p&&Math.hypot(p.x-center.x,p.z-center.z)<165;}).map(b=>({id:String(b.id),p:clean(b.coordinates,project),holes:(b.holes||[]).map(r=>clean(r,project))})).filter(b=>b.p.length>=3);
 for(const b of contextData.coreBuildings||[])for(const fp of[b,...(b.secondaryFootprints||[])])nearby.push({id:String(b.id),p:clean(fp.coordinates,project),holes:(fp.holes||[]).map(r=>clean(r,project))});
 const occupied=buildingOccupancy(nearby);
 const disposeLayer=layer=>{layer.traverse(o=>{if(!o.isMesh)return;const g=resources.geometries.indexOf(o.geometry);if(g>=0)resources.geometries.splice(g,1);o.geometry.dispose();const m=resources.materials.indexOf(o.material);if(m>=0)resources.materials.splice(m,1);o.material.dispose();});layer.clear();};
 const streetBatches=new Map(),batchFor=id=>{if(!streetBatches.has(id))streetBatches.set(id,new Batch());return streetBatches.get(id);};
 function buildBuildings(ground){
  const batches=new Map();qa.buildings.length=0;qa.ramsFacades=[];qa.castellOppositeFaces=[];qa.magdalenaFacades=[];qa.castell40Facades=[];stats.sourceHeight=stats.ignHeight=stats.storeyHeight=stats.fallbackHeight=stats.roofCorrections=stats.maximumRoofCorrectionM=0;
  for(const item of sourcePolygons){
   const {record:r,p,holes}=item,id=r.contextComponent||'juderia-caserio-este';if(!batches.has(id))batches.set(id,new Batch());const b=batches.get(id),seed=hash(r.parentId||r.id),area=Math.abs(signedArea(p))-holes.reduce((s,h)=>s+Math.abs(signedArea(h)),0),groundSamples=p.map(q=>ground(q.x,q.z)),reference=median(p.map(q=>heightAt(q.x,q.z)));
   let h=Number.parseFloat(r.height),method='height';if(!(h>0)){h=Number.parseFloat(r.surfaceHeightEstimate);method='IGN';}if(!(h>0)){h=Number.parseFloat(r.levels)*3;method='storeys';}if(!(h>0)){h=8;method='estimate';}h=clamp(h,2.5,28);stats[{height:'sourceHeight',IGN:'ignHeight',storeys:'storeyHeight',estimate:'fallbackHeight'}[method]]++;
   const magdalena=r.id==='cat-3557914YJ3935H_part1-0'&&p.length===4&&!holes.length&&insideMagdalenaFace(p);
   if(magdalena)h=6.58;
   const roofColor=r.roofColor||'#b49d81',rc=color(roofColor),red=rc.r>rc.g*1.08,roofRise=!holes.length&&area>45&&r.roofShape!=='flat'&&(red||r.roofShape==='gabled')?clamp(Math.sqrt(area)*.085,.65,1.65):0;
   const sourceRoof=reference+h,roofTop=Math.max(sourceRoof,Math.max(...groundSamples)+.7),baseEave=roofTop-roofRise,roof=roofProfile?.({record:r,ring:p,holes,roofTop});
   if(roofTop>sourceRoof+.001){stats.roofCorrections++;stats.maximumRoofCorrectionM=Math.max(stats.maximumRoofCorrectionM,roofTop-sourceRoof);}
   const facade=r.facadeColor||['#dedbd2','#e8e8e0','#cfc9bb','#dcb7a8','#e8dfca','#dad9d3'][seed%6],rings=[p,...holes],sgn=signedArea(p)>0?1:-1;
   for(const ring of rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],c=ring[(i+1)%ring.length],length=Math.hypot(c.x-a.x,c.z-a.z);if(length<.12)continue;
    const ea=roof?roof.heightAt(a):baseEave,ec=roof?roof.heightAt(c):baseEave,eave=Math.min(ea,ec);
    const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length,sign=(signedArea(ring)>0?1:-1)*(ring===p?1:-1),nx=dz*sign,nz=-dx*sign,ya=ground(a.x,a.z)-.75,yc=ground(c.x,c.z)-.75;
    if(ring===p&&i===2&&r.id==='cat-3557210YJ3935H_part1-0'){const authored=new Batch();if(addRams1Face(authored,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part:r.id})){batches.set('juderia-rams1-frente',authored);continue;}}
    if(ring===p&&i===0&&r.id==='cat-3657302YJ3935H_part2-0'){
     const observed=new Batch();
     if(addCastellOppositeBay(observed,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part:r.id})){
      batches.set('juderia-castell-frente-portalet',observed);continue;
     }
    }
    if(ring===p&&i===4&&r.id==='cat-3557913YJ3935H_part2-0'){
     const observed=new Batch();
     if(addCastell40Bay(observed,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part:r.id})){
      batches.set('juderia-castell40-frente',observed);continue;
     }
    }
    if(magdalena&&ring===p&&i===2){
     const authored=new Batch();
     if(addMagdalenaFace(authored,{a,c,nx,nz,eave,ground,length,ya,yc,qa,part:r.id})){
      batches.set('juderia-magdalena-frente',authored);continue;
     }
    }
    const mx=(a.x+c.x)/2,mz=(a.z+c.z)/2,exposed=!occupied(mx+nx*.6,mz+nz*.6,String(r.id));
    if(!magdalena&&ring===p&&exposed&&renderBuildingFront?.(b,{record:r,i,a,c,nx,nz,eave:baseEave,wallTop:eave,ground,length,ya,yc,contextComponent:id}))continue;
    b.quad('plaster',[a.x,ya,a.z],[c.x,yc,c.z],[c.x,ec,c.z],[a.x,ea,a.z],magdalena?'#ede9df':scaleColor(facade,.96+noise(seed+i)*.08));
    if(magdalena)continue;
    if(!exposed||length<2.1||ring!==p)continue;
    const penya=id==='berenguer-entorno'&&penyaFront(r.id,i,'berenguer');
    if(penya&&emitPenyaFront({front:penya,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue; // penyaEsvaradora
    const sant=id==='calvario-caserio-oeste'&&santRamonFront(r.id,i,'calvario');
    if(sant&&emitSantRamonFront({front:sant,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue; // santRamon
    const alcoi=ring===p&&id==='calvario-caserio-este'&&alcoi7Front(r.id,i,'calvario');
    if(alcoi&&emitAlcoi7Front({front:alcoi,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;
    if(addCastell38Facade(b,{id:r.id,a,c,nx,nz,eave,ground,length}))continue;
    b.quad('stone',[a.x+nx*.025,ya,a.z+nz*.025],[c.x+nx*.025,yc,c.z+nz*.025],[c.x+nx*.025,Math.min(eave,ground(c.x,c.z)+.65),c.z+nz*.025],[a.x+nx*.025,Math.min(eave,ground(a.x,a.z)+.65),a.z+nz*.025],'#b2a58d');
    const angle=-Math.atan2(dz,dx);b.box('stone',mx+nx*.09,eave-.15,mz+nz*.09,length,.18,.24,angle,scaleColor(facade,1.03));
    const columns=Math.max(1,Math.min(8,Math.floor(length/3.25))),floors=Math.min(5,Math.max(1,Math.floor((eave-Math.min(...groundSamples))/3.05)));
    for(let f=0;f<floors;f++)for(let n=0;n<columns;n++){
     const t=(n+1)/(columns+1),x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t,y=eave-1.05-f*3.05,low=y-1.45,gy=ground(x,z);if(low<gy+1.9)continue;
     const half=.48,at=(u,v,offset)=>[x+dx*u+nx*offset,v,z+dz*u+nz*offset];
     b.quad('glass',at(-half,low,.042),at(half,low,.042),at(half,y,.042),at(-half,y,.042),'#3c4947');
     for(const side of[-1,1]){const u=side*(half+.05);b.quad('plaster',at(u-.055,low-.07,.08),at(u+.055,low-.07,.08),at(u+.055,y+.09,.08),at(u-.055,y+.09,.08),scaleColor(facade,1.08));}
     b.box('stone',x+nx*.12,low-.07,z+nz*.12,1.18,.12,.3,angle,'#c9bfa9');b.box('wood',x+nx*.06,(low+y)/2,z+nz*.06,.055,1.45,.05,angle,'#82765f');
     if(f===floors-1&&columns<=4&&length>5){
      b.box('stone',x+nx*.4,low-.18,z+nz*.4,1.35,.12,.7,angle,'#c2b8a4');b.box('iron',x+nx*.73,low+.64,z+nz*.73,1.34,.045,.045,angle,'#4d5650');
      for(let k=0;k<8;k++){const u=(k/7-.5)*1.22;b.box('iron',x+dx*u+nx*.73,low+.22,z+dz*u+nz*.73,.035,.83,.035,angle,'#4c554f');}
     }
    }
    if(length>3.5&&length<25){const gy=ground(mx,mz),at=(u,v)=>[mx+dx*u+nx*.07,v,mz+dz*u+nz*.07];b.quad('wood',at(-.58,gy+.04),at(.58,gy+.04),at(.58,Math.min(eave-.2,gy+2.28)),at(-.58,Math.min(eave-.2,gy+2.28)),'#71624f');b.box('stone',mx+nx*.08,gy+2.35,mz+nz*.08,1.37,.13,.19,angle,'#c6bba5');}
   }
   const distance=(x,z)=>Math.min(...rings.flatMap(ring=>ring.map((a,i)=>segmentDistance(x,z,a,ring[(i+1)%ring.length]).distance)));
   for(const triangle of triangles(p,holes))subdivide(...triangle,(a,c,d)=>{const yy=q=>(roof?roof.heightAt(q):baseEave+Math.min(roofRise,distance(q.x,q.z)*.38))+.035;b.triangle(roof?.kind||(roofRise?'tile':'plaster'),[a.x,yy(a),a.z],[c.x,yy(c),c.z],[d.x,yy(d),d.z],roof?.color||(roofRise?roofColor:scaleColor(roofColor,1.05)));},roof||roofRise?2.3:7);
   if(!roof&&!roofRise&&area>25)for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],eave=baseEave;b.quad('plaster',[a.x,eave,a.z],[c.x,eave,c.z],[c.x,eave+.22,c.z],[a.x,eave+.22,a.z],scaleColor(facade,.95));}
   qa.buildings.push({id:r.id,parentId:r.parentId,method:magdalena?'relative municipal elevation':method,heightM:h,referenceBaseM:reference,roofSourceM:sourceRoof,roofDisplayM:roofTop,roofCorrectionM:roofTop-sourceRoof,courtyardCount:holes.length,areaM2:area});
  }
  for(const[id,b]of batches)grounded.add(b.finish('Caserío · '+id.replace('juderia-',''),id,'mixed',resources,textures));
 }
 function buildSurfaces(ground){
  streetBatches.clear();qa.groundSamples.length=0;stats.streetSamples=0;
  const pavement=contextData.pavementMesh;if(!pavement)return;
  // A single continuous footprint is prepared from whole source polylines,
  // then clipped against cadastral walls and retained paving owners. Every
  // face lies inside one triangle of the final 2.5 m terrain mesh. Sampling
  // these shared vertices therefore follows the real slope without cracks,
  // per-face lifts, duplicated crossings or triangular gaps at street bends.
  const vertices=pavement.vertices.map(([x,z])=>[x,ground(x,z)+.105,z]);
  for(const part of pavement.groups){
   const b=batchFor(part.component),indices=part.indices;
   for(let i=0;i<indices.length;i+=3){
    const points=indices.slice(i,i+3).map(index=>vertices[index]);
    const x=(points[0][0]+points[1][0]+points[2][0])/3,z=(points[0][2]+points[1][2]+points[2][2])/3;
    const castell=part.component==='juderia-portalet'||part.component==='juderia-memoria'&&x>=-4&&x<=9&&z>=76&&z<=105;
    const kind=registerSetts?(castell?'setts-castell':part.component==='juderia-sang-vella'?'setts-sang':'paving'):'paving';
    b.triangle(kind,...points,kind==='paving'?'#bdb7a8':'#e5e2dc');
    qa.groundSamples.push({x,z,y:ground(x,z)+.105,kind:'continuous-pavement'});stats.streetSamples++;
   }
  }
  // Only exposed perimeter edges need a side face. Internal strip borders
  // would create unwanted vertical seams through the walking surface.
  const perimeter=batchFor('juderia-pavimento');
  for(const [a,b]of pavement.boundaryEdges){const v=vertices[a],u=vertices[b];perimeter.quad('stone',v,u,[u[0],u[1]-.405,u[2]],[v[0],v[1]-.405,v[2]],'#afa58f');}
  for(const[id,b]of streetBatches)grounded.add(b.finish('Pavimento · '+id.replace('juderia-',''),id,'mixed',resources,textures));
 }

 const focuses={},focusCoordinates=contextData.focusCoordinates||{};
 const focusSpecs=contextData.focusSpecs||{};
 function updateFocuses(){for(const[id,coordinates]of Object.entries(focusCoordinates)){const spec=focusSpecs[id];if(!spec)continue;const p=project(...coordinates),target=new THREE.Vector3(p.x,currentGround(p.x,p.z)+(spec.targetHeight||2),p.z),far=[...spec.far],near=[...spec.near];for(const v of[far,near])v[1]=Math.max(v[1],currentGround(target.x+v[0],target.z+v[2])+(spec.eyeClearanceM??2.5)-target.y);const r=spec.radius,bounds=new THREE.Box3(new THREE.Vector3(p.x-r,target.y-2,p.z-r),new THREE.Vector3(p.x+r,target.y+10,p.z+r));focuses[id]={id,label:spec.label,regionId:'sagunto',coordinate:coordinates,coordinates,target,offset:far,closeOffset:near,bounds,components:[id],kind:'context',minDistance:spec.minDistance||9,...(spec.fov?{fov:spec.fov}:{}),...(spec.fitBounds===false?{fitBounds:false}:{}),sourceConfidence:spec.confidence||'Mapped street/public-space focus. No exact vanished-building footprint is implied.'};}}
 function applyMaterials(){group.traverse(mesh=>{if(!mesh.isMesh)return;const d=mesh.userData,m=mesh.material,periods=readingMode==='periods',vertexColors=!periods;if(m.vertexColors!==vertexColors){m.vertexColors=vertexColors;m.needsUpdate=true;}const map=periods?null:d.baseMap;if(m.map!==map){m.map=map;m.needsUpdate=true;}setContextFinishReading(mesh,periods);m.color.copy(d.baseColor);if(periods)m.color.set(PERIOD_COLORS[d.period]||PERIOD_COLORS.mixed);m.emissive.set(selected===d.component?'#4a3517':'#000000');m.emissiveIntensity=selected===d.component?.16:0;});}
 function bindGround(ground){if(disposed||typeof ground!=='function')return;currentGround=ground;disposeLayer(grounded);buildBuildings(ground);buildSurfaces(ground);updateFocuses();applyMaterials();group.updateMatrixWorld(true);bounds.setFromObject(group);return api;}
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';applyMaterials();return readingMode;}
 function selectFocus(id){selected=id&&focuses[id]?id:null;applyMaterials();return selected?focuses[selected]:null;}
 function dispose(){if(disposed)return;disposed=true;for(const g of resources.geometries)g.dispose();for(const m of resources.materials)m.dispose();for(const t of resources.textures)t.dispose();resources.geometries.length=resources.materials.length=resources.textures.length=0;group.clear();}
 for(const s of sourceSurfaces)components.push({id:s.id,coordinates:s.coordinates,holes:s.holes||[],kind:'forecourt',period:'mixed',interpretive:!!s.derived,sourceId:s.sourceId});
 for(const r of sourceRoads)components.push({id:'street-'+r.id,coordinates:r.coordinates,kind:r.kind==='steps'?'stairs':'street',closed:false,period:'mixed',interpretive:false,sourceId:r.sourceId||r.id});
 const plan={outline,components,center:coordinate},bounds=new THREE.Box3();
 const api={group,patches,exclusions,excludedBuildingIds,excludedRoadIds,focuses,bounds,plan,stats,qa,bindGround,setReadingMode,selectFocus,dispose,ownedResources:resources,getState:()=>({selected,readingMode})};
 group.userData={id:'juderia-context',ownedResources:resources,stats,sourceKeys:qa.sourceKeys,interpretation:contextData.facadeNote||'Source footprints and terrain; interpretive secondary façades and roofs.'};
 // Parcel exclusions and cameras are available before the final road bed.
 // The Atlas binds that surface below, so avoid a throwaway first townscape.
 if(waitForGround)updateFocuses();else bindGround(heightAt);
 return api;
}
