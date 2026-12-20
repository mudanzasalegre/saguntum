import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {atlasProject} from '../dist/js/territory-heritage-catalog.js';

registerThreeTestLoader();
const T=await import('three');
const {createMarigil,marigilParts,sportsBoundary}=await import('../dist/js/sagunto-marigil.js');
const {utmToAtlas}=await import('../dist/js/sagunto-urban-extension.js');
const identity=(x,z)=>({x,z}),atlas=(x,z)=>atlasProject(...utmToAtlas(x,z));
const a=Math.atan2(26.3,50.7),c=Math.cos(a),s=Math.sin(a);
const pos=(x,z)=>[3448.4+x*c-z*s,-1367.8+x*s+z*c];
const hall=JSON.parse(readFileSync('dist/assets/data/trinquet-municipal-catalog.json'));
test('Plaza Arse · tres partes distintas y dos piscinas en su parcela',()=>{
  const parts=JSON.parse(readFileSync('dist/assets/territory/b/6_-3.json')).buildings
    .filter(b=>b.id.startsWith('cat-3565901YJ3936N_'));
  assert.equal(parts.length,3);
  assert.deepEqual(parts.map(p=>p.id).sort(),[...marigilParts,...hall.buildingIds].sort());
  assert.equal(marigilParts.size,2);
  assert.equal(hall.buildingIds.length,1);
  const survey=JSON.parse(gunzipSync(readFileSync('dist/assets/territory/streets/sagunto.bin')));
  const pools=survey.tiles['21_-9'][2].filter(([,r])=>{
    const x=r[0]*.01+21*160,z=r[1]*.01-9*160;
    return x>3470&&x<3520&&z<-1290&&z>-1350;
  });
  assert.equal(pools.length,2);
  const used=new Set(Object.values(survey.tiles).flatMap(([cells])=>cells.map(([k])=>survey.layers[k])));
  for(const name of ['court','courtLine','courtKey'])assert.ok(used.has(name));
});
test('Pádel · las cuatro pistas están acotadas y los pasos quedan libres',()=>{
  for(const q of [[25,-45],[37,-45],[54,-36],[54,-22]])assert.ok(sportsBoundary(...pos(...q),.33));
  for(const q of [[31,-45],[54,-29.5],[46,12],[26,73],[52,55],[16,57]])assert.ok(!sportsBoundary(...pos(...q),.33));
});

for(const compact of [false,true])for(const projectUtm of [identity,atlas])test(projectUtm.name+' · pabellón '+(compact?'en móvil':'en escritorio'),()=>{
  const mesh=createMarigil({compact,projectUtm,heightAt:()=>5});
  const g=mesh.geometry,parts=mesh.userData.parts;
  const a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3();
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.equal(Object.values(parts).reduce((a,b)=>a+b),g.index.count/3);
  assert.ok(parts.claraboya>1200&&parts.padel>3400&&parts.canastas>1000&&parts.piscinas>900);
  assert.ok(g.index.count/3<(compact?12000:17000));
  const get=(v,i)=>v.fromBufferAttribute(g.attributes.position,g.index.getX(i));
  for(let i=0;i<g.index.count;i+=3){
    get(a,i);get(b,i+1);get(p,i+2);
    assert.ok(b.sub(a).cross(p.sub(a)).lengthSq()>1e-14,'Triángulo degenerado '+i);
  }
  function top(u,v){
    const {x,z}=projectUtm(...pos(u,v));
    const ray=new T.Raycaster(new T.Vector3(x,50,z),new T.Vector3(0,-1,0));
    return ray.intersectObject(mesh)[0]?.point.y-5;
  }
  for(const [x,z,height] of [[12,28,12.25],[33,28,7.1],[38,28,4.0],[28,-7,3.4]])
    assert.ok(Math.abs(top(x,z)-height)<.25,'Cubierta '+x+' / '+z);
  for(const [x,z]of [[65,1],[68,31],[56,25],[27,80]])
    assert.ok(Number.isNaN(top(x,z)),'Vaso, jardín y Trinquet sin solape');
});
