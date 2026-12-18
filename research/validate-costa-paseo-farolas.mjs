import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createCoastPier} from '../dist/js/coast-pier.js';

const url=r=>new URL('../dist/'+r,import.meta.url);
const json=name=>JSON.parse(readFileSync(url('assets/data/'+name+'.json')));
const opts={heightAt:()=>0,project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),data:json('coast-pier')};
const scene=createCoastPier(opts),paseo=scene.sites['pantalan-paseo'];
const get=(group,k)=>group.children.find(q=>q.userData.component==='iluminacion'&&q.userData.materialKind===k);
const lens=get(paseo.currentGroup,'lampLens'),post=get(paseo.currentGroup,'lampBlack');
assert.ok(lens.material.transparent&&!lens.material.depthWrite&&lens.material.opacity<1&&!lens.castShadow);
assert.ok(!post.material.transparent&&post.castShadow);
assert.equal(lens.material.emissive.getHex(),0);
const stations=[222,288],allBodyPoints=mesh=>{
 const pos=mesh.geometry.attributes.position;
 return Array.from({length:pos.count},(_,i)=>[pos.getX(i),pos.getY(i),pos.getZ(i)]);
};
const within=(a,b,t=.00004)=>assert.ok(Math.abs(a-b)<t,a+' != '+b);
for(const mesh of [lens,post]){
 const pts=allBodyPoints(mesh);
 assert.ok(pts.every(p=>stations.some(s=>Math.abs(p[0]-s)<.15)&&p[2]<-12));
 for(const s of stations){
  const found=pts.filter(p=>Math.abs(p[0]-s)<.15);
  assert.ok(found.length>40);const cx=found.map(p=>p[0]),cy=found.map(p=>p[1]),cz=found.map(p=>p[2]);
  within((Math.min(...cx)+Math.max(...cx))/2,s);
  within((Math.min(...cz)+Math.max(...cz))/2,-1-(s-10+125)*2.1/592.29-11.5);
  within(Math.min(...cy),5.6+(mesh===lens?3.026:0));
  within(Math.max(...cy),5.6+(mesh===lens?3.324:3.34));
  assert.ok(!mesh.userData.publicWalkingSurface);
 }
}
const guide=json('pantalan-paseo-visit');
for(const id of ['pantalan-paseo-juegos','pantalan-paseo-tolva']){
 const row=guide.stops.find(q=>q.id===id);
 assert.ok(row.facts.at(-1).sourceIds.every(id=>guide.sources.some(s=>s.id===id)));
 assert.ok(row.gallery.archiveLinks.some(s=>s.url.endsWith('/puerto-de-sagunto-ale.html')));
}
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const src=execFileSync('git',['show',sha+':dist/js/coast-pier.js']).toString('utf8').replace('../assets/vendor/three.core.js',url('assets/vendor/three.core.js').href);
 const orig=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).createCoastPier(opts);
 const before=orig.sites['pantalan-paseo'];
 const keep=m=>!['lampLens','lampBlack'].includes(m.userData.materialKind);
 const digest=(group,trim=false)=>{
  const h=createHash('sha256');
  for(const m of group.children.filter(keep)){
   h.update(m.name);
   const fields=Object.values(m.geometry.attributes),indices=m.geometry.index,pos=m.geometry.attributes.position;
   if(trim&&m.userData.component==='iluminacion'&&['dark','white'].includes(m.userData.materialKind)){
    const drop=i=>pos.getZ(i)<-12&&stations.some(s=>Math.abs(pos.getX(i)-s)<.18);
    for(let i=0;i<pos.count;i++)if(!drop(i))for(const field of fields)h.update(Buffer.from(field.array.slice(i*field.itemSize,(i+1)*field.itemSize).buffer));
    for(let i=0;i<indices.count;i+=3){const inds=[indices.getX(i),indices.getX(i+1),indices.getX(i+2)];
     if(inds.some(drop)){assert.ok(inds.every(drop));continue;}
     for(const j of inds)h.update(Buffer.from(pos.array.slice(3*j,3*j+3).buffer));
    }
   }else{
    for(const a of fields)h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
    const a=indices.array;h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
   }
  }return h.digest('hex');
 };
 assert.equal(digest(before.currentGroup,true),digest(paseo.currentGroup,true));
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(orig.sites['pantalan-maritimo'][k]),digest(scene.sites['pantalan-maritimo'][k]));
 const a=allBodyPoints(get(before.currentGroup,'white')).filter(q=>q[2]<-12&&stations.some(s=>Math.abs(q[0]-s)<.15));
 within(Math.max(...a.map(q=>q[1])),8.94);
 assert.deepEqual(before.plan,paseo.plan);assert.deepEqual(before.cyclePath,paseo.cyclePath);
 const prevGuide=JSON.parse(execFileSync('git',['show',sha+':dist/assets/data/pantalan-paseo-visit.json']));
 const keepStop=s=>!['pantalan-paseo-juegos','pantalan-paseo-tolva'].includes(s.id);
 assert.deepEqual(prevGuide.stops.filter(keepStop),guide.stops.filter(keepStop));
 orig.dispose();
}
scene.dispose();
console.log('2 farolas locales: mismo replanteo y altura total; sin luces nuevas ni cambios en planta, tránsito y otras fases.');
