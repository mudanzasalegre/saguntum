// Numerical checks on the actual rendering path. The default uses dist only.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {read,out} from './inventario.mjs';
import {cityStreets,mergeCityStreets,file,base,tile} from './malla-calles.mjs';

function area(ring){
  let a=0;
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2)a+=ring[i]*ring[j+1]-ring[i+1]*ring[j];
  return Math.abs(a)*.00005;
}
function triangles(result){
  let projected=0,count=0;
  for(const [label,{positions:p,uv,rgb}] of Object.entries(result.buffers)){
    assert.equal(p.length%9,0);
    assert.equal(uv.length*3,p.length*2);
    assert.equal(rgb.length,p.length);
    assert.ok(p.every(Number.isFinite)&&uv.every(Number.isFinite),label);
    for(let i=0;i<p.length;i+=9){
      const cross=(p[i+3]-p[i])*(p[i+8]-p[i+2])-(p[i+5]-p[i+2])*(p[i+6]-p[i]);
      projected+=Math.abs(cross)*.5;
    }
    count+=p.length/9;
  }
  return [count,projected/result.scale];
}

const regions=process.argv.filter(s=>['puerto','sagunto','almarda'].includes(s));
if(!regions.length)regions.push('puerto');
for(const region of regions){
  const source=base(region),payload=read(file(region)),unchanged=JSON.stringify(source);
  const original=file(region,false).href;
  let mode='online',n=0;
  globalThis.fetch=async input=>{
    assert.equal(String(input),original);n++;
    if(mode==='offline')throw Error('offline');
    return mode==='online'?new Response(readFileSync(file(region))):new Response('bad file');
  };
  const full=await cityStreets(region,source);
  assert.notEqual(full,source);
  mode='offline';assert.equal(await cityStreets(region,source),source);
  mode='bad';assert.equal(await cityStreets(region,source),source);
  assert.equal(3,n);assert.equal(JSON.stringify(source),unchanged);
  const wrongKey=Object.keys(payload.tiles)[0];
  const wrong={...payload,tiles:{[wrongKey]:[[0,0,[0,0,10,10,15,-42]]]}};
  assert.equal(mergeCityStreets(region,source,wrong),source);
  assert.equal(mergeCityStreets(region,source,{...payload,v:3}),source);
  assert.equal(mergeCityStreets(region,full,payload),full);
  assert.equal(full.seams,source.seams);assert.equal(full.items,source.items);
  for(const [key,record] of Object.entries(source.tiles)){
    const row=full.tiles[key];
    assert.equal(row[1],record[1]);assert.equal(row[2],record[2]);
    assert.deepEqual(row[0].slice(0,record[0].length),record[0]);
  }
  const keys=Object.keys(payload.tiles),stats=[];
  for(const atlas of [false,true])for(const compact of [false,true]){
    const summary={region,atlas,compact,tiles:keys.length,mask:0,triangles:0,peak:0,worst:0,total:0,error:0,localPeak:0};
    const costs=new Map();
    for(const key of keys){
      const list=full.tiles[key][0].slice(source.tiles[key]?.[0].length||0);
      assert.equal(list.length,payload.tiles[key].length);
      let expected=0;
      for(const [index,angle,outer,...holes] of list)expected+=area(outer)-holes.reduce((n,r)=>n+area(r),0);
      const result=tile(full,key,{atlas,compact,cells:list,region,onlyPatch:true});
      const [count,projected]=triangles(result);
      const delta=Math.abs(expected-projected);
      summary.worst=Math.max(summary.worst,delta);
      summary.total+=expected;summary.error+=delta;
      summary.triangles+=count;summary.peak=Math.max(summary.peak,count);
      costs.set(key,count);
      for(const m of result.mask)if(m)summary.mask++;
      if(delta>Math.max(.45,expected*.0008))throw Error(key+' área '+[expected,projected,delta]);
    }
    for(const key of keys){
      const [i,j]=key.split('_').map(Number);
      let count=0;
      for(let x=i-1;x<=i+1;x++)for(let z=j-1;z<=j+1;z++)count+=costs.get(x+'_'+z)||0;
      summary.localPeak=Math.max(summary.localPeak,count);
    }
    assert(summary.mask>8000);assert(summary.error<summary.total*.00025);
    for(const k of ['total','error','worst'])summary[k]=+summary[k].toFixed(4);
    stats.push(summary);
  }
  console.table(stats);
  if(process.argv.includes('--guardar')){
    mkdirSync(out,{recursive:true});
    writeFileSync(new URL('calles-'+region+'.json',out),JSON.stringify(stats,null,2));
  }
}
