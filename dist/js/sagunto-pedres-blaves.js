// Lower Pedres Blaves stair, ICV pedestrian axis 12040724.
// Shared, display-only interpretation at the Gilet end: see the survey note.
export const PEDRES_BLAVES_LOWER=[
 [-.2863138059724983,39.68024787285006],
 [-.2863551970186342,39.680090022380256]
];
export function pedresBlavesLowerProfile(project,heightAt){
 const [a,b]=PEDRES_BLAVES_LOWER.map(p=>project(...p));
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!Number.isFinite(length)||length<15||length>22)return null;
 const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
 const plan=(s,u=0)=>[a.x+dx*s+dz*u,a.z+dz*s-dx*u];
 const ground=(s,u=0)=>heightAt(...plan(s,u));
 const levels=[ground(0),ground(length)];
 if(!levels.every(Number.isFinite)||levels[1]-levels[0]<2||levels[1]-levels[0]>7)return null;
 const tread=.65,n=Math.round(length/tread);
 const runs=[];
 let y=levels[0]+.10;
 for(let i=0;i<n;i++){
  const s=i*length/n,e=(i+1)*length/n;
  // A landing separates the entrance from the upper treads. Heights
  // are rendered-world estimates, never a count/measurement of real risers.
  const next=ground(e)+.095;
  if(!Number.isFinite(next))return null;
  runs.push({s,e,bottom:y,top:i===6?y:Math.max(y,next)});
  y=runs.at(-1).top;
 }
 return {length,plan,ground,runs};
}

export function createPedresBlavesLower({T,project,heightAt}){
 const group=new T.Group();
 group.name='Pedres Blaves · arranque de la escalera';
 const profile=pedresBlavesLowerProfile(project,heightAt);
 if(!profile)return group;
 const {plan,ground,runs,length}=profile;
 const p=(s,u,y)=>{const [x,z]=plan(s,u);return [x,y,z];};
 const vertices=[],colors=[];
 const quad=(a,b,c,d,hex)=>{
  const t=new T.Color(hex);
  for(const v of [a,b,c,a,c,d]){vertices.push(...v);colors.push(t.r,t.g,t.b);}
 };
 for(const {s,e,bottom,top} of runs){
  const lo=-.90,hi=.26;
  quad(p(s,lo,top),p(e,lo,top),p(e,hi,top),p(s,hi,top),'#9d876f');
  if(top-bottom>.01)quad(p(s,lo,bottom),p(s,hi,bottom),p(s,hi,top),p(s,lo,top),'#706054');
  // The narrow lateral band is not certified as an accessible ramp.
  const u=.91;
  quad(p(s,hi,ground(s,hi)+.105),p(e,hi,ground(e,hi)+.105),
       p(e,u,ground(e,u)+.105),p(s,u,ground(s,u)+.105),'#a9947f');
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
 const steps=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.98}));
 steps.receiveShadow=true;group.add(steps);
 const mat=new T.MeshStandardMaterial({color:'#3e4248',roughness:.83});
 const cylinder=new T.CylinderGeometry(.019,.019,1,6);
 const v=q=>new T.Vector3(...q),up=new T.Vector3(0,1,0);
 const bar=(a,b)=>{
  const d=v(b).sub(v(a)),obj=new T.Mesh(cylinder,mat);
  obj.position.copy(v(a)).addScaledVector(d,.5);obj.scale.y=d.length();
  obj.quaternion.setFromUnitVectors(up,d.normalize());group.add(obj);
 };
 let previous;
 for(let s=4.8;s<length-.4;s+=1.9){
  const y=ground(s,.29)+.12;
  const tip=p(s,.29,y+.85);
  bar(p(s,.29,y),tip);
  if(previous)bar(previous,tip);
  previous=tip;
 }
 group.userData={source:'ICV Callejero axis 12040724; SEMCV 2023 visual reference',modeledM:length,treads:runs.length};
 return group;
}

// ICV axes compared with 2025 orthophoto and building footprints.
// Only the unverified surfaces: neither steps nor access/navigation.
export const CRIST_REI_LINKS=[
 {id:'12040724',width:1.81,lengthRange:[33,35],points:[
  PEDRES_BLAVES_LOWER[1],[-.2863820734,39.6799872342],
  [-.2864238340,39.6798169608],[-.2864309059,39.6797882091],
 ]},
 // The first leg hits cadastral fabric; do not extend through the building.
 {id:'12037849',width:1.3,lengthRange:[21,23],points:[
  [-.2868709596,39.6800128086],[-.2867863070,39.6799238081],
  [-.2867867501,39.6798350855],
 ]},
 {id:'12039704',width:1.65,lengthRange:[15,18],points:[
  [-.2868376402,39.6798365456],[-.2868567167,39.6797572671],
  [-.2868723173,39.6796923209],
 ]},
];

export function cristReiLinkSurface({link,project,heightAt}){
 const points=link.points.map(p=>project(...p));
 const legs=points.slice(1).map((b,i)=>{
  const a=points[i],x=b.x-a.x,z=b.z-a.z,len=Math.hypot(x,z);
  return {x:x/len,z:z/len,len};
 });
 if(legs.some(l=>!Number.isFinite(l.len)||l.len<.05))return null;
 const length=legs.reduce((n,l)=>n+l.len,0);
 if(length<link.lengthRange[0]||length>link.lengthRange[1])return null;
 const offsets=points.map((_,i)=>{
  const a=legs[i-1]??legs[i],b=legs[i]??a;
  const x=a.z+b.z,z=-a.x-b.x,d=Math.hypot(x,z);
  if(d<.1)return [NaN,NaN];
  const m=Math.min(1.05,2/d)*link.width/2; // bounded joins in narrow alleys
  return [x/d*m,z/d*m];
 });
 const rows=[];
 for(let i=0,soFar=0;i<legs.length;soFar+=legs[i++].len){
  const n=Math.ceil(legs[i].len/.45),a=points[i],b=points[i+1];
  for(let j=i===0?0:1;j<=n;j++){
   const k=j/n,s=soFar+k*legs[i].len,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;
   // Join the existing lower surface at full width; fade into other ends.
   const w=Math.min(1,link.id==='12040724'?1:s/1.05,(length-s)/1.05);
   const ox=(offsets[i][0]+(offsets[i+1][0]-offsets[i][0])*k)*w;
   const oz=(offsets[i][1]+(offsets[i+1][1]-offsets[i][1])*k)*w;
   const row=[-1,0,1].map(u=>{
    const X=x+ox*u,Z=z+oz*u;
    return [X,heightAt(X,Z)+.08,Z];
   });
   if(!row.every(p=>p.every(Number.isFinite)))return null;
   rows.push(row);
  }
 }
 const positions=[];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let j=0;j<2;j++)positions.push(...a[j],...a[j+1],...b[j],...b[j],...a[j+1],...b[j+1]);
 }
 return {positions,length,rows};
}

// The 2023 ascent photos and 2014 views from the top both show risers.
// Use the already checked passage footprint; leave the last approach as
// terrain-following because the transverse upper landing is not surveyed.
export function pedresBlavesUpperFlight(surface){
 if(!surface||surface.length<33||surface.length>35||surface.rows.length<62)return null;
 const {rows}=surface;
 const first=1,last=rows.length-6;
 const floor=i=>Math.max(...rows[i].map(p=>p[1]));
 let crest=floor(first);
 const treads=[],positions=[],colors=[];
 const quad=(a,b,c,d,material)=>{
  positions.push(...a,...b,...c,...a,...c,...d);
  colors.push(...Array(6).fill(material));
 };
 for(let i=first;i<last;i++){
  const a=rows[i],b=rows[i+1];
  // Sample the draped substrate. All visible treads stay above the checked
  // surface and never raise or cut the terrain or affect the walk mesh.
  const next=Math.max(crest,floor(i+1));
  if(!Number.isFinite(next)||next-crest>.39||next-floor(i+1)>.16)return null;
  const prev=crest; crest=next;
  const at=(p,y)=>[p[0],y,p[2]];
  const tint=(i%5===0?1:0);
  quad(at(a[0],next),at(a[2],next),at(b[2],next),at(b[0],next),tint);
  if(next-prev>.01)quad(at(a[0],prev),at(a[2],prev),at(a[2],next),at(a[0],next),2);
  treads.push({index:i,bottom:prev,top:next});
 }
 return {positions,colors,treads,first,last};
}

function pedresUpperFlightMesh(T,flight){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(flight.positions,3));
 const palette=['#a09380','#ab9b88','#786d60'].map(hex=>new T.Color(hex));
 geometry.setAttribute('color',new T.Float32BufferAttribute(flight.colors.flatMap(i=>[palette[i].r,palette[i].g,palette[i].b]),3));
 geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.98,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Pedres Blaves · continuación de peldaños';
 mesh.receiveShadow=true;
 mesh.userData={visualOnly:true,interpretedTreads:flight.treads.length,upperTieInUnchanged:true};
 return mesh;
}

export function createCristReiLinks({T,project,heightAt,overlayOpacity=.64}){
 const group=new T.Group();
 group.name='Crist Rei · enlaces documentados';
 for(const link of CRIST_REI_LINKS){
  const data=cristReiLinkSurface({link,project,heightAt});
  if(!data)continue;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));
  const material=new T.MeshBasicMaterial({color:'#827a70',side:T.DoubleSide,
   opacity:overlayOpacity,transparent:true,depthWrite:false,polygonOffset:true,
   polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const mesh=new T.Mesh(geometry,material);
  mesh.name=link.id;
  mesh.renderOrder=3;mesh.userData={length:data.length,width:link.width,visualOnly:true};
  group.add(mesh);
  if(link.id==='12040724'){
   const flight=pedresBlavesUpperFlight(data);
   if(flight)group.add(pedresUpperFlightMesh(T,flight));
  }
 }
 return group;
}
