import {readDocument} from './site-pack/read.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

import {registerThreeTestLoader} from './three-test-loader.mjs';
import {majorFront,emitMajorFront} from '../dist/js/sagunto-major-elevations.js';
import {project} from '../dist/js/territory-coordinates.js';

registerThreeTestLoader();
const T=await import('three');
const {openPermanentExcavations}=await import('../dist/js/excavation.js');
const {createCity}=await import('../dist/js/city.js');
const assets=new URL('../dist/assets/',import.meta.url);
const read=name=>readDocument(new URL(name,assets));

test('a permanent pit preserves the encoding of window UVs outside and across the cut',()=>{
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute([-2,0,-2,2,0,-2,2,0,2,-2,0,2,8,0,0,9,0,0,9,0,1],3));
 geom.setAttribute('uv',new T.Uint16BufferAttribute([0,0,65535,0,65535,65535,0,65535,16384,16384,32768,32768,16384,32768],2,true));
 geom.setIndex([0,1,2,0,2,3,4,5,6]);
 const mesh=new T.Mesh(geom),value=geom.attributes.uv.getX(4);
 const result=openPermanentExcavations([mesh],[{center:{x:0,z:0},width:1,depth:1}]);
 const uv=mesh.geometry.attributes.uv;
 assert.ok(result.addedTriangles>0);
 assert.ok(uv.count>7&&uv.normalized&&uv.array instanceof Uint16Array);
 assert.equal(uv.getX(4),value);
 for(let i=0;i<uv.count;i++){assert.ok(uv.getX(i)>=0&&uv.getX(i)<=1);assert.ok(uv.getY(i)>=0&&uv.getY(i)<=1);}
});

test('walls face the street and the courtyard for either ring winding',async()=>{
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>canvasTestContext()})};
 try{
  for(const reversed of [true,false]){
   const rect=r=>[[-r,-r],[r,-r],[r,r],[-r,r]];
   const outer=rect(9),hole=rect(3).reverse();
   if(reversed){outer.reverse();hole.reverse();}
   const data={buildings:[{id:'sample',coordinates:outer,holes:[hole],height:9}],trees:[],roads:[]};
   const fabric={parts:{sample:[1920,0,'f/f/f/f']},usage:['residential']};
   const city=createCity({data,saguntoFabric:fabric,project:(x,z)=>({x,z}),heightAt:()=>0,inBounds:()=>true,treeLimit:0});
   const walls=city.buildings.getObjectByName('Fachadas').geometry,n=walls.attributes.normal,p=walls.attributes.position;
   for(let i=0;i<n.count;i++){
    const x=p.getX(i),z=p.getZ(i),outward=x*n.getX(i)+z*n.getZ(i);
    const isCourtyard=Math.max(Math.abs(x),Math.abs(z))<5;
    assert.ok(isCourtyard?outward<0:outward>0);
   }
   const panes=city.buildings.getObjectByName('Caserío · carpinterías según frente y planta');
   assert.ok(panes.material.transparent&&!panes.material.depthWrite);
   assert.ok(panes.geometry.attributes.uv.normalized);
  }
 }finally{if(original)globalThis.document=original;else delete globalThis.document;}
});

test('the four frontages match the same street in both grids and occur exactly once',()=>{
 const atlas=read('data/cartography.json').buildings,territory=read('territory/b/7_-2.json').buildings;
 const streetNumbers=[];
 for(const b of atlas){
  const ring=b.coordinates,active=ring.slice(0,-1).map((_,i)=>majorFront(b.id,i)).filter(f=>f?.owner);
  if(!active.length)continue;
  assert.equal(active.length,1);
  const local=ring.slice(0,-1).map(v=>{const p=project(...v);return [p.x,p.z];});
  const metric=territory.find(t=>t.id===b.id).rings[0];
  const sim=metric.map((_,i)=>majorFront(b.id,i,'territory')).filter(f=>f?.owner);
  assert.equal(sim.length,1);
  const a=active[0],s=sim[0],gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  assert.ok(gap(local[a.start],metric[s.end])+gap(local[a.end],metric[s.start])<.2);
  const quads=(front,ring,sign)=>{
   const faces=[];emitMajorFront(front,b.id,ring,sign,()=>36,()=>46,(p,tint)=>{assert.match(tint,/^#[0-9a-f]{6}$/i);faces.push(p);});return faces;
  };
  const sign=r=>Math.sign(r.reduce((sum,[x,z],i)=>{const q=r[(i+1)%r.length];return sum+x*q[1]-z*q[0];},0));
  const A=quads(a,local,sign(local)),B=quads(s,metric,sign(metric));
  assert.ok(A.length>=70);assert.equal(A.length,B.length);
  for(let i=0;i<A.length;i++)for(let j=0;j<4;j++)assert.ok(Math.hypot(...A[i][j].map((x,k)=>x-B[i][j][k]))<.2);
  streetNumbers.push(a.number);
 }
 assert.deepEqual(streetNumbers.sort((a,b)=>a-b),[45,47,51,53]);
});
