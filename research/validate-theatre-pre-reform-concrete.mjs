import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const root=resolve(process.argv[2]||'.');
const from=path=>import(pathToFileURL(resolve(root,path)).href);
const T=await from('dist/assets/vendor/three.core.js');
const {PRE_REFORM_STAGE,createPreReformTheatreStage,preReformConcreteTexture}=await from('dist/js/theatre-pre-reform.js');
const stage=createPreReformTheatreStage();
stage.updateMatrixWorld(true);
const deck=stage.children.find(m=>m.userData.component==='tablero de hormigón de 1970');
const lip=stage.children.find(m=>m.userData.component==='canto del tablero');
const lower=stage.children.find(m=>m.userData.component==='frente bajo de la escena');
const steps=stage.children.filter(m=>m.userData.component?.startsWith('escalón del tablero '));
assert.equal(steps.length,5);
assert(deck.material.map?.isDataTexture&&lip.material.map?.isDataTexture);
assert.notEqual(lip.material.map,deck.material.map);
assert.equal(lower.material.map,null);
for(const mesh of [deck,lip,...steps]){
 const u=mesh.geometry.attributes.uv,p=mesh.geometry.attributes.position;
 assert.equal(u.count,p.count);
 const ids=mesh.geometry.index?.array||Array.from({length:p.count},(_,i)=>i);
 for(let i=0;i<ids.length;i+=3){
  const [a,b,c]=[ids[i],ids[i+1],ids[i+2]];
  const area=(u.getX(b)-u.getX(a))*(u.getY(c)-u.getY(a))-(u.getX(c)-u.getX(a))*(u.getY(b)-u.getY(a));
  assert(Math.abs(area)>1e-10,"Concrete triangles need nondegenerate UVs");
 }
}
const pixels=preReformConcreteTexture();
assert.deepEqual(pixels.image.data,deck.material.map.image.data);
pixels.dispose();
let checked=0;
for(let z=-17.5;z<=-9.75;z+=.4)for(let x=-18;x<=18;x+=1.2){
 const hits=new T.Raycaster(new T.Vector3(x,10,z),new T.Vector3(0,-1,0)).intersectObject(deck);
 assert(hits.length&&Math.abs(hits[0].point.y-PRE_REFORM_STAGE.deckY)<1e-6);
 checked++;
}
let released=0;
for(const mesh of [deck,lip]){
 mesh.material.map.addEventListener('dispose',()=>released++);
 mesh.material.dispose();
}
assert.equal(released,2);
console.log(`Tablero de 1970: ${checked} puntos de cota, UV de siete mallas y liberación de texturas verificados.`);
