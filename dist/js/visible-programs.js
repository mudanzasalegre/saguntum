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

// The clipping window and the museum displays become visible at different
// points on the flight. Compile for the destination while it is still distant.
export function queueDestination(renderer,scene,camera,move){
 if(!move?.duration||!renderer.isWebGLRenderer||!renderer.extensions.has('KHR_parallel_shader_compile'))return;
 const arrival=camera.clone(false);
 arrival.position.copy(move.toPos);arrival.lookAt(move.toTarget);
 arrival.fov=move.toFov;arrival.updateProjectionMatrix();
 queueVisiblePrograms(renderer,scene,arrival);
}

// Upload finished maps in the gaps between CPU-heavy stages. Otherwise the
// first draw waits for every texture conversion, mipmap and shader in turn.
// Reuse the renderer's own texture cache and the ordinary disposal lifecycle.
export function primeRegionTextures(renderer,roots){
 if(!renderer.isWebGLRenderer||renderer.atlasProfile?.safe||renderer.atlasPhone)return 0;
 const textures=new Set();
 const collect=object=>{
  const m=object.material;
  if(!object.isMesh||!m?.visible)return;
  for(const map of [m.map,m.bumpMap,m.normalMap,m.roughnessMap]){
   if(map?.image?.width&&map.version&&!map.isRenderTargetTexture&&!map.isVideoTexture)textures.add(map);
  }
 };
 for(const root of roots)for(const child of root.children)child.traverseVisible(collect);
 for(const map of textures)renderer.initTexture(map);
 if(textures.size)renderer.getContext().flush();
 return textures.size;
}
