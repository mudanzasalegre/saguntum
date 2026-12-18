import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import {renderStopPhotoCollection} from '../dist/js/castle-panel.js';
const json=async name=>JSON.parse(await readFile(new URL('../dist/assets/'+name,import.meta.url)));
const [guide,mobile,places,territory]=await Promise.all([
 json('data/marjal-visit.json'),json('mobile/marjal-moros.json'),json('mobile/places.json'),json('territory/visit-stops.json'),
]);
// All three readers share the same order, coordinates and unchanged text.
const bare=guide.stops.map(({gallery,...stop})=>stop);
assert.deepEqual(bare,mobile.stops);
assert.deepEqual(bare,territory['marjal-moros'].stops);
assert.deepEqual(guide.sources,mobile.sources);
assert.deepEqual(guide.stops.filter(s=>s.gallery).map(s=>s.id),['estany','pasarela','saladar','senillar','panoramica','fotges','era','ceacv']);
assert.equal(places.find(s=>s.id==='marjal-moros').guide,'assets/data/marjal-visit.json');
assert.ok(places.filter(s=>s.guide==='assets/data/marjal-visit.json').length===1);
const selected=guide.stops.find(s=>s.id==='ceacv');
const html=renderStopPhotoCollection(selected.gallery);
assert.match(html,/loading="lazy"/);
assert.match(html,/Institut Cartogràfic Valencià/);
assert.match(html,/El terme de Sagunt/);
assert.match(html,/CC BY/);
assert.match(html,/terme06gausa.pdf#page=12/);
assert.match(html,/Esquemas/);
assert.match(html,/Consultar la fuente del esquema/);
assert.match(html,/alqueria-lectura-planta.webp/);
assert.match(html,/watch\?v=1BOuKNzAPjw&amp;t=345s/);
const diagram=selected.gallery.photos.find(p=>p.kind==='diagram');
assert.equal((await readFile(new URL('../dist/'+diagram.src.slice(2),import.meta.url))).subarray(8,12).toString(),'WEBP');
assert.ok(guide.stops.filter(s=>s.id!=='ceacv').every(s=>!renderStopPhotoCollection(s.gallery).includes('alqueria-lectura-planta.webp')));
const seen=new Set();
for(const stop of guide.stops){
 assert.ok(stop.gallery.archiveLinks.length>=2);
 assert.match(renderStopPhotoCollection(stop.gallery),/loading="lazy"/);
 const [img]=stop.gallery.photos;
 assert.ok(!seen.has(img.src));seen.add(img.src);
 const photo=await readFile(new URL('../dist/'+img.src.slice(2),import.meta.url));
 assert.equal(photo.subarray(8,12).toString(),'WEBP');
}
assert.ok(guide.stops.filter(s=>s.id!=='ceacv').every(s=>!renderStopPhotoCollection(s.gallery).includes('terme06gausa.pdf')));
console.log('Fototeca de Marjal: ocho fotografías locales distintas con crédito y enlaces de campo correspondientes a la parada; guía base y orden intactos.');
