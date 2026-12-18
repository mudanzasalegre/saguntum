import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {renderStopPhotoCollection,renderStopCompanion} from '../dist/js/castle-panel.js';

const assets=new URL('../dist/',import.meta.url);
const guide=JSON.parse(readFileSync(new URL('assets/data/pantalan-paseo-visit.json',assets),'utf8'));
const focused={conjunto:['2025','1985'],cinta:['1977','1985','1989']};
for(const [id,years] of Object.entries(focused)){
 const stop=guide.stops.find(q=>q.id==='pantalan-paseo-'+id);
 assert.equal(stop.gallery.variant,'phototheque-v1');
 assert.equal(stop.gallery.photos.length,years.length);
 for(const [i,p] of stop.gallery.photos.entries()){
  assert.ok(p.src.endsWith('-'+years[i]+'.webp'));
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
 assert.equal((sim.match(/<img loading="lazy"/g)||[]).length,years.length);
 assert.ok(sim.includes('Fotografía de archivo'));
 assert.equal(sim.includes('Vistas documentales'),id==='conjunto');
}
assert.equal(guide.stops.find(q=>q.id==='pantalan-paseo-cinta').mode,'historical');
console.log('Cuatro recortes ICV atribuidos, dos épocas diferenciadas y cinco instancias de imagen en las dos paradas.');
