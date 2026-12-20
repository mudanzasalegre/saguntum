import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {streetInfill,nogueraParts,occupiedLot}=await import('../dist/js/street-infill.js');
const {galianoLots}=await import('../dist/js/puerto-galiano.js');
const {infill}=await import('../dist/js/street-infill-data.js');
const record=JSON.parse(readFileSync(new URL('./regional-buildings/infill.json',import.meta.url)));
const identity=(x,z)=>({x,z});
const ground=(x,z)=>5+.2*Math.cos(x*.023)*Math.sin(z*.036);

test('Las seis altas DGC se incorporan una sola vez. Las 24 piezas de la primera fase siguen en los ficheros base',()=>{
  const keys=Object.keys(record);
  assert.equal(keys.length,6);
  assert.equal(keys.reduce((n,k)=>n+record[k].parts,0),92);
  for(const [id,d] of Object.entries(infill)){
    assert.equal(d.levels.length,record[id].levels);
    assert.ok(d.levels.flat().some(p=>p[1].includes(2)),id);
    assert.ok(occupiedLot(...d.origin,.26));
  }
  for(const k of ['port','palancia']){
    const base=readFileSync(new URL('../dist/assets/data/'+k+'-cartography.json.gz',import.meta.url));
    const data=JSON.parse(gunzipSync(base));
    assert.equal(data.buildings.filter(b=>nogueraParts.has(b.id)).length,24);
  }
  const {group,replace}=streetInfill({heightAt:ground,projectUtm:identity,inside:x=>x>8230});
  assert.equal(replace.size,0);
  assert.ok(group.children.every(g=>g.userData.lot!=='primera'));
  assert.ok(group.children.some(g=>g.userData.lot==='segunda'));
  assert.ok(!occupiedLot(8391.5,732.5,.4));
  assert.ok(!occupiedLot(10224.18,-3648.72,.4));
});

for(const compact of [false,true])test('Manzanas y terrazas en las dos proyecciones · '+(compact?'táctil':'completa'),()=>{
  for(const projectUtm of [identity,(x,z)=>({x:x-.03*z-3561,z:z+.03*x+622})]){
    const {group,reserved,replace}=streetInfill({heightAt:ground,projectUtm,compact});
    assert.equal(new Set(group.children.map(g=>g.userData.lot)).size,9);
    assert.equal(reserved.length,9);
    assert.equal(replace.size,24);
    let tris=0,pools=0,bays=0;
    for(const g of group.children){
      const {origin,lot,windows}=g.userData;
      assert.ok(occupiedLot(...origin,.31));
      const plot=galianoLots.find(s=>s.id===lot);
      if(plot&&lot!=='primera')assert.deepEqual(origin,record[lot==='segunda'?'noguera':'allegro'].centres[0]);
      const bounds=new T.Box3().setFromObject(g);
      assert.ok(bounds.max.y>g.userData.base+(plot?26:5),lot);
      assert.ok(bounds.max.y<g.userData.base+31,lot);
      pools+=g.userData.pools;
      bays+=windows;
      assert.ok(windows>=15);
      assert.equal(g.children.filter(a=>a.material.userData.roomBays).length,1);
      for(const m of g.children){
        const {attributes:a,index}=m.geometry;
        for(const v of Object.values(a)){
          assert.equal(v.count,a.position.count);
          assert.ok(v.array.every(Number.isFinite));
        }
        assert.ok(index.array.every(i=>i<a.position.count));
        tris+=index.count/3;
        m.geometry.dispose();m.material.map.dispose();m.material.dispose();
      }
    }
    assert.equal(pools,6);
    assert.ok(bays>1400);
    assert.ok(tris<(compact?39700:55200));
  }
});
