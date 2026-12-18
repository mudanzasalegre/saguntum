import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync} from 'node:fs';

const base=new URL('../dist/assets/',import.meta.url),visit='pantalan-paseo',id='pantalan-paseo-escollera';
const file=name=>new URL(name,base);
const parse=name=>JSON.parse(readFileSync(file(name)));
const guide=parse('data/pantalan-paseo-visit.json').stops.find(q=>q.id===id);
const plan=parse('data/pantalan-paseo-plan.json');
const stop=plan.stops.find(q=>q.id===id),shape=plan.components.find(q=>q.id==='escalera-mar');
assert.deepEqual(guide.localTarget,[111.1,4.4,-16.3]);
assert.deepEqual(guide.localTarget,stop.localTarget);
assert.deepEqual(guide.coordinate,stop.coordinates);
assert.equal(shape.registration,'icv-2024-2025-and-opening-photo');
const [lon,lat]=guide.coordinate,round=x=>Number(x.toFixed(4));
const target=[round((lon+.278)*111320*Math.cos(39.679*Math.PI/180)),guide.elevation,round((39.679-lat)*111320)];
const move=([x,y,z])=>[round(target[0]+x),round(target[1]+y),round(target[2]+z)];
const nextCamera={target,ground:3.2887,wide:{eye:move([-7,23.5,-47]),fov:40},portrait:{eye:move([-12,30,-61]),fov:42}};
// The ground number is the sampled shipped terrain at the new point, not a
// measured elevation. The dynamic stopCamera adds its own terrain delta.
const replaceExact=(text,old,next)=>{
 const at=text.indexOf(old);
 assert.ok(at>=0&&text.indexOf(old,at+old.length)<0,'Ambiguous coastal anchor');
 return text.slice(0,at)+next+text.slice(at+old.length);
};
const equivalent=(a,b)=>{try {assert.deepEqual(a,b);return true;} catch {return false;}};
const oldTarget=[5891.2825,4.4,2798.5668],oldCoordinate=[-0.20923734819870232,39.65386016212634];
function editFile(name,choose,rewrite,anchor){
 const url=file(name),raw=readFileSync(url,'utf8'),tables=JSON.parse(raw);
 const [owner,k]=choose(tables), previous=owner[k], next=rewrite(previous);
 if(equivalent(previous,next))return {url,raw,updated:raw};
 anchor(previous,next);
 const a=JSON.stringify(previous),b=JSON.stringify(next),prefix=name.includes('cameras')?JSON.stringify(id)+':':'';
 const updated=replaceExact(raw,prefix+a,prefix+b);
 owner[k]=next;
 assert.deepEqual(JSON.parse(updated),tables,'Replacing one object must not alter any other stop or venue');
 return {url,raw,updated};
}
const camera=editFile('territory/visit-cameras.json',o=>[o[visit],id],()=>nextCamera,previous=>assert.deepEqual(previous.target,oldTarget));
const fallback=editFile('territory/visit-stops.json',o=>{
 const rows=o[visit].stops,i=rows.findIndex(q=>q.id===id);
 assert.ok(i>=0&&rows.filter(q=>q.id===id).length===1);return [rows,i];
},previous=>({...previous,coordinate:guide.coordinate}),previous=>assert.deepEqual(previous.coordinate,oldCoordinate));
const changes=[camera,fallback].filter(q=>q.raw!==q.updated);
if(process.argv.includes('--check'))assert.equal(changes.length,0,'The shared tables still point to the former location');
else for(const q of changes)writeFileSync(q.url,q.updated);
assert.deepEqual(parse('territory/visit-stops.json')[visit].stops.find(q=>q.id===id).coordinate,guide.coordinate);
assert.deepEqual(parse('territory/visit-cameras.json')[visit][id],nextCamera);
const s=Math.hypot(target[0]-oldTarget[0],target[2]-oldTarget[2]);
assert.ok(s>44&&s<46,'Expected change of station in the new camera');
console.log('Escollera: guide, plan, index and wide/portrait frames share the same new location. Other entries are untouched.');
