// Run from the repository root with Node 22.15+ using the shipped Three build.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack,gzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {readSector,sectors,sectorPose,sectorHash} from '../dist/js/atlas-sectors.js';
import {sectorSheets} from '../dist/js/sector-sheets.js';
import {sectorIndex} from '../dist/js/sector-index.js';
import {decodeAtlasPayload} from '../dist/js/atlas-runtime-json.js';
import {contextBuildings,sectorsWithContext} from '../dist/js/territory-adjoining.js';
import {facadeBays} from '../dist/js/territory-building-style.js';

registerThreeTestLoader();
const T=await import('three');
const {buildBuildingBatch}=await import('../dist/js/territory-building-geometry.js');
const {regionalGeometry}=await import('../dist/js/atlas-regional-buildings.js');
const assets='dist/assets/', territory=assets+'territory/';
const json=path=>JSON.parse(file(path));
const packed=path=>JSON.parse(unpack(file(path)));
// The progressive Atlas and Simulator now use the same generator, including
// the detailed Tenencia frontage. A different perimeter must not inherit it.
{
  const {buildings}=json(territory+'b/17_2.json');
  const i=buildings.findIndex(b=>b.id==='cat-8739501YJ3983H_part1-0');
  assert.ok(i>=0);
  const lot=buildings[i],profile=packed(territory+'building-fabric/2_0.bin')['17_2'][i];
  const draw=(shape,opts)=>buildBuildingBatch([shape],[profile],(x,z)=>12+(x-z)*.003,opts);
  const trim=batch=>batch.archData.filter((v,j)=>j%4===1&&v===-4).length;
  for(const fine of [false,true]){
    const batch=draw(lot,{fine});
    // Centre plus four high windows with a frame and a pane each.
    assert.equal(trim(batch),262+4*8);
    assert.ok(batch.position.every(Number.isFinite));
    assert.deepEqual(batch.rows[0].rings,lot.rings);
    assert.ok([11,0,1,2,3].every(edge=>/^s+$/.test(batch.rows[0].edgeKinds[edge])));
    const single=structuredClone(lot);
    single.rings[0][11][0]+=.2;
    assert.equal(trim(draw(single,{fine})),262+2*8);
  }
  assert.equal(trim(draw(lot,{overview:true})),0);
  const other=structuredClone(lot);
  other.rings[0][0][0]+=.2;
  assert.equal(trim(draw(other,{})),0);
}
const report=json('research/regional-buildings/coverage.json');
const contextReport=json('research/regional-buildings/adjoining.json');
const unique=new Set(),tiles=new Set();
for(const name of ['puerto','coast','almarda','marjal','palancia']){
  const data=await decodeAtlasPayload(new Response(file(assets+'data/'+name+'-fachadas.bin')));
  const path=assets+'data/'+(name==='puerto'?'port':name)+'-cartography.json';
  const {buildings}=packed(path+'.gz');
  assert.equal(data.schema,2);assert.equal(data.region,name);
  assert.equal(buildings.length,report[name].parts);
  assert.equal(Object.keys(data.parts).length,buildings.length);
  assert.equal(data.sectors.length,report[name].sectors);
  let entries=0,measured=0;
  for(const {id,coordinates} of buildings){
    const [sector,year,use,mask,door,roof,exposure]=data.parts[id];
    assert.ok(data.sectors[sector]&&data.usage[use],id);
    unique.add(id);tiles.add(data.sectors[sector]);
    assert.ok(Number.isInteger(year)&&year>=0,id);
    const edges=mask.split('/');
    assert.equal(edges.length,coordinates.length-1,id);
    assert.ok(edges.every(e=>/^[fcs?]+$/.test(e)),id);
    // Missing trailing exposure digits denote zero sky occlusion.
    if(exposure)assert.ok(exposure.length<=edges.length,id);
    if(door){
      entries++;
      const [edge,t]=door;
      assert.ok(t>=0&&t<=1,id);
      const classes=edges[edge];
      assert.equal(classes[Math.min(classes.length-1,Math.floor(t*classes.length))],'f',id);
    }
    if(roof){
      measured++;assert.equal(roof.length,4,id);
      // A single pitch has no ridge. UTM normals are expressed in the
      // equirectangular Atlas basis, whose local scale differs by up to 0.25%.
      assert.ok(roof.every((v,i)=>Number.isFinite(v)||(i===2&&v===null)),id);
      assert.ok(Math.abs(Math.hypot(roof[0],roof[1])-1)<.003,id);
    }
  }
  assert.equal(entries,report[name].portal);
  assert.equal(measured,report[name].profiles);
  console.log(name,buildings.length,'parts,',entries,'entries,',measured,'fitted roofs');
}
assert.equal(unique.size,report.unique.atlas);assert.equal(tiles.size,report.unique.atlasSectors);
const world=json(territory+'world.json'),context=packed(territory+'adjoining.bin');
const combined=sectorsWithContext(world),keys=Object.keys(sectorIndex);
assert.equal(combined.length,world.sectors.length+contextReport.added);
assert.deepEqual(combined.map(s=>s.id).sort(),keys.sort());
const municipal=new Set(),neighbours=new Set();
let roofs=0;
for(const {id,count,url} of combined){
  const [parts,fitted]=sectorIndex[id];
  assert.equal(count,parts,id);roofs+=fitted;
  if(url!=='adjoining.bin'){
    const {buildings}=json(territory+url);
    for(const b of buildings)municipal.add(b.id);
  }
  if(context.tiles[id]){
    const {buildings,profiles}=contextBuildings(id,context);
    assert.equal(buildings.length,profiles.length);
    for(const [i,b] of buildings.entries()){
      assert.equal(b.id,profiles[i][0]);
      assert.equal(b.rings[0].length,profiles[i][1].split('/').length,b.id);
      assert.ok(b.height>0&&b.usage&&b.rings[0].length>=3,b.id);
      assert.ok(!neighbours.has(b.id),b.id);
      neighbours.add(b.id);
    }
  }
  for(const suffix of ['','/aerea']){
    const hash='#simulador/sector/'+id+suffix;
    assert.equal(sectorHash(readSector(hash)),hash);
    assert.equal(readSector('#sector/'+id+suffix),null);
  }
}
assert.equal(municipal.size,report.unique.sim);
assert.equal(neighbours.size,contextReport.parts);
assert.ok([...neighbours].every(id=>!municipal.has(id)&&unique.has(id)));
assert.equal([...unique].filter(id=>municipal.has(id)||municipal.has('osm-'+id)).length,report.unique.aligned);
assert.ok(roofs>=925);
for(const id of ['__proto__','constructor','../world','0_0/foo','%2F','invalid']){
  assert.equal(readSector('#simulador/sector/'+id),null);
}
assert.deepEqual(sectors.map(s=>s.id).sort(),Object.keys(sectorSheets).sort());
for(const scene of sectors){
  const [x,z,w,h]=sectorSheets[scene.id];
  assert.ok(scene.near[0]>=x&&scene.near[0]<=x+w&&scene.near[1]>=z&&scene.near[1]<=z+h,scene.id);
  assert.equal(file(territory+'edificios/'+scene.id+'.jpg').readUInt16BE(),0xffd8);
  assert.ok(sectorIndex[scene.key],scene.key);
  for(const sim of [false,true])for(const aerial of [false,true]){
    const parsed=readSector(sectorHash({...scene,aerial},sim));
    assert.equal(parsed.id,scene.id);assert.equal(parsed.aerial,aerial);
    for(const aspect of [320/568,820/1180,1440/900,844/390]){
      const {target,position,fov}=sectorPose(parsed,T,(x,z)=>({x,z}),()=>5,aspect);
      assert.ok(position.distanceTo(target)>1&&position.y>=6.8&&fov>=20&&fov<80,scene.id);
    }
  }
}
const data=packed(territory+'building-fabric/2_0.bin');
const cd=json(territory+'b/16_1.json');
const result=buildBuildingBatch(cd.buildings,data['16_1'],()=>3,{fine:true});
const totals={fronts:0,doors:0,windows:0};
for(const row of result.rows.filter(r=>r.type==='ciudadDormida')){
  for(const k in totals)totals[k]+=row.study[k];
}
assert.deepEqual(totals,{fronts:67,doors:22,windows:738});
const gola=json(territory+'b/20_-10.json').buildings.filter(b=>b.id.startsWith('cat-0497201YJ4909N_'));
const courtyards=buildBuildingBatch(gola,null,()=>2,{fine:true});
assert.equal(courtyards.rows.reduce((total,row)=>total+(row.study?.courts||0),0),9);
assert.ok(courtyards.position.every(Number.isFinite));
// One glass quad per opening, plus two door leaves and the transom in
// each stairwell. Neither grilles nor lowered blinds should glow at night.
for(const [batch,panes] of [[result,738+22*3],[courtyards,9*4]]){
  let total=0,lit=0;
  for(let i=0;i<batch.archData.length;i+=4){
    if(batch.archData[i+1]!==-5)continue;
    const tone=batch.archData[i+2];
    assert.ok(tone>=0&&tone<=100);
    if(tone>=73)lit++;
    total++;
  }
  assert.equal(total,panes*4);
  assert.ok(lit>0&&lit<total*.5);
}
for(const k of ['position','color','uv','archMetric'])assert.ok(result[k].every(Number.isFinite),k);
assert.ok(result.index.every(i=>i<result.position.length/3));
const mesh=regionalGeometry(result);
for(const [name,attr] of Object.entries(mesh.attributes))assert.equal(attr.count,mesh.attributes.position.count,name);
assert.ok(Number.isFinite(mesh.boundingSphere.radius));
mesh.dispose();
const style={plain:false,spacing:3,storey:3,domestic:true};
assert.match(facadeBays(style,'s',14,7,0),/^s+$/);
assert.match(facadeBays(style,'?',14,7,0),/^s+$/);
const tiny={text:'Sagunto, Puerto y costa'},plain=JSON.stringify(tiny),gz=gzipSync(plain);
const original=globalThis.DecompressionStream;
try{
  globalThis.DecompressionStream=undefined;
  for(const bytes of [plain,gz])assert.deepEqual(await decodeAtlasPayload(new Response(bytes)),tiny);
  await assert.rejects(decodeAtlasPayload(new Response(gz.subarray(0,12))));
}finally{globalThis.DecompressionStream=original;}
console.log('PASS',keys.length,'sectors,',municipal.size+neighbours.size,'parts,',roofs,'profiles,',sectors.length,'scenes');
