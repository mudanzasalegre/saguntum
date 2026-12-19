import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import data from '../dist/assets/data/pantalan-context.json' with {type:'json'};
import {atlasProject} from '../dist/js/territory-heritage-catalog.js';

registerThreeTestLoader();
const {createPantalanContext}=await import('../dist/js/pantalan-context.js');
const T=await import('../dist/assets/vendor/three.core.js');
const sha=process.argv[2]??'6458a67';
assert.match(sha,/^[a-f0-9]{7,40}$/);
const baseJS=execFileSync('git',['show',sha+':dist/js/pantalan-context.js'],{encoding:'utf8'})
 .toString().replace("from 'three'","from '"+new URL('../dist/assets/vendor/three.core.js',import.meta.url).href+"'");
const prior=await import('data:text/javascript;base64,'+Buffer.from(baseJS).toString('base64'));
const id='cat-8526165YJ3982N_part3-0';
assert.equal(data.buildings.find(r=>r.id===id).promenadeFacingEdge.index,3);

const opts={contextData:data,project:atlasProject,heightAt:()=>1.8};
const before=prior.createPantalanContext(opts),after=createPantalanContext(opts);
const collect=site=>{const out=[];site.group.traverse(m=>{if(m.isMesh)out.push(m);});return out;};
const a=collect(before),b=collect(after),changed=[];
const [ox,oz]=data.axis.originWorld,[u,v]=data.axis.unit;
const local=(x,z)=>{const dx=x-ox,dz=z-oz;return [dx*u+dz*v,-dx*v+dz*u];};
const hex=(c,i)=>'#'+new T.Color().setRGB(c.getX(i),c.getY(i),c.getZ(i)).getHexString();
assert.deepEqual(before.qa,after.qa);
assert.deepEqual(before.stats,after.stats);
assert.deepEqual(before.exclusions,after.exclusions);
assert.deepEqual(before.excludedBuildingIds,after.excludedBuildingIds);
assert.deepEqual(before.excludedRoadIds,after.excludedRoadIds);
assert.deepEqual(before.roadReplacements,after.roadReplacements);
assert.deepEqual(before.ownershipMasks,after.ownershipMasks);
assert.deepEqual(a.map(m=>m.name),b.map(m=>m.name));
for(const [i,left] of a.entries()){
 const right=b[i],lg=left.geometry,rg=right.geometry;
 assert.deepEqual(lg.index?.array,rg.index?.array);
 assert.deepEqual(Object.keys(lg.attributes),Object.keys(rg.attributes));
 for(const k of Object.keys(lg.attributes))if(k!=='color')assert.deepEqual(lg.attributes[k].array,rg.attributes[k].array);
 const lc=lg.attributes.color,rc=rg.attributes.color,p=lg.attributes.position;
 for(let j=0;j<lc.count;j++){
  if(lc.getX(j)===rc.getX(j)&&lc.getY(j)===rc.getY(j)&&lc.getZ(j)===rc.getZ(j))continue;
  assert.equal(left.name,'Pantalán · contexto · buildings · concrete');
  assert.equal(hex(lc,j),'#b29d89');
  assert.equal(hex(rc,j),'#99534f');
  changed.push(local(p.getX(j),p.getZ(j)));
 }
}
assert.equal(changed.length,6,'Only the two triangles of the one frontage may change colour');
assert.ok(changed.every(([s,c])=>s>-286&&s<-149&&c>26&&c<27));

const world=(s,y,c)=>new T.Vector3(ox+u*s-v*c,y,oz+v*s+u*c);
const ray=(site,s,c,dx,dz)=>{
 site.group.updateMatrixWorld(true);
 const hit=new T.Raycaster(world(s,7,c),new T.Vector3(dx,0,dz)).intersectObjects(site.buildings.children,false)[0];
 assert.ok(hit);return hex(hit.object.geometry.attributes.color,hit.face.a);
};
for(const s of [-275,-217,-160]){
 assert.equal(ray(before,s,17,-v,u),'#b29d89');
 assert.equal(ray(after,s,17,-v,u),'#99534f');
}
assert.equal(ray(after,-136,41,-u,-v),'#b29d89','East gable must remain unchanged');
assert.equal(ray(after,-90,17,-v,u),ray(before,-90,17,-v,u),'Neighbouring warehouse must remain unchanged');
before.dispose();after.dispose();
console.log('One facade, six changed vertex colours; topology, rest of context, claims and roads unchanged.');
