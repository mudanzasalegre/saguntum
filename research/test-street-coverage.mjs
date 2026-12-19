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
const {createPavingTessellator}=await import('../dist/js/conforming-paving.js');
const {createSectorStreets,createDormidaGround,dormidaPoint}=await import('../dist/js/puerto-dormida-ground.js');
const {dormidaStreet}=await import('../dist/js/puerto-dormida-street.js');
const {selectStreetLights}=await import('../dist/js/territory-light-pool.js');
const {touchesFootprint}=await import('../dist/js/territory-collision.js');
const load=path=>readFileSync(new URL('../dist/assets/'+path,import.meta.url));
const tiles=JSON.parse(load('network/index.json')).tiles;
const grade=(x,z)=>12+x*.02+z*.035;
const inside=(p,r)=>insideRing(p[0],p[1],r);

test('Dolores Ibárruri has room for pedestrians under three mapped wall lamps',()=>{
 const params={heightAt:()=>3,projectUtm:(x,z)=>({x,z})};
 const street=dormidaStreet(params),{group,trees,lamps}=street;
 const blocks=JSON.parse(load('territory/b/16_1.json')).buildings;
 assert.equal(trees.length,17);
 assert.equal(lamps.length,3);
 assert.equal(trees.filter(p=>p.isPalm).length,1);
 for(const {baseX,baseZ,x,z} of lamps){
  assert.ok(blocks.some(b=>touchesFootprint(baseX,baseZ,.15,b.rings)));
  assert.ok(blocks.every(b=>!touchesFootprint(x,z,.6,b.rings)));
 }
 for(const o of trees)assert.ok(blocks.every(b=>!touchesFootprint(o.x,o.z,1.08,b.rings)));
 for(const u of [80.08,96])for(let v=1;v<55;v+=.25){
  const [x,z]=dormidaPoint(u,v);
  assert.ok(trees.every(t=>Math.hypot(t.x-x,t.z-z)>1.1));
  assert.ok(blocks.every(b=>!touchesFootprint(x,z,.52,b.rings)));
 }
 const [x,z]=dormidaPoint(87,26);
 assert.equal(selectStreetLights(lamps,{x,z,night:0}).length,0);
 assert.equal(selectStreetLights(lamps,{x,z,night:1}).length,3);
 assert.equal(selectStreetLights(lamps,{x,z,night:1,compact:true}).length,2);
 street.setNight(1);
 assert.equal(group.children[0].material.userData.night.value,1);
 for(const m of group.children){
  assert(m.geometry.attributes.position.array.every(Number.isFinite));
  assert(m.instanceMatrix.array.every(Number.isFinite));
  m.dispose();
 }
 street.dispose();
});

test('sloping kerbs follow every diagonal of the paving, including corners on the grid',()=>{
 const paving=createPavingTessellator((x,z)=>10+Math.sin(x*.71)*Math.cos(.54*z),{step:1.25,offset:0});
 const points=[{x:-3.75,z:2.5},{x:2.91,z:-5.56},{x:0,z:0},{x:2.5,z:2.5},{x:2.5,z:0}];
 let edges=0;
 for(const [i,p] of points.entries()){
  let length=0;
  const q=points[(i+1)%points.length];
  paving.edge(p,q,(a,b)=>{
   for(const [x,y,z] of [a,b])assert.ok(Math.abs(y-paving.at(x,z))<1e-8);
   const y=paving.at((a[0]+b[0])/2,(a[2]+b[2])/2);
   assert.ok(Math.abs(y-(a[1]+b[1])/2)<1e-7);
   const d=Math.hypot(b[0]-a[0],b[2]-a[2]);
   assert.ok(d>1e-8);length+=d;edges++;
  });
  assert.ok(Math.abs(length-Math.hypot(p.x-q.x,p.z-q.z))<1e-7);
 }
 assert.ok(edges>15);
});

test('stone, sidewalks, asphalt and closed kerbs in both scales and coordinate systems',()=>{
 for(const compact of [false,true])for(const local of [false,true]){
  const projectUtm=(x,z)=>local?{x:x*.9998-z*.02-3000,z:z*.9998+x*.02+700}:{x,z};
  const params={heightAt:grade,compact,projectUtm},areas=new Set();
  for(const group of [createSectorStreets(params),createDormidaGround(params)]){
   group.traverse(o=>{
    if(!o.isMesh)return;
    const {position,uv,color,normal}=o.geometry.attributes;
    for(const a of [position,uv,color,normal]){
     assert.equal(a.count,position.count);
     assert(a.array.every(Number.isFinite));
    }
    const {map,bumpMap}=o.material;
    assert.ok(map&&map.image.width>=128&&map===bumpMap);
    if(o.name==='curbs'){
     assert.ok(o.parent.userData.kerbFaces>0);
     let vertical=0;
     for(let i=0;i<normal.count;i++)if(Math.abs(normal.getY(i))<.001)vertical++;
     assert(vertical>=o.parent.userData.kerbFaces*6);
    }
    if(o.name==='limestone')assert.equal(o.parent.name,'sagunto');
    areas.add(o.name);
    map.dispose();o.material.dispose();o.geometry.dispose();
   });
  }
  assert.deepEqual([...areas].sort(),['asphalt','curbs','grass','limestone','paint','path','paving']);
 }
});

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
 for(const p of [[6840.54,4129.31],[6845.8,4123.09],[6856.46,4109.83],[6856.81,4108.39],[6858.75,4106.51]])
  assert(streetCells.some(r=>inside(p,r)),'inland sidewalk of Llevant at '+p);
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
