// Views for the offline inspection of the same geometry used by the Atlas.
export function createInspectionCameras({visit,THREE}){
 const result=[];
 for(const id of ['puerta-san-fernando','torre-moneda']){
  const f=visit.focuses[id];
  for(const close of [false,true]){
   const target=close?f.closeTarget:f.target;
   const eye=target.clone().add(new THREE.Vector3(...(close?f.closeOffset:f.offset)));
   result.push({name:id+(close?'-detalle':'-conjunto'),target:target.toArray(),position:eye.toArray(),fov:f.fov,resolution:[720,480]});
  }
 }
 return result;
}
