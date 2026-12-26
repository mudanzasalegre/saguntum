// Check the actual masks before calling a low cadastral edge a visible wall.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {h,world,sectorData,read} from './inventario.mjs';
import {app,js,record} from './comun.mjs';
import {readDocument} from '../site-pack/read.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {canvasTestContext} from '../canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.matchMedia=()=>({matches:false});
globalThis.OffscreenCanvas=class{
  constructor(width,height){this.width=width;this.height=height;}
  getContext(){return canvasTestContext();}
};
globalThis.document={baseURI:app.href,createElement:()=>new OffscreenCanvas(1,1),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
globalThis.createImageBitmap=async src=>({width:src.width||2048,height:src.height||1024,close(){}});
globalThis.fetch=async input=>{
  const u=new URL(String(input),app);
  assert(u.href.startsWith(app.href),'Solo ficheros locales');
  try{return new Response(await readFile(u));}catch(e){
    if(e.code!=='ENOENT')throw e;
    return new Response('',{status:404});
  }
};
const [{createHeritage},{project},{theatreBuildingIds},{castleBuildingIds},{polygonDistance},T]=await Promise.all([
  js('territory-heritage'),js('territory-coordinates'),js('theatre'),js('castle'),js('urban-surface'),import('three')
]);
const refs={
  'cat-3556901YJ3935N_part1-0':'theatre',
  'cat-3556901YJ3935N_part2-0':'theatre',
  'osm-180732338':'castle',
  'osm-733198264':'castle',
  'cat-3557701YJ3935F_part1-0':'juderia',
  'cat-1015411YK4011N_part11-0':'almarda'
};
const rows={},results={};
for(const {id:sector} of world.sectors)for(const b of sectorData(sector).buildings)if(refs[b.id]){
  const X=b.rings[0].map(v=>v[0]),Z=b.rings[0].map(v=>v[1]);
  rows[b.id]={x:(Math.min(...X)+Math.max(...X))*.5,z:(Math.min(...Z)+Math.max(...Z))*.5,rings:b.rings,sector};
}
const scene=new T.Scene(),errors=[];
const sim=await createHeritage({scene,renderer:null,heightAt:h,project,mobile:true,onError:e=>errors.push(String(e.cause?.stack??e))});
function sample(key){
  for(const [id,row] of Object.entries(rows)){
    const state=results[id]??={};
    state.sector=row.sector;
    state[key]=sim.isReplaced(id,row.x,row.z,row.rings);
  }
}
sample('overview');
for(const focus of ['theatre','castle','juderia']){
  const id=Object.keys(rows).find(v=>refs[v]===focus);
  if(!id)continue;
  const {x,z}=rows[id];
  const start=errors.length;
  sim.update(x,z,50,focus,2,null,true);
  for(let tries=0;!sim.stats.loaded.includes(focus)&&tries<300&&errors.length===start;tries++)await delay(15);
  if(!sim.stats.loaded.includes(focus))console.warn('Visita no disponible',focus,sim.stats.loaded,errors);
  else sample(focus);
  sim.clear();
}
sim.dispose();
const docs=stem=>readDocument(new URL('assets/data/'+stem+'.json',app));
const classic=([lon,lat])=>({x:(lon+.278)*(111320*Math.cos(39.679*Math.PI/180)),z:(39.679-lat)*111320});
const area=docs('historic-context');
const blockers=[area.castlePolygon,area.theatrePolygon].map(r=>r.map(classic));
for(const [region,stem] of [['sagunto',''],['palancia','palancia-'],['almarda','almarda-']]){
  const map=docs(stem+'cartography');
  for(const [id,which] of Object.entries(refs)){
    const source=id.replace(/^osm-/,'');
    const b=map.buildings.find(r=>String(r.id)===source);
    if(!b)continue;
    const r=b.coordinates.map(classic);
    const excluded=theatreBuildingIds.has(source)||castleBuildingIds.has(source);
    const overlaps=region!=='almarda'&&blockers.some(p=>r.some(v=>polygonDistance(v.x,v.z,p)<4));
    const state=results[id]??={};
    const shape=map.terrainShape;
    const outside=shape&&r.some(v=>((v.x-shape.cx)/shape.rx)**2+((v.z-shape.cz)/shape.rz)**2>=1);
    state[region]=excluded?'id':overlaps?'perímetro':outside?'fuera de recorte':'sin exclusión fija';
  }
}
record('mascaras.json',{results,errors});
console.table(results);
assert.deepEqual(errors,[]);
for(const id of ['cat-3556901YJ3935N_part1-0','cat-3556901YJ3935N_part2-0']){
  for(const name of ['overview','theatre','castle','juderia'])assert.equal(results[id][name],true,id);
  for(const name of ['sagunto','palancia'])assert.equal(results[id][name],'id',id);
}
assert.equal(results['osm-180732338'].castle,true);
