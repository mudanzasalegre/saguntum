// OSM 87554148 was buffered to only 1.70 m on each side for local x < 4
// in prepare_santa_maria_corridors_v47.py. The uncovered church side ends
// at cadastral polygon edges. The adjacent 05 paving remains its owner.
const contact=[
 [-27.731653,-2.370245], // Berenguer pavementMesh vertex 304
 [-24.218792,-7.703034],[-24.227281,-7.635469],[-24.178372,-7.588770],
 [-21.630246,-6.782962],[-21.563201,-6.793779],[-21.532307,-6.854488]
];
// The wall opening belongs to the church. The seat and cross stand on the
// existing public-realm court, whose two side entrances meet this outline.
const court=[
 [-21.96,-1.75],[-21.96,-3.05],[-23.5,-3.05],[-24.8,-2.4],
 [-25.25,-1.15],[-25.25,1.85],[-24.8,3.1],[-23.5,3.75],[-21.96,3.75],[-21.96,2.45]
];
const smooth=t=>t*t*(3-2*t);
export function ensancharSagrari({corridorSurfaces,project,worldOutline,paving,world,local,batchFor,threshold}){
 const row=corridorSurfaces.find(s=>s.id==='santa-maria-pavimento-sagrario-0');
 if(!row||row.coordinates.length!==48||worldOutline.length!==38)return null;
 const edge=row.coordinates.slice(6,15).map(p=>project(...p));
 const footprint=worldOutline.map(p=>local(p.x,p.z));
 const first=local(edge[0].x,edge[0].z),last=local(edge.at(-1).x,edge.at(-1).z);
 if(Math.hypot(first.x-4,first.z-17.0205)>.01||
    Math.hypot(last.x+25.6468,last.z-6.51445)>.01||
    Math.hypot(footprint[31].x+21.55963,footprint[31].z+2.57763)>.01)return null;
 const wall=(index,z)=>{
  const a=footprint[index],b=footprint[index+1];
  return world(a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z),z);
 };
 const path=[
  ...edge,...contact.map(p=>world(...p)),wall(30,-6.854488),worldOutline[31],
  wall(31,-1.75),...court.map(p=>world(...p)),wall(31,2.45),...worldOutline.slice(32),...worldOutline.slice(0,9)
 ];
 const batch=batchFor('santa-maria-sagrario');
 let triangles=0,area=0,approachLift=0;
 function lift(p){
  const q=local(p[0],p[2]);
  // The main terrace is a separate, level stone threshold. Only ease its
  // two open passages. Elsewhere follow the same 0.5 m grid as the street.
  if(q.x< -24.4||q.z< -4.85||q.z>5.85||q.x> -21.4)return p;
  const along=Math.max(-22.8-q.x,0),end=Math.max(q.z-3.75,-3.05-q.z,0);
  const t=Math.max(0,1-Math.hypot(along/1.6,end/2.1));
  const delta=Math.max(0,threshold-p[1])*smooth(t);
  approachLift=Math.max(approachLift,delta);
  return [p[0],p[1]+delta,p[2]];
 }
 // Connect the facing ends of the apse, shoulders and court before
 // clipping. Shorter diagonals avoid 938 unneeded grid fragments.
 const parts=[[[0,2],[42,44]],[[2,3],[38,42]],[[3,5],[32,38]],
  [[5,7],[31,32]],[[7,8],[26,31]],[[8,9],[22,26]],[[9,22]]];
 for(const row of parts)paving.triangulate(row.flatMap(([l,r])=>path.slice(l,r+1)),[],(a,b,c)=>{
  const A=lift(a),B=lift(b),C=lift(c);
  const det=(B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0]);
  area+=Math.abs(det)*.5;triangles++;
  batch.triangle('paving',A,B,C,'#c3baa7');
 });
 return {area,triangles,approachLift};
}
// Pilot holes are not modelled. Seat each *existing* post 4 mm below the
// lowest of its four real corners. A single vertical translation keeps the
// cap, stem, width, height, grouping and order inherited from public-realm.
export function asentarPilonas(group){
 const posts=[];
 let streetFloor=null;
 group.traverse(mesh=>{
  if(!mesh.isMesh||mesh.userData.asientos)return;
  const {component,materialKind,streetCourse}=mesh.userData;
  if(component==='santa-maria-atrio-sur'&&materialKind==='iron')posts.push(mesh);
  if(component==='santa-maria-sagrario'&&streetCourse==='sett')streetFloor=mesh;
 });
 if(streetFloor)for(const mesh of posts)apoyar(mesh,streetFloor);
}
function apoyar(mesh,pavement){
 const g=mesh.geometry,p=g.attributes.position,q=pavement.geometry.attributes.position;
 const stride=72; // stem and cap, each made of six quads
 if(g.index||pavement.geometry.index||![3*stride,6*stride].includes(p.count))return;
 const yAt=(x,z)=>{
  for(let i=0;i<q.count;i+=3){
   const X=q.getX(i),Z=q.getZ(i),x1=q.getX(i+1),x2=q.getX(i+2),z1=q.getZ(i+1),z2=q.getZ(i+2);
   if(x<Math.min(X,x1,x2)||x>Math.max(X,x1,x2)||z<Math.min(Z,z1,z2)||z>Math.max(Z,z1,z2))continue;
   const a=x1-X,b=z1-Z,c=x2-X,d=z2-Z,det=a*d-b*c;
   if(Math.abs(det)<1e-10)continue;
   const s=((x-X)*d-(z-Z)*c)/det,t=((z-Z)*a-(x-X)*b)/det;
   if(s>=-1e-8&&t>=-1e-8&&s+t<1.00000001)return q.getY(i)*(1-s-t)+q.getY(i+1)*s+q.getY(i+2)*t;
  }
  return null;
 };
 const moves=[];
 for(let i=0;i<p.count;i+=stride){
  let low=Infinity,grade=Infinity;
  for(let k=i;k<i+36;k++)low=Math.min(low,p.getY(k));
  // Collect the four bottom corners, including repeated face vertices.
  const seen=new Set();
  for(let k=i;k<i+36;k++)if(p.getY(k)===low){
   const x=p.getX(k),z=p.getZ(k),key=x+','+z;
   if(seen.has(key))continue;
   const y=yAt(x,z);if(y===null)return;
   seen.add(key);grade=Math.min(grade,y);
  }
  if(seen.size!==4||Math.abs(grade-low)>.4)return;
  moves.push(grade-.004-low);
 }
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+moves[Math.floor(i/stride)]);
 p.needsUpdate=true;
 g.computeBoundingBox();g.computeBoundingSphere();
 mesh.userData.asientos=moves;
}
