// Compare the directly rendered geometry and pedestrian masks on both grids.
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {read,out} from './inventario.mjs';
import {file,base,mergeCityStreets,tile} from './malla-calles.mjs';
import {drawAvenueTile} from '../../dist/js/avenue-surface.js';
function direct(compact){
  const steps=compact?50:64,resolution=compact?320:480;
  const frame=[0,0,1,0,0,1];
  const grid=new Float32Array((steps+5)**2);
  for(let j=0;j<steps+5;j++)for(let i=0;i<steps+5;i++)grid[j*(steps+5)+i]=12+.00567*160*(i-2)/steps+.013*160*(j-2)/steps;
  const cells=[
    [0,0,[1000,1000,1000,1400,1400,1400,1400,1000]],
    [1,0,[1400,1000,1400,1400,1543,1400,1543,1000]],
    [2,0,[1543,1000,1543,1400,1650,1400,1650,1000]],
    [3,0,[1100,1100,1100,1140,1300,1140,1300,1100]]
  ];
  const options={size:160,steps,frame,cells,cityFirst:0,layers:['asphalt','ramp','slab','zebra'],resolution,
    atlas:false,grid,origin:[0,0],base:.206,basins:[]};
  const data=drawAvenueTile(options);
  const xStart=Math.ceil(14*resolution/160-.5),xEnd=Math.ceil(15.43*resolution/160-.5);
  const readings=[];
  for(let x=xStart;x<xEnd;x++){
    const original=(x+.5)*160/resolution;
    const value=data.mask[Math.floor(12*resolution/160)*resolution+x];
    const expected=100+Math.round(5+91*(original-14)/1.43);
    assert.ok(Math.abs(value-expected)<=1,[value,expected]);
    readings.push(value);
  }
  assert(readings.length>=3&&readings[0]<130&&readings.at(-1)>170);
  const y=[],paint=[];
  for(const [kind,batch] of Object.entries(data.buffers)){
    const p=batch.positions;
    for(let i=0;i<p.length;i+=3){
      const offset=p[i+1]-(12+.206+.00567*p[i]+.013*p[i+2]);
      if(kind==='paving'&&p[i]>=13.999&&p[i]<=15.431&&offset>0)y.push(offset);
      if(kind==='asphalt'&&p[i]>=10.99&&p[i]<=13.01&&offset>0.001)paint.push(offset);
    }
  }
  assert(Math.abs(Math.min(...y)-.005)<.00001);
  assert(Math.abs(Math.max(...y)-.096)<.00001);
  assert(paint.length>2&&paint.every(z=>Math.abs(z-.0035)<.00001));
  return readings;
}
const stats=[];
for(const compact of [false,true])console.log('direct',compact,direct(compact));
for(const region of ['puerto','sagunto','almarda']){
  const payload=read(file(region));
  const plan=mergeCityStreets(region,base(region),payload);
  const keys=Object.keys(payload.tiles).filter(k=>payload.tiles[k].some(row=>payload.layers[row[0]]==='ramp'));
  for(const compact of [false,true])for(const atlas of [false,true]){
    const summary={region,compact,atlas,tiles:keys.length,total:0,sloped:0,low:255,high:0,unmodified:0};
    for(const key of keys){
      const cells=plan.tiles[key][0].slice(plan.cityFirst[key]);
      const opts={region,cells,compact,atlas,onlyPatch:true};
      const current=tile(plan,key,opts),baseline=tile(plan,key,{...opts,legacy:true});
      assert.deepEqual(current.visibility,baseline.visibility);
      assert.deepEqual(current.grid,baseline.grid);
      for(let i=0;i<current.mask.length;i++){
        const a=baseline.mask[i],b=current.mask[i];
        if(a!==121){assert.equal(a,b);summary.unmodified++;continue;}
        summary.total++;if(a!==b)summary.sloped++;
        assert(b>=105&&b<=196);
        summary.low=Math.min(summary.low,b);summary.high=Math.max(summary.high,b);
      }
    }
    assert(summary.sloped>summary.total*.83);
    stats.push(summary);
  }
}
console.table(stats);
if(process.argv.includes('--guardar')){
  mkdirSync(out,{recursive:true});
  writeFileSync(new URL('rebajes.json',out),JSON.stringify(stats,null,2));
}
