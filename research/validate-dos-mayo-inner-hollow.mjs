import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('../dist/assets/vendor/three.module.js');
const {project}=await import('../dist/js/territory-coordinates.js');
const {atlasProject}=await import('../dist/js/territory-heritage-catalog.js');
const {buildDosMayoGravel}=await import('../dist/js/castle-dos-mayo-recorrido.js');
const {refineFosoTerrain}=await import('../dist/js/castle-ciudadela-foso-refine.js');
const {createDosMayoInnerHollow}=await import('../dist/js/castle-dos-mayo-inner-hollow.js');

for(const [name,projection] of [['Atlas',atlasProject],['Simulador',project]]){
 const p=createDosMayoInnerHollow(projection),d=p.detail;
 const mx=(d.minX+d.maxX)/2,mz=(d.minZ+d.maxZ)/2;
 const zAt=(x,z)=>161.48+.06*(x-mx)-.018*(z-mz);
 const source=new THREE.BufferGeometry(),pos=[],uv=[],ix=[],n=12,cell=2;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const x=mx+(i-n/2)*cell,z=mz+(j-n/2)*cell;
  pos.push(x,zAt(x,z),z);uv.push(i/n,j/n);
  if(i<n&&j<n){const k=j*(n+1)+i;ix.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);}
 }
 source.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 source.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 source.setIndex(ix);source.computeVertexNormals();
 const after=refineFosoTerrain(source,zAt,p);
 assert(after(mx,mz)<zAt(mx,mz)-.50,`${name} debe bajar el centro`);
 assert(after(mx,mz)>zAt(mx,mz)-.87,`${name} respeta la profundidad máxima`);
 assert(source.index.count<7200,`${name} no puede reticular las superficies lejanas`);
 let outer=0;
 for(let x=mx-8;x<=mx+8;x+=.29)for(let z=mz-8;z<=mz+8;z+=.29){
  const old=zAt(x,z),now=after(x,z);
  assert(now<=old+.002&&now>=old-.862,`${name} rebaje sin elevar el suelo`);
  if(x<=d.minX||x>=d.maxX||z<=d.minZ||z>=d.maxZ){outer++;assert.equal(now,old);}
 }
 const pathAt=heightAt=>{
  const parts=[];
  const qa=buildDosMayoGravel({batch:{raw:(key,coords,tone)=>parts.push([key,coords,tone])},keyFor:(...q)=>q.join('|'),project:projection,heightAt});
  return {parts,qa};
 };
 const route0=pathAt(zAt),route1=pathAt(after);
 assert.deepEqual(route0.qa,route1.qa,`${name} no modifica segmentos, firme ni salida de la grava`);
 assert.deepEqual(route0.parts,route1.parts,`${name} conserva las caras del firme y de sus bordes`);
 let roadVertices=0,minSeparation=Infinity;
 for(const [,coords] of route1.parts)for(let i=0;i<coords.length;i+=3){
  roadVertices++;
  const x=coords[i],z=coords[i+2];
  minSeparation=Math.min(minSeparation,Math.hypot(Math.max(d.minX-x,x-d.maxX,0),Math.max(d.minZ-z,z-d.maxZ,0)));
 }
 assert(minSeparation>3,`${name} no rebaja terreno bajo el recorrido`);
 console.log(`${name}: ${outer} puntos externos idénticos; ${roadVertices} vértices del firme y bordes idénticos a ≥${minSeparation.toFixed(2)} m de la caja; ${source.index.count/3} caras en el ensayo`);
}
