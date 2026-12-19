import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/assets/vendor/three.core.js';
import {createCoastPier} from '../dist/js/coast-pier.js';

const path=relative=>new URL('../dist/'+relative,import.meta.url);
const json=name=>JSON.parse(readFileSync(path('assets/data/'+name+'.json')));
const opts={heightAt:()=>0,project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),data:json('coast-pier')};
const made=createCoastPier(opts),paseo=made.sites['pantalan-paseo'];
const landMesh=o=>o.userData.component==='apoyos'&&o.userData.materialKind==='concrete';
const mesh=paseo.historicalGroup.children.find(landMesh),attr=mesh.geometry.attributes.position;
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00003,a+' != '+b);
for(let s=0;s<360;s+=30){
 const verts=[];
 for(let i=0;i<attr.count;i++)if(Math.abs(attr.getX(i)-s)<1.02)verts.push([attr.getX(i),attr.getY(i),attr.getZ(i)]);
 for(const sign of [-1,1]){
  const face=verts.filter(([,y,c])=>y<.01&&Math.sign(c)===sign);
  const x=face.map(v=>v[0]),z=face.map(v=>v[2]);
  assert.ok(face.length>=32);near(Math.min(...x),s-.9);near(Math.max(...x),s+.9);
  near(Math.min(...z),1.15*sign-.325);near(Math.max(...z),1.15*sign+.325);
  const end=face.filter(v=>Math.abs(v[0]-s)>.58);
  assert.ok(end.length>20);
  for(const [x,,c]of end)near(Math.hypot(x-s-Math.sign(x-s)*.575,c-sign*1.15),.325);
 }
 const top=verts.filter(([,y])=>Math.abs(y-4.15)<.000003).map(v=>v[2]);
 assert.ok(top.length>6);near(Math.min(...top),-4.5);near(Math.max(...top),4.5);
 const halfWidth=c=>Math.max(...verts.filter(v=>Math.abs(v[2]-c)<.00003&&v[1]>3.14).map(v=>Math.abs(v[0]-s)));
 near(halfWidth(1.6),1);near(halfWidth(1.8),.75);near(halfWidth(4.5),.75);
 for(const sign of [-1,1]){
  assert.ok(verts.some(([,y,c])=>Math.abs(y-3.15)<.000003&&Math.abs(c-2.08*sign)<.000003));
  assert.ok(verts.some(([,y,c])=>Math.abs(y-3.85)<.000003&&Math.abs(c-4.5*sign)<.000003));
 }
 paseo.group.updateWorldMatrix(true,true);
 for(const [c,expectedY] of [[0,3.15],[3.29,3.50],[-3.29,3.50],[4.49,3.15+.7*2.41/2.42]]){
  const vec=paseo.group.localToWorld(new THREE.Vector3(s,2.1,c));
  const intersections=new THREE.Raycaster(vec,new THREE.Vector3(0,1,0)).intersectObject(mesh);
  assert.ok(intersections.length>0, 'No cap mesh from below at '+s+','+c);
  near(intersections[0].point.y,expectedY);
 }
}
assert.equal(paseo.plan.supports.filter(s=>s.kind==='land-support').length,12);
assert.equal(paseo.historicalGroup.visible,false);
const guide=json('pantalan-paseo-visit'),cinta=guide.stops.find(q=>q.id==='pantalan-paseo-cinta'),dia=cinta.gallery.photos.find(q=>q.kind==='diagram'&&q.src.includes('cinta-apoyo-tierra'));
assert.ok(cinta.facts.at(-1).sourceIds.every(id=>guide.sources.some(q=>q.id===id)));
assert.ok(cinta.gallery.archiveLinks.some(q=>q.url.endsWith('pantalc3a1n.pdf#page=9')));
assert.equal(readFileSync(path(dia.src)).subarray(8,12).toString(),'WEBP');

const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const src=execFileSync('git',['show',sha+':dist/js/coast-pier.js']).toString('utf8').replace('../assets/vendor/three.core.js',path('assets/vendor/three.core.js').href);
 const orig=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).createCoastPier(opts);
 const before=orig.sites['pantalan-paseo'];
 const digest=(group,skipLand)=>{const h=createHash('sha256');for(const m of group.children){h.update(m.name);const fields=Object.values(m.geometry.attributes);if(skipLand&&landMesh(m)){
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)if(pos.getX(i)>344)
      for(const field of fields)h.update(Buffer.from(field.array.slice(i*field.itemSize,(i+1)*field.itemSize).buffer));
    const triangles=m.geometry.index;
    for(let i=0;i<triangles.count;i+=3){const inds=[triangles.getX(i),triangles.getX(i+1),triangles.getX(i+2)];
     if(inds.every(j=>pos.getX(j)>344))for(const j of inds){const p=pos.array.slice(j*3,(j+1)*3);h.update(Buffer.from(p.buffer));}
    }
   }else{
    for(const a of fields)h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
    const inds=m.geometry.index.array;h.update(Buffer.from(inds.buffer,inds.byteOffset,inds.byteLength));
   }
  }return h.digest('hex');};
 assert.equal(digest(before.currentGroup,false),digest(paseo.currentGroup,false));
 assert.equal(digest(before.historicalGroup,true),digest(paseo.historicalGroup,true));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(orig.sites['pantalan-maritimo'][k],false),digest(made.sites['pantalan-maritimo'][k],false));
 assert.deepEqual(before.plan,paseo.plan);assert.deepEqual(before.cyclePath,paseo.cyclePath);
 const prevGuide=JSON.parse(execFileSync('git',['show',sha+':dist/assets/data/pantalan-paseo-visit.json']));
 assert.deepEqual(guide.stops.filter(q=>q.id!==cinta.id),prevGuide.stops.filter(q=>q.id!==cinta.id));
 console.log('Meshes, road, plan and non-Cinta guide stops unchanged, on both phases by the water.');
 orig.dispose();
}
made.dispose();
console.log('12 pairs of 1.80×0.65 m capsule piles every 30 m; 48 section rays verify the flat base and sloping wings.');
