import * as T from 'three';
import {caras04,cotas04,enlace04} from './entorno-calvari-datos.js';

// El Calvari de Sagunt. Alturas en el sistema del Atlas, ligadas al umbral
// real del arco y al plano de los cuatro peldaños de la Soledad. El muestreo
// no mezcla los puntos de los dos lados de una misma pared de contención.
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)];
const down=(p,h)=>[p[0],p[1]-h,p[2]];
const noise=i=>{const x=Math.sin(127.1*i+64.5)*43758.5453;return x-Math.floor(x);};
const quad=(dst,a,b,c,d)=>dst.push(...a,...b,...c,...a,...c,...d);
const pv=(a,b,c)=>(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
const top=(dst,a,b,c)=>pv(a,b,c)<0?dst.push(...a,...b,...c):dst.push(...a,...c,...b);
const piece=(dst,a,b,c,d)=>{top(dst,a,b,c);top(dst,a,c,d);};
const cell=(i,j)=>(i+255)*512+j;
// Un índice es para muestrear las caras exactas de la terraza. El otro da
// una envolvente inferior barata al ajuste del relieve, que en el simulador
// evalúa cada 1,25 m y después interpola los triángulos del terreno.
function apoyo(points,faces,gate,heightAt,f,base){
 const heights=new Map(),lattice=new Map();
 function add(grid,key,s){let row=grid.get(key);if(!row)grid.set(key,row=[]);row.push(s);}
 const node=p=>add(lattice,cell(Math.floor(p[0]),Math.floor(p[2])),p.slice());
 for(const p of points)node(p);
 for(const face of faces){
  const [a,b,c]=face;
  const x0=Math.floor(Math.min(a[0],b[0],c[0])),x1=Math.floor(Math.max(a[0],b[0],c[0]));
  const z0=Math.floor(Math.min(a[2],b[2],c[2])),z1=Math.floor(Math.max(a[2],b[2],c[2]));
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)add(heights,cell(i,j),face);
 }
 function floor(x,z){
  const q=[x,0,z],row=heights.get(cell(Math.floor(x),Math.floor(z)));
  if(!row)return;
  for(const [a,b,c] of row){
   const det=pv(a,b,c),s=pv(a,q,c)/det,t=pv(a,b,q)/det;
   if(s>=-1e-6&&t>=-1e-6&&s+t<1.000001)return a[1]+(b[1]-a[1])*s+(c[1]-a[1])*t;
  }
 }
 function level(x,z){
  const i=Math.floor(x),j=Math.floor(z);
  if((x-gate.x)**2+(z-gate.z)**2<8.0)return heightAt(x,z);
  let y=Infinity;
  for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++){
   const row=lattice.get(cell(u,v));if(!row)continue;
   for(const p of row){
    const d2=(p[0]-x)**2+(p[2]-z)**2;
    if(d2<5.29)y=Math.min(y,p[1]-.418+.72*Math.max(0,Math.sqrt(d2)-.84));
   }
  }
  if(!Number.isFinite(y))return heightAt(x,z);
  const a=f.local({x,z});
  if(a.z> -1.64&&Math.abs(a.x)<3.15)y=Math.max(y,base-1.11);
  return y;
 }
 const patch={id:'calvari-terrazas',height:base,heightAt:level,priority:-50,mode:'lower-only',margin:0,
  polygon:[[-250,59],[-222,59],[-192,66.1],[-175.1,71.8],[-175.4,78.2],
   [-173.8,87.3],[-171.6,106],[-171.8,116],[-178.4,130],[-250,130]].map(([x,z])=>({x,z}))};
 // El cimiento por defecto lleva el terreno hasta el umbral interior. En la
 // primera fila, cada nodo de interpolación debe quedar bajo la explanada.
 const rim={id:'calvari-zocalo',height:base-.95,priority:55,mode:'lower-only',margin:0,
  polygon:[[-6.3,-1.45],[6.1,-1.45],[6.1,1.52],[-6.3,1.52]].map(([u,v])=>f.world(u,v)),heightAt(x,z){
   const q=f.local({x,z}),y=level(x,z);
   return q.z>0?Math.max(y,base-1.18):y;
  }};
 return {floor,patch,rim,node};
}

// Atenuación corta en el pie de la fábrica. Solo se hornea ambiente, sin
// dibujar sombras direccionales que pudieran contradecir la hora del Atlas.
function contacto(groups,lines,stations,trees){
 const columns=new Map();
 function add(x,z,radius,amount){
  const u=Math.floor(x/2),v=Math.floor(z/2);
  for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
   const k=cell(i,j),column=columns.get(k)??[];
   column.push([x,z,radius,amount]);columns.set(k,column);
  }
 }
 for(const line of lines)for(let i=1;i<line.points.length;i++){
  const a=line.points[i-1],b=line.points[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.33);
  for(let j=0;j<=n;j++)add(lerp(a.x,b.x,j/n),lerp(a.z,b.z,j/n),1.08,.31);
 }
 for(const p of stations)add(p.x,p.z,1.35,.38);
 for(const p of trees)add(p.x,p.z,.88,.25);
 const cache=new Map();
 for(const group of groups){
  const {color,position}=group.children[0].geometry.attributes;
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),z=position.getZ(i),code=x*1e5+z;
   let factor=cache.get(code);
   if(factor===undefined){
    factor=1;
    const c=columns.get(cell(Math.floor(x/2),Math.floor(z/2)));
    if(c)for(const [a,b,r,k] of c){
     const d=((a-x)**2+(b-z)**2)/(r*r);
     if(d<1)factor=Math.min(factor,1-k*(1-d)*(1-d));
    }
    cache.set(code,factor);
   }
   color.setXYZ(i,color.getX(i)*factor,color.getY(i)*factor,color.getZ(i)*factor);
  }
  color.needsUpdate=true;
 }
}

// Tierra firme de tono cálido, con zonas de árido prensado y granos de cal.
// La rugosidad de la superficie y el microrelieve se almacenan en RG8.
function arido(resources){
 const N=288,albedo=new Uint8Array(N*N*4),relieve=new Uint8Array(N*N*2);
 let seed=5589127;
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 function field(n){
  const a=Float32Array.from({length:n*n},rand);
  return (x,z)=>{
   const u=x*n/N,v=z*n/N,i=u|0,j=v|0;
   const at=(p,q)=>a[p%n+n*(q%n)];
   return lerp(lerp(at(i,j),at(i+1,j),u-i),lerp(at(i,j+1),at(i+1,j+1),u-i),v-j)-.5;
  };
 }
 const shade=field(8),clay=field(21),gravel=field(96);
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
  const l=shade(i,j),a=clay(i,j),g=gravel(i,j),fine=rand()-.5;
  const c=l*23+a*15+g*35+fine*30+(rand()<.029?20:0);
  albedo[4*k]=clamp(171+c,0,255);albedo[4*k+1]=clamp(153+c-a*7,0,255);
  albedo[4*k+2]=clamp(130+c-a*16,0,255);albedo[4*k+3]=255;
  relieve[2*k]=clamp(126+g*132+fine*57+a*35,0,255);relieve[2*k+1]=clamp(235-l*18+fine*19,0,255);
 }
 function tex(bytes,color){
  const t=new T.DataTexture(bytes,N,N,color?T.RGBAFormat:T.RGFormat);
  t.name='Calvari · árido '+(color?'color':'relieve');
  t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
  t.generateMipmaps=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;
  resources.textures.push(t);return t;
 }
 const map=tex(albedo,true),rg=tex(relieve,false);
 return function dress(m){
  const mat=m.material,d=m.userData;
  mat.color.set(0xffffff);d.baseColor.copy(mat.color);
  mat.map=d.baseMap=map;mat.bumpMap=d.baseBumpMap=mat.roughnessMap=rg;mat.bumpScale=.009;
  d.calvariAggregate=rg;
  const {position:p,uv,color}=m.geometry.attributes;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=p.getY(i);
   const v=.948+.046*Math.sin(.53*x+.45*Math.sin(z))+.034*Math.cos(.64*z+.38*x);
   color.setXYZ(i,v*1.012,v,v*.978);
   if(d.materialKind==='paving')uv.setXY(i,(x*.91+z*.41)/2.16,(z*.91-x*.41)/2.16);
   else uv.setXY(i,(x*.57+z*.73)/2.16,h/2.16);
  }
 };
}

// El hombro y la zanca son continuos incluso donde cambia la dirección.
// Se comparte la bisectriz, salvo en los extremos del tramo.
function perfiles(points){
 const normals=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);
  normals.push([-z/d,x/d]);
 }
 return points.map((p,i)=>{
  const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)];
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,k=1/(x*x+z*z);
  return {...p,nx:x*k,nz:z*k};
 });
}
const between=(a,b,t)=>({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),nx:lerp(a.nx,b.nx,t),nz:lerp(a.nz,b.nz,t)});
const offset=(p,y,side)=>[p.x+p.nx*side,y,p.z+p.nz*side];
function steps(line,index,grade,levels){
 const prof=perfiles(line),topFace=[],edge=[],toe=[];
 // Las dos escaleras son independientes. La segunda tiene un primer tramo
 // casi plano antes del giro. Número de gradas estimado, sin atribución a OSM.
 const count=index===0?[17]:[2,7,2,2];
 let n=0;
 for(let j=1;j<prof.length;j++){
  const a=prof[j-1],b=prof[j],m=count[j-1];
  const d=Math.hypot(b.x-a.x,b.z-a.z);
  const extend=index===0?.225/d:0;
  let p=between(a,b,-extend);
  for(let k=0;k<=m;k++){
   const from=lerp(levels[j-1],levels[j],k/m),to=lerp(levels[j-1],levels[j],(k+1)/m);
   const q=between(a,b,k===m?1+extend:(k+.5)/m),end=k===m;
   const bevel=Math.min(.012,(to-from)*.2);
   const cut=end?q:between(p,q,1-.013/Math.hypot(q.x-p.x,q.z-p.z));
   const a0=offset(p,from,-.90),b0=offset(p,from,.90),a1=offset(cut,from,-.90),b1=offset(cut,from,.90);
   piece(topFace,a0,a1,b1,b0);
   for(const [u,v]of [[a0,a1],[b0,b1]])quad(edge,u,v,down(v,2.4),down(u,2.4));
   if(k===0&&j===1)quad(edge,a0,b0,down(b0,2.4),down(a0,2.4));
   if(end&&j===prof.length-1)quad(edge,a1,b1,down(b1,2.4),down(a1,2.4));
   if(!end){
    const a2=offset(cut,to-bevel,-.90),b2=offset(cut,to-bevel,.90),a3=offset(q,to,-.90),b3=offset(q,to,.90);
    quad(toe,a1,a2,b2,b1);piece(toe,a2,a3,b3,b2);
    for(const [u,v]of [[a2,a3],[b2,b3]])quad(edge,u,v,down(v,2.4),down(u,2.4));
    n++;
   }
   for(const v of [a0,b0,a1,b1,offset(p,from,0),offset(cut,from,0)]){
    // No vaciar la ladera detrás de la última tabica. La pasarela
    // corta exterior tiene desembarcos de terreno natural en ambos lados.
    if(index!==0||(k>2&&k<m-2))grade.node(v);
   }
   p=q;
  }
 }
 return {top:topFace,edge,stone:toe,n};
}

// Muro continuo de mampostería encalada. Las piedras no se separan de la
// fábrica. La cara exterior emerge desde el relleno, vuelve a él por sus
// cuatro lados y se remata con dos chaflanes cortos en la coronación.
function terraza(line,grade,ground){
 const cap=[],stones=[],path=perfiles(line.points),samples=[];
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.75);
  for(let k=0;k<n;k++)samples.push(between(a,b,k/n));
 }
 samples.push(path.at(-1));
 const stops=samples.map((p,i)=>{
  function side(s){
   for(const d of [.28,.38,.53,.74]){
    const q=offset(p,0,d*s),y=grade.floor(q[0],q[2]);
    if(y!==undefined)return y;
   }
   return ground(p.x+p.nx*s*.45,p.z+p.nz*s*.45);
  }
  const a=side(-1),b=side(1),y=Math.max(a,b)+.48;
  return {p,a,b,y};
 });
 // Mantener continuidad en los retornos cortos y en las dos testas.
 for(const [i,s]of stops.entries()){
  const a=stops[Math.max(0,i-1)],c=stops[Math.min(stops.length-1,i+1)];
  s.h=Math.max(s.y-.12,(a.y+2*s.y+c.y)/4)+.034*(noise(i*47)-.5);
  s.lo=Math.min(s.a,s.b,ground(s.p.x,s.p.z))-2.49;
  s.ring=[offset(s.p,s.lo,-.24),offset(s.p,s.h-.045,-.24),offset(s.p,s.h,-.193),
   offset(s.p,s.h,.193),offset(s.p,s.h-.045,.24),offset(s.p,s.lo,.24)];
 }
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1],b=stops[i],R=a.ring,S=b.ring;
  for(let j=0;j<5;j++)quad(cap,R[j],S[j],S[j+1],R[j+1]);
 }
 const n=stops.length-1;
 function pointAt(t,s){
  const k=clamp(Math.floor(t),0,n-1),u=t-k,a=stops[k],b=stops[k+1];
  const h=lerp(a.h,b.h,u),floor=lerp(s<0?a.a:a.b,s<0?b.a:b.b,u);
  return {p:between(a.p,b.p,u),h,floor};
 }
 // Las juntas se desplazan respecto de la subdivisión del sólido. Cada
 // mampuesto tiene seis apoyos enterrados y una arista abombada.
 for(const s of [-1,1])for(let row=0;row<14;row++){
  let t=0,j=0;
  while(t<n-.025){
   const seed=61*row+(++j)*337+s*379;
   const rand=k=>noise(seed+k);
   let end=Math.min(n,t+.67+rand(12)*.97);
   if(n-end<.29)end=n;
   const step=end-t,len=step*.75;
   const centre=pointAt((t+end)*.5,s);
   if(centre.h-centre.floor>row*.324-.14&&len>.13){
    const lateral=.015+rand(1)*.063;
    function at(u,k,d){
     const x=t+step*u,{p,h}=pointAt(x,s);
     const y=h-.057-.324*(row+k)+.048*Math.sin(x*1.72+(row+k)*3.1)
                   +.020*Math.cos(x*3.13+(row+k)*1.44);
     return offset(p,y,s*(.24+d));
    }
    const p0=at(.05+rand(4)*.17,.025,-.008),p1=at(.67+rand(5)*.24,.037,-.005);
    const p2=at(1-lateral*.63,.24+rand(6)*.46,-.012),p3=at(.70+rand(7)*.25,.95,-.006);
    const p4=at(.05+rand(8)*.16,.94,-.014),p5=at(lateral,.30+rand(9)*.37,-.012);
    const q0=at(.18+.21*rand(10),.28+.28*rand(11),.014+.039*rand(2));
    const q1=at(.64+.16*rand(13),.42+.31*rand(14),.018+.046*rand(3));
    stones.push(...p0,...q0,...q1,...p0,...q1,...p1,...p1,...q1,...p2,...p2,...q1,...p3,
                ...p3,...q1,...q0,...p3,...q0,...p4,...p4,...q0,...p5,...p5,...q0,...p0);
   }
   t=end;
  }
 }
 for(const s of [stops[0],stops.at(-1)]){
  const [a,b,c,d,e,g]=s.ring;
  quad(cap,a,b,e,g);quad(cap,b,c,d,e);
 }
 return {cap,stones};
}

// Base ajustada al rectángulo de la hornacina. Las once piezas existentes
// mantienen sus posiciones y sus índices de unión con Blender.
function basas(stations){
 const result=[[],[]];
 for(const s of stations){
  const dst=result[s.number===13?1:0];
  const a=s.normal.x,b=s.normal.z;
  const ring=[[-.65,-.45],[.65,-.45],[.65,.45],[-.65,.45]].map(([x,z])=>
   [s.x+b*x+a*z,s.base+.055,s.z-a*x+b*z]);
  piece(dst,...ring);
  for(let i=0;i<4;i++){
   const p=ring[i],q=ring[(i+1)%4];
   quad(dst,p,q,down(q,1.26),down(p,1.26));
  }
 }
 return result;
}

export function terrazasDelCalvari({land,Batch,resources,textures,f,base,route,front,wallLines,
 gf,stationData,record,project,geo,qa,heightAt}){
 const zero=route[0],entry=heightAt(zero.x,zero.z)+.13;
 function lift(h){return h+lerp(entry-70.51985168,base-86.321720946,clamp((h-70.51985168)/15.80186927));}
 const points=[];
 for(let i=0;i<cotas04.length;i+=3)points.push([
  cotas04[i]*.0001-250,lift(cotas04[i+2]*.001+70),cotas04[i+1]*.0001+60]);
 // Reproducir el enlace de doce secciones, sin añadir ni tocar el lote 175.
 const a=route[0],b=route[1],length=Math.hypot(b.x-a.x,b.z-a.z);
 for(let i=0;i<13;i++){
  const t=(i/6-1)*1.325,x=a.x+(b.z-a.z)/length*t,z=a.z-(b.x-a.x)/length*t;
  points[enlace04[i]]=[x,heightAt(x,z)+.13,z];
 }
 // Acercar únicamente los dos primeros metros al plano del portal. Las
 // cotas de 175 siguen siempre en su sitio aunque cambie la distribución
 // del relieve grueso bajo las otras dos terrazas.
 for(const p of points){
  const u=Math.hypot(p[0]-zero.x,p[2]-zero.z);
  if(u<5.2)p[1]+=Math.max(0,heightAt(p[0],p[2])+.13-p[1])*clamp((5.2-u)/1.8);
 }
 const wingT=[];
 for(let n=0;n<2;n++){
  const q=gf.world(n?1.23:-1.23,.44),p=points[enlace04[12*n]];
  const h=gf.local({x:p[0],z:p[2]}).z;
  for(let j=1;j<=5;j++){
   const k=12+5*n+j;
   // El rellano de 174 avanza 1 cm respecto al inicio de 175.
   wingT[k]=j===5?(h-.45)/(h-.44):j/5;
   points[enlace04[k]]=mix(p,[q.x,entry,q.z],wingT[k]);
  }
 }
 const floors=[[],[],[]],skirts=[[],[],[]],faces=[],edge=new Map();
 function side(i,j,k){
  const key=Math.min(i,j)*points.length+Math.max(i,j);
  if(edge.has(key))edge.delete(key);else edge.set(key,[i,j,k]);
 }
 for(let n=0;n<caras04.length;n+=3){
  const i=caras04[n],j=caras04[n+1],k=caras04[n+2],a=points[i],b=points[j],c=points[k];
  const q=f.local({x:(a[0]+b[0]+c[0])/3,z:(a[2]+b[2]+c[2])/3});
  const owner=(q.z> -3.45&&q.z<0&&Math.abs(q.x)<5.4)?2:
   (q.z> -5.41&&q.z<.24&&q.x> -8.45&&q.x<5.4)?1:0;
  top(floors[owner],a,b,c);faces.push([a,b,c]);
  side(i,j,owner);side(j,k,owner);side(k,i,owner);
 }
 const grade=apoyo(points,faces,zero,heightAt,f,base);
 for(const [i,j,k]of edge.values()){
  const a=points[i],b=points[j],depth=5.12;
  quad(skirts[k],a,b,down(b,depth),down(a,depth));
  qa.pavementEdges.push({id:k===0?'camino':'explanada',a:{x:a[0],z:a[2]},c:{x:b[0],z:b[2]},depth});
 }
 const dress=arido(resources);
 function finish(id,parts){
  const group=new T.Group();group.name='Calvario · '+id;
  const set=new Batch();
  for(const [kind,v]of Object.entries(parts)){
   if(!v.length)throw Error('Falta geometría de '+id+' · '+kind);
   set.raw(set.key(id,'route',kind),v);
  }
  set.finish(group,resources,textures);land.add(group);
  for(const mesh of group.children){
   const kind=mesh.userData.materialKind;
   if(kind==='paving')mesh.userData.publicWalkingSurface=true;
   if(id==='camino'||id==='explanada'){
    if(kind==='paving'||kind==='pavingEdge')dress(mesh);
    if(kind==='stone'){
     mesh.material.color.set('#e5dfcd');mesh.userData.baseColor.copy(mesh.material.color);
    }
   }
  }
  return group;
 }
 const [lower,last]=basas(stationData);
 const baseGroup=finish('camino',{paving:floors[0],pavingEdge:skirts[0],stone:lower});
 const linkGroup=finish('explanada',{paving:floors[1],pavingEdge:skirts[1],stone:last});
 const courtGroup=finish('explanada',{paving:floors[2],pavingEdge:skirts[2]});
 const register=(id,widthM,samples,line,stair=false)=>qa.paving.push({
  id,widthM,samples,sourcePolyline:line.map(geo),stair,
  source:stair?'Tramo OSM y peldañeado estimado':'Traza OSM y suelo PNOA. Anchura variable entre terrazas.'
 });
 register('camino',2.65,points.length,route);
 register('explanada',3,faces.length-floors[0].length/9,[route[44],front]);
 const stepsReport=[];
 for(const [i,r]of record.stairs.entries()){
  const id='escalera-'+r.id,line=r.coordinates.map(ll=>project(...ll));
  const path=line.slice();if(i===1)path.push({x:-184.399,z:122.778});
  const levels=i===0?[heightAt(line[0].x,line[0].z)+.12,heightAt(line[1].x,line[1].z)+.12]:
   [81.092,81.346,82.362,82.655,82.951].map(lift);
  const stair=steps(path,i,grade,levels);
  const st=finish(id,{paving:stair.top,pavingEdge:stair.edge,stone:stair.stone});
  st.children[2].userData.publicWalkingSurface=true;
  stepsReport.push({id,count:stair.n,levels});
  register(id,1.8,stair.n+1,line,true);
 }
 for(const line of wallLines){
  const w=terraza(line,grade,heightAt);
  const [cap,stone]=finish('muro-'+line.id,{terraceCap:w.cap,terraceStone:w.stones}).children;
  stone.material.map=stone.userData.baseMap=cap.material.map;
  stone.material.bumpMap=stone.userData.baseBumpMap=baseGroup.children[0].material.bumpMap;
  stone.material.bumpScale=.034;
  const color=stone.geometry.attributes.color;
  for(let i=0;i<color.count;i++){
   const k=Math.floor(i/24),v=.94+.085*noise(13*k+51);
   color.setXYZ(i,v*1.003,v,.987*v);
  }
  qa.walls.push({osmId:line.id,coordinates:line.points.map(geo),heightAboveGradeM:.48,depthBelowGradeM:2.49,
   finish:'Mampostería encalada de perfil irregular',metricStatus:'Traza OSM. Cotas y coronación interpretadas.'});
 }
 qa.terrazas={nodes:points.length,triangles:faces.length,edges:edge.size,steps:stepsReport};
 const joints=[];
 for(const mesh of baseGroup.children.slice(0,2)){
  const position=mesh.geometry.attributes.position;
  for(let j=0;j<position.count;j++){
   const x=position.getX(j),z=position.getZ(j);
   if(Math.hypot(x-zero.x,z-zero.z)>4.34)continue;
   const n=enlace04.findIndex(i=>Math.abs(x-points[i][0])<.00004&&Math.abs(z-points[i][2])<.00004);
   if(n<0)continue;
   const drop=position.getY(j)<entry-1?5.12:0;
   joints.push({position,j,n,drop});
  }
 }
 let shaded=false;
 function bind(ground){
  if(!shaded){contacto([baseGroup,linkGroup,courtGroup],wallLines,stationData,qa.trees);shaded=true;}
  for(let n=0;n<enlace04.length;n++){
   const p=points[enlace04[n]],t=wingT[n]??0;
   const a=t>0?points[enlace04[n<18?0:12]]:p;
   p[1]=lerp(ground(a[0],a[2])+.13,entry,t);
  }
  for(const {position,j,n,drop}of joints)position.setY(j,points[enlace04[n]][1]-drop);
  for(const mesh of baseGroup.children.slice(0,2)){
   mesh.geometry.attributes.position.needsUpdate=true;
   mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
  }
 }
 function rest(o,ground){
  const name=o.group.children[0]?.userData.component;
  if(name==='casalicios')return o.base;
  if(name==='cipreses'&&[4,5,8].some(i=>qa.trees[i]?.x===o.x&&qa.trees[i]?.z===o.z))return o.base;
  const y=grade.floor(o.x,o.z);
  if(y!==undefined)return y-.032;
  // Los alcorques junto al murete pueden caer en su traza. Tomar en ese
  // caso la cota del hombro alto y evitar que el tronco nazca en el vaciado.
  if(name==='cipreses'){
   let upper=-Infinity;
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    upper=Math.max(upper,grade.floor(o.x+.39*Math.cos(a),o.z+.39*Math.sin(a))??-Infinity);
   }
   if(Number.isFinite(upper))return upper-.12;
  }
  return ground(o.x,o.z);
 }
 return {bind,rest,patch:grade.patch,rim:grade.rim,floor:grade.floor};
}
