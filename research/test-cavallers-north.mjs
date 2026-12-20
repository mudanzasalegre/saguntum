import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.document={createElement:()=>({getContext:()=>canvasTestContext()})};
globalThis.fetch=async url=>new Response(readFileSync(url));
globalThis.createImageBitmap=async()=>({width:1024,height:512,close(){}});
function read(name){
 const file=new URL('../dist/assets/data/'+name+'.json',import.meta.url);
 return JSON.parse(existsSync(file)?readFileSync(file):gunzipSync(readFileSync(new URL(file.href+'.gz'))));
}
const data=read('cartography');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const ground=(x,z)=>15+.048*x-.14*z+Math.sin(z/5)*.51;
const T=await import('three');
const {createSantaMariaContext}=await import('../dist/js/santa-maria-context.js');
for(const [name,heightAt] of [['plano',()=>41],['pendiente',ground]]){
 test('Cavallers · ventanas retranqueadas sobre terreno '+name,()=>{
  const context=createSantaMariaContext({contextData:read('santa-maria-context'),data,project,heightAt});
  const {a,x,z,nx,nz,deep,length,openings}=context.qa.cavallersNorth;
  assert.equal(openings.filter(o=>!o.upper).length,9);
  assert.equal(openings.filter(o=>o.upper).length,7);
  assert.equal(context.qa.tarongersFronts.length,3);
  assert(Math.abs(length-29.11)<.25);
  const objects=[];
  context.group.updateMatrixWorld(true);
  context.group.traverse(o=>{if(o.isMesh&&o.name.includes('Caserío · cervantes'))objects.push(o)});
  assert(objects.length>0);
  const dir=new T.Vector3(-nx,0,-nz);
  for(const o of openings){
   assert(o.t>o.l+.5);
   for(const side of [-.27,.27]){
    const u=o.u+o.w*side;
    const pos=new T.Vector3(a.x+x*u+nx*.45,o.l+(o.t-o.l)*.41,a.z+z*u+nz*.45);
    const hits=new T.Raycaster(pos,dir,0,1.2).intersectObjects(objects,false);
    const distance=hits[0]?.distance-.45;
    const recess=o.upper?(o.i===4?(side<0?.053:-deep):.076):-deep-.014;
    assert(Math.abs(distance-recess)<.002,JSON.stringify({o,side,distance,recess,name:hits[0]?.object.name}));
   }
  }
 });
}

const {cavallersFront,emitCavallers,cavallersOverhangs}=await import('../dist/js/sagunto-cavallers.js');
const {buildBuildingBatch}=await import('../dist/js/territory-building-geometry.js');
const territory=JSON.parse(readFileSync('dist/assets/territory/b/6_-2.json')).buildings;
for(const view of ['atlas','territory'])test(view+' · Capellà Pallarés y sus dos vecinas conservan una sola fachada',()=>{
  const counts=[];
  for(const b of view==='atlas'?data.buildings:territory){
    const sample=view==='atlas'?b.coordinates:b.rings[0];
    const edges=sample.map((_,i)=>cavallersFront(b.id,i,view)).filter(Boolean);
    if(!edges.length)continue;
    const ring=view==='atlas'?sample.map(p=>project(...p)):sample;
    const position=u=>[u.x??u[0],u.z??u[1]];
    assert.equal(edges.filter(e=>e.owner).length,1);
    const owner=edges.find(e=>e.owner);
    assert.equal(edges.length,owner.chain.length-1);
    const chain=owner.chain.map(i=>position(ring[i]));
    for(let i=1;i<chain.length;i++)assert(chain[i][0]>chain[i-1][0]);
    const pos=chain[0][0],length=chain.at(-1)[0]-pos;
    const floor=(x,z)=>55+.028*(x-pos);
    let faces=0;
    for(const entry of edges){
      const built=emitCavallers(entry,ring,floor,()=>67,(quad,tint,glazing)=>{
        assert.equal(quad.length,4);
        for(const [x,y,z]of quad){
          assert(y>=51&&y<67.51&&x>=pos-.09&&x<=pos+length+.09);
          assert(Number.isFinite(z));
        }
        // No cap or cornice may cut across a bend in the mapped wall.
        const lo=Math.min(...quad.map(p=>p[0])),hi=Math.max(...quad.map(p=>p[0]));
        if(hi-lo>2.65)for(const [x] of chain){
          assert(x<=lo+.1||x>=hi-.1,'Cornisa fuera del plano en '+entry.number);
        }
        assert(/^#[0-9a-f]{6}$/.test(tint));
        if(glazing!=null)assert(glazing>=0&&glazing<1000);
        faces++;
      });
      if(entry.owner){
        assert.equal(faces,built.faces);
        counts.push([built.number,built.doors,built.bars,built.balconies,built.arches]);
      }else assert.equal(built,undefined);
    }
    assert.ok(faces>200&&faces<4300,faces+' caras en Cavallers '+owner.number);
    if(view==='territory')for(const fine of [false,true]){
      const batch=buildBuildingBatch([b],null,floor,{fine});
      for(let i=0;i<ring.length;i++)if(cavallersFront(b.id,i,view)){
        assert(!batch.rows[0].outerEdges[i]&&/^s+$/.test(batch.rows[0].edgeKinds[i]));
      }
      assert.ok(batch.position.every(Number.isFinite));
    }
  }
  assert.deepEqual(counts.sort((a,b)=>a[0]-b[0]),[[12,1,4,3,14],[14,1,1,0,0],[16,1,3,4,0]]);
  assert.equal(territory.filter(b=>cavallersOverhangs.has(b.id)).length,2);
});
