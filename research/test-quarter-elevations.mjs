import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.document={createElement:()=>({getContext:()=>canvasTestContext()})};
function read(name){
 const file=new URL('../dist/assets/data/'+name+'.json',import.meta.url);
 return JSON.parse(existsSync(file)?readFileSync(file):gunzipSync(readFileSync(new URL(file.href+'.gz'))));
}
const data=read('cartography');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const ground=(x,z)=>15+.048*x-.14*z+Math.sin(z/5)*.51;
const {layCourse}=await import('../dist/js/quarter-paving.js');
const {addFootways}=await import('../dist/js/footway-edges.js');

for(const key of ['juderia','calvario','sangre','berenguer','plaza-mayor','santa-maria','domus','portic','museo','salvador','circo','forum-plaza']){
 test('street-facing doors and steps on sloping terrain · '+key,async()=>{
  const module=await import('../dist/js/'+key+'-context.js');
  const create=module['create'+key.replace(/(^|-)([a-z])/g,(_,s,l)=>l.toUpperCase())+'Context'];
  const context=create({contextData:read(key+'-context'),data,project,heightAt:ground});
  const {doors,windows,rails,shutters,shops}=context.qa.houseFronts;
  assert(doors.length>0&&windows>0);
  assert.equal(doors.length,new Set(doors.map(d=>d.parent)).size);
  for(const d of doors){
   assert(d.inferred);
   const {x,z,nx,nz,height,threshold,span}=d;
   assert(Math.abs(height-ground(x,z))<.001);
   assert(Math.abs(nx*nx+nz*nz-1)<.0001);
   for(const s of [-1,0,1])for(const offset of [0,.23]){
    const u=s*(span/2+.125);
    assert(threshold-ground(x+nz*u+nx*offset,z-nx*u+nz*offset)>.162);
   }
  }
  let cells=0,panels=[];
  context.group.traverse(o=>{
   if(!o.isMesh||o.userData.materialKind!=='casement')return;
   const {position,uv,normal}=o.geometry.attributes;
   assert.equal(position.count,uv.count);
   assert.equal(position.count,normal.count);
   assert(position.array.every(Number.isFinite));
   assert(uv.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
   assert(normal.array.every(Number.isFinite));
   cells+=position.count/6;
   for(let i=0;i<position.count;i+=6){
    const type=Math.floor(uv.getX(i)*8)+8*Math.floor(uv.getY(i)*4);
    if(type!==24&&type!==25)continue;
    panels.push([(position.getX(i)+position.getX(i+1))/2,position.getY(i),(position.getZ(i)+position.getZ(i+1))/2,position.getY(i+2)-position.getY(i)]);
   }
  });
  assert(cells>=doors.length+windows+shops);
  assert.equal(panels.length,doors.length);
  for(const {x,z,nx,nz,threshold}of doors){
   assert(panels.some(([u,y,v,h])=>Math.hypot(u-x-.081*nx,y-threshold,v-z-.081*nz)<.001&&h>1.92));
  }
  console.log(key,{doors:doors.length,windows,rails,shutters,shops,stepped:doors.filter(d=>d.extra).length});
  const surfaces=[];
  context.group.traverse(o=>{if(o.isMesh&&o.userData.streetCourse)surfaces.push(o);});
  assert(surfaces.length>0);
  for(const mesh of surfaces){
   const {position,uv,color}=mesh.geometry.attributes;
   assert.equal(position.count,uv.count);
   assert.equal(position.count,color.count);
   assert(position.array.every(Number.isFinite)&&uv.array.every(Number.isFinite));
   assert(mesh.material.map&&mesh.material.bumpMap);
   assert.equal(mesh.castShadow,false);
  }
  context.setReadingMode('periods');
  for(const mesh of surfaces){
   assert(!mesh.material.map&&!mesh.material.bumpMap);
  }
  context.setReadingMode('materials');
  for(const mesh of surfaces){
   assert.equal(mesh.material.map,mesh.userData.baseMap);
   assert(mesh.material.bumpMap);
  }
  context.dispose();
 });
}

test('street cross-sections split the original inclined faces without superposed planes',()=>{
 for(const [id,name]of [['santa-maria-cavallers','Caballeros'],['salvador-entorno','València'],['berenguer-entorno','Escola'],['juderia-museo','Castillo']]){
  const src=[-3,1,1,3,2,1,-3,1,3,-3,1,3,3,2,1,3,2,3];
  const data={roads:[{name,coordinates:[[0,0],[0,2]]},{name,coordinates:[[0,4],[0,2]]}]};
  const batch={parts:new Map([['paving',{p:src}]])},resources={textures:[]};
  layCourse(batch,id,data,(x,z)=>({x,z}),resources,{});
  assert(batch.parts.size>=2);
  let area=0;
  for(const {p}of batch.parts.values()){
   for(let i=0;i<p.length;i+=9){
    const [x,y,z,a,b,c,d,e,f]=p.slice(i,i+9);
    for(const [u,v]of [[x,y],[a,b],[d,e]])assert(Math.abs(1.5+u/6-v)<1e-6);
    const triangle=((a-x)*(f-z)-(d-x)*(c-z))/2;
    assert(triangle>0);area+=triangle;
   }
  }
  assert(Math.abs(area-12)<1e-6);
  for(const tex of resources.textures)tex.dispose();
 }
});

test('public edges close the eight camera gaps on the real terrain grid',()=>{
 const pending=[[-12.431,44.043],[-2.176,77.687],[-14.587,28.38],[-119.037,40.285],
  [-119.67,41.609],[501.784,176.06],[495.229,169.521],[-130.479,-31.691]];
 const side=(a,b,[x,z])=>(b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]);
 let area=0;
 for(const name of ['santa-maria','juderia','museo','berenguer','sangre','domus','salvador','portic','forum-plaza','calvario','circo','barrio','sanatorio','gerencia','talleres','museo-industrial','begona']){
  const data=read(name+'-context'),start=area;
  addFootways(data,ground,(_,a,b,c)=>{
   for(const [x,y,z]of [a,b,c])assert(Math.abs(y-ground(x,z))<.2);
   area+=Math.abs(side(a,b,[c[0],c[2]]))/2;
   for(let i=pending.length-1;i>=0;i--){
    const q=pending[i],signs=[side(a,b,q),side(b,c,q),side(c,a,q)];
    if(signs.every(x=>x>=0)||signs.every(x=>x<=0))pending.splice(i,1);
   }
  });
  assert(area>start);
 }
 assert.deepEqual(pending,[]);
 assert(area>4800&&area<9500,area);
});

test('two adjacent visits suppress only their share of a mapped street',async()=>{
 const {registerDrawnWays,localDrawing}=await import('../dist/js/context-road-fragments.js');
 const group=()=>({traverse(fn){fn(this);}}),a=group(),b=group(),project=(x,z)=>({x,z});
 for(const [g,start,end]of [[a,5,1.4],[b,5,8]]){
  registerDrawnWays(g,{roads:[{id:'629-fragment-0',sourceId:'629',coordinates:[[start,2],[end,2]]}]},project);
 }
 const seg={a:{x:0,z:2},b:{x:10,z:2},y0:3,y1:8,road:{id:'629:2',kind:'residential'}};
 const other={...seg,road:{id:'630'}},steps={...seg,road:{id:'629',kind:'steps'}};
 const src={segments:[seg,other,steps]},drawn=localDrawing(src,a,b);
 assert.deepEqual(drawn.segments.slice(2),[other,steps]);
 assert.equal(drawn.segments[0].b.x,1.4);assert.equal(drawn.segments[0].y1,3.7);
 assert.equal(drawn.segments[1].a.x,8);assert.equal(drawn.segments[1].y0,7);
 assert.equal(localDrawing(src,b).segments[0].b.x,5);
 assert.equal(localDrawing(src,group()),src);
 assert.deepEqual(src.segments,[seg,other,steps]);
});
