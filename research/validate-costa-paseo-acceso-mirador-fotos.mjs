import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const file='dist/assets/data/pantalan-paseo-visit.json',before=process.argv[2];
assert.match(before??'',/^[a-f0-9]{7,40}$/,'Pass a revision before the edit.');
const current=JSON.parse(readFileSync(new URL('../'+file,import.meta.url)));
const base=JSON.parse(execFileSync('git',['show',before+':'+file]));
const modified=new Set(['pantalan-paseo-acceso','pantalan-paseo-mirador']);
assert.equal(current.stops.length,10);
assert.deepEqual(current.stops.map(r=>r.id),base.stops.map(r=>r.id));
assert.deepEqual(current.stops.filter(r=>!modified.has(r.id)),base.stops.filter(r=>!modified.has(r.id)));
const sources=new Map(current.sources.map(r=>[r.id,r]));
assert.equal(current.sources.length,sources.size);
for(const r of current.stops.filter(r=>modified.has(r.id))){
 const prev=base.stops.find(q=>q.id===r.id);
 const strip=({facts,lookFor,gallery,sourceIds,...q})=>q;
 assert.deepEqual(strip(r),strip(prev));
 for(const id of [...r.sourceIds,...r.facts.flatMap(q=>q.sourceIds)])assert.ok(sources.has(id));
 assert.ok(r.gallery.archiveLinks.every(q=>new URL(q.url).protocol==='https:'&&!q.src));
}
const access=current.stops.find(r=>r.id==='pantalan-paseo-acceso'),mirador=current.stops.find(r=>r.id==='pantalan-paseo-mirador');
assert.ok(access.gallery.archiveLinks.find(q=>q.url.includes('img_4519-c')).label.includes('calistenia'));
assert.equal(access.gallery.archiveLinks.find(q=>q.url.includes('146797622')).url,sources.get('p-foto-placa-acceso-2026').url);
assert.equal(mirador.gallery.archiveLinks.find(q=>q.url.includes('img_4498-c')).url,sources.get('p-foto-mirador-friso-2024').url);
assert.ok(access.facts.some(q=>q.text.includes('28 metros')));
assert.ok(mirador.facts.some(q=>q.sourceIds.includes('p-foto-mirador-friso-2024')));
assert.ok(!access.gallery.archiveLinks.some(q=>q.url.includes('img_4498-c')));
assert.ok(!mirador.gallery.archiveLinks.some(q=>q.url.includes('146797622')));
console.log('10 stops; metadata only on Accesos and Mirador, their coordinates/cameras and all other stops unchanged; original source links, no embedded images.');
