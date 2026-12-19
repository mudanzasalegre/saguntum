import * as THREE from 'three';
import {hornoOverview} from './horno-overview.js';
import {pantalanComponents} from './pantalan-overview.js';
import {almenaraOverview} from './territory-almenara-overview.js';
import {atlasProject,registerFrame} from './territory-heritage-catalog.js';
import {maskRing} from './territory-heritage-models.js';
import {addCoreSilhouettes} from './territory-heritage-silhouettes.js';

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
  deckMesh.name='Tableros existentes · reserva';group.add(deckMesh,...pantalanComponents({pier,a,frame,atlasProject}));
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
 return groups;
}
