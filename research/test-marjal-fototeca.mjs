import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import {renderStopPhotoCollection} from '../dist/js/castle-panel.js';
import {registerThreeTestLoader} from './three-test-loader.mjs';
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
const rehab='https://www.tomasllavador.com/index.php/es/proyectos/arquitectura-y-urbanismo/1/detalle/proyecto/179';
assert.equal(selected.gallery.archiveLinks.filter(({url})=>url===rehab).length,1);
assert.ok(html.includes(rehab));
assert.ok(guide.stops.filter(s=>s.id!=='ceacv').every(s=>!renderStopPhotoCollection(s.gallery).includes(rehab)));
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
const comparison=guide.stops.find(s=>s.id==='fotges').gallery.photos.find(p=>p.src.endsWith('fotges-cubeta-ortofotos.webp'));
assert.ok(comparison?.alt.includes('2018, 2021, 2024 y 2025'));
assert.match(comparison.author,/IGN\/SCNE.*Cartogràfic Valencià.*OpenStreetMap/);
assert.match(comparison.caption,/no la orilla/);
assert.equal((await readFile(new URL('../dist/'+comparison.src.slice(2),import.meta.url))).subarray(8,12).toString(),'WEBP');
assert.ok(guide.stops.filter(s=>s.id!=='fotges').every(s=>!renderStopPhotoCollection(s.gallery).includes('fotges-cubeta-ortofotos.webp')));
// The water mask in classic Atlas cannot turn an oversized intermittent
// outline into a permanent surface. Check both an in-ring control and
// an ordinary lake to rule out a vacuous pass.
registerThreeTestLoader();
const [{createLandscapeWaterMask},{atlasProject},water,record]=await Promise.all([
 import('../dist/js/landscape-environment.js'),import('../dist/js/territory-heritage-catalog.js'),
 json('data/marjal-water.json'),json('data/landscape-marjal.json'),
]);
const seasonal=record.sites[0].survey.water.find(p=>p.id==='14371582');
assert.equal(seasonal.intermittent,true);
const mask=createLandscapeWaterMask(water,atlasProject);
const ref=atlasProject(-.256825,39.63278),known=atlasProject(-.258351,39.6200301);
const fullMask=createLandscapeWaterMask({surfaces:[{...seasonal,intermittent:false,levelM:1}]},atlasProject);
assert.ok(fullMask.isWater(ref.x,ref.z),'El control sí cae dentro de la cubeta cartografiada');
assert.equal(mask.isWater(ref.x,ref.z),false,'El área intermitente no tiene una lámina permanente');
assert.equal(mask.surfaces.filter(p=>p.kind!=='sea').length,16);
assert.ok(mask.isWater(known.x,known.z),'L’Estany conserva la lámina cartografiada');
assert.equal(mask.groundHeight(()=>2)(ref.x,ref.z),2);
console.log('Les Fotges: comparación local acreditada y el modelo clásico no inunda la cubeta.');
console.log('Fototeca de Marjal: ocho fotografías locales distintas con crédito y enlaces de campo correspondientes a la parada; guía base y orden intactos.');
