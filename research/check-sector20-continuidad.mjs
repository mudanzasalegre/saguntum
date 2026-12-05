import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/assets/vendor/three.core.js';
import {project} from '../dist/js/territory-coordinates.js';
import {GILET_FRONTAGE,createGiletFrontage,sector20VisualBuilding} from '../dist/js/sagunto-sector20-continuidad.js';

test('the two visual corrections leave the raw building and the neighbors untouched',()=>{
 const raw=Object.freeze({id:'733274711',coordinates:[],holes:[]});
 const b=sector20VisualBuilding(raw);
 assert.notEqual(b,raw);
 assert.deepEqual(raw.coordinates,[]);
 assert.equal(b.id,raw.id);
 const points=b.coordinates.map(ll=>project(...ll));
 const a=Math.abs(points.reduce((sum,p,i)=>{
  const q=points[(i+1)%points.length];
  return sum+p.x*q.z-q.x*p.z;
 },0)*.5);
 assert.ok(a>105&&a<115);
 assert.deepEqual(b.coordinates[0],b.coordinates.at(-1));
 assert.equal(sector20VisualBuilding({id:'925106557'}),null);
 const other={id:'cat-3059414YJ3935G_part10-0'};
 assert.equal(sector20VisualBuilding(other),other);
});

test('the shared strip follows the official west-east line without changing the route graph',()=>{
 const [a,b]=[GILET_FRONTAGE.at(0),GILET_FRONTAGE.at(-1)].map(ll=>project(...ll));
 assert.ok(Math.abs(a.x-2732.68)<.15&&Math.abs(a.z+790.44)<.15);
 assert.ok(Math.abs(b.x-2832.22)<.15&&Math.abs(b.z+766.61)<.15);
 const h=(x,z)=>55+(x-2730)*.035+z*.003;
 const group=createGiletFrontage({T,project,heightAt:h});
 assert.ok(Math.abs(group.userData.length-102.36)<.15);
 assert.equal(group.userData.visualOnly,true);
 const v=group.children[0].geometry.attributes.position;
 assert.ok(v.count>1000);
 for(let i=0;i<v.count;i++)assert.ok(Math.abs(v.getY(i)-h(v.getX(i),v.getZ(i))-.075)<.0001);
 assert.equal(createGiletFrontage({T,project,heightAt:()=>NaN}).children.length,0);
});
