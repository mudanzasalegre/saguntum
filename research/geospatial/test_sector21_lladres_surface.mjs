import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from '../three-test-loader.mjs';

registerThreeTestLoader();
const {gridSampler}=await import('../../dist/js/territory-coordinates.js');
const {streetGeometry}=await import('../../dist/js/territory-street-surfaces.js');
const paths=new URL('../../dist/assets/',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,paths)));
const east=json('network/3_-1.json').roads.find(r=>r.id==='523551304:0');
const west=json('network/2_-1.json').roads.find(r=>r.id==='523551304:1');
const oldEast={...east,id:'baseline:0'}; // Same path outside the exact refinement guard.
const relief=json('territory/atlas-relief/index.json').find(r=>r.region==='sagunto');
const bytes=gunzipSync(readFileSync(new URL('territory/'+relief.file,paths)));
const data=new Int16Array(relief.width*relief.height);
assert.equal(bytes.length,data.length*2);
for(let i=0;i<data.length;i++)data[i]=bytes.readInt16LE(i*2)+(i%relief.width?data[i-1]:0);
const raw=gridSampler(relief,data);
const mesh=(...roads)=>streetGeometry({roads,rail:[]},raw);
const points=(g,attr)=>Array.from(g.getAttribute(attr).array);
const vertices=g=>Array.from(g.getAttribute('position').array);
const close=(x,z)=>{
 // 600 m near patch split 150 times; grid aligned to world terrain bounds.
 const w=jsonWorldBounds;
 const x0=w[0]+4*Math.floor((x-w[0])/4),z0=w[1]+4*Math.floor((z-w[1])/4);
 const u=(x-x0)/4,v=(z-z0)/4;
 const a=raw(x0,z0),b=raw(x0+4,z0),c=raw(x0,z0+4),d=raw(x0+4,z0+4);
 return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
};
const jsonWorldBounds=json('territory/world.json').terrain.bounds;

test('Only two extra rows in the scoped Senda segment; its old vertices and seam match',()=>{
 const after=mesh(east),before=mesh(oldEast),other=mesh(west);
 const a=vertices(after),b=vertices(before),c=vertices(other);
 assert.equal(a.length-b.length,12);
 const cut=b.length-18; // Last three rows, including endpoints, were already baked.
 assert.deepEqual(a.slice(0,cut+6),b.slice(0,cut+6));
 assert.deepEqual(a.slice(-18,-12),b.slice(-12,-6));
 assert.deepEqual(a.slice(-6),b.slice(-6));
 assert.deepEqual(a.slice(-6),c.slice(0,6));
 const profile=rawGeom=>points(rawGeom,'streetProfile').slice(-8);
 assert.deepEqual(profile(after),profile(before));
 const uv=rawGeom=>points(rawGeom,'uv').slice(-4);
 assert.deepEqual(uv(after),uv(before));
 assert.equal(east.foot,true);
 assert.equal(east.width,1.35);
 assert.deepEqual(east.points.slice(-2),[[3012.8,-495.2],[3000,-500.8]]);
 assert.equal(east.deck,undefined);
 [after,before,other].forEach(g=>g.dispose());
});

test('Senda guard leaves a different ID or a moved segment at the ordinary resolution',()=>{
 const path={...east,points:east.points.map(p=>[p[0]+.5,p[1]])};
 const a=mesh(path),b=mesh({...path,id:'different'});
 assert.deepEqual(vertices(a),vertices(b));
 assert.deepEqual(a.index.array,b.index.array);
 [a,b].forEach(g=>g.dispose());
});

test('Senda eastern mesh stays above the served 2 m relief and the near display triangles',()=>{
 function sample(geom,surface){
  const pos=vertices(geom),tri=geom.index.array,values=[];
  for(let i=0;i<tri.length;i+=3){
   const ps=[0,1,2].map(j=>pos.slice(tri[i+j]*3,tri[i+j]*3+3));
   if(ps.every(v=>v[0]>3025)||ps.every(v=>v[0]<2970))continue;
   for(let a=0;a<=16;a++)for(let b=0;b<=16-a;b++){
    const u=a/16,v=b/16,w=1-u-v;
    const [x,y,z]=[0,1,2].map(k=>u*ps[0][k]+v*ps[1][k]+w*ps[2][k]);
    if(x>=2970&&x<=3025)values.push(y-surface(x,z));
   }
  }
  assert.ok(values.length>=800);
  return Math.min(...values);
 }
 const before=mesh(oldEast),after=mesh(east),other=mesh(west);
 for(const height of [raw,close]){
  const original=sample(before,height),current=sample(after,height),affectedWest=sample(other,height);
  assert.ok(original<-.12,{original});
  assert.ok(current>.07,{current});
  assert.ok(affectedWest>.07,{affectedWest});
 }
 [before,after,other].forEach(g=>g.dispose());
});
