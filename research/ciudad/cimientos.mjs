// Compare the interpolated lower perimeter of each exterior and courtyard
// wall against the sampled terrain. Unit metres. Rings use the exact grids of
// the two viewers, including the separately rounded aerial representation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atlas,read,h,world,sectorData,root} from './inventario.mjs';
import {js,protect,record} from './comun.mjs';
import {readDocument} from '../site-pack/read.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {createHeightSampler}=await import('../../dist/js/terrain.js');
const project=([lon,lat])=>[(lon+.278)*(111320*Math.cos(39.679*Math.PI/180)),(39.679-lat)*111320];
const reserved=new Set([...protect.manual,...protect.visit]);
// These cartographic stand-ins are visible while a dedicated model is
// absent. Only the generic wall's buried lower strip is eligible. See
// mascaras.mjs. The actual visit meshes and all roof profiles stay intact.
const contextBases=new Set(['osm-733198264','733198264','osm-180732338',
  'cat-3557701YJ3935F_part1-0','cat-1015411YK4011N_part11-0']);
let simulate=process.argv.includes('--verify'),foot=null;
if(simulate){
  const {prepareCiudad,ciudadFoot}=await js('ciudad-cubiertas');
  globalThis.fetch=async url=>new Response(readFileSync(url));
  if(!await prepareCiudad())throw Error('Missing data');
  foot=ciudadFoot;
}
const stats={},all={},ignore={},flagged=new Set();
function test(tag,id,rings,ground,depth=1.2){
  const w=stats[tag]??={records:0,edges:0,samples:0,wallLength:0,deepened:0,gaps:0,gap:0,protectedGaps:0};
  w.records++;
  const excluded=!contextBases.has(id)&&(reserved.has(id)||!/^cat-[A-Z0-9]{14}_(?:part\d+|parent)-\d+$/.test(id));
  for(const [k,ring] of rings.entries())for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    const len=Math.hypot(u-x,v-z);if(len<.01)continue;
    w.edges++;w.wallLength+=len;
    const a=ground(x,z)-depth,b=ground(u,v)-depth;
    const drop=simulate?foot(id,x,z,a,u,v,b,ground):0;
    if(drop>0)w.deepened++;
    if(excluded&&drop>0)throw Error('Protected record modified '+id);
    const n=Math.max(2,Math.ceil(len/(simulate?.155:.365)));
    w.samples+=n-1;
    let gap=-depth-drop,worst;
    for(let j=1;j<n;j++){
      const t=j/n,X=x+t*(u-x),Z=z+t*(v-z),y=ground(X,Z);
      const delta=a+t*(b-a)-y-drop;
      if(delta>gap){gap=delta;worst=[X,Z,y];}
    }
    if(!Number.isFinite(gap))throw Error('Invalid terrain '+id);
    if(gap>-.77&&!excluded)flagged.add(id);
    if(gap>0){
      const o=excluded?ignore:all;
      if(excluded)w.protectedGaps++;else {w.gaps++;w.gap=Math.max(w.gap,gap);}
      (o[tag]??=[]).push({id,k,i,len,gap,point:worst});
    }
  }
}
for(const {id} of world.sectors){
  for(const b of sectorData(id).buildings)test('territory',b.id,b.rings,h);
}
for(const key of ['sagunto','puerto','skyline','municipio']){
  const rows=atlas('aerial-buildings/'+key+'.bin');
  for(const [sector,list] of Object.entries(rows)){
    const [cx,cz]=sector.split('_').map(Number);
    for(const [code,,,,flat] of list){
      const id=code[0]===':'?code.slice(1):'cat-'+code;
      const rings=flat.map(r=>Array.from({length:r.length/2},(_,i)=>[r[2*i]*.5+cx*500,r[2*i+1]*.5+cz*500]));
      test('aerial',id,rings,h);
    }
  }
}
for(const tag of ['sagunto','puerto','coast','almarda','marjal','palancia']){
  const stem=tag==='sagunto'?'':tag==='puerto'?'port-':tag+'-';
  const doc=name=>readDocument(new URL('dist/assets/data/'+stem+name+'.json',root));
  const map=doc('cartography'),ground=createHeightSampler(doc('elevation'));
  const fabric=read(new URL('dist/assets/data/'+tag+'-fachadas.bin',root));
  for(const b of map.buildings){
    const rings=[b.coordinates,...(b.holes||[])].map(raw=>raw.map(project));
    test(tag,b.id,rings,ground,tag==='sagunto'||!fabric.parts[b.id]?1.3:1.2);
  }
}
const results={stats,all,ignore,candidates:[...flagged].sort()};
record(simulate?'muros-despues.json':'muros-antes.json',results);
console.table(stats);
console.log('partes a revisar',flagged.size);
if(simulate)for(const [name,w] of Object.entries(stats))assert.equal(w.gaps,0,name+' · pérdida de apoyo');
if(simulate)for(const [name,rows] of Object.entries(ignore))for(const {id} of rows){
  const theatre=/^cat-3556901YJ3935N_part[12]-0$/.test(id);
  const lapidary=['sagunto','palancia'].includes(name)&&id==='180732338';
  assert.ok(theatre||lapidary,'Comprobar máscara '+name+' · '+id);
}
