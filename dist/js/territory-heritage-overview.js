import {llorenteP3Silhouette} from './puerto-llorente-block-p3.js';
import * as THREE from 'three';
import {hornoOverview} from './horno-overview.js';
import {pantalanComponents} from './pantalan-overview.js';
import {almenaraOverview} from './territory-almenara-overview.js';
import {atlasProject,registerFrame} from './territory-heritage-catalog.js';
import {maskRing} from './territory-heritage-models.js';
import {addCoreSilhouettes} from './territory-heritage-silhouettes.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Archive geometry uses this registered anchor (glorieta-layout.anchors.romeu).
// Only the distant statue/shaft is represented, never the park or nearby homes.
const ROMEU=[-.27851761,39.6806614];
function romeuOverview(place,project,heightAt){
 const frame=registerFrame(place,project),origin=atlasProject(...ROMEU),q=frame.world(origin.x,origin.z);
 const foot=heightAt(q.x,q.z)+.14,rot=-17*Math.PI/180,c=Math.cos(rot),s=Math.sin(rot);
 const parts=[];
 const stone=new THREE.Color(0xc0ad8e),dark=new THREE.Color(0xa6a59b),bronze=new THREE.Color(0x656e65);
 function add(geometry,color,p=[0,0,0],rotation=null){
  if(rotation)geometry.applyQuaternion(rotation);
  geometry.translate(...p);
  const g=geometry.index?geometry.toNonIndexed():geometry;
  g.deleteAttribute('uv');
  const pos=g.getAttribute('position'),rgb=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),w=frame.world(origin.x+c*x+s*z,origin.z-s*x+c*z);
   pos.setXYZ(i,w.x,foot+pos.getY(i),w.z);color.toArray(rgb,i*3);
  }
  g.setAttribute('color',new THREE.BufferAttribute(rgb,3));g.computeVertexNormals();
  parts.push(g);if(geometry!==g)geometry.dispose();
 }
 const box=(w,h,d,x,y,z,color=stone)=>add(new THREE.BoxGeometry(w,h,d),color,[x,y,z]);
 const ball=(x,y,z,a,b,d)=>{const g=new THREE.SphereGeometry(1,6,4);g.scale(a,b,d);add(g,bronze,[x,y,z]);};
 const bar=(a,b,r0,r1)=>{
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);
  const rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
  add(new THREE.CylinderGeometry(r1,r0,v.length(),4,1,true),bronze,A.lerp(B,.5).toArray(),rotation);
 };
 box(3.75,.54,2.65,0,.27,0,dark);
 const shaft=new THREE.BoxGeometry(1,1,1),p=shaft.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const upper=p.getY(i)>0;
  p.setXYZ(i,p.getX(i)*(upper?1.52:3.02),upper?6.46:.54,p.getZ(i)*(upper?1.06:1.64)-.25);
 }
 add(shaft,stone);
 box(1.16,1.83,.76,0,1.455,.72);
 // The standing figure is downsampled from the existing documented model.
 bar([-.13,2.42,.73],[-.13,3.55,.73],.14,.20);
 bar([.20,2.42,.91],[.11,3.53,.81],.11,.16);
 bar([0,3.44,.72],[-.05,4.27,.68],.32,.22);
 ball(-.05,4.46,.75,.115,.141,.116);
 // Crown figure and lifted gesture, not a featureless upper slab.
 ball(0,7.01,-.25,.25,.49,.16);
 ball(.02,7.54,-.23,.117,.157,.122);
 bar([-.18,7.26,-.24],[-.49,7.73,-.26],.092,.068);
 bar([-.49,7.73,-.26],[-.10,7.58,-.30],.066,.045);
 bar([.18,7.27,-.25],[.25,6.88,-.28],.087,.055);
 const geometry=mergeGeometries(parts);for(const g of parts)g.dispose();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88}));
 mesh.userData.visualClaimIds=[];mesh.userData.claims=[];
 return mesh;
}


// Small distant silhouettes use the same mapped walls, furnace section and
// jetty stationing as the visit. Ordinary urban buildings use their cadastral LOD.
export function overviewModels({places,records,area,project,heightAt}){
 const groups=new Map();
 function material(color){return new THREE.MeshStandardMaterial({color,roughness:.88});}
 function boxes(items,color){
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material(color),items.length);
  const transform=new THREE.Object3D();
  for(const [i,p] of items.entries()){
   transform.position.set(p.x,p.y,p.z);transform.rotation.set(0,p.yaw||0,0);transform.scale.set(p.w,p.h,p.d);
   transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);
  }
  mesh.computeBoundingSphere();return mesh;
 }
 function footprints(boxes){
  return boxes.map(p=>{
   const c=Math.cos(p.yaw||0),s=Math.sin(p.yaw||0);
   return maskRing([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>({
    x:p.x+c*u*p.w/2+s*v*p.d/2,z:p.z-s*u*p.w/2+c*v*p.d/2
   })));
  });
 }
 const wall=[];
 function follow(coordinates,height,width,source=null){
  for(let i=1;i<coordinates.length;i++){
   const a=project(...coordinates[i-1]),b=project(...coordinates[i]);
   const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
   if(length<.1)continue;
   const n=Math.ceil(length/10);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,x=a.x+t*dx,z=a.z+t*dz;
    wall.push({x,z,y:heightAt(x,z)+height*.45,w:length/n+.12,d:width,h:height*1.1,yaw:-Math.atan2(dz,dx),source,ends:[coordinates[i-1],coordinates[i]]});
   }
  }
 }
 const castle=places.find(p=>p.id==='castle');
 if(castle){
  follow(area.castlePolygon,5,2.45);
  for(const w of area.castleWalls){
   // The mapped exterior face of the theatre (not a castle rampart) is
   // replaced by the theatre itself, including its open west portal.
   if(String(w.id)==='1199467403')continue;
   follow(w.coordinates,Number(w.height)||2.1,1.6,String(w.id));
  }
  const gate=almenaraOverview({wall,frame:registerFrame(castle,project),atlasProject,heightAt});
  const castleOverview=gate?new THREE.Group():boxes(wall,0xc2a981);
  if(gate){
   castleOverview.add(boxes(gate.remaining,0xc2a981),gate.front);
   // Only the mapped duplicate of this exact chamber, not a second building.
   castleOverview.userData.legacyVisualClaimIds=gate.visualIds;
  }
  // The reserve used these rings for extents and navigation before Almenara
  // was drawn. Keep them intact, even where an opaque proxy is clipped.
  castleOverview.userData.claims=footprints(wall);
  groups.set('castle',castleOverview);
 }
 const place=places.find(p=>p.id==='horno');
 if(place)groups.set('horno',hornoOverview({place,heightAt,maskRing,frame:registerFrame(place,project)}));
 const pier=places.some(p=>p.id==='pantalan-paseo')&&records['pantalan-maritimo']?.survey;
 if(pier?.axis){
  const p=places.find(p=>p.id==='pantalan-paseo'),frame=registerFrame(p,project);
  const a=atlasProject(...pier.axis.origin),[ux,uz]=pier.axis.unit;
  const decks=[];
  function deck(start,end,offset,width,level,thickness){
   const mid=(start+end)/2,point=frame.world(a.x+ux*mid-uz*offset,a.z+uz*mid+ux*offset);
   const direction=frame.world(a.x+ux*(mid+1)-uz*offset,a.z+uz*(mid+1)+ux*offset);
   decks.push({x:point.x,z:point.z,y:level-thickness/2,w:end-start,h:thickness,d:width,yaw:-Math.atan2(direction.z-point.z,direction.x-point.x)});
  }
  for(let start=-125;start<467.29;start+=12){
   const end=Math.min(467.29,start+12),mid=(start+end)/2;
   const level=mid< -30?1.8+(mid+125)*3.8/95:mid<367.29?5.6:5.6+(mid-367.29)*3.2/100;
   deck(start,end,mid< -25?-1.5:-6,mid< -25?5.7:15.35,level,1.25);
  }
  deck(1320,1592,1.4,20,5.78,1.5);
  const group=new THREE.Group(),deckMesh=boxes(decks,0xa59789);
  deckMesh.name='Tableros existentes · reserva';group.add(deckMesh,...pantalanComponents({pier,paseo:records['pantalan-paseo'],a,frame,atlasProject}));
  // Keep the legacy navigation/extents over exactly the former rings;
  // the new pillars and roofs are a visual layer, not a broader exclusion.
  const legacy=pier.preservedSupports.map(support=>{
   const q=project(...support.coordinate);
   return {x:q.x,z:q.z,y:2.1,w:3,h:4.5,d:5.7};
  });
  group.userData.claims=footprints([...decks,...legacy]);
  groups.set('pantalan',group);
 }
 addCoreSilhouettes(groups,{THREE,atlasProject,registerFrame,maskRing,places,records,area,project,heightAt});
 const barrio=places.find(p=>p.id==='barrio-obrero');
 if(!groups.has('barrio-obrero')){const proxy=llorenteP3Silhouette(THREE,records['barrio-obrero'],barrio,project,heightAt);if(proxy)groups.set('barrio-obrero',proxy);}
 const glorieta=places.find(p=>p.id==='glorieta');
 if(glorieta)groups.set('glorieta',romeuOverview(glorieta,project,heightAt));
 return groups;
}
