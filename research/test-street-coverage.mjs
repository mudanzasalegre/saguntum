import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {streetCells} from '../dist/js/sector-streets-cells.js';
import {clipSectorPaving} from '../dist/js/sector-streets-cut.js';
import {insideRing} from '../dist/js/territory-coordinates.js';

registerThreeTestLoader();
const {buildBuildingBatch}=await import('../dist/js/territory-building-geometry.js');
const {streetGeometry}=await import('../dist/js/territory-street-surfaces.js');
const load=path=>readFileSync(new URL('../dist/assets/'+path,import.meta.url));
const tiles=JSON.parse(load('network/index.json')).tiles;
const grade=(x,z)=>12+x*.02+z*.035;
const inside=(p,r)=>insideRing(p[0],p[1],r);

test('the ten detailed streets meet the ground and take precedence over generic kerbs',()=>{
 let touched=0,total=0;
 const sampled=[];
 for(const id of ['2_-1','3_-1','8_0','8_1','9_0','6_4','10_-5']){
  const tile=tiles.find(t=>t.id===id),data=JSON.parse(load('network/'+tile.url));
  const graph=structuredClone(data.roads);
  let fronts;
  try{
   const bytes=load('territory/street-fronts/'+id+'.bin');
   fronts={origin:tile.bounds.slice(0,2),bands:JSON.parse(bytes[0]===31?gunzipSync(bytes):bytes)};
  }catch(e){if(e.code!=='ENOENT')throw e;}
  const geometry=streetGeometry(data,grade,fronts),pos=geometry.attributes.position;
  const before=geometry.index.count;
  clipSectorPaving(geometry,tile.bounds,grade);
  assert(geometry.userData.pavingCuts>0,id);
  touched+=geometry.userData.pavingCuts;
  assert.deepEqual(data.roads,graph,id+' routes untouched');
  const g=geometry.attributes.position;
  assert(g.count<pos.count+Math.max(8000,pos.count*.43),id);
  for(const a of Object.values(geometry.attributes)){
   assert.equal(a.count,g.count);
   assert(a.array.every(Number.isFinite));
  }
  assert(geometry.index.array.every(v=>v>=0&&v<g.count));
  const [l,t,k,b]=tile.bounds;
  const masks=streetCells.filter(r=>r.some(([x,z])=>x>l-24&&z>t-24&&x<k+24&&z<b+24));
  for(let n=0;n<geometry.index.count;n+=3){
   const a=geometry.index.getX(n),u=geometry.index.getX(n+1),v=geometry.index.getX(n+2);
   const x=(g.getX(a)+g.getX(u)+g.getX(v))/3,z=(g.getZ(a)+g.getZ(u)+g.getZ(v))/3;
   const mode=geometry.attributes.streetProfile.getW(a);
   if(mode===2||mode===4||Math.abs(g.getY(a)-grade(g.getX(a),g.getZ(a)))>.6)continue;
   if(!masks.some(r=>inside([x,z],r)))continue;
   // Ignore submillimetre tangencies after conversion to Float32 world coordinates.
   assert(!masks.some(r=>[[.002,0],[-.002,0],[0,.002],[0,-.002]].every(([dx,dz])=>inside([x+dx,z+dz],r))),id+' '+x+','+z);
  }
  total+=before/3;sampled.push(id);
 }
 assert(touched>400);
 assert(streetCells.some(r=>inside([3645.55,-672.73],r)),'south frontage of Carrer Major');
 console.log({sampled,total,touched});
});

test('street clipping preserves an elevated crossing, rail and an unrelated sector',()=>{
 const points=[[8089,905],[8120,926]],bounds=[8000,0,9000,1000];
 for(const road of [{kind:'rail'},{kind:'primary',deck:[300,300]},{kind:'steps'}]){
  const g=streetGeometry({roads:[{...road,points,width:7}]},grade),index=g.index;
  clipSectorPaving(g,bounds,grade);assert.equal(g.index,index);
 }
 const elsewhere=streetGeometry({roads:[{points,width:7}]},grade),index=elsewhere.index;
 clipSectorPaving(elsewhere,[0,0,500,500],grade);
 assert.equal(elsewhere.index,index);
});

test('the triangular end wall above a pitched roof has no sliced window',()=>{
 for(const fine of [true,false])for(const atlas of [true,false]){
  const b={id:'house',usage:'residential',rings:[[[8815,1560],[8823,1560],[8823,1573],[8815,1573]]],
   base:2,height:7.3,levels:2,roofColor:'#b36946'};
  const g=buildBuildingBatch([b],[[b.id,'ff/ff/ff/ff',null,null,1940]],()=>2,{fine,atlas});
  const row=g.rows[0];
  assert.equal(row.cover,'pitched');
  assert(row.roof>row.eaves+.5);
  let walls=0,gables=0;
  for(let i=0;i<g.position.length/3;i++){
   const k=g.archData[i*4+1],y=g.position[i*3+1];
   if(k>=0){assert(y<=row.eaves+.001);walls++;}
   if(k===-1&&y>row.eaves+.001)gables++;
  }
  assert(walls>0&&gables>0);
 }
});
