import * as T from '../assets/vendor/three.core.js';

// HJPD, Sagunto-1 and Sagunto-3, May 1979. Short isolated uprights
// beside the inner edge of the wide tread. Placement, size and
// tilt approximate the photographed arc; these are not survey points.
export const LEGACY_PASSAGE_UPRIGHTS=Object.freeze({
 reference:'HJPD · Sagunto-1 / Sagunto-3 · mayo de 1979',
 radialBand:Object.freeze([15.65,17.03]),
 illustrative:true,
 physicalAccess:false,
 railReconstructed:false,
 marks:Object.freeze([
  [98.6,15.92,.43,-.028],
  [106.8,15.91,.37,.017],
  [115.1,15.98,.49,.038],
  [124.3,15.95,.41,-.016],
  [134.2,15.98,.45,.023]
 ].map(Object.freeze))
});
export function createLegacyPassageUprights(treadY,warp){
 const m=LEGACY_PASSAGE_UPRIGHTS;
 const p=[],c=[],up=new T.Vector3(0,1,0);
 const indexed=new T.CylinderGeometry(.0105,.014,1,6);
 const unit=indexed.toNonIndexed(),v=unit.attributes.position;indexed.dispose();
 const colors=['#736856','#7c705d','#6d6453','#817661','#746a58'].map(t=>new T.Color(t));
 m.marks.forEach(([deg,r,height,lean],i)=>{
  const a=T.MathUtils.degToRad(deg),R=r+warp(a,r),cs=Math.cos(a),sn=Math.sin(a);
  const a0=new T.Vector3(R*cs,treadY-.012,R*sn);
  const a1=new T.Vector3(a0.x-lean*sn,treadY+height,a0.z+lean*cs);
  const dir=a1.clone().sub(a0),length=dir.length(),center=a0.clone().lerp(a1,.5);
  const rotate=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
  for(let j=0;j<v.count;j++){
   const x=new T.Vector3(v.getX(j),v.getY(j)*length,v.getZ(j)).applyQuaternion(rotate).add(center);
   p.push(x.x,x.y,x.z);c.push(colors[i].r,colors[i].g,colors[i].b);
  }
 });
 unit.dispose();
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:.12}));
 mesh.name='Teatro anterior a 1990 · varillas aisladas en el paso curvo';
 mesh.userData={historicalEra:'before-1990',...m};mesh.castShadow=true;mesh.receiveShadow=true;
 return mesh;
}
