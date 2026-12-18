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
assert.deepEqual(guide.stops.filter(s=>s.gallery).map(s=>s.id),['ceacv']);
assert.equal(places.find(s=>s.id==='marjal-moros').guide,'assets/data/marjal-visit.json');
assert.ok(places.filter(s=>s.guide==='assets/data/marjal-visit.json').length===1);
const selected=guide.stops.find(s=>s.id==='ceacv');
const html=renderStopPhotoCollection(selected.gallery);
assert.match(html,/loading="lazy"/);
assert.match(html,/Institut Cartogràfic Valencià/);
assert.match(html,/El terme de Sagunt/);
assert.match(html,/CC BY/);
assert.match(html,/terme06gausa.pdf#page=12/);
for(const img of selected.gallery.photos){
 const photo=await readFile(new URL('../dist/'+img.src.slice(2),import.meta.url));
 assert.equal(photo.subarray(8,12).toString(),'WEBP');
}
assert.ok(guide.stops.filter(s=>s.id!=='ceacv').every(s=>renderStopPhotoCollection(s.gallery)===''));
console.log('Fototeca de CEACV con crédito y archivo: ocho paradas idénticas y ningún álbum en otro punto.');
