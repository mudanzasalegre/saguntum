import * as T from 'three';
import {wallFacets} from './sagunto-evidenced-facade.js';

// Main station body and wings: Catastro INSPIRE footprints, as seen in the
// ICV 2025 orthophoto. White and red render, clock, frames and tile roofs
// follow Joanbanjo's 2015 photo. No exterior reference photos are textures.
const station=new Map([[2,5.25],[3,7.15],[4,5.25],[10,5.1],[12,4.35],[13,4.15]]);
const PREFIX='cat-4153408YJ3945C_part';
const GAS='cat-4056806YJ3945E_part3-0';
export const stationReplacements=new Set([...Array.from(station.keys(),n=>PREFIX+n+'-0'),GAS]);
export const stationWindow=[-0.274,39.6734,-0.2694,39.678];
export function railInStation(ll){
 return ll[0]>=stationWindow[0]&&ll[0]<=stationWindow[2]&&ll[1]>=stationWindow[1]&&ll[1]<=stationWindow[3];
}
const colors={wall:0xe9dfc2,plinth:0xa99c85,stone:0x813e35,inset:0x373d40,
 door:0x48433c,metal:0x4c4947,tile:0xa96749,gasRoof:0x565c59,fascia:0x503d35,glass:0x849b98,
 concrete:0xa9a199,clock:0xe3dece,sleeper:0x5c5148,rail:0x87847a,truss:0xc2c9c3};
const flat=(u,v)=>[u.x,v,u.z];

export function createStationContext({buildings,rail=[],project,heightAt,inside=()=>true}){
 const group=new T.Group();group.name='Estació de Sagunt · corredor exterior documentado';
 const set={},usedIds=new Set(),stats={openings:0,stationParts:0,canopyParts:0,railSegments:0};
 function tri(k,a,b,c){(set[k]??=[]).push(...a,...b,...c);}
 function q(k,a,b,c,d){tri(k,a,b,c);tri(k,a,c,d);}
 function post(p,lo,hi,r=.12,k='concrete'){
  if(hi<=lo)return;
  const corners=[[-r,-r],[r,-r],[r,r],[-r,r]];
  for(let i=0;i<4;i++){const [x,z]=corners[i],[u,v]=corners[(i+1)%4];q(k,[p.x+x,lo,p.z+z],[p.x+u,lo,p.z+v],[p.x+u,hi,p.z+v],[p.x+x,hi,p.z+z]);}
 }
 const mid=(a,b)=>({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5});
 function cover(p,y,k,depth=.24,side='fascia'){
  const faces=T.ShapeUtils.triangulateShape(p.map(h=>new T.Vector2(h.x,h.z)),[]);
  for(const [a,b,c] of faces){
   tri(k,flat(p[a],y),flat(p[b],y),flat(p[c],y));
   tri(side,flat(p[c],y-depth),flat(p[b],y-depth),flat(p[a],y-depth));
  }
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length];
   q(side,flat(a,y-depth),flat(b,y-depth),flat(b,y),flat(a,y));
  }
 }
 for(const rec of buildings){
  if(!stationReplacements.has(String(rec.id)))continue;
  const ring=rec.coordinates,last=ring.at(-1),first=ring[0];
  const p=(first[0]===last[0]&&first[1]===last[1]?ring.slice(0,-1):ring).map(c=>project(...c));
  if(!p.every(v=>inside(v.x,v.z)))continue;
  const y=Math.max(...p.map(c=>heightAt(c.x,c.z)));
  if(!Number.isFinite(y))continue;
  if(rec.id===GAS){
   // The mapped roof is solar-covered in the aerial; the municipal photo
   // shows a dark fascia and a clear underside. Pillar placement is estimated.
   if(p.length<4)continue;
   cover(p,y+4.55,'gasRoof',.38);
   const cx=p.reduce((s,u)=>s+u.x,0)/p.length,cz=p.reduce((s,u)=>s+u.z,0)/p.length;
   for(const i of [1,3,5,7].filter(i=>i<p.length)){
    const c={x:p[i].x*.58+cx*.42,z:p[i].z*.58+cz*.42};
    post(c,heightAt(c.x,c.z),y+4.18,.19);
   }
   stats.canopyParts++;usedIds.add(String(rec.id));continue;
  }
  if(p.length!==4)continue;
  const n=Number(String(rec.id).match(/part(\d+)/)?.[1]),h=station.get(n);
  const gable=n===3||n===10,peak=n===3?1.8:1.04,eave=y+h;
  // The photographed central gable faces País Valencià, west of the station.
  const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const streetEdge=p.map((a,i)=>mid(a,p[(i+1)%p.length]).x).reduce((a,v,i,arr)=>v<arr[a]?i:a,0);
  const gableEdge=n===3?streetEdge%2:length(p[0],p[1])<length(p[1],p[2])?0:1;
  for(let i=0;i<4;i++){
   const a=p[i],b=p[(i+1)%4],len=length(a,b),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
   const street=i===streetEdge;
   if(len<.1)continue;
   const cross=(b.x-a.x)*(p[(i+2)%4].z-a.z)-(b.z-a.z)*(p[(i+2)%4].x-a.x),sgn=Math.sign(cross)||1;
   const front=(u,v,depth=0)=>[a.x+dx*u-dz*sgn*depth,v,a.z+dz*u+dx*sgn*depth];
   const ground=Math.min(heightAt(a.x,a.z),heightAt(b.x,b.z));
   const openings=[];
   // Restrict openings to the street and platform elevations; joining ends
   // between parts remain solid. Number, sill and widths are modeled estimates.
   if(i%2===streetEdge%2){
    const axes=n===3?[.17,.34,.50,.66,.83]:n===10?[.20,.40,.60,.80]:[.26,.74];
    for(const [j,u] of axes.entries()){
     openings.push({u,sill:j===0?.12:.87,width:Math.min(len*.13,j===0?1.65:1.02),height:j===0?2.45:1.6,
      kind:j===0?'door':'window',depth:.18,frame:.11});
     if(n===3)openings.push({u,sill:3.64,width:Math.min(len*.13,1.04),height:2.06,depth:.19,frame:.12,bars:5});
    }
   }
   const w=wallFacets({length:len,front,topLeft:eave,topRight:eave,ground,bottom:ground-.18,openings,band:.46});
   stats.openings+=w.openingCount;
   for(const [k,fs] of Object.entries(w.out))for(const face of fs)tri(k,...face);
   for(const [v,thick] of [[eave-.19,.21],...(street&&n===3?[[ground+3.19,.13]]:[])])
    q('stone',front(0,v,-.055),front(0,v+thick,-.055),front(len,v+thick,-.055),front(len,v,-.055));
   if(gable&&i%2===gableEdge){
    const top=front(len*.5,eave+peak);
    tri('wall',front(0,eave),top,front(len,eave));
    for(const sign of [-1,1]){
     const e=sign===-1?0:len;
     q('stone',front(e,eave,-.05),front(len*.5,eave+peak,-.05),
      front(len*.5,eave+peak-.15,-.05),front(e,eave-.15,-.05));
    }
    if(n===3&&street){
     const cv=eave+.57;for(let j=0;j<20;j++){
      const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
      tri('clock',front(len*.5,cv,-.073),front(len*.5+.29*Math.cos(a),cv+.29*Math.sin(a),-.073),
       front(len*.5+.29*Math.cos(b),cv+.29*Math.sin(b),-.073));
     }
    }
   }
  }
  if(!gable)cover(p,eave+.06,'tile',.18,'stone');
  else{
   const a=p[gableEdge],b=p[(gableEdge+1)%4],c=p[(gableEdge+2)%4],d=p[(gableEdge+3)%4],m=mid(a,b),n=mid(c,d);
   q('tile',flat(a,eave),flat(m,eave+peak),flat(n,eave+peak),flat(d,eave));
   q('tile',flat(m,eave+peak),flat(b,eave),flat(c,eave),flat(n,eave+peak));
  }
  stats.stationParts++;usedIds.add(String(rec.id));
 }
 // Two pale platform canopies digitized from the 2025 ICV crop.
 // Coordinates of roof corners, not platform or passenger access boundaries.
 const fromCrop=([x,y])=>[-.273+x/1044*.0026,39.677-y/1200*.0023];
 const canopyOutlines=[
  [[684,490],[704,503],[487,887],[467,874]],
  [[742,584],[763,597],[603,891],[580,878]]
 ];
 for(const outline of canopyOutlines){
  const [a,b,c,d]=outline.map(p=>project(...fromCrop(p)));
  if(![a,b,c,d].every(p=>inside(p.x,p.z)))continue;
  const h=([p,q])=>(heightAt(p.x,p.z)+heightAt(q.x,q.z))/2+3.45;
  const y=h([a,b]),z=h([c,d]);if(!Number.isFinite(y+z))continue;
  q('truss',flat(a,y),flat(b,y),flat(c,z),flat(d,z));
  q('concrete',flat(b,y-.18),flat(a,y-.18),flat(d,z-.18),flat(c,z-.18));
  for(const [p,r,y1,y2] of [[a,b,y,y],[b,c,y,z],[c,d,z,z],[d,a,z,y]])
   q('truss',flat(p,y1-.18),flat(r,y2-.18),flat(r,y2),flat(p,y1));
  for(let i=1;i<=8;i++){
   const t=i/9,p=mid({x:a.x+(d.x-a.x)*t,z:a.z+(d.z-a.z)*t},{x:b.x+(c.x-b.x)*t,z:b.z+(c.z-b.z)*t});
   post(p,heightAt(p.x,p.z)+.45,y+(z-y)*t-.18,.10);
  }
  stats.canopyParts++;
 }
 const seen=new Set();
 for(const route of rail){
  if(route.bridge)continue; // No inventar la rasante de las vías elevadas.
  for(let i=1;i<route.coordinates.length;i++){
   const la=route.coordinates[i-1],lb=route.coordinates[i];
   // Subdivide source segments before rejecting ends outside the station.
   const a=project(...la),b=project(...lb),len=Math.hypot(a.x-b.x,a.z-b.z);
   if(len<.1)continue;
   const nx=(a.z-b.z)/len,nz=(b.x-a.x)/len,count=Math.ceil(len/8);
   for(let j=0;j<count;j++){
    const u=j/count,v=(j+1)/count,t=(u+v)/2;
    if(!railInStation([la[0]+(lb[0]-la[0])*t,la[1]+(lb[1]-la[1])*t]))continue;
    const px=a.x+(b.x-a.x)*u,pz=a.z+(b.z-a.z)*u,qx=a.x+(b.x-a.x)*v,qz=a.z+(b.z-a.z)*v;
    if(!inside(px,pz)||!inside(qx,qz))continue;
    const key=[[px,pz],[qx,qz]].map(p=>p.map(x=>Math.round(x*10)).join(',')).sort().join(':');if(seen.has(key))continue;seen.add(key);
    const y=heightAt(px,pz)+.12,y2=heightAt(qx,qz)+.12;
    if(!Number.isFinite(y+y2)||Math.abs(y-y2)>2.0)continue;
    const off=(x,z,h,d)=>[x+nx*d,h,z+nz*d];
    // Dimensions visually illustrative; not an engineering survey.
    for(const offset of [-.8,.8])q('rail',off(px,pz,y,offset-.06),off(qx,qz,y2,offset-.06),off(qx,qz,y2,offset+.06),off(px,pz,y,offset+.06));
    const steps=Math.max(1,Math.floor(len/count/.65));
    for(let k=0;k<steps;k++){
     const s=(k+.5)/steps,x=px+(qx-px)*s,z=pz+(qz-pz)*s,hy=y+(y2-y)*s-.035;
     q('sleeper',off(x-nz*.09,z+nx*.09,hy,-1.15),off(x+nz*.09,z-nx*.09,hy,-1.15),
      off(x+nz*.09,z-nx*.09,hy,1.15),off(x-nz*.09,z+nx*.09,hy,1.15));
    }
    stats.railSegments++;
   }
  }
 }
 for(const [k,points] of Object.entries(set)){
  if(!points.length)continue;
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:colors[k],roughness:k==='rail'?.53:.91,side:T.DoubleSide}));
  mesh.name='Sagunt · '+k;mesh.userData.saguntoRoof=['tile','gasRoof'].includes(k);mesh.castShadow=!['rail','sleeper'].includes(k);mesh.receiveShadow=true;group.add(mesh);
 }
 group.userData=stats;return {group,usedIds,stats};
}
