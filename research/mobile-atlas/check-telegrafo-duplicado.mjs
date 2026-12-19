/** Real territorial constructor, membership, claim, and release; no renderer/GPU. */
import fs from 'node:fs'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const work=resolve(process.argv[2]||'castillo-telegrafo-duplicado-f4a21df/candidate');
const base=resolve(process.argv[3]||'saguntum-root-check');
const git=(...args)=>execFileSync('git',['-C',base,...args],{encoding:'utf8'}).trim();
const required='f4a21df6d48708f893e5ea0b2d5645ee1b205528';
assert.equal(git('rev-parse','HEAD:dist'),git('rev-parse',required+':dist'),'runtime tree differs');
assert.equal(git('status','--porcelain','--','dist'),'');
const u=p=>pathToFileURL(work+'/'+p).href;
(await import(u('research/three-test-loader.mjs'))).registerThreeTestLoader();
globalThis.fetch=async input=>{
 try{return new Response(fs.readFileSync(input instanceof URL?input:work+'/dist/'+input));}
 catch(e){return new Response(String(e),{status:404});}
};
const read=p=>JSON.parse(fs.readFileSync(base+'/dist/assets/'+p));
const imp=n=>import(u('dist/js/'+n+'.js'));
const {createHeritage}=await imp('territory-heritage');
const {loadElevation,makeSampler}=await imp('territory-ground');
const {project}=await imp('territory-coordinates');
const {Scene,Raycaster,Vector3,TextureLoader,Texture}=await import(u('dist/assets/vendor/three.module.js'));
TextureLoader.prototype.load=function(_url,ready){const t=new Texture();queueMicrotask(()=>ready?.(t));return t;};
const grid=read('territory/world.json').terrain,heightAt=makeSampler(await loadElevation(grid));
const source=read('territory/b/6_-1.json').buildings.find(b=>b.id==='osm-733224013');
const rings=source.rings,id=source.id,osm='733224013';
const points=rings[0],x=(Math.max(...points.map(p=>p[0]))+Math.min(...points.map(p=>p[0])))/2,
 z=(Math.max(...points.map(p=>p[1]))+Math.min(...points.map(p=>p[1])))/2;
const findings=[],errors=[];
const expected=process.env.CANDIDATE!=='0';
for(const mobile of (process.env.BOTH==='1'?[false,true]:[true])){
 const scene=new Scene(),h=await createHeritage({scene,renderer:null,project,heightAt,mobile,onError:e=>errors.push(String(e))});
 const place=h.places.find(p=>p.id==='castle'),before=h.relief.length;
 const target=[id,x,z,rings],variants=[id,osm,'way/'+osm,'osm-733224014'];
 const probe=()=>variants.map(k=>[h.isReplaced(k,x,z,rings),h.isReplaced(k,x,z,rings,{visual:false})]);
 const start=probe();
 assert.deepEqual(start,Array(4).fill([false,false]));
 h.setVisitStop('castle','ciudadela',place);
 h.update(place.x,place.z,125,'castle',2,null,true);
 const queued=probe();
 assert.deepEqual(queued,start,'must keep reserve while native is pending');
 const until=Date.now()+65000;
 while(!h.stats.loaded.includes('castle')&&!errors.length&&Date.now()<until)
  await new Promise(resolve=>setTimeout(resolve,42));
 assert.deepEqual(errors,[]);
 assert.ok(h.stats.loaded.includes('castle'),'failed to load real Castle');
 assert.equal(h.stats.levels.castle,'patrimonial');
 assert.equal(h.stats.visit?.stop,'ciudadela');
 assert.equal(h.group.getObjectByName('Silueta territorial · castle').visible,false);
 const loaded=probe(),native=h.group.getObjectByName('castillo-sagunto');
 assert.deepEqual(loaded,[[expected,false],[expected,false],[expected,false],[false,false]]);
 const feature=native.userData.visit.qa.features.find(r=>r.id==='telegrafo');
 assert.equal(feature.roof,false);
 assert.equal(h.isReplaced(...target,{visual:false}),false,'collision ownership changed');
 const t=project(...feature.coordinate),rc=new Raycaster(new Vector3(t.x,220,t.z),new Vector3(0,-1,0));
 native.updateWorldMatrix(true,true);
 const impact=rc.intersectObjects(native.children.filter(n=>n.userData.component==='telegrafo'))[0]?.point.y;
 assert.ok(impact>170.6&&impact<171.1);
 const relief=h.relief.length,nearState=h.stats.visit,issues=h.stats.failures;
 const route=h.stats.requested.slice();
 h.group.visible=false;const hiddenParent=probe();assert.deepEqual(hiddenParent,start);
 h.group.visible=true;assert.deepEqual(probe(),loaded);
 h.clear();const release=probe();
 assert.deepEqual(release,start,'once native removed, generic reappears');
 assert.equal(h.relief.length,before);
 assert.equal(h.group.getObjectByName('Silueta territorial · castle').visible,true);
 assert.equal(h.stats.visit,null);
 h.dispose();
 findings.push({mobile,start,queued,loaded,hiddenParent,release,cpuNativeFloor:impact,nearState,relief,route,issues});
}
console.log(JSON.stringify({exactProduct:required,checkedAgainst:git('rev-parse','HEAD'),expected,findings},null,2));
