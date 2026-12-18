import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as T from '../dist/assets/vendor/three.core.js';
import {createCoastPier} from '../dist/js/coast-pier.js';

// A frozen baseline is required. The projection below matches the geographic
// origin of the native Atlas/Sim drive; the module computes its own yaw.
const baseline=process.argv[2];
assert.match(baseline??'',/^[a-f0-9]{7,40}$/,'Pass a revision before the join repair, including the paint.');
const url=r=>new URL('../dist/'+r,import.meta.url),json=n=>JSON.parse(readFileSync(url('assets/data/'+n+'.json')));
const source=execFileSync('git',['show',baseline+':dist/js/coast-pier.js'],{encoding:'utf8'}).replace('../assets/vendor/three.core.js',url('assets/vendor/three.core.js').href);
const old=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const opts={heightAt:()=>0,project,data:json('coast-pier'),pantalanPaseoVisit:json('pantalan-paseo-visit')};
const before=old.createCoastPier(opts),after=createCoastPier(opts);
const a=before.sites['pantalan-paseo'],b=after.sites['pantalan-paseo'];
for(const scene of [before,after])scene.group.updateWorldMatrix(true,true);
const changes=m=>m.userData.component==='carril'&&['cycle','grey'].includes(m.userData.materialKind);
function digest(group,include=()=>true){
 const h=createHash('sha256');
 for(const m of group.children.filter(include)){
  h.update(JSON.stringify([m.name,m.matrix.elements,m.userData.component,m.userData.period,m.userData.materialKind,m.userData.publicWalkingSurface,m.userData.baseColor]));
  for(const a of [...Object.values(m.geometry.attributes),m.geometry.index])h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
 }
 return h.digest('hex');
}
assert.deepEqual(a.group.matrixWorld.elements,b.group.matrixWorld.elements);
assert.deepEqual(a.cyclePath,b.cyclePath);
assert.deepEqual(a.plan,b.plan);
assert.equal(digest(a.currentGroup,m=>!changes(m)),digest(b.currentGroup,m=>!changes(m)));
assert.equal(digest(a.historicalGroup),digest(b.historicalGroup));
for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(before.sites['pantalan-maritimo'][k]),digest(after.sites['pantalan-maritimo'][k]));
const oldSurf=a.currentGroup.children.filter(changes),newSurf=b.currentGroup.children.filter(changes);
assert.equal(oldSurf.length,2);assert.equal(newSurf.length,2);
const cast=(site,meshes,s,c)=>{
 const p=site.group.localToWorld(new T.Vector3(s,30,c)),ray=new T.Raycaster(p,new T.Vector3(0,-1,0));
 return ray.intersectObjects(meshes)[0];
};
const sample=s=>{const i=b.cyclePath.findIndex(t=>t[0]>=s),a=b.cyclePath[i-1],z=b.cyclePath[i],u=(s-a[0])/(z[0]-a[0]);return [a[1]+u*(z[1]-a[1]),a[2]+u*(z[2]-a[2])];};
const out=[];
for(const [x,minimum] of [[416,0],[420,0],[424,200],[428,52],[428.25,45],[432,0],[436,0],[440,0],[443,40]]){
 const [,c]=sample(x),missing=[0,0];
 for(let ix=-35;ix<=35;ix++)for(let iz=-20;iz<=20;iz++){
  const s=x+ix*.02,t=c+iz*.055;
  if(!cast(a,oldSurf,s,t))missing[0]++;
  if(!cast(b,newSurf,s,t))missing[1]++;
 }
 assert.ok(minimum?missing[0]>=minimum:missing[0]===0,'Baseline no longer reproduces the contrast at '+x+': '+missing[0]);
 assert.equal(missing[1],0,'Gap remains at '+x);
 out.push({station:x,missing});
}
let axisDiff=0,axisGrade=0,axisMissingBefore=0;
for(let i=0;i<1450;i++){
 const s=413+i*.024,[y,c]=sample(s),p=cast(a,oldSurf,s,c)?.point.y,q=cast(b,newSurf,s,c)?.point.y;
 assert.ok(Number.isFinite(q),'Candidate axis ray missing '+s);
 if(Number.isFinite(p))axisDiff=Math.max(axisDiff,Math.abs(p-q));else axisMissingBefore++;
 axisGrade=Math.max(axisGrade,Math.abs(q-y));
}
assert.ok(axisDiff<1e-5&&axisGrade<1e-5,'Center grade changed: '+axisDiff+' / '+axisGrade);
// Ignore vertical faces and float duplicates when tracking the paved seam.
const redEnd=428.25,[h,c]=sample(redEnd),endpoints=b.cyclePath.filter(q=>q[0]===428||q[0]===432),v=new T.Vector3(endpoints[1][0]-endpoints[0][0],0,endpoints[1][2]-endpoints[0][2]).normalize();
const n=new T.Vector3(-v.z,0,v.x);
for(const m of [...oldSurf,...newSurf]){
 const p=m.geometry.attributes.position,pt=new T.Vector3(),hits=new Set();
 for(let i=0;i<p.count;i++){
  pt.fromBufferAttribute(p,i).sub(new T.Vector3(redEnd,h,c));
  if(Math.abs(pt.dot(v))<5e-5&&Math.abs(pt.y)<5e-5&&Math.abs(Math.abs(pt.dot(n))-1.575)<5e-5)hits.add(Math.sign(pt.dot(n)));
 }
 assert.deepEqual([...hits].sort(),[-1,1],'The physical red/grey seam was moved: '+m.name);
}
for(const sgn of [-1,1]){
 const s=redEnd+sgn*.015,hit=cast(b,newSurf,s,c);
 assert.equal(hit.object.userData.materialKind,sgn<0?'cycle':'grey');
}
const paint=b.currentGroup.children.filter(m=>/^carril-(stop|marca-bici|marca-flecha)$/.test(m.userData.component));
let glyphs=0,stop=0,noSupportBefore=0,stopDiff=0;
for(const m of paint){
 const isStop=m.userData.component==='carril-stop',p=m.geometry.attributes.position,loc=new T.Vector3(),seen=new Set();
 for(let i=0;i<p.count;i++){
  loc.fromBufferAttribute(p,i);const key=loc.toArray().map(q=>q.toFixed(5)).join(',');
  if(seen.has(key))continue;seen.add(key);
  const hit0=cast(a,oldSurf,loc.x,loc.z),hit1=cast(b,newSurf,loc.x,loc.z);
  if(isStop){
   stop++;if(!hit0){noSupportBefore++;continue;}
   assert.ok(hit1,'STOP lost support');stopDiff=Math.max(stopDiff,Math.abs(hit1.point.y-hit0.point.y));
  }else{
   glyphs++;
   assert.equal(hit1?.object.userData.materialKind,'cycle');
   assert.ok(loc.y-hit1.point.y>.012&&loc.y-hit1.point.y<.016,'Paint fails grade '+key);
  }
 }
}
assert.equal(glyphs,239);assert.ok(stop>30&&stopDiff<1e-5,'STOP surface changed '+stopDiff);
before.dispose();after.dispose();
console.log(JSON.stringify({gaps:out,axis:{samples:1450,preexistingMissing:axisMissingBefore,maximumDifferenceM:axisDiff,maximumGradeErrorM:axisGrade},paint:glyphs,stop:{samples:stop,preexistingUnsupported:noSupportBefore,maximumDifferenceM:stopDiff}},null,2));
