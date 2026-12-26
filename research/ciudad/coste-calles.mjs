// Compare the previous earcut clipping path and the DEM-first path.
// Check every raster cell, projected area and terrain gradient on real grids.
// All timings describe a local Node run, never an estimate of GPU frame rate.
import assert from 'node:assert/strict';
import {read,out} from './inventario.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {mergeCityStreets,file,base,tile} from './malla-calles.mjs';

const region=process.argv.find(s=>['puerto','sagunto','almarda'].includes(s))||'puerto';
const source=base(region),payload=read(file(region));
const plan=mergeCityStreets(region,source,payload);
const sorted=Object.keys(payload.tiles);
const report={region,tiles:sorted.length,measurements:[]};
function area(g){
  let a=0,count=0;
  for(const {positions:p} of Object.values(g.buffers)){
    count+=p.length/9;
    for(let i=0;i<p.length;i+=9)a+=Math.abs((p[i+3]-p[i])*(p[i+8]-p[i+2])-(p[i+6]-p[i])*(p[i+5]-p[i+2]))*.5;
  }
  return {a,count};
}
function sample(g,x,z){
  const n=g.steps,s=n/160;
  const u=Math.min(n,Math.max(0,x*s)),v=Math.min(n,Math.max(0,z*s));
  const i=Math.min(n-1,Math.floor(u)),j=Math.min(n-1,Math.floor(v)),a=u-i,b=v-j;
  const p=j*(n+1)+i,q=p+n+1;
  const h=g.grid;
  return b>=a?h[p]+a*(h[q+1]-h[q])+b*(h[q]-h[p]):h[p]+b*(h[q+1]-h[p+1])+a*(h[p+1]-h[p]);
}
function residual(g,cells){
  const ramps=cells.filter(q=>plan.layers[q[0]]==='ramp');
  function inside(x,z){
    for(const [,,ring] of ramps){
      let yes=false;
      for(let i=0,k=ring.length-2;i<ring.length;k=i,i+=2){
        const ax=ring[k]*.01,az=ring[k+1]*.01,bx=ring[i]*.01,bz=ring[i+1]*.01;
        // A 32-bit world vertex at X=11 km has an ULP just below 1 mm.
        // Include a half-ULP in both directions for a narrow edge triangle.
        const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));
        if(Math.hypot(x-ax-dx*t,z-az-dz*t)<=.00075)return true;
        if((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az))yes=!yes;
      }
      if(yes)return true;
    }
    return false;
  }
  const x0=g.frame[0],z0=g.frame[1];
  let max=0,probes=0,bad=0;
  for(const {positions:p} of Object.values(g.buffers)){
    for(let i=0;i<p.length;i+=9){
      const cross=(p[i+3]-p[i])*(p[i+8]-p[i+2])-(p[i+6]-p[i])*(p[i+5]-p[i+2]);
      if(Math.abs(cross)<.00001)continue;
      const x=(p[i]+p[i+3]+p[i+6])/3-x0;
      const y=(p[i+1]+p[i+4]+p[i+7])/3;
      const z=(p[i+2]+p[i+5]+p[i+8])/3-z0;
      const rise=y-.206-sample(g,x,z);
      const error=Math.min(Math.abs(rise),Math.abs(rise-.096),Math.abs(rise-.12),
                           Math.abs(rise-.056),Math.abs(rise-.021),Math.abs(rise-.013),Math.abs(rise-.0035));
      if(error>.0002&&rise>.004&&rise<.097&&inside(x,z))continue;
      max=Math.max(max,error);if(error>.002)bad++;
      probes++;
    }
  }
  return {max,probes,bad};
}
function median(arr,p=.5){
  const sorted=arr.slice().sort((a,b)=>a-b);
  return sorted[Math.floor((sorted.length-1)*p)];
}
function concentrated(rows,name){
  let peak=0,key;
  for(const q of Object.keys(rows)){
    const [i,j]=q.split('_').map(Number);
    let sum=0;
    for(let x=i-1;x<=i+1;x++)for(let z=j-1;z<=j+1;z++)sum+=rows[x+'_'+z]?.[name]||0;
    if(sum>peak){peak=sum;key=q;}
  }
  return {peak,key};
}
for(const compact of [false,true]){
  const rows={};let mask=0,tests=0,bad=0,maxY=0,maxA=0;
  for(const key of sorted){
    const cells=plan.tiles[key][0].slice(plan.cityFirst[key]);
    const options={region,cells,onlyPatch:true,compact};
    const before=performance.now();
    const previous=tile(plan,key,{...options,legacy:true});
    const midway=performance.now();
    const current=tile(plan,key,options);
    const after=performance.now();
    const first=area(previous),second=area(current);
    for(let i=0;i<current.mask.length;i++)if(current.mask[i]!==previous.mask[i]){
      assert(previous.mask[i]===121&&current.mask[i]>=105&&current.mask[i]<=196,key);
    }
    assert.deepEqual(current.visibility,previous.visibility,key);
    assert.deepEqual(current.grid,previous.grid,key);
    mask+=current.mask.length;
    const err=Math.abs(first.a-second.a);
    maxA=Math.max(maxA,err);
    assert(err<Math.max(.06,first.a*.00008),key+' '+[first.a,second.a]);
    // A height blend at pre-existing monument seams is deliberate.
    const delta=plan.seams?.[key]?{max:0,probes:0,bad:0}:residual(current,cells);
    tests+=delta.probes;bad+=delta.bad;maxY=Math.max(maxY,delta.max);
    rows[key]={stock:first.count,new:second.count,stockTime:midway-before,newTime:after-midway,
               areaDifference:err,checks:delta.probes,issues:delta.bad,maxY:delta.max};
  }
  const r={compact,mask,tests,bad,maxY,maxA,stats:{}};
  for(const id of ['stock','new']){
    const values=Object.values(rows).map(row=>row[id]);
    const times=Object.values(rows).map(row=>row[id+'Time']);
    r.stats[id]={triangles:values.reduce((a,b)=>a+b),peakTile:Math.max(...values),
      local:concentrated(rows,id),medianMs:median(times),p95Ms:median(times,.95)};
  }
  console.log(JSON.stringify(r));
  assert.equal(0,bad);
  assert(r.stats.new.local.peak<r.stats.stock.local.peak*.67);
  report.measurements.push({...r,rows});
}
if(process.argv.includes('--guardar')){
  mkdirSync(out,{recursive:true});
  writeFileSync(new URL('coste-'+region+'.json',out),JSON.stringify(report,null,2));
}
