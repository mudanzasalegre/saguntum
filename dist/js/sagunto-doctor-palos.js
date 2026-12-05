// Orthophoto-traced envelopes, EPSG:25830. Eaves are representative absolute
// levels from ICV MDT + normalized building surface (2015), not floor counts.
const joinA=[732944.38,4395940],joinB=[732954.38,4395927.5];
export const doctorPalosParts=[
 {id:'esquina-oeste',top:60.78,roof:'#aa8969',
  ring:[[732931.5,4395929.88],joinA,joinB,[732944,4395921]],skip:1},
 {id:'cubierta-central',top:66.55,roof:'#ad765e',
  ring:[joinA,[732960.62,4395950.12],[732983.62,4395959.62],[732988.38,4395947.38],joinB],shared:4,sharedBottom:60.78}
];

export function createDoctorPalosEnvelopes({T,projectUtm,heightAt,inside=()=>true}){
 const group=new T.Group();
 group.name='Doctor Palos · dos envolventes fotointerpretadas';
 const parts=doctorPalosParts.map(v=>({...v,
  points:v.ring.map(([e,n])=>projectUtm(e-730000,4395000-n))}));
 if(!parts.every(({points})=>points.every(({x,z})=>inside(x,z))))return group;
 const grounds=parts.map(({points})=>points.map(({x,z})=>heightAt(x,z)));
 if(grounds.some((ys,i)=>ys.some(y=>!Number.isFinite(y)||y>=parts[i].top-.25)))return group;
 const wallMat=new T.MeshStandardMaterial({color:'#b8a99a',roughness:.93});
 const createMesh=(xyz,mat,name)=>{
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);
  mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=true;
  group.add(mesh);
 };
 for(let i=0;i<parts.length;i++){
  const part=parts[i],{points,top,id}=part,flat=points.map(({x,z})=>new T.Vector2(x,z));
  const topPositions=[],wallPositions=[];
  const xyz=(index,y)=>[points[index].x,y,points[index].z];
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(flat,[])){
   const A=flat[a],B=flat[b],C=flat[c],normalY=(B.y-A.y)*(C.x-A.x)-(B.x-A.x)*(C.y-A.y);
   topPositions.push(...xyz(a,top),...xyz(normalY>0?b:c,top),...xyz(normalY>0?c:b,top));
  }
  const ccw=T.ShapeUtils.area(flat)>0;
  for(let a=0;a<points.length;a++){
   if(a===part.skip)continue;
   const b=(a+1)%points.length,same=a===part.shared;
   const lowA=xyz(a,same?part.sharedBottom:grounds[i][a]-.15);
   const lowB=xyz(b,same?part.sharedBottom:grounds[i][b]-.15);
   const hiA=xyz(a,top),hiB=xyz(b,top);
   wallPositions.push(...(ccw?[lowA,hiA,lowB,hiA,hiB,lowB]:[lowA,lowB,hiA,hiA,lowB,hiB]).flat());
  }
  createMesh(topPositions,new T.MeshStandardMaterial({color:part.roof,roughness:.95}),'Doctor Palos · '+id+' · cubierta');
  createMesh(wallPositions,wallMat,'Doctor Palos · '+id+' · muros sin alzado documentado');
 }
 return group;
}
