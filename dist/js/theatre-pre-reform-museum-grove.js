import * as T from '../assets/vendor/three.core.js';

// Three representative crowns for the same wooded pocket visible in the
// ICV Interministerial and Nacional flights and Arquitectura 263 (p. 29).
// These are not individual identifications or a vegetation inventory.
export const LEGACY_MUSEUM_GROVE=Object.freeze({
 positions:Object.freeze([[-20.9,-25.1,2.77,4.35],[-26.65,-19.05,3.07,5.08],[-31.15,-12.97,2.68,4.41]].map(Object.freeze)),
 sources:Object.freeze(['ICV vuelo Interministerial 1977','ICV vuelo Nacional 1985','Arquitectura 263, p. 29 (1986)']),
 treeCountDocumented:false,speciesDocumented:false,physicalAccess:false
});
export function createLegacyMuseumGrove(sheet,sampleWorld){
 const g=new T.Group();g.name='Antes de 1990 · arbolado junto al Museo';
 const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),m=new T.Matrix4(),e=new T.Euler();
 const rows=LEGACY_MUSEUM_GROVE.positions.flatMap(([x,z,r,h],index)=>{
  const w=sheet.localToWorld(new T.Vector3(x,0,z)),base=sampleWorld(w.x,w.z);
  if(!Number.isFinite(base))return [];
  const y=sheet.worldToLocal(new T.Vector3(w.x,base,w.z)).y;
  return [{x,z,r,h,y,index}];
 });
 if(!rows.length)return g;
 const lobes=[[0,0,.68,.66,.29],[.38,.16,.66,.48,.21],[-.40,-.11,.61,.54,.24],[.14,-.38,.70,.48,.23],[-.12,.39,.66,.47,.25],[.03,.07,.83,.43,.18]];
 const canopy=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:'#89966a',roughness:1}),rows.length*lobes.length);
 const stems=new T.InstancedMesh(new T.CylinderGeometry(.065,.107,1,6),new T.MeshStandardMaterial({color:'#655a47',roughness:1}),rows.length);
 const colour=new T.Color();let k=0;
 for(const [slot,{x,z,r,h,y,index}] of rows.entries()){
  p.set(x,y+.265*h,z);s.set(.92+index*.17,h*.55,.92+index*.17);e.set(.04*(index-1),0,-.045*index);q.setFromEuler(e);
  stems.setMatrixAt(slot,m.compose(p,q,s));
  for(const [j,[dx,dz,dy,span,depth]]of lobes.entries()){
   p.set(x+dx*r,y+h*dy,z+dz*r);s.set(r*span,h*depth,r*span*(.88+.12*Math.sin(index+j)));
   e.set(.05*Math.cos(j),index*.71+j*.82,.09*Math.sin(j+index));q.setFromEuler(e);
   canopy.setMatrixAt(k,m.compose(p,q,s));colour.setRGB(.79+.16*Math.sin(.53+j*.88+index),.82+.14*Math.sin(.8+j*.8+index),.72+.17*Math.sin(.3+j*.75+index));
   canopy.setColorAt(k++,colour);
  }
 }
 for(const mesh of [canopy,stems]){mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();mesh.geometry.addEventListener('dispose',()=>mesh.dispose());g.add(mesh);}
 canopy.name='Tres copas interpretativas · ninguna especie identificada';
 stems.name='Troncos interpretativos · apoyo en la representación del terreno';
 g.userData={historicalEra:'before-1990',historicalGrove:LEGACY_MUSEUM_GROVE,positions:rows.map(({x,y,z})=>[x,y,z]),visualOnly:true};
 return g;
}
