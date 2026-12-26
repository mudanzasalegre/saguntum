// Independent adversarial geometries for the metric pavement clipper.
// These are deliberately tiny relative to the 160 m production cells.
import assert from 'node:assert/strict';
import {cityPaving} from '../../dist/js/ciudad-malla.js';
import {createPavingTessellator} from '../../dist/js/conforming-paving.js';
const layers=['asphalt','kerb','slab','zebra'];
const colours=Object.fromEntries(layers.map((name,i)=>[name,[null,null,[0,.12,.096,.013][i]]]));
const square=(x,z,u,v)=>[x,z,x,v,u,v,u,z];
const cells=[
  [0,0,square(0,0,3200,3200)],
  [0,0,square(0,0,1250,1250),square(355,310,380,328),square(705,889,1032,914)],
  [0,0,[44,35,44,1432,98,1432,98,59,132,59,132,1432,186,1432,186,35]],
  [0,0,[2500,0,2500,1911,2788,1492,2871,1955,3870,2431,4122,44,3834,42,2731,1323]],
  [0,0,[0,0,0,3200,3200,3200]],
  [0,0,[0,0,1250,1250,1793,1800,1793,1749,600,0]],
  [0,0,[6000,0,6500,500,7000,0,6825,0,6500,325,6175,0]],
  [0,0,[3200,3200,3200,3360,3360,3360,3360,3200]],
  [0,0,[12750,15885,12750,16000,16000,16000,16000,15750]],
  [0,0,[0,0,0,15,16000,15999,16000,15984]],
];
function area(q){
  let a=0;
  for(let i=0,k=q.length-2;i<q.length;k=i,i+=2)a+=q[i]*q[k+1]-q[k]*q[i+1];
  return Math.abs(a)/20000;
}
function asPoints(q){
  const r=[];
  for(let i=0;i<q.length;i+=2)r.push({x:q[i]*.01,z:q[i+1]*.01});
  return r;
}
function count(clip,rows){
  let n=0,total=0;
  for(const [,,outer,...holes] of rows){
    const target=area(outer)-holes.reduce((v,q)=>v+area(q),0);
    let sum=0;
    clip.triangulate(asPoints(outer),holes.map(asPoints),(a,b,c)=>{
      const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
      const y=(a[1]+b[1]+c[1])/3;
      const dif=Math.abs(y-clip.at(x,z));assert(dif<.000015,String(dif));
      const d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);
      assert(d<1e-8,'orientación');
      sum+=Math.abs(d)*.5;
      n++;
    });
    assert(Math.abs(sum-target)<.000015,JSON.stringify({sum,target,outer}));
    total+=sum;
  }
  return {n,total};
}
for(const steps of [50,64]){
  const step=160/steps;
  const stock=createPavingTessellator((x,z)=>12+.03*x+.05*z+.22*Math.sin(x*.31)*Math.cos(.923*z),{step,offset:.206});
  const params={step,steps,cells,cityFirst:0,layers,colours};
  assert.equal(stock,cityPaving(stock,{...params,cityFirst:undefined}));
  const clip=cityPaving(stock,params);
  const old=count(stock,cells),now=count({...clip,at:stock.at},cells);
  assert(now.n<old.n);assert(clip.info.fast>=7);
  const street=[0,0,square(250,250,4250,4250)],edge=[1,0,square(4250,250,4267,4250)];
  const withKerb=cityPaving(stock,{...params,cells:[street,edge]});
  let before=0,after=0;
  const p={x:42.5,z:2.5},q={x:42.5,z:42.5};
  withKerb.triangulate(asPoints(street[2]),[],()=>{});
  withKerb.edge(p,q,()=>before++);
  withKerb.triangulate(asPoints(edge[2]),[],()=>{});
  withKerb.edge(q,p,()=>after++);
  assert.equal(0,before);assert(after>0);
  console.log(steps,old.n,now.n,clip.info);
}
