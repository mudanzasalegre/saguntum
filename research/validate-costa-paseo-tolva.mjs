import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createCoastPier} from '../dist/js/coast-pier.js';
import {renderStopPhotoCollection} from '../dist/js/castle-panel.js';
import {assertArchiveLinks} from './costa-paseo-archive-link-check.mjs';

const json=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url)));
const data=json('coast-pier'),project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const options={project,heightAt:()=>0,data};
const made=createCoastPier(options),paseo=made.sites['pantalan-paseo'];
const staticPlan=json('pantalan-paseo-plan'),hopper=paseo.plan.components.find(q=>q.id==='tolva');
assert.deepEqual(staticPlan.components.find(q=>q.id==='tolva'),hopper);
assert.deepEqual(paseo.plan.stops,staticPlan.stops);
assert.equal(hopper.visibleConveyor.operating,false);
assert.equal(hopper.visibleConveyor.outreachM,10.3);
const groups=b=>b.currentGroup.children.filter(o=>o.userData.component==='tolva');
const end=b=>Math.min(...groups(b).map(m=>m.geometry.boundingBox.min.z));
const axis=data.sites.find(p=>p.id==='pantalan-maritimo').survey.axis;
const localeC=ll=>{const a=project(...axis.origin),b=project(...ll),[u,v]=axis.unit;return -(b.x-a.x)*v+(b.z-a.z)*u;};
assert.ok(Math.abs(end(paseo)-localeC(hopper.visibleConveyor.tip))<.17);
const orange=groups(paseo).find(m=>m.userData.materialKind==='orange').geometry.attributes.position;
const tip=localeC(hopper.visibleConveyor.tip);
const endVertices=[];
for(let i=0;i<orange.count;i++)if(orange.getZ(i)<tip+.35)endVertices.push(orange.getY(i));
assert.ok(endVertices.length>12&&Math.max(...endVertices)-Math.min(...endVertices)>.6);
assert.ok(groups(paseo).every(o=>!o.userData.publicWalkingSurface));
const stop=json('pantalan-paseo-visit').stops.find(q=>q.id==='pantalan-paseo-tolva'),guide=json('pantalan-paseo-visit');
assertArchiveLinks(renderStopPhotoCollection(stop.gallery),stop,[
 'https://aytosagunto.es/media/dzub0bxf/img_4474-c.jpg',
 'https://aytosagunto.es/media/te1bkezc/img_4478-c.jpg',
 'https://www.valenciaport.com/el-origen-del-puerto-de-sagunto/tolva-del-pantalan-de-la-compania-minera-de-sierra-menera/',
 'https://www.atpiluminacion.com/puerto-de-sagunto-ale.html'
]);
assert.ok(stop.facts.at(-1).sourceIds.every(id=>guide.sources.some(s=>s.id===id)));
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
 const before=prior.sites['pantalan-paseo'],oldHopper=before.plan.components.find(q=>q.id==='tolva');
 assert.deepEqual(oldHopper.coordinates,hopper.coordinates);
 assert.deepEqual(oldHopper.localBounds,hopper.localBounds);
 assert.ok(end(paseo)-end(before)>2.0&&end(paseo)-end(before)<2.5);
 const untouched=o=>o.userData.component!=='tolva';
 assert.equal(digest(before.currentGroup,untouched),digest(paseo.currentGroup,untouched));
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(prior.sites['pantalan-maritimo'][k]),digest(made.sites['pantalan-maritimo'][k]));
 assert.deepEqual(before.cyclePath,paseo.cyclePath);
 console.log('Tolva: montaje existente sin mover huella; voladizo visible acortado 2,0–2,5 m. Fases históricas y demás mallas idénticas.');
 prior.dispose();
}
made.dispose();
