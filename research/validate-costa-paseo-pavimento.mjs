import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/assets/vendor/three.core.js';
import {createCoastPier} from '../dist/js/coast-pier.js';

const json=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url)));
const options={
 project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),
 heightAt:()=>0,data:json('coast-pier')
};
const made=createCoastPier(options),paseo=made.sites['pantalan-paseo'];
const find=(group,component,kind)=>group.children.find(o=>o.userData.component===component&&o.userData.materialKind===kind);
const band=find(paseo.currentGroup,'pavimento','shoreGrey'),t=band.geometry.attributes, box=band.geometry.boundingBox;
assert.ok(band.userData.publicWalkingSurface);
assert.equal(box.min.x,243);
assert.equal(box.max.x,271);
assert.ok(box.min.z>-6.612&&box.max.z<-4.6);
assert.ok(Math.abs(box.max.y-5.6)<.00001);
let n=0;
for(let i=0;i<t.position.count;i++){
 if(t.normal.getY(i)<.999)continue;
 n++;
 assert.ok(Math.abs(t.uv.getX(i)-(t.position.getX(i)+t.position.getZ(i))*Math.SQRT1_2/2.4)<.00002);
 assert.ok(Math.abs(t.uv.getY(i)-(t.position.getZ(i)-t.position.getX(i))*Math.SQRT1_2/2.4)<.00002);
}
assert.ok(n>20);
const texture=band.material.map?.image;
assert.equal(texture.width,256);assert.equal(texture.height,256);
assert.ok(texture.data.byteLength===256*256*4&&new Set(texture.data.filter((_,i)=>!(i%4))).size>=36);
assert.deepEqual(paseo.plan.stops,json('pantalan-paseo-plan').stops);
const guide=json('pantalan-paseo-visit'),juegos=guide.stops.find(q=>q.id==='pantalan-paseo-juegos');
assert.ok(juegos.facts.at(-1).sourceIds.every(id=>guide.sources.some(s=>s.id===id)));
assert.ok(juegos.gallery.archiveLinks.some(q=>q.url.includes('maritimo-1-scaled.webp')));
const digest=(group,filter=()=>true)=>{
 const h=createHash('sha256');
 for(const m of group.children.filter(filter)){
  h.update(m.name);
  for(const a of Object.values(m.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const b=m.geometry.index.array;h.update(Buffer.from(b.buffer,b.byteOffset,b.byteLength));
 }return h.digest('hex');
};
const heights=(p,s,c)=>{
 p.group.updateWorldMatrix(true,true);
 const ray=new THREE.Raycaster(p.group.localToWorld(new THREE.Vector3(s,25,c)),new THREE.Vector3(0,-1,0));
 return ray.intersectObjects(p.currentGroup.children.filter(o=>o.userData.publicWalkingSurface),false)[0]?.point.y;
};
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const baselineFile=execFileSync('git',['show',sha+':dist/js/coast-pier.js']);
 const text=baselineFile.toString('utf8').replace('../assets/vendor/three.core.js',new URL('../dist/assets/vendor/three.core.js',import.meta.url).href);
 const prior=(await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))).createCoastPier(options);
 const before=prior.sites['pantalan-paseo'];
 const untouched=o=>!(o.userData.component==='pavimento'&&['shoreGrey','grey'].includes(o.userData.materialKind));
 assert.equal(digest(before.currentGroup,untouched),digest(paseo.currentGroup,untouched));
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(prior.sites['pantalan-maritimo'][k]),digest(made.sites['pantalan-maritimo'][k]));
 assert.deepEqual(before.cyclePath,paseo.cyclePath);
 assert.deepEqual(before.plan,paseo.plan);
 let rays=0;
 for(let s=242.51;s<=271.5;s+=.7)for(let c=-13;c<=.6;c+=.32){
  const was=heights(before,s,c),now=heights(paseo,s,c);
  assert.ok(was===now||Math.abs(was-now)<.00003,'Changed nominal walkable height at '+s+','+c+' ('+was+'→'+now+')');
  rays++;
 }
 console.log(rays,'rayos: mismos límites, misma altura y misma continuidad en la banda.');
 prior.dispose();
}
made.dispose();
console.log('Pavimento gris local únicamente, UV oblicua documentada y fuentes atribuibles.');
