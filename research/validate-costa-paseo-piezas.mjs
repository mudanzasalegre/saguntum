import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createCoastPier} from '../dist/js/coast-pier.js';

const json=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url)));
const options={
  project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),
  heightAt:()=>0,data:json('coast-pier')
};
const made=createCoastPier(options),paseo=made.sites['pantalan-paseo'];
const staticPlan=json('pantalan-paseo-plan'),pieces=paseo.plan.components.find(q=>q.id==='piezas-estancia');
assert.deepEqual(staticPlan.components.find(q=>q.id===pieces.id),pieces);
assert.deepEqual(paseo.plan.stops,staticPlan.stops);
assert.equal(pieces.mode,'current');
assert.equal(pieces.count,5);
const [a,b,c,d]=pieces.localBounds;
assert.ok(a>242&&b<273&&c>-11.5&&d<-6.3);
const mat=(component,kind)=>paseo.currentGroup.children.find(o=>o.userData.component===component&&o.userData.materialKind===kind);
const bank=mat(pieces.id,'edge'),sand=mat('estancia-arena','soil');
assert.ok(bank&&!bank.userData.publicWalkingSurface);
assert.ok(sand&&!sand.userData.publicWalkingSurface);
const pos=bank.geometry.attributes.position, normal=bank.geometry.attributes.normal;
const centre=s=>-1-(s+125)*2.1/592.29;
assert.equal(pos.count,210);
const observed=[247.05,251.98,257.02,262.02,267.03];
for(let i=0;i<observed.length;i++){
 const y=[[],[]],xs=[];
 for(let j=42*i;j<42*(i+1);j++){
  const s=pos.getX(j), c=pos.getZ(j);
  assert.ok(c<centre(s)-2.35&&c>centre(s)-12,'Outside circulation and inside activity fringe');
  xs.push(s);
  y[c<-9?0:1].push(pos.getY(j));
 }
 assert.ok(Math.abs((Math.min(...xs)+Math.max(...xs))/2-observed[i])<.001);
 assert.ok(Math.max(...y[0])>Math.max(...y[1])+.25,'The piece falls toward the grey paving');
 assert.ok(normal.getY(i*42)>.98,'Top normals point upward');
}
const guide=json('pantalan-paseo-visit'),gallery=guide.stops.find(q=>q.id==='pantalan-paseo-juegos');
assert.equal(gallery.gallery.archiveLinks.filter(q=>q.url.includes('11309.jpg')).length,1);
assert.ok(gallery.facts.at(-1).sourceIds.every(id=>guide.sources.some(s=>s.id===id)));
const digest=(group,filter=()=>true)=>{
 const h=createHash('sha256');
 for(const m of group.children.filter(filter)){
  h.update(m.name);
  for(const a of Object.values(m.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const b=m.geometry.index.array;h.update(Buffer.from(b.buffer,b.byteOffset,b.byteLength));
 }return h.digest('hex');
};
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const baselineFile=execFileSync('git',['show',sha+':dist/js/coast-pier.js']);
 const text=baselineFile.toString('utf8').replace('../assets/vendor/three.core.js',new URL('../dist/assets/vendor/three.core.js',import.meta.url).href);
 const prior=(await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))).createCoastPier(options);
 const before=prior.sites['pantalan-paseo'];
 const untouched=o=>!['piezas-estancia','estancia-arena'].includes(o.userData.component);
 assert.equal(digest(before.currentGroup),digest(paseo.currentGroup,untouched));
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(prior.sites['pantalan-maritimo'][k]),digest(made.sites['pantalan-maritimo'][k]));
 assert.deepEqual(before.cyclePath,paseo.cyclePath);
 assert.deepEqual(before.plan.components,paseo.plan.components.filter(q=>q.id!==pieces.id));
 assert.deepEqual(before.plan.stops,paseo.plan.stops);
 prior.dispose();
 console.log('Se preservan el paseo de paso, los demás materiales, otros componentes, Cinta histórica y Pantalán marítimo.');
}
made.dispose();
console.log('Cinco franjas en las dos ortofotos, perfil interpretado hacia el pavimento, planta, fotos y banda libre de paseo.');
