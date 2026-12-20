import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {basinColliders,registerBasins,drawBasins,rippleMap} from '../dist/js/courtyard-water.js';
import {touchesFootprint} from '../dist/js/territory-collision.js';

const report=JSON.parse(readFileSync(new URL('./regional-buildings/avenues.json',import.meta.url)));
const registry=JSON.parse(readFileSync(new URL('./regional-buildings/courtyards.json',import.meta.url)));
const plan=id=>JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/territory/streets/'+id+'.bin',import.meta.url))));
const identity=(x,z)=>({x,z}),steep=(x,z)=>37+Math.cos(x*.041)+Math.sin(z*.038);

function area(flat){
  let a=0;
  for(let i=0,j=flat.length-2;i<flat.length;j=i,i+=2)a+=flat[i]*flat[j+1]-flat[i+1]*flat[j];
  return Math.abs(a/20000);
}

for(const [id,spec] of Object.entries(report)){
  test(id+' · los vasos son horizontales y el borde sigue el polígono con sus entrantes',()=>{
    const d=plan(id);
    const present=new Set(registry.water[id].map(([inside])=>inside.join(',')));
    let count=0,crossed=0;
    for(const [k,[,,v]] of Object.entries(d.tiles)){
      if(!v)continue;
      const [x,z]=k.split('_').map(n=>Number(n)*d.step);
      const basins=registerBasins(v,x,z,identity,steep);
      assert.equal(basins.length,v.length);
      for(const row of basins){
        const buffers={};
        const [,inner,outer,level]=row;
        const outline=row[1].map((n,i)=>n+100*((i%2)?z:x)).join(',');
        assert.ok(present.delete(outline),'El contorno es único y coincide con el registro a un centímetro');
        drawBasins(buffers,[row],[0,0,1,0,0,1],[x,z]);
        if(outer.some(c=>c<0||c>16000))crossed++;
        let water=0;
        for(const [kind,b] of Object.entries(buffers)){
          const p=b.positions;
          assert.equal(p.length,b.rgb.length);
          assert.equal(p.length*2/3,b.uv.length);
          assert.ok(p.every(Number.isFinite));
          let total=0;
          for(let i=0;i<p.length;i+=9){
            const a=(p[i+6]-p[i])*(p[i+5]-p[i+2])-(p[i+8]-p[i+2])*(p[i+3]-p[i]);
            assert.ok(a>=-1e-8,'normal '+kind+' '+a);
            if(kind==='pool'){
              assert.equal(p[i+1],level);assert.equal(p[i+4],level);assert.equal(p[i+7],level);
              water+=a/2;
            }
            total+=a/2;
          }
          assert.ok(Math.abs(total-(kind==='pool'?area(inner):area(outer)-area(inner)))<.0005,k+' '+total);
        }
        assert.ok(water>4.5);
        const [{rings}]=basinColliders([row],x,z);
        assert.ok(touchesFootprint(x+inner[0]/100,z+inner[1]/100,.03,rings));
        assert.ok(!touchesFootprint(x+560,z,.3,rings));
        count++;
      }
    }
    assert.deepEqual([...present],[],'Una acera o el mobiliario ha sustituido una piscina');
    assert.equal(count,spec.waterCourts);
    assert.equal(count,registry.counts[id].kept);
    assert.ok(count>=50&&crossed>0,id+' '+count+' '+crossed);
  });
}
test('El recorte no genera un vaso parcial y la luz de fondo tiene variación',()=>{
  const inner=[0,0,0,300,300,300,300,0],outer=[-20,-20,-20,320,320,320,320,-20];
  assert.equal(registerBasins([[0,inner,outer]],0,0,identity,steep,(x,z)=>x>0).length,0);
  const texture=rippleMap();
  assert.ok(new Set(texture.image.data).size>46);
  texture.dispose();
});
