import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {setTimeout as tick} from 'node:timers/promises';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {avenueGrade,drawAvenueTile} from '../dist/js/avenue-surface.js';
import {pavingBoundary,joinedHeight} from '../dist/js/avenue-joins.js';
registerThreeTestLoader();
const T=await import('three');
const {avenues}=await import('../dist/js/avenue-stream.js');
const {profiles}=await import('../dist/js/avenue-models.js');
const {available}=await import('./regional-buildings/parking.mjs');
const report=JSON.parse(readFileSync(new URL('./regional-buildings/avenues.json',import.meta.url)));
const plan=id=>readFileSync(new URL('../dist/assets/territory/streets/'+id+'.bin',import.meta.url));
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);

for(const [id,spec] of Object.entries(report))for(const steps of [50,64]){
  test(id+' '+steps+' · teselar la cobertura completa sin perder huecos ni alcorques',()=>{
    const bytes=plan(id);
    assert.equal(bytes.length,spec.bytes);
    const d=JSON.parse(gunzipSync(bytes));
    const {layers,items,tiles,step:size}=d;
    assert.equal(Object.keys(tiles).length,spec.tiles);
    let area=0,fixtures=0,columns=0,heads=0;
    for(const [key,[cells,symbols]] of Object.entries(tiles)){
      const origin=key.split('_').map(n=>Number(n)*size);
      const frame=[0,0,1,0,0,1];
      const grid=Float32Array.from({length:(steps+5)**2},(_,i)=>4+.57*Math.sin(i/23));
      const ties=pavingBoundary(d.seams?.[key],size,frame,(x,z)=>4+.16*x/size-.23*z/size,.102);
      const data={size,grid,steps,frame,cells,layers,resolution:320,base:steps===50?.206:.166,origin,atlas:steps===64,ties,batter:d.batter};
      const {mask,visibility,buffers}=drawAvenueTile(data);
      for(let i=0;i<mask.length;i++){
        if((mask[i]===0)!==(visibility[i]===0))assert.fail(id+' '+key+' máscara');
        if(visibility[i]===255&&(!mask[i-1]||!mask[i+1]||!mask[i-320]||!mask[i+320]))assert.fail('Recorte de terreno sin respaldo');
      }
      for(const {positions:p,rgb,uv} of Object.values(buffers)){
        assert.equal(p.length,rgb.length);
        assert.equal(p.length*2,uv.length*3);
        assert.equal(p.length%9,0);
        assert.ok(p.every(Number.isFinite)&&uv.every(Number.isFinite),key);
        for(let i=0;i<p.length;i+=9){
          area+=Math.abs((p[i+3]-p[i])*(p[i+8]-p[i+2])-(p[i+5]-p[i+2])*(p[i+6]-p[i]))*.5;
        }
      }
      for(const [index,u,v,a] of symbols){
        const kind=items[index];
        assert.ok(profiles[kind],kind);
        assert.ok(u>=0&&u<=16000&&v>=0&&v<=16000&&Number.isFinite(a));
        const x=origin[0]+u/100,z=origin[1]+v/100;
        if(kind.startsWith('light-')&&x>9840&&x<9940&&z>-2290&&z<-1608){
          columns++;heads+=kind==='light-beachpair'?2:1;
        }
        fixtures++;
      }
    }
    const expected=sum(spec.surfaces);
    assert.ok(Math.abs(area-expected)<expected*.0002,area+' m² / '+expected+' m²');
    assert.equal(fixtures,sum(spec.fixtures));
    if(id==='almarda'){
      assert.equal(columns,33);
      assert.equal(heads,39);
    }
  });
}
test('Los bordes de ambas mallas comparten la rasante frente al monumento',()=>{
  const ground=(x,z)=>13+.13*x-.027*z;
  for(const id of ['sagunto','puerto']){
    const {seams,step:size}=JSON.parse(gunzipSync(plan(id)));
    const lift=id==='sagunto'?.102:.034;
    const values=new Map();
    let contacts=0,duplicate=0;
    for(const [key,deltas] of Object.entries(seams)){
      const [x,z]=key.split('_').map(v=>+v*size);
      const ties=pavingBoundary(deltas,size,[x,z,1,0,0,1],ground,lift);
      assert(ties.every(Number.isFinite));
      for(let j=0;j<=size;j++)for(let i=0;i<=size;i++){
        const w=ties[2*(i+j*(size+1))];if(!w)continue;
        const h=ground(x+i,z+j);
        const y=joinedHeight(ties,size,i,j,h+.32);
        const addr=(x+i)*20000+z+j;
        if(values.has(addr)){duplicate++;assert.equal(values.get(addr),y);}
        else values.set(addr,y);
        if(w===1){
          assert(Math.abs(y-h-lift)<.00015);
          assert(Math.abs(joinedHeight(ties,size,i,j,h-.25)-y)<.00015);
          contacts++;
        }
      }
    }
    assert.ok(contacts>3000&&duplicate>10,id+' '+contacts+' '+duplicate);
  }
});
test('El ajuste en Tarongers solo recorta la carretera secundaria y no cambia la altura de paso',async()=>{
  const {atlasRoadMasks}=await import('../dist/js/territory-heritage-roadmask.js');
  const {noSurface}=await import('../dist/js/territory-heritage-paving.js');
  const {groundEffectsOf}=await import('../dist/js/territory-ground-effects.js');
  const heights=new Int16Array(81).fill(noSurface);
  for(let i=3;i<6;i++)for(let j=2;j<7;j++)heights[i*9+j]=5586;
  const control=heights.slice(),masks=atlasRoadMasks(),mat=new T.MeshStandardMaterial();
  masks.apply(mat);
  const {uniforms,packedMask}=groundEffectsOf(mat).paving;
  const grid={heights,width:9,height:9,metres:.32,left:3300,top:-710};
  masks.update([{pavement:grid,contextStats:{id:'plaza-mayor'}}]);
  const img=uniforms.atlasPaving0.value.image,packed=packedMask().map.value.image;
  for(const [i,v]of [[4,255],[3,128],[2,64],[1,0]]){
    assert.equal(img.data[i*9+4],v);
    assert.equal(packed.data[i*packed.width+4],v);
  }
  assert.deepEqual(grid.heights,control);
  masks.update([{pavement:{...grid},contextStats:{id:'castle'}}]);
  assert.equal(uniforms.atlasPaving0.value.image.data[2*9+4],0);
  masks.dispose();mat.dispose();
});
test('Las plazas compartidas con el Simulador dejan pasar peatones y vehículos',()=>{
  const slots=[];
  for(const id of Object.keys(report)){
    const {tiles,items,step}=JSON.parse(gunzipSync(plan(id)));
    const start=slots.length;
    for(const [key,[,objects]] of Object.entries(tiles)){
      const [x,z]=key.split('_').map(n=>Number(n)*step);
      for(const [i,u,v,a] of objects)if(items[i]==='bay')slots.push([x+u/100,z+v/100,a/1000]);
    }
    assert.ok(slots.length>start,id);
  }
  const {open,samples}=available(slots,.121);
  assert.ok(slots.length>1200&&samples>150000,slots.length+' plazas, '+samples+' muestras');
  assert.deepEqual(slots.filter((_,i)=>!open[i]),[]);
});
test('Dos baldosas contiguas comparten rasante en los dos visores y las dos densidades',()=>{
  for(const steps of [50,64])for(const atlas of [false,true]){
    const str=steps+5;
    const h=(x,z)=>12+Math.sin(.21*x+.43*z)+Math.cos(.64*z-.23*x)*.18;
    const fitted=i=>avenueGrade(Float32Array.from({length:str**2},(_,k)=>h(k%str+i*steps,Math.floor(k/str))),steps,atlas);
    const prev=fitted(0),next=fitted(1);
    for(let j=0;j<=steps;j++)assert.equal(prev[j*(steps+1)+steps],next[j*(steps+1)]);
  }
});
test('Conserva el fondo de un patio, incluso con un bordillo en el límite del recorte',()=>{
  const size=160,steps=50,frame=[0,0,1,0,0,1],origin=[-320,640],grid=new Float32Array((steps+5)**2).fill(-2);
  const cells=[[0,0,[0,0,16000,0,16000,16000,0,16000],[400,400,400,4000,4000,4000,4000,400]]];
  const {mask,buffers}=drawAvenueTile({size,grid,steps,frame,cells,layers:['slab'],resolution:320,base:.206,origin});
  assert.equal(mask[7],196);assert.equal(mask[12*320+12],0);
  assert.ok(buffers.paving.positions.every(Number.isFinite));
});
test('Recorrer las tres áreas, cambiar de barrio en plena carga, apagar y reabrir el viario',async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=async url=>new Response(plan(new URL(url).pathname.split('/').at(-1).slice(0,-4)));
  const parent=new T.Group(),blank=new T.Texture();
  const projection={mask:{value:blank},axisX:{value:new T.Vector3()},axisZ:{value:new T.Vector3()}};
  const roads=avenues({parent,projection,heightAt:(x,z)=>7+Math.sin(x*.021-z*.03),compact:true});
  try{
    roads.update(3310,-710,17,0);await tick();
    for(const [x,z] of [[10043,-4498],[10006,-2761],[9885,-1656],[3778,-874],[3567,-1019],[8474,1292],[10492,-5338]]){
      const start=performance.now();
      while(performance.now()-start<5000){
        roads.update(x,z,3,.9);
        if(roads.stats.ready)break;
        await tick();
      }
      const s=roads.stats;
      assert.ok(s.ready&&s.tiles<=9&&s.tiles>0&&s.errors===0&&s.placements>5&&s.triangles>1600,JSON.stringify(s));
      assert.ok(projection.mask.value!==blank);
      assert.ok(roads.lamps.length>0&&roads.lamps.every(p=>Number.isFinite(p.y+p.x+p.z)));
      assert.ok(Number.isFinite(roads.lift(x,z)));
      parent.traverse(o=>{
        if(!o.isInstancedMesh||!o.visible)return;
        assert.ok(o.count<=o.instanceMatrix.count&&o.instanceMatrix.array.every(Number.isFinite),o.name);
        assert.ok(Number.isFinite(o.boundingSphere.radius));
      });
    }
    const probe=async(x,z)=>{
      const start=performance.now();
      do{
        roads.update(x,z,3,.54);
        if(roads.stats.ready)return;
        await tick();
      }while(performance.now()-start<5000);
      assert.fail('Calle sin instalar '+x+' '+z);
    };
    // Sample the centre and two wheel tracks on the four ways forming
    // the trail, including both grid seams and the full ford.
    const delta=[[9538,540.3],[9539.3,525.7],[9543.6,514.7],[9564.4,488.5],
      [9587,460.1],[9594.6,441.9],[9599.5,430.1],[9603.7,420.2],[9651.5,328.9],
      [9677.9,288.9],[9707.1,235],[9715.4,215],[9725,197.2],[9781.1,77.1],
      [9788.7,58.6],[9799.1,32.8],[9809.2,7.9],[9812,0],[9818.5,-18.8],[9826.2,-45.4],[9831.2,-79.6]];
    let active='';
    for(let i=1;i<delta.length;i++){
      const [x0,z0]=delta[i-1],[x1,z1]=delta[i];
      const dist=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/dist,dz=(z1-z0)/dist;
      for(let t=.5;t<dist;t+=1.25){
        const x=x0+t*dx,z=z0+t*dz,key=Math.floor(x/160)+'_'+Math.floor(z/160);
        if(active!==key){await probe(x,z);active=key;}
        for(const lane of [-2,0,2]){
          const u=x-lane*dz,v=z+lane*dx,hit=roads.covers(u,v);
          // The south end joins the asphalt at the first street.
          if(i===1&&t<6&&hit===100)continue;
          assert.equal(hit,125,'Vado y sendero '+[x,z,lane]);
          assert.ok(Math.abs(roads.walkTop(u,v)-roads.lift(u,v)-7-Math.sin(u*.021-v*.03)-.20)<.0001);
        }
      }
    }
    const deltaAreas=report.puerto.surfaces;
    assert.ok(Math.abs(deltaAreas.ford-75.9*5)<.2);
    assert.ok(Math.abs(deltaAreas.fordJoint-15*.043*5)<.05);
    await probe(10015,-4470);
    assert.ok(roads.collides(10007.5,-4421.3,.19,7.1));
    assert.ok(!roads.collides(10019.8,-4471.8,.19,7.1),'Se puede cruzar sobre el paso de la acequia');
    assert.ok(!roads.collides(10007.5,-4421.3,.19,12),'Vuelo sobre la acequia');
    await probe(10204,-3653);
    const visit=(u,v)=>[10172.98+Math.cos(.278)*u-Math.sin(.278)*v,-3645.33+Math.sin(.278)*u+Math.cos(.278)*v];
    assert.ok(roads.collides(...visit(1.25,-11.57),.22,7.1),'Coche junto al bordillo');
    roads.update(10204,-3653,3,.54,false);
    assert.ok(!roads.collides(...visit(1.25,-11.57),.22,7.1),'Retirar el vehículo retira también su colisión');
    roads.update(10204,-3653,3,.54,true);
    assert.ok(roads.collides(...visit(1.25,-11.57),.22,7.1));
    assert.ok(roads.collides(...visit(13.19,-11.085),.22,7.1),'Contenedor en el arcén');
    for(let i=1;i<10;i++){
      const p=visit(28.22,-i);
      assert.ok(!roads.collides(...p,.19,7.1),'Salida despejada hacia el paso de peatones');
      assert.equal(roads.covers(...p),203,'Pavimento de orientación');
    }
    assert.equal(report.almarda.fixtures.phoenix,2);
    assert.equal(report.almarda.fixtures.rack,4);
    assert.equal(report.almarda.fixtures.myrtle,6);
    roads.setNight(0);roads.update(0,0,500,0);
    assert.equal(roads.stats.tiles,0);assert.equal(roads.stats.triangles,0);assert.equal(roads.lamps.length,0);
    assert.equal(roads.covers(10492,-5338),0);
    assert.ok(projection.mask.value===blank);
    roads.update(10043,-4498,5,0);
    await tick();roads.update(10043,-4498,5,0);
  }finally{roads.dispose();blank.dispose();globalThis.fetch=original;}
  assert.equal(parent.children.length,0);
});
