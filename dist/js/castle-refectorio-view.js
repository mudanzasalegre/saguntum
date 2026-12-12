// Keeps both renderers aligned to the actual position of the same modelled incision.
export const REFECTORIO_STOP='puerta-san-fernando';
export function refectorioMark(root){
 let mark=null;
 root?.traverseVisible(obj=>{if(!mark&&obj.isMesh&&obj.userData.component==='refectorio-gliptograma')mark=obj;});
 return mark;
}
export function refectorioMarkView(T,mark,aspect=1){
 const geo=mark?.geometry,verts=geo?.getAttribute('position');
 if(!verts||verts.count<3)return null;
 mark.updateWorldMatrix(true,false);if(!geo.boundingBox)geo.computeBoundingBox();
 if(geo.boundingBox.isEmpty())return null;
 const target=geo.boundingBox.getCenter(new T.Vector3()).applyMatrix4(mark.matrixWorld);
 const a=new T.Vector3().fromBufferAttribute(verts,0).applyMatrix4(mark.matrixWorld);
 const b=new T.Vector3().fromBufferAttribute(verts,1).applyMatrix4(mark.matrixWorld);
 const c=new T.Vector3().fromBufferAttribute(verts,2).applyMatrix4(mark.matrixWorld);
 const dir=new T.Vector3().crossVectors(b.sub(a),c.sub(a));
 if(dir.lengthSq()<1e-14)return null;
 const eye=target.clone().addScaledVector(dir.normalize(),Math.min(1.05,.62*Math.max(1,.75/Math.max(.35,aspect))));
 eye.y+=.018;
 return {target,eye,fov:39,minDistance:.22};
}
