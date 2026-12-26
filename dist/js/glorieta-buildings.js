import {arrangeDecks,deckFrame,dressTerrace,frontageSpans} from './glorieta-terraces.js';
import {finishPlazaRoofs} from './roof-finish.js';
import {pavingTexture} from './street-materials.js';
import {applyContextFinish} from './heritage-context-finish.js';
import * as T from 'three';
import {createAyuntamientoExterior} from './ayuntamiento-exterior.js';
import {selectGlorietaElevation,matchGlorietaPortals,drawGlorietaDoor} from './glorieta-elevations.js';

const sx=111320*Math.cos(39.679*Math.PI/180);
const project=([lon,lat])=>[(lon+.278)*sx,(39.679-lat)*111320];
const colours={ayuntamiento:'#e2dac5',auditorio:'#cbbfb2',mercado:'#d7c7a5',biblioteca:'#d6c3a7',cazadores:'#a96058',bancaja:'#c28b6e'};
const homes=['#c58c70','#d9b297','#ded4b9','#d3af88','#ab7866','#c9c6bb','#d8c2a4'];
const hash=id=>Array.from(id).reduce((h,k)=>(31*h+k.charCodeAt(0))>>>0,7);

class Batch {
 constructor(){this.positions=[];this.colours=[];this.indices=[];}
 triangle(a,b,c,color){
  const i=this.positions.length/3;
  this.indices.push(i,i+1,i+2);
  this.positions.push(...a,...b,...c);
  for(let i=0;i<3;i++)this.colours.push(color.r,color.g,color.b);
 }
 quad(a,b,c,d,color){
  const i=this.positions.length/3;
  this.indices.push(i,i+1,i+2,i,i+2,i+3);
  this.positions.push(...a,...b,...c,...d);
  for(let v=0;v<4;v++)this.colours.push(color.r,color.g,color.b);
 }
 mesh(name,kind){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(this.colours,3));g.setIndex(this.indices);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:kind==='glass'?.30:kind==='metal'?.57:.88,metalness:kind==='metal'?.24:0});
  m.name=kind;const mesh=new T.Mesh(g,m);mesh.name=name+' · '+kind;mesh.userData.materialKind=kind;
  mesh.receiveShadow=true;mesh.castShadow=kind!=='asphalt'&&kind!=='paving';return mesh;
 }
}

function triangulate(outer,holes=[]){
 const rings=[outer,...holes].map(r=>r.length>2&&r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1]?r.slice(0,-1):r);
 const xy=r=>r.map(([x,z])=>new T.Vector2(x,z));const pts=rings.flat();
 return T.ShapeUtils.triangulateShape(xy(rings[0]),rings.slice(1).map(xy)).map(t=>t.map(i=>pts[i]));
}

function wallTools(surface,face,ground){
 const [x,z]=face.a,dx=face.b[0]-x,dz=face.b[1]-z,L=Math.hypot(dx,dz),[nx,nz]=face.n;
 const p=(u,y,v)=>[x+u*dx/L+v*nx,ground+y,z+u*dz/L+v*nz];
 function plate(u,y,w,h,offset,tint,kind='stone'){
  surface(kind).quad(p(u-w/2,y,offset),p(u+w/2,y,offset),p(u+w/2,y+h,offset),p(u-w/2,y+h,offset),new T.Color(tint));
 }
 function box(u,y,w,h,back,front,tint,kind='stone'){
  const left=u-w/2,right=u+w/2,top=y+h,b=surface(kind),c=new T.Color(tint);
  plate(u,y,w,h,front,tint,kind);
  for(const t of [left,right])b.quad(p(t,y,back),p(t,y,front),p(t,top,front),p(t,top,back),c);
  for(const t of [top,y])b.quad(p(left,t,back),p(right,t,back),p(right,t,front),p(left,t,front),c);
 }
 function slopedPanel(left,right,lower,upper,lowerDepth,upperDepth,tint,kind){
  surface(kind).quad(p(left,lower,lowerDepth),p(right,lower,lowerDepth),
   p(right,upper,upperDepth),p(left,upper,upperDepth),new T.Color(tint));
 }
 function sash(u,y,w,h,{trim='#bdb2a2',pane='#535f5b',sill=true,offset=.08}={}){
  const bar=.09;
  plate(u,y,w,h,offset,pane,'glass');
  for(const sign of [-1,1])box(u+sign*(w/2+.045),y-.05,.11,h+.1,offset,offset+.13,trim);
  box(u,y+h-.015,w+.23,.13,offset,offset+.14,trim);
  if(sill)box(u,y-.08,w+.26,.13,offset,offset+.24,trim);
  box(u,y,bar,h,offset,offset+.035,'#6b685d','metal');
 }
 function rail(u,y,w,depth){
  box(u,y-.12,w+.20,.19,0,depth+.05,'#c8bcaa');
  box(u,y+.85,w,.065,depth-.045,depth+.025,'#494940','metal');
  for(let k=0,n=Math.max(3,Math.floor(w/.22));k<=n;k++)box(u+w*(k/n-.5),y,.034,.86,depth-.04,depth,'#4c4a43','metal');
  for(const sign of [-1,1])box(u+sign*w/2,y+.84,.05,.07,.02,depth,'#4c4a43','metal');
 }
 return {p,L,plate,box,sash,rail,slopedPanel,surface};
}

function streetFront(w,role,height,levels,seed,front,portal){
 const {L,plate,box,sash,rail}=w;
 const cols=Math.max(1,Math.floor(L/3.65)),bay=L/cols;
 if(role==='mercado'){
  const bays=Math.max(2,Math.round(L/3.7));
  for(let i=0;i<bays;i++){
   const u=(i+.5)*L/bays;
   sash(u,Math.max(2.3,height-2.25),L/bays*.79,1.14,{trim:'#9e8c76',pane:'#47504b',sill:false});
   if(front&&Math.abs(i-Math.floor(bays/2))<=1){sash(u,.10,L/bays*.81,2.26,{trim:'#c8b79c',pane:'#4b4940'});}
   else box(u,0,.45,Math.max(2,height-.3),.03,.30,'#b4a086');
  }
  box(L/2,height-.26,L+.12,.22,.0,.40,'#948778');
  if(front)box(L/2,2.72,Math.min(7.2,L*.30),.55,.10,.30,'#5c9a9c');
  return;
 }
 const floors=Math.max(1,Math.min(11,levels||Math.round(height/3.05))),step=(height-2.9)/Math.max(floors-1,1);
 for(let i=0;i<cols;i++){
  const u=(i+.5)*bay;
  if(portal==null||Math.abs(u-portal)>=bay*.39+.8){
   if(role==='biblioteca'&&front){
    sash(u,.19,bay*.84,2.5,{pane:'#60706c',trim:'#b9aa93'});
    box(u,2.81,bay*1.01,.28,.02,.36,'#8b735d');
   }else if(role==='cazadores'&&front){
    sash(u,.23,bay*.55,2.6,{pane:'#514845',trim:'#e3d5bd'});box(u,3.04,bay*.68,.23,.04,.31,'#d9c9af');
   }else if(role==='auditorio'&&floors<=3){
    sash(u,.12,bay*.70,2.74,{pane:'#565b59',trim:'#ada49b'});
   }else{
    sash(u,.08,bay*(i===0?.43:.72),Math.min(2.62,height-.44),{pane:i===0?'#675b4f':'#6a7370',trim:'#c6baa7'});
    if((i+seed)%5===0)box(u,2.55,bay*.82,.18,.07,.51,'#91836a');
   }
  }
  for(let floor=1;floor<floors;floor++){
   const y=2.98+(floor-1)*step+.24,h=Math.min(2.13,step*.62);
   if(y+h>height-.27)continue;
   const ornate=role==='cazadores'&&front;
   const width=ornate?bay*.43:bay*(seed%3===0?.71:.54);
   sash(u,y,width,h,{pane:'#5f6865',trim:ornate?'#e9d9bf':'#c6beb0'});
   if((seed+i+floor)%4===0)plate(u,y+h*.57,width,h*.42,.129,'#9f998b');
   if(seed%3===1||ornate)rail(u,y,width+.32,ornate?.39:.60);
   if(ornate){
    box(u,y+h+.15,width+.48,.15,.03,.3,'#e5d3b8');
    box(u,y+h+.35,.31,.16,.06,.33,'#d9c7a9');
   }
  }
 }
 if(portal!=null)drawGlorietaDoor(w,portal,1.48,Math.min(2.68,height-.22));
 box(L/2,height-.22,L,.19,.0,.23,'#c3b7a2');
}

// Contemporary public-facing names. Lettering is redrawn rather than copied from a logo.
function nameplate(text,width,face,heightAt,role){
 const c=document.createElement('canvas');c.width=512;c.height=64;
 const ctx=c.getContext('2d');ctx.fillStyle=role==='mercado'?'#e6e3d7':'#746e61';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle=role==='mercado'?'#5b9c9f':'#eee9d9';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font=role==='mercado'?'bold 42px sans-serif':'28px sans-serif';ctx.fillText(text,256,34,480);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const m=new T.MeshStandardMaterial({map:texture,roughness:.81,side:T.DoubleSide});
 const sign=new T.Mesh(new T.PlaneGeometry(width,width/8),m),[nx,nz]=face.n;
 const x=(face.a[0]+face.b[0])/2,z=(face.a[1]+face.b[1])/2;
 sign.position.set(x+nx*.34,heightAt(x,z)+3.05,z+nz*.34);sign.rotation.y=Math.atan2(nx,nz);
 sign.name='Glorieta · rótulo · '+text;sign.userData.component='glorieta-'+role;return sign;
}

function roofPhotography(photo){
 if(!photo)return null;
 const cells=atob(photo.index),rgba=new Uint8Array(cells.length*4);
 for(let i=0;i<cells.length;i++){
  const k=cells.charCodeAt(i)*3;
  rgba.set([photo.palette[k],photo.palette[k+1],photo.palette[k+2],255],i*4);
 }
 const t=new T.DataTexture(rgba,photo.width,photo.height,T.RGBAFormat);
 t.name='Glorieta · ortofoto PNOA de cubiertas';t.colorSpace=T.SRGBColorSpace;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t;
}

export function buildGlorietaBuildings(data,heightAt,includeTownHall=true){
 const group=new T.Group();group.name='Glorieta · fachadas, manzanas y calles';
 const layers=new Map();
 function surface(role,kind){
  const key=role+'/'+kind;if(!layers.has(key))layers.set(key,new Batch());return layers.get(key);
 }
 const {records:register,omitted}=arrangeDecks(data,project,heightAt);
 let edges=0,access=0;
 for(const part of register.values()){
  const {b:building,role,ring,holes,gy,h}=part;
  const seed=part.seed=hash(building.parentId||building.id);
  if(role==='ayuntamiento')continue;
  const wall=surface(role,'plaster'),roof=surface(role,'roof'),tint=new T.Color(colours[role]||homes[seed%homes.length]);
  const roofColor=new T.Color(building.roofColor||'#b9b0a0');
  for(const loop of [ring,...holes]){
   for(let i=0;i<loop.length-1;i++){
    const [x,z]=loop[i],[xx,zz]=loop[i+1],y=heightAt(x,z),yy=heightAt(xx,zz);
    const capita=loop===ring&&building.id==='cat-3460808YJ3936A_part1-0'&&ring.length===15&&i===6&&
      Math.hypot(x+102.579,z+147.9)<.001&&Math.hypot(xx+93.892,zz+146.163)<.001;
    const top=gy+h,head=gy+.08+Math.min(2.62,h-.44);
    if(capita&&head>Math.max(y,yy)+.25&&top>head+.25){
     // The 2022 street view and Rosario Torrejón, fig. 10, agree on
     // blue-green render on the ground-floor panels and a pale stone base.
     // Paint only the existing backing plane; band divisions are approximate
     // colour cues within the current storefront, not surveyed elevations.
     const foot=y+(head-y)*.20,ff=yy+(head-yy)*.20;
     wall.quad([x,y-.57,z],[xx,yy-.57,zz],[xx,ff,zz],[x,foot,z],new T.Color('#b6a48e'));
     wall.quad([x,foot,z],[xx,ff,zz],[xx,head,zz],[x,head,z],new T.Color('#59969d'));
     wall.quad([x,head,z],[xx,head,zz],[xx,top,zz],[x,top,z],tint);
    }else wall.quad([x,y-.57,z],[xx,yy-.57,zz],[xx,top,zz],[x,top,z],tint);
   }
  }
  const frame=deckFrame(ring);roof.metric??=[];
  for(const tri of triangulate(ring,holes)){
   const [a,b,c]=tri.map(([x,z])=>[x,gy+h,z]);roof.triangle(a,c,b,roofColor);
   roof.metric.push(...frame(a),...frame(c),...frame(b));
  }
  edges+=dressTerrace(part,register,surface,wallTools);
  if(part.door)access++;
 }
 group.userData.terraces={edges,access,omitted:[...omitted.keys()]};
 if(includeTownHall){
  const toWorld=(lon,lat)=>{const [x,z]=project([lon,lat]);return {x,z};};
  const {group:palace}=createAyuntamientoExterior({project:toWorld,heightAt});
  palace.name='Ayuntamiento · fachada de contexto';palace.userData.townHallContext=true;
  group.add(palace);
 }
 const portalPositions=matchGlorietaPortals(data,project);
 for(const [ref,faces] of Object.entries(data.frontages)){
  const elevation=selectGlorietaElevation(ref,faces);
  for(const face of faces){
   const rec=register.get(face.part);if(!rec)continue;
    const {gy,h,role,levels}=rec;
   if(role==='ayuntamiento')continue;
   const portal=portalPositions.get(face);
   if(elevation?.front===face){
    const w=wallTools(kind=>surface(role,kind),face,gy);
    elevation.draw(w,h,levels,portal);
    continue;
   }
   const east=role==='biblioteca'||role==='cazadores'||role==='bancaja';
   const parts=frontageSpans(face,rec,register,portal);
   for(const {part,face:f,portal:door} of parts){
    const w=wallTools(kind=>surface(role,kind),f,part.gy);
    const rise=part.door?.lower.top;
    const top=rise?rise-part.gy:part.h,storeys=rise?part.levels-1:part.levels;
    streetFront(w,role,top,storeys,part.seed,east?f.n[0]>.65:f.n[0]<-.65,role==='caserio'?door:null);
   }
  }
 }
 for(const [key,kind,dy,tint] of [['roads','asphalt',.077,'#88867f'],['pavements','paving',.154,'#c4bba9']]){
  const batch=surface('calles',kind),color=new T.Color(tint);
  function drape(a,b,c,depth){
   const sides=[[a,b,c],[b,c,a],[c,a,b]];
   const [u,v,w]=sides.sort((e,f)=>Math.hypot(f[0][0]-f[1][0],f[0][1]-f[1][1])-Math.hypot(e[0][0]-e[1][0],e[0][1]-e[1][1]))[0];
   if(depth<8&&Math.hypot(v[0]-u[0],v[1]-u[1])>4.2){
    const mid=[(u[0]+v[0])*.5,(u[1]+v[1])*.5];drape(u,mid,w,depth+1);drape(mid,v,w,depth+1);return;
   }
   const vertex=([x,z])=>[x,heightAt(x,z)+dy,z];batch.triangle(vertex(a),vertex(c),vertex(b),color);
  }
  for(const item of data[key]||[]){
   for(const [a,b,c] of triangulate(item.outer,item.holes))drape(a,b,c,0);
   if(kind==='paving')for(const ring of [item.outer,...item.holes])for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[xx,zz]=ring[i];let y=heightAt(x,z),yy=heightAt(xx,zz);
    batch.quad([x,y+.04,z],[xx,yy+.04,zz],[xx,yy+dy,zz],[x,y+dy,z],new T.Color('#998f80'));
   }
  }
 }
 for(const [role,text,width] of [['mercado','MERCAT SAGUNT',5.1],['biblioteca','BIBLIOTECA CRONISTA CHABRET',5.4]]){
  const faces=data.frontages[data.refs[role]],sign=role==='mercado'?-1:1;
  const front=faces.filter(f=>f.n[0]*sign>.82).sort((a,b)=>Math.hypot(b.b[0]-b.a[0],b.b[1]-b.a[1])-Math.hypot(a.b[0]-a.a[0],a.b[1]-a.a[1]))[0];
  if(front)group.add(nameplate(text,width,front,heightAt,role));
 }
 const roofMap=roofPhotography(data.roofPhoto),contextFinish=new Map();
 for(const [key,b] of layers){
  if(!b.positions.length)continue;
  const [role,kind]=key.split('/'),m=b.mesh('Glorieta · '+role,kind);
  if(kind==='roof'&&roofMap){
   const [left,top,right,bottom]=data.roofPhoto.bounds,p=m.geometry.attributes.position,uv=[];
   for(let i=0;i<p.count;i++)uv.push((p.getX(i)-left)/(right-left),(p.getZ(i)-top)/(bottom-top));
   m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));m.material.map=roofMap;
   m.geometry.setAttribute('roofMetric',new T.Float32BufferAttribute(b.metric,2));
   finishPlazaRoofs(m.material);
  }else if(kind==='paving'||kind==='asphalt'){
   const p=m.geometry.attributes.position,uv=new Float32Array(p.count*2);
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    uv[i*2]=(.946*x+.324*z)/3.2;
    uv[i*2+1]=(.946*z-.324*x)/3.2;
   }
   m.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));m.material.map=pavingTexture(kind);
  }
  m.userData.component='glorieta-'+role;applyContextFinish(m,contextFinish);group.add(m);
 }
 return group;
}
