import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {beachfront}=await import('../dist/js/puerto-playa.js');
const {sandEdge,beachPaths,shoreIds,openShades,beachParts,tennis}=await import('../dist/js/puerto-playa-data.js');
const {touchesFootprint}=await import('../dist/js/territory-collision.js');
const {atlasToUtm}=await import('../dist/js/sagunto-urban-extension.js');
const {insideRing,utmToAtlas}=await import('../dist/js/territory-coordinates.js');
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const {createHeightSampler,buildTerrainGeometry}=await import('../dist/js/terrain.js');
const {portMeshOptions}=await import('../dist/js/port.js');
const {beachSlope}=await import('../dist/js/puerto-orilla.js');
const {createUrbanSurface}=await import('../dist/js/urban-surface.js');
const basis=(x,z)=>({x,z});
const surface=beachfront({projectUtm:basis,heightAt:()=>2,sandHeight:beachSlope(()=>2)});
const data=JSON.parse(gunzipSync(readFileSync('dist/assets/territory/streets/puerto.bin')));
const represented=new Set(openShades),arms=[];
for(const [sector,parts] of Object.entries(data.tiles)){
  const [i,j]=sector.split('_').map(Number);
  for(const [k,x,z,a] of parts[1]){
    const name=data.items[k];
    if(!['palm','pine','plane','phoenix','light-globe','light-double','bench','basket','bay','park','small'].includes(name))continue;
    const u=i*160+x/100,v=j*160+z/100;
    if(u<9150||u>9570||v<523||v>1753)continue;
    arms.push([u,v,name]);
  }
}
test('sólo se sustituyen las parcelas del estudio y dos envolventes OSM del Atlas',()=>{
 const rows=['18_1','18_2','18_3'].flatMap(id=>JSON.parse(readFileSync('dist/assets/territory/b/'+id+'.json')).buildings);
 const port=JSON.parse(gunzipSync(readFileSync('dist/assets/data/port-cartography.json.gz')));
 const ids=new Set(port.buildings.map(r=>String(r.id)));
 assert.equal(shoreIds.size,23);assert.equal(beachParts.length,21);assert.equal(represented.size,9);
 assert.equal(rows.filter(row=>shoreIds.has(row.id)).length,21);
 for(const id of shoreIds)assert.ok(ids.has(id),id);
 for(const [s,n,ring]of beachParts){
   const id='cat-'+(s?'9238601YJ3993G':'9441901YJ3994A')+'_part'+n+'-0';
   const row=rows.find(r=>r.id===id);
   assert.deepEqual(row.rings[0],ring,id);
 }
 assert.equal(represented.has('cat-9441901YJ3994A_part13-0'),true);
 assert.equal(represented.has('cat-9441901YJ3994A_part15-0'),false);
});
test('diez pasarelas y dos itinerarios de la plaza quedan libres a anchura peatonal',()=>{
 const closed=beachParts.filter(([s,n])=>!represented.has('cat-'+(s?'9238601YJ3993G':'9441901YJ3994A')+'_part'+n+'-0')).map(r=>[r[2]]);
 assert.equal(new Set(beachPaths.map(p=>p[0])).size,10);
 let n=0;
 for(const [id,path]of [...beachPaths,['sendero',[[9297.1,1059],[9351.6,1090]]],['acceso',[[9317,1076.4],[9318.2,1107.6]]]]){
   for(let k=1;k<path.length;k++){
     const [x,z]=path[k-1],[u,v]=path[k],l=Math.hypot(u-x,v-z);
     for(let i=0;i<l;i+=.28)for(const t of [-.61,0,.61]){
       const a=x+(u-x)*i/l-(v-z)*t/l,b=z+(v-z)*i/l+(u-x)*t/l;
       assert.ok(!surface.blocked(a,b,.327),id+' at '+a+'/'+b);
       assert.equal(closed.some(r=>touchesFootprint(a,b,.327,r)),false,id+' DGC at '+a+'/'+b);
       assert.equal(arms.some(([q,s])=>Math.hypot(q-a,s-b)<.66),false,id+' fixture at '+a+'/'+b);
       n++;
     }
   }
 }
 assert.equal(n,9687);
});
test('la parcela de la pérgola demolida ya no se ve como una nave. La lona da sombra sin muros',()=>{
 surface.group.updateMatrixWorld(true);
 const ray=new T.Raycaster(new T.Vector3(9315,3.8,1098),new T.Vector3(0,1,0));
 assert.equal(ray.intersectObject(surface.group,true).length,0);
 ray.ray.origin.set(9306.25,3.88,1099.85);
 assert.ok(ray.intersectObject(surface.group,true).some(s=>s.object.name.startsWith('Concòrdia')&&s.distance>1));
 for(const [x,z]of tennis)assert.equal(surface.blocked(x,z,.1),true);
 assert.equal(surface.blocked(9315,1098,.33),false);
});
test('los dos niveles de detalle conservan las estructuras y el arbolado no ocupa la playa húmeda',()=>{
 const elevation=JSON.parse(gunzipSync(readFileSync('dist/assets/data/port-elevation.json.gz')));
 const raw=createHeightSampler(elevation);
 const terrain=buildTerrainGeometry(elevation,raw,[],portMeshOptions);
 const projection=(x,z)=>project(...utmToAtlas(x,z));
 const water=JSON.parse(readFileSync('dist/assets/territory/world.json')).water[0];
 for(const model of [surface,beachfront({projectUtm:projection,heightAt:raw,meshHeightAt:terrain.meshHeightAt,sandHeight:beachSlope(raw,project,atlasToUtm),compact:true})]){
   const {stats,group}=model;
   assert.equal(stats.shades,22);assert.equal(stats.posts,88);assert.equal(stats.courts,3);
   assert.equal(stats.kiosks,5);assert.equal(stats.footWashes,10);assert.ok(stats.panes>210);
   assert.ok(stats.meshes<=12&&stats.triangles<185000);
   let count=0;
   group.traverse(o=>{
     if(!o.geometry)return;
     for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),o.name);
     const g=o.geometry,idx=g.index;
     if(idx)assert.ok(idx.array.every(i=>i<g.attributes.position.count));
     count+=(idx?.count||g.attributes.position.count)/3*(o.count||1);
     if(o.isInstancedMesh&&model===surface){
       for(let i=0;i<o.count;i++){
         const {array}=o.instanceMatrix;
         assert.equal(insideRing(array[i*16+12],array[i*16+14],water.outer),false);
       }
     }
   });
   assert.equal(count,stats.triangles);
 }
});


test('la malla gruesa no oculta el agua y ambos visores se encuentran al pie de la orilla',()=>{
 const source=name=>JSON.parse(gunzipSync(readFileSync('dist/assets/data/'+name+'.json.gz')));
 const elevation=source('port-elevation');
 const urban=createUrbanSurface({data:source('port-cartography'),project,heightAt:createHeightSampler(elevation),roadSampleStep:5});
 const coarse=beachSlope(urban.groundHeight,project,atlasToUtm,true);
 const terrain=buildTerrainGeometry(elevation,coarse,[],portMeshOptions);
 const grade=beachSlope(urban.groundHeight,project,atlasToUtm),sim=beachSlope(()=>.9);
 let n=0;
 for(let j=1;j<sandEdge.length;j++){
   const [x,z]=sandEdge[j-1],[u,v]=sandEdge[j];
   for(let t=0;t<1;t+=.037){
     const px=x+(u-x)*t,pz=z+(v-z)*t;
     if(pz<=686||pz>=1730)continue;
     const a=project(...utmToAtlas(px,pz));
     assert.ok(terrain.meshHeightAt(a.x,a.z)<.08,[px,pz,terrain.meshHeightAt(a.x,a.z)].join("/"));
     assert.ok(Math.abs(grade(a.x,a.z)-.061)<1e-5);
     assert.ok(Math.abs(sim(px,pz)-.061)<1e-5);
     assert.equal(sim(px-32,pz),.9);
     n++;
   }
 }
 assert.equal(n,375);
});
