import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../dist/assets/vendor/three.module.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {PALMERA_SECTIONS,PALMERA_VISUAL_OFFSET,isPalmeraAtlasRoad,isPalmeraSimRoad,palmeraPavementGeometry}=await import('../../dist/js/sagunto-sector21-palmera-pavement.js');
const {streetGeometry}=await import('../../dist/js/territory-street-surfaces.js');
const data=JSON.parse(readFileSync(new URL('../../dist/assets/network/3_-1.json',import.meta.url)));
const city=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url)));
const way=data.roads.find(isPalmeraSimRoad),atlasWay=city.roads.find(isPalmeraAtlasRoad);
const projectUtm=(x,z)=>({x,z});
const surface=(x,z)=>51+.041*(x-3324)-.065*(z+754);
const src=(x,z)=>[x,surface(x,z),z];
const sample=[src(3310,-777),src(3347,-777),src(3347,-728),src(3310,-728)];
const synthetic=[[sample[0],sample[1],sample[2]],[sample[0],sample[2],sample[3]]];
const area=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))*.5;
function ray(g,x,z){
 const m=new T.Mesh(g,[new T.MeshBasicMaterial({side:T.DoubleSide}),new T.MeshBasicMaterial({side:T.DoubleSide})]);
 const h=new T.Raycaster(new T.Vector3(x,110,z),new T.Vector3(0,-1,0)).intersectObject(m)[0];
 m.material.forEach(x=>x.dispose());return h;
}
test('Only the precise Palmera way can supply overlay surfaces',()=>{
 assert.ok(atlasWay&&way);
 assert.equal(city.roads.filter(isPalmeraAtlasRoad).length,1);
 assert.equal(data.roads.filter(isPalmeraSimRoad).length,1);
 assert.equal(isPalmeraAtlasRoad({...atlasWay,kind:'pedestrian'}),false);
 assert.equal(isPalmeraSimRoad({...way,points:[...way.points.slice(0,-1),[3323.1,-749.2]]}),false);
 assert.equal(isPalmeraSimRoad({...way,kind:'service',deck:[1,1,1,1,1]}),false);
 assert.equal(isPalmeraSimRoad({...way,width:4}),false);
});
test('Clips grey centre and both brick bands to the supported floor without changing grade',()=>{
 const g=palmeraPavementGeometry({T,projectUtm,triangles:synthetic});
 assert.ok(g&&g.groups.map(x=>x.materialIndex).join(',')==='1,0,1');
 const p=g.getAttribute('position'),uv=g.getAttribute('uv');
 assert.equal(p.count,uv.count);
 let total=0;
 for(let i=0;i<p.count;i+=3){
  const triangle=[];
  for(let j=i;j<i+3;j++){const x=p.getX(j),z=p.getZ(j);
   triangle.push([x,z]);assert.ok(Math.abs(p.getY(j)-surface(x,z)-PALMERA_VISUAL_OFFSET)<.00004);}
  total+=area(...triangle);
 }
 assert.ok(total>36&&total<43,total);
 for(const [x,z,k] of [[3322.98,-756.8,1],[3324.22,-756.8,0],[3325.79,-756.8,1]])assert.equal(ray(g,x,z)?.face.materialIndex,k);
 for(const [x,z] of [[3326.4,-762.5],[3322.2,-756.8],[3326.34,-756.8],[3322.9,-747.58]])assert.equal(ray(g,x,z),undefined);
 assert.ok(PALMERA_SECTIONS.length===4&&PALMERA_SECTIONS.every((row,i)=>i===0||row[0]<PALMERA_SECTIONS[i-1][0]));
 g.dispose();
});
test('Simulator publishes no geometry or access changes and limits finish to triangles of its existing ribbon',()=>{
 const checked=structuredClone(way),triangles=[];
 const plain=streetGeometry({roads:[way]},surface,null);
 const collected=streetGeometry({roads:[way]},surface,null,triangles);
 assert.deepEqual(checked,way);
 assert.equal(way.foot,false);assert.equal(way.car,false);
 for(const field of Object.keys(plain.attributes))assert.deepEqual(plain.getAttribute(field).array,collected.getAttribute(field).array);
 assert.deepEqual(plain.index.array,collected.index.array);
 assert.ok(triangles.length>0&&triangles.length<200);
 const g=palmeraPavementGeometry({T,projectUtm,triangles});assert.ok(g);
 assert.ok(ray(g,3324.22,-756.8));
 assert.equal(ray(g,3322.9,-748.3),undefined);
 if(!ray(g,3322.98,-756.8)||!ray(g,3325.79,-756.8))throw Error('Missing brick band inside the documented contact');
 g.dispose();plain.dispose();collected.dispose();
});
test('No fallback height or unrestricted outside projection is emitted',()=>{
 assert.equal(palmeraPavementGeometry({T,projectUtm,triangles:[]}),null);
 assert.equal(palmeraPavementGeometry({T,projectUtm,triangles:synthetic,inside:()=>false}),null);
 assert.equal(palmeraPavementGeometry({T,projectUtm:()=>({x:NaN,z:0}),triangles:synthetic}),null);
 assert.equal(palmeraPavementGeometry({T,projectUtm,triangles:[[[0,0,0],[1,1,1],[2,2,2]]]}),null);
});

