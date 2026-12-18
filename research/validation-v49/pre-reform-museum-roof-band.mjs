import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {createPreReformTheatreMuseum,PRE_REFORM_MUSEUM,LEGACY_MUSEUM_ROOF_BAND} from '../../dist/js/theatre-pre-reform-museum.js';

// The original upper surface from the retained roof ring and patio hole.
const {roof,court,approximateRoof:hi}=PRE_REFORM_MUSEUM;
const outline=(path,points)=>{path.moveTo(points[0][0],-points[0][1]);for(const [x,z] of points.slice(1))path.lineTo(x,-z);path.closePath();return path;};
const shape=outline(new T.Shape(),roof);shape.holes.push(outline(new T.Path(),court));
const original=new T.ShapeGeometry(shape);original.rotateX(-Math.PI/2);original.translate(0,hi,0);
const before=new T.Mesh(original,new T.MeshStandardMaterial({side:T.DoubleSide}));
const museum=createPreReformTheatreMuseum();museum.updateMatrixWorld(true);
const after=museum.children.find(x=>x.name.startsWith('Cubierta plana alrededor del patio'));
assert(after?.material.vertexColors);
const a=roof[0].map((x,i)=>T.MathUtils.lerp(x,roof[1][i],LEGACY_MUSEUM_ROOF_BAND.from));
const b=roof[3].map((x,i)=>T.MathUtils.lerp(x,roof[2][i],LEGACY_MUSEUM_ROOF_BAND.to));
const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
const norm=after.geometry.attributes.normal,pos=after.geometry.attributes.position,uv=after.geometry.attributes.uv,color=after.geometry.attributes.color;
const sourceArea=(g)=>{const p=g.attributes.position,I=g.index,pt=i=>new T.Vector3().fromBufferAttribute(p,I?I.getX(i):i);let s=0;for(let i=0;i<(I?.count??p.count);i+=3){const a=pt(i);s+=pt(i+1).sub(a).cross(pt(i+2).sub(a)).length()/2;}return s;};
assert(Math.abs(sourceArea(after.geometry)-sourceArea(original))<.0002,'The same positions and outline define the roof; no area is added or removed');
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i)-roof[0][0],z=pos.getZ(i)-roof[0][1],rx=roof[1][0]-roof[0][0],rz=roof[1][1]-roof[0][1],r=Math.hypot(rx,rz);
 assert(Math.abs(pos.getY(i)-hi)<.00001&&norm.getY(i)>.99999);
 assert(Math.abs(uv.getX(i)-(x*rx+z*rz)/r/5.44)<.00001&&Math.abs(uv.getY(i)-(-x*rz+z*rx)/r/5.44)<.00001);
}
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let floor=0,empty=0,stripe=0;
const test=(x,z)=>{ray.set(new T.Vector3(x,hi+1,z),down);const p=ray.intersectObject(before)[0],q=ray.intersectObject(after)[0];assert.equal(Boolean(p),Boolean(q));if(!p)empty++;else{floor++;assert(Math.abs(p.point.y-q.point.y)<.00001);}return q;};
for(let z=-49.07;z< -29;z+=.36)for(let x=-37.07;x< -5;x+=.36)test(x,z);
for(let j=1;j<=20;j++)for(const d of [-.65,-.08,0,.08,.65]){
 const u=j/21,x=a[0]+u*dx+d*dz/l,z=a[1]+u*dz-d*dx/l,h=test(x,z);
 assert(h,'There is no gap or hole at the band');
 assert(Math.abs(color.getX(h.face.a)-(Math.abs(d)<.15?LEGACY_MUSEUM_ROOF_BAND.shade:1))<.00001);
 stripe++;
}
assert(!test(-25.8,-36.15),'The patio remains open');
console.log(JSON.stringify({floor,empty,stripe,originalAreaM2:+sourceArea(original).toFixed(4),roofTrianglesBefore:original.index.count/3,roofTrianglesAfter:pos.count/3,noDisplacement:true,patioOpen:true,extraMeshes:0,extraTextures:0}));
