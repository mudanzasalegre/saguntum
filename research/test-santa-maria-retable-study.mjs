import {readFile} from 'node:fs/promises';
import {strict as assert} from 'node:assert';
import {Box3, Raycaster, Vector3} from '../dist/assets/vendor/three.module.js';
import {buildSantsDeLaPedra} from '../dist/assets/visitas/santa-maria/modelos/sants-de-la-pedra.js';
import {renderStopPhotoCollection} from '../dist/js/castle-panel.js';

const {root,retable,bowl,foot,lower,upper,crest,urn}=buildSantsDeLaPedra();
root.updateMatrixWorld(true);
assert.equal(root.userData.georeferenced,false);
assert.equal(root.userData.measured,false);
assert.equal(root.userData.navigable,false);
assert.deepEqual([lower.length,upper.length],[4,4]);
assert(lower.every(x=>x.name.includes('inferior'))&&upper.every(x=>x.name.includes('superior')));
assert(crest.name.includes('no heráldica copiada')&&urn.name.includes('sin representar contenidos'));
for(const [columns,[low,high]] of [[lower,[.85,3.055]],[upper,[3.55,5.047]]]){
 for(const c of columns){const {min,max}=new Box3().setFromObject(c);assert(min.y>=low&&max.y<=high);}
}
const bounds=new Box3().setFromObject(root);
assert(bounds.min.y<-.17&&bounds.max.y<5.875&&bounds.min.x>-2.50&&bounds.max.x<2.50);
let triangles=0,meshes=0;
root.traverse(m=>{if(!m.isMesh)return;meshes++;const p=m.geometry.getAttribute('position');assert(p.array.every(Number.isFinite));triangles+=(m.geometry.index?.count??p.count)/3*(m.isInstancedMesh?m.count:1);if(m.isInstancedMesh)assert(m.instanceMatrix.array.every(Number.isFinite));});
assert(triangles<58000&&meshes<330, JSON.stringify({triangles,meshes}));
const look=(o,d,objects)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObjects(objects,true)[0]?.object.name;
assert.equal(look([0,2.1,3],[0,0,-1],[retable]),'Género visible del fondo; no un lienzo reproducido');
assert.equal(look([0,1.25,3],[0,0,-1],[retable]),'Vidrio apagado: sin representar el contenido');
assert.equal(look([0,4.355,3],[0,0,-1],[retable]),'Campo del lienzo, sin rehacer la pintura');
assert.equal(look([0,4,1.00],[0,1,0],[bowl]),'Bóveda de cañón · fragmento');
assert.notEqual(look([.13,.7,.13],[0,-1,0],[foot]),look([.13,.7,.38],[0,-1,0],[foot]));
const j=JSON.parse(await readFile(new URL('../dist/assets/data/santa-maria-visit.json',import.meta.url)));
const stop=j.stops.find(s=>s.id==='santa-maria-capillas');
assert.equal(j.stops.length,16);
// The stop now looks at the two documented ribs beside the north portal.
// The independently presented retable remains unregistered.
assert.deepEqual(stop.modelLocal,{x:16.1,z:5.7});
assert(stop.modelLocal.z>2.65&&stop.modelLocal.z<8.8);
assert.equal(stop.interiorView,true);
const html=renderStopPhotoCollection(stop.gallery);
assert(html.includes('Ver el retablo de los Santos de la Piedra en 3D'));
assert(html.includes('sants-de-la-pedra-frontal.webp')&&html.includes('capilla-lateral.webp'));
assert.equal(renderStopPhotoCollection({constructiveStudy:'javascript:alert(1)'}),'');
assert.equal(renderStopPhotoCollection({constructiveStudy:'https://example.com/sants-de-la-pedra.html'}),'');
console.log(JSON.stringify({meshes,triangles,lower:lower.length,upper:upper.length,stops:j.stops.length,rays:6,scope:'local study, no navigable location, size or real floor grade'},null,2));
