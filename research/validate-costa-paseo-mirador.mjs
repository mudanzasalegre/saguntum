import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/assets/vendor/three.core.js';
import {createCoastPier} from '../dist/js/coast-pier.js';
import {renderStopPhotoCollection} from '../dist/js/castle-panel.js';
import {assertArchiveLinks} from './costa-paseo-archive-link-check.mjs';

const json=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url)));
const options={
 project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),
 heightAt:()=>0,data:json('coast-pier')
};
const made=createCoastPier(options),paseo=made.sites['pantalan-paseo'];
const staticPlan=json('pantalan-paseo-plan'),wood=paseo.plan.components.find(q=>q.id==='mirador');
made.group.updateMatrixWorld(true);
assert.deepEqual(staticPlan.components.find(q=>q.id==='mirador'),wood);
assert.deepEqual(paseo.plan.stops,staticPlan.stops);
assert.deepEqual(wood.localBounds,[406.9,455.2,-11.15,-3.2]);
assert.equal(wood.seatGroups,4);assert.equal(paseo.stats.lookoutSeatCount,12);assert.equal(paseo.stats.lookoutBenchCount,4);
const find=(component,kind)=>paseo.currentGroup.children.find(o=>o.userData.component===component&&o.userData.materialKind===kind);
const deck=find('mirador','wood'),bench=find('bancos-mirador','edge');
assert.ok(deck.userData.publicWalkingSurface);
assert.equal(bench.geometry.attributes.position.count,4*24);
assert.ok(!bench.userData.publicWalkingSurface);
const minDeck=(s,c,want)=>{
 const from=paseo.group.localToWorld(new THREE.Vector3(s,25,c));
 const ray=new THREE.Raycaster(from,new THREE.Vector3(0,-1,0));
 const hit=ray.intersectObject(deck,false)[0];
 assert.equal(!!hit,want,`Cobertura de tarima inesperada en s=${s}, c=${c}`);
 if(hit)assert.ok(Math.abs((hit.point.y-(5.6+(s-367.29)*.032))-.007)<.0002);
};
for(const [s,c,want] of [[406.2,-8,false],[408.05,-8,true],[430.04,-8,true],[452.05,-8,true],[456,-8,false],[430,-11.5,false],[430,-3,false],[430,5,false]])minDeck(s,c,want);
for(const k of ['white','yellow','dark']){
 const seat=find('asientos-mirador',k);
 assert.ok(seat&&!seat.userData.publicWalkingSurface);
 const p=seat.geometry.attributes.position,perSeat=p.count/4,ss=[];
 for(let n=0;n<4;n++){
  let a=Infinity,d=-Infinity;
  for(let i=n*perSeat;i<(n+1)*perSeat;i++){a=Math.min(a,p.getX(i));d=Math.max(d,p.getX(i));}
  assert.ok(a>406.9&&d<455.2);
  ss.push((a+d)/2);
 }
 assert.ok(ss[0]<414&&ss[1]>414&&ss[1]<422&&ss[2]>438&&ss[2]<445&&ss[3]>448&&ss[3]<454);
}
const focus=paseo.visit.getFocus('pantalan-paseo-mirador');
assert.ok(focus.components.includes('bancos-mirador'));
const editorial=json('pantalan-paseo-visit').stops.find(q=>q.id===focus.id);
assert.deepEqual(editorial.coordinate,focus.coordinates);
assertArchiveLinks(renderStopPhotoCollection(editorial.gallery),editorial,[
 'https://aytosagunto.es/media/u1ub2olz/img_4486-c.jpg',
 'https://aytosagunto.es/media/ttslnnxy/img_4498-c.jpg',
 'https://aytosagunto.es/media/lgkppy0v/img_4483-c.jpg',
 'https://www.comsa.com/wp-content/uploads/elementor/thumbs/DJI_0464-scaled-rcv05w07tx5dzs85gtxeptt2fceejwbrtangxp6q2o.jpg'
]);
const digest=(group,filter=()=>true)=>{
 const h=createHash('sha256');
 for(const m of group.children.filter(filter)){
  h.update(m.name);
  for(const a of Object.values(m.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const b=m.geometry.index.array;h.update(Buffer.from(b.buffer,b.byteOffset,b.byteLength));
 }
 return h.digest('hex');
};
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const baselineFile=execFileSync('git',['show',sha+':dist/js/coast-pier.js']);
 const text=baselineFile.toString('utf8').replace('../assets/vendor/three.core.js',new URL('../dist/assets/vendor/three.core.js',import.meta.url).href);
 const prior=(await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))).createCoastPier(options);
 const before=prior.sites['pantalan-paseo'];
 const untouched=o=>!(o.userData.component==='mirador'&&o.userData.materialKind==='wood')&&!['asientos-mirador','bancos-mirador'].includes(o.userData.component);
 assert.equal(digest(before.currentGroup,untouched),digest(paseo.currentGroup,untouched));
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(prior.sites['pantalan-maritimo'][k]),digest(made.sites['pantalan-maritimo'][k]));
 assert.deepEqual(before.cyclePath,paseo.cyclePath);
 console.log('Cotas del pavimento, carril y resto de geometría, histórico y Pantalán marítimo: sin cambios.');
 prior.dispose();
}
made.dispose();
console.log('Tarima aproximada 48 × 8 m, 12 asientos en cuatro grupos y cuatro bancos oblicuos; planta y lecturas consistentes.');
