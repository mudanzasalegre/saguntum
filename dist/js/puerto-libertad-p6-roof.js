// Libertad, RC8637317YJ3983N P6 rear body only.
// CNIG third-coverage interior plateau (regional 2023–24) and ICV 2025 roof location; no public openings.
// Preserve stock wall datum and zero-rim upper silhouette. Exact Classic stock remains close.
const id="cat-8637317YJ3983N_part6-0",ring=[[8487.6,1424.1],[8488,1423.4],[8485.5,1421.8],[8485.3,1421.6],[8482.4,1426.1],[8485.1,1427.8]];
const fabricRow=[id,"s/s/s/s/s/s",null,null,2009,"467664"];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function libertadP6Top(b,rings,floor,fabric){
 if(b?.id!==id||b.usage!=="residential"||b.heightSource!=="lidar"||b.height!==13.6||b.levels!==5||
    b.roofColor!=="#c3baaf"||!same(rings,[ring])||!same(fabric,fabricRow)||
    !Number.isFinite(floor)||floor<3.75||floor>4.5||20.295<floor+b.height+.5)return null;
 return 20.295;
}

// Distant LOD: restore v91 P6 metadata, replacing only the rounded outline
// with its exact cadastral ring. Resolve the common seam in the current P5
// representation along its exact shared P6 and P2 boundary; keep all unrelated
// exterior vertices. No arbitrary clipping or change to P5 roof/material.
const sector="16_2";
const old5=["8637317YJ3983N_part5-0",130,11968915,0,[[965,852,974,839,979,842,983,836,971,828,959,848]]];
const old6=["8637317YJ3983N_part6-0",136,12827311,0,[[970,856,976,847,971,843,965,852]],40];
const pair5=[...old5.slice(0,4),[[964.8,852.2,970.6,843.2,971,843.6,974.2,838.6,979.2,841.8,980.4,840,983,836,971,828,959,848]]];
const pair6=[...old6.slice(0,4),[[975.2,848.2,976,846.8,971,843.6,970.6,843.2,964.8,852.2,970.2,855.6]],old6[5]];
const neighbors=[
 ["8637318YJ3983N_part2-0",90,11246219,0,[[954,853,963,840,950,832,942,844]]],
 ["8637312YJ3983H_part5-0",70,13024946,0,[[992,877,1004,859,996,854,992,859,988,857,980,870]]],
 ["8637306YJ3983H_part3-0",80,10523008,0,[[993,829,1004,813,991,805,981,820]]]
];
const rawId=r=>r[0]?.startsWith(":cat-")?r[0].slice(5):r[0]?.startsWith("cat-")?r[0].slice(4):r[0];
const bounds=(r,sx,sz)=>{
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const loop of r[4])for(let i=0;i<loop.length;i+=2){
  const x=sx*500+.5*loop[i],z=sz*500+.5*loop[i+1];
  x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
 }
 return [x0,z0,x1,z1];
};
const groundOK=(r,h)=>r[4].every(loop=>loop.every((v,i)=>i%2!==0||
   (()=>{const y=h(8000+v/2,1000+loop[i+1]/2);return Number.isFinite(y)&&y>=3.75&&y<=4.5;})()));
export function withLibertadP5P6Seam(parcels,key,heightAt){
 if(key!=="aerial-puerto"||!Array.isArray(parcels[sector])||typeof heightAt!=="function")return null;
 const low=[],high=[],intrusions=[];
 for(const [k,rows] of Object.entries(parcels)){
  const [sx,sz]=k.split("_").map(Number);
  for(const r of rows){
   const id=rawId(r);
   if(id===old5[0]){low.push([k,r]);continue;}
   if(id===old6[0]){high.push([k,r]);continue;}
   const [x0,z0,x1,z1]=bounds(r,sx,sz);
   if(x0<8491.5&&x1>8479.5&&z0<1427.8&&z1>1414)intrusions.push([k,r]);
  }
 }
 if(low.length!==1||low[0][0]!==sector||high.length>1||
    intrusions.length!==neighbors.length||!neighbors.every(w=>intrusions.filter(([k,r])=>k===sector&&same(r,w)).length===1)||
    ![old5,old6,pair5,pair6].every(r=>groundOK(r,heightAt)))return null;
 const lo=low[0][1],hi=high[0]?.[1];
 if(same(lo,pair5)&&high.length===1&&high[0][0]===sector&&same(hi,pair6))return hi;
 if(!same(lo,old5)||high.length!==0)return null;
 const next5=JSON.parse(JSON.stringify(pair5)),next6=JSON.parse(JSON.stringify(pair6));
 parcels[sector]=[...parcels[sector].map(r=>r===lo?next5:r),next6];
 return next6;
}
