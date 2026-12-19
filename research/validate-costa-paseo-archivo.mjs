import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {renderStopPhotoCollection,renderStopCompanion} from '../dist/js/castle-panel.js';

const assets=new URL('../dist/',import.meta.url);
const guide=JSON.parse(readFileSync(new URL('assets/data/pantalan-paseo-visit.json',assets),'utf8'));
const focused={conjunto:['2025','1985'],cinta:['1977','1985','1989']};
for(const [id,years] of Object.entries(focused)){
 const stop=guide.stops.find(q=>q.id==='pantalan-paseo-'+id);
 assert.equal(stop.gallery.variant,'phototheque-v1');
 const {photos}=stop.gallery;
 const ortos=photos.filter(p=>p.kind==='archive'||p.kind==='documentary');
 const esquemas=photos.filter(p=>p.kind==='diagram');
 const base='./assets/visitas/pantalan-paseo/fotos/';
 assert.deepEqual(ortos.map(p=>[p.src,p.kind]),years.map(y=>[base+'pantalan-paseo-icv-'+y+'.webp',y==='2025'?'documentary':'archive']));
 assert.deepEqual(esquemas.map(p=>[p.src,p.author]),id==='cinta'?[[base+'cinta-apoyo-tierra.webp','Saguntum']]:[]);
 assert.equal(photos.length,ortos.length+esquemas.length);
 for(const p of esquemas){
  const bytes=readFileSync(new URL(p.src,assets));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
 }
 for(const p of ortos){
  assert.ok(p.alt.length>35&&p.author==='Institut Cartogràfic Valencià'&&p.license==='Creative Commons Attribution');
  assert.match(p.licenseUrl,/https?:\/\/www\.opendefinition\.org\/licenses\/cc-by/);
  const bytes=readFileSync(new URL(p.src,assets));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length<200000);
  assert.equal(p.width,1440);assert.equal(p.height,384);
 }
 const atlas=renderStopCompanion(stop,'pantalan-paseo'),sim=renderStopPhotoCollection(stop.gallery);
 assert.equal(sim,atlas);
 assert.equal((sim.match(/<img loading="lazy"/g)||[]).length,photos.length);
 assert.equal(sim.includes('<h3>Esquemas</h3>'),id==='cinta');
 assert.ok(sim.includes('Fotografía de archivo'));
 assert.equal(sim.includes('Vistas documentales'),id==='conjunto');
}
assert.equal(guide.stops.find(q=>q.id==='pantalan-paseo-cinta').mode,'historical');
console.log('Cuatro recortes ICV distintos, cinco apariciones y un esquema propio; seis instancias en dos paradas.');
