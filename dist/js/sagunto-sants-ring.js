// Orthophoto-derived, display-only annulus at Sants de la Pedra / Sant Cristòfol.
// ETRS89 / UTM 30N converted to offsets in the shared Sagunto metric grid.
// Keep the original route axes and bridge deck; do not pave the central island.
export const SANTS_RING=Object.freeze({
 x:2863.7,z:-999.6,innerX:8.5,innerZ:7.9,outerX:14.5,outerZ:13.9
});
const ids=new Set(['1291000557','1291000558','22922664','1167134221','1167134222','1167134225','1167134226']);
const approaches=new Set(['22922668','1167134223','1167134224','1167134227','1291000571','1291000572','87555753','162952050','974109157','708132048']);
const osm=road=>String(road?.osmId??road?.id??'').replace(/^way\//,'').split(':')[0];
export const replacesSantsRing=road=>ids.has(osm(road));
export const santsApproachAsphalt=road=>approaches.has(osm(road));

export function createSantsRing({T,projectUtm,heightAt,gradeAt}){
 const group=new T.Group();
 group.name='Sants de la Pedra · anillo de calzada';
 const {x,z,innerX,innerZ,outerX,outerZ}=SANTS_RING;
 const count=96,rows=8,points=[],positions=[],indices=[];
 for(let i=0;i<count;i++){
  const angle=i*2*Math.PI/count,c=Math.cos(angle),s=Math.sin(angle);
  for(let j=0;j<=rows;j++){
   const t=j/rows;
   const p=projectUtm(x+(innerX+(outerX-innerX)*t)*c,z+(innerZ+(outerZ-innerZ)*t)*s);
   const ground=heightAt(p.x,p.z),bed=gradeAt(p.x,p.z);
   if(!Number.isFinite(ground)||!Number.isFinite(bed))return group;
   points.push([p.x,Math.max(ground+.075,bed+.122),p.z]);
  }
 }
 for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
  const a=i*(rows+1)+j,b=((i+1)%count)*(rows+1)+j;
  indices.push(a,b,b+1,a,b+1,a+1);
 }
 for(const p of points)positions.push(...p);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const material=new T.MeshStandardMaterial({color:'#827f76',side:T.DoubleSide,roughness:.99,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(geo,material);mesh.name=group.name;mesh.receiveShadow=true;
 group.add(mesh);
 // The SW mapped road ends just short of this visual annulus. Close only
 // the confirmed paved mouth between way 22922668 and the annulus. Keep
 // the existing 5.8 m render width. This is not a new navigation segment.
 const [mx,mz]=[2855.98,-987.24],dx=.556,dz=-.831,edge=2.9,mouth=[];
 for(let i=0;i<=7;i++){
  const t=-1+3.3*i/7;
  for(const u of [-edge,edge]){
   const p=projectUtm(mx+t*dx-u*dz,mz+t*dz+u*dx);
   const ground=heightAt(p.x,p.z),bed=gradeAt(p.x,p.z);
   if(!Number.isFinite(ground)||!Number.isFinite(bed))return group;
   mouth.push(p.x,Math.max(ground+.077,bed+.124),p.z);
  }
 }
 const apronGeo=new T.BufferGeometry(),apronIndex=[];
 apronGeo.setAttribute('position',new T.Float32BufferAttribute(mouth,3));
 for(let i=0;i<7;i++){const j=2*i;apronIndex.push(j,j+2,j+3,j,j+3,j+1);}
 apronGeo.setIndex(apronIndex);apronGeo.computeVertexNormals();
 const apron=new T.Mesh(apronGeo,material);apron.name='Sants de la Pedra · empalme sudoeste';apron.receiveShadow=true;
 group.add(apron);
 group.userData={visualOnly:true,source:'ICV RGB 2025, Catastro/OSM context',triangles:indices.length/3,apronTriangles:apronIndex.length/3,unpavedIsland:true};
 return group;
}
