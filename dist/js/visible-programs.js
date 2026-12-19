import {Frustum,Group,Matrix4} from 'three';

// Submit the visible shader variants together on drivers that can link them
// in parallel. The ordinary draw path remains responsible for the first use,
// validation, textures and output. No polling and no extra render target.
export function queueVisiblePrograms(renderer,scene,camera){
 if(!renderer.isWebGLRenderer||!renderer.extensions.has('KHR_parallel_shader_compile'))return 0;
 scene.updateMatrixWorld();
 camera.updateWorldMatrix(true,false);
 const matrix=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const frustum=new Frustum().setFromProjectionMatrix(matrix);
 const batch=new Group();
 scene.traverseVisible(object=>{
  if(!object.isMesh||!object.layers.test(camera.layers)||!object.material||object.material.visible===false)return;
  if(object.frustumCulled&&!frustum.intersectsObject(object))return;
  // Borrow the draw properties for this synchronous compile without moving
  // a mesh out of its parent or counting child lights a second time.
  const draw=object.children.length?Object.assign(Object.create(object),{children:[]}):object;
  batch.children.push(draw);
 });
 if(batch.children.length)renderer.compile(batch,camera,scene);
 return batch.children.length;
}
