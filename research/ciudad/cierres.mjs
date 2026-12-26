// Real worker and DEM in all four render modes. Verify the survey remains an
// optional addition, with the original paving masks and fixture inventory intact.
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {read,out,h} from './inventario.mjs';
import {file,base,mergeCityStreets,tile} from './malla-calles.mjs';
import {streetEdges,drawStreetEdges,touchesStreetEdge} from '../../dist/js/ciudad-cierres.js';
const {atlasToUtm}=await import('../../dist/js/sagunto-urban-extension.js');
const samples=[];
const zones=['puerto','sagunto','almarda'];
function peak(list){
  let max=0,key;
  for(const name of Object.keys(list)){
    const [i,j]=name.split('_').map(Number);
    let value=0;
    for(let x=i-1;x<=i+1;x++)for(let z=j-1;z<=j+1;z++)value+=list[x+'_'+z]??0;
    if(value>max){max=value;key=name;}
  }
  return {max,key};
}
const count=(batch)=>Object.values(batch).reduce((n,b)=>n+b.positions.length/9,0);
for(const region of zones){
  const stock=base(region),payload=read(file(region));
  const plan=mergeCityStreets(region,stock,payload);
  assert(plan.cityEdges&&Object.keys(plan.cityEdges).length);
  assert.equal(streetEdges(stock,{'0_0':[[1]]}),stock);
  assert.equal(streetEdges(stock,{'35_8':[[0,0,500,500,75,60,1]]}),stock);
  assert.equal(streetEdges(stock,{'35_8':[[0,0,500,500,75,0,4]]}),stock);
  for(const [key,items] of Object.entries(stock.tiles)){
    assert.equal(items[1],plan.tiles[key][1]);
    assert.equal(items[2],plan.tiles[key][2]);
  }
  const plan0={...plan,cityEdges:undefined};
  for(const compact of [false,true])for(const atlas of [false,true]){
    const all={},timing=[];
    let faces=0,draws=0,n=0,mask=0,ground=0,air=0,minDepth=999,worst='';
    for(const [key,edges] of Object.entries(plan.cityEdges)){
      const opt={region,compact,atlas};
      const current=tile(plan,key,opt),stock=tile(plan0,key,opt);
      assert.deepEqual(current.mask,stock.mask);mask+=current.mask.length;
      assert.deepEqual(current.visibility,stock.visibility);
      assert.deepEqual(current.grid,stock.grid);
      const {frame,grid,steps}=current;
      const args=[{},edges,frame,grid,steps,atlas?.166:.206];
      const start=performance.now();drawStreetEdges(...args);timing.push(performance.now()-start);
      const {positions:p,uv,rgb}=args[0].asphalt;
      assert(p.length===rgb.length&&2*p.length===uv.length*3&&p.length%9===0&&p.length>0);
      assert(p.every(Number.isFinite)&&uv.every(Number.isFinite));
      assert(rgb.every(x=>Number.isInteger(x)&&x>=0&&x<=255));
      all[key]=p.length/9;faces+=all[key];
      assert.equal(count(current.buffers)-count(stock.buffers),all[key]);
      if(!stock.buffers.asphalt)draws++;
      const [i,j]=key.split('_').map(Number);
      for(const row of edges){
        const [a,b,c,d,ht,rail]=row;
        const x=i*160+(a+c)*.005,z=j*160+(b+d)*.005;
        const test=(x,z,y)=>touchesStreetEdge([row],x,z,i,j,.29,y,()=>12.1);
        assert(test(x,z,12.35));
        assert(!test(x,z,12.8+Math.max(ht,rail)*.01));n++;
        const dx=c-a,dz=d-b,span=Math.hypot(dx,dz);
        assert(!test(x+dz/span,z-dx/span,12.35));
      }
      // The first wall panel in every span carries the footing to -0.96 m.
      // Sample all lower edges at 10 cm intervals against the actual terrain.
      for(let k=0;k<p.length;k+=18){
        if(p[k+13]-p[k+1]<1.32||p[k+7]-p[k+4]<1.32)continue;
        if(Math.hypot(p[k]-p[k+3],p[k+2]-p[k+5])<.15)continue;
        const y0=.5*(p[k+1]+p[k+4]);
        const actual=(x,z)=>{const u=atlas?atlasToUtm(x,z):{x,z};return h(u.x,u.z);};
        if(y0>actual(p[k],p[k+2])+.5)continue;
        const n=Math.max(2,Math.ceil(Math.hypot(p[k]-p[k+3],p[k+2]-p[k+5])/.10));
        for(let l=0;l<=n;l++){
          const a=l/n,b=1-a,x=p[k]*b+p[k+3]*a,z=p[k+2]*b+p[k+5]*a,y=p[k+1]*b+p[k+4]*a;
          const depth=actual(x,z)-y;
          if(depth<minDepth){minDepth=depth;worst=key;}
          if(depth<-.02)air++;
          ground++;
        }
      }
    }
    assert(!air&&minDepth>.07,JSON.stringify({air,minDepth,worst}));
    const p=peak(all);timing.sort((a,b)=>a-b);
    samples.push({region,compact,atlas,n,faces,peak:p.max,draws,mask,ground,air,minDepth:+minDepth.toFixed(3),
      worst,p95:+timing[Math.floor(timing.length*.95)].toFixed(3)});
  }
}
console.table(samples);
if(process.argv.includes('--guardar')){
  mkdirSync(out,{recursive:true});
  writeFileSync(new URL('perfil-cierres.json',out),JSON.stringify(samples,null,2));
}
