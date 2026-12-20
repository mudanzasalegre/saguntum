import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {readSector,sectorPose} from '../dist/js/atlas-sectors.js';
import {atlasProject} from '../dist/js/territory-heritage-catalog.js';

registerThreeTestLoader();
const T=await import('three');
const {createFornas,stadiumParts,stadiumBoundary,fornasLocal}=await import('../dist/js/puerto-fornas.js');
const {utmToAtlas}=await import('../dist/js/sagunto-urban-extension.js');
const identity=(x,z)=>({x,z}),atlas=(x,z)=>atlasProject(...utmToAtlas(x,z));
const c=Math.cos(.57),s=Math.sin(.57);
const pos=(x,z)=>[8705.54+x*c-z*s,1057.17+x*s+z*c];
test('La tribuna sustituye cuatro partes conocidas. La acera sigue abierta.',()=>{
  const parts=JSON.parse(gunzipSync(readFileSync('dist/assets/data/port-cartography.json.gz'))).buildings
    .filter(b=>b.parentId==='8841210YJ3984B');
  assert.equal(parts.length,6);
  assert.equal(parts.filter(b=>stadiumParts.has(b.id)).length,4);
  for(const x of [-18,0,18]){
    assert.equal(stadiumBoundary(...pos(x,54),.31),true);
    assert.equal(stadiumBoundary(...pos(x,57),.31),false);
  }
  assert.equal(stadiumBoundary(...pos(0,0),.32),true);
  assert.equal(stadiumBoundary(...pos(0,-47),.32),false);
});

for(const compact of [false,true])for(const projectUtm of [identity,atlas])test(projectUtm.name+' · Fornàs '+(compact?'en móvil':'en escritorio'),()=>{
  const m=createFornas({compact,projectUtm,heightAt:()=>5});
  const g=m.geometry,parts=m.userData.parts;
  const a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3();
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.equal(Object.values(parts).reduce((a,b)=>a+b),g.index.count/3);
  assert.ok(parts.arcada>2000&&parts.tribuna>4000&&parts.campo>1400&&parts.torres>=3500);
  assert.ok(g.index.count/3<(compact?20000:26000));
  const get=(v,i)=>v.fromBufferAttribute(g.attributes.position,g.index.getX(i));
  for(let i=0;i<g.index.count;i+=3){
    get(a,i);get(b,i+1);get(p,i+2);
    assert.ok(b.sub(a).cross(p.sub(a)).lengthSq()>1e-14,'Triángulo degenerado '+i);
  }
  const hit=(x,y)=>{
    const from=projectUtm(...pos(x,59)),to=projectUtm(...pos(x,52));
    const ray=new T.Raycaster(new T.Vector3(from.x,y+5.193,from.z),new T.Vector3(to.x-from.x,0,to.z-from.z).normalize(),0,4.27);
    return ray.intersectObject(m).length>0;
  };
  for(let i=0;i<12;i++){
    const x=.543+2.853*(i-5.5),spring=i<2||i>9?2.97:i<4||i>7?5.41:7.78;
    assert.equal(hit(x,spring+1.49),true,'Clave de arco '+i);
    assert.equal(hit(x,spring+.67),false,'Hueco de arco '+i);
    assert.equal(hit(x-2.853/2,spring-.58),true,'Pilar '+i);
  }
  const view=readSector('#sector/camp-morvedre');
  const {position}=sectorPose(view,T,identity,()=>5,compact?.47:1.55);
  const [u,v]=fornasLocal(position.x,position.z);
  assert.ok(Math.abs(u)<17&&v>64&&v<74);
  if(compact)assert.ok(Math.abs(u)<3);
  g.dispose();m.material.map.dispose();m.material.dispose();
});
