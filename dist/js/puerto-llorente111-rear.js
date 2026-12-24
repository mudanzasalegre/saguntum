// Teodoro Llorente 111 rear P3 only. Municipal address and 1974 fabric,
// CNIG third-coverage interior plateau, ICV 2025 and PNOA 2024 roof outline.
// Use a neutral approximate roof envelope, retaining existing parapet and
// lower-bay datum. No public rear openings are documented. Far ownership
// is handled by the separate guarded correction below.
const target={"id":"cat-8538503YJ3983H_part3-0","height":12,"heightSource":"lidar","usage":"residential","levels":4,"roofColor":"#a99e92","rings":[[[8448.3,1292],[8447.5,1291.4],[8448.6,1289.7],[8445.4,1287.7],[8441.8,1293.3],[8445.8,1296.1]]]};
const fabricRow=["cat-8538503YJ3983H_part3-0","c/c/s/s/s/s",null,null,1974,"nne6en"];
const classic=[[-0.2205214,39.659904],[-0.2205678,39.6599302],[-0.2205236,39.6599796],[-0.2204865,39.6599609],[-0.2205001,39.6599463],[-0.2204909,39.6599408],[-0.2205214,39.659904]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const datum=y=>Number.isFinite(y)&&y>=4.5&&y<=5.0,deck=22.5391,top=deck+.34;
export function llorente111P3Top(b,rings,floor,fabric,high){
 if(b?.id!==target.id||b.usage!==target.usage||b.heightSource!==target.heightSource||b.height!==target.height||b.levels!==target.levels||b.roofColor!==target.roofColor||!same(rings,target.rings)||!same(fabric,fabricRow)||!datum(floor)||!datum(high)||high<floor||top<floor+b.height+.5)return null;
 return top;
}
export function llorente111P3Classic(b,base,stockRoof){
 if(b?.id!==target.id||b.parentId!=="8538503YJ3983H"||b.height!==null||b.levels!==4||b.holes?.length||b.roofShape!==null||b.surfaceHeightEstimate!==14||b.surfaceHeightP95!==17.8||b.surfaceHeightSamples!==5||b.surfaceHeightCoverage!==1||b.roofColor!=="#a8a096"||!same(b.coordinates,classic)||!datum(base)||!Number.isFinite(stockRoof)||stockRoof<18.5||stockRoof>18.95)return null;
 return {base:deck-.08,deck};
}

// Exact far ownership repair for rear P3. Two existing rounded neighbours
// are trimmed only where their old simplifications enter the cadastral P3.
// Preserve original neighbour tops, tints and all other rows. A 0.5 mm
// defensive clearance at the two P2 corners prevents Float32 overlap.
// Three P3 seam nodes inset 0.2/3/0.2 mm (3 mm only at legacy corner)
// to avoid Earcut/Float32 slivers; 0.006392m² raw area loss, no sampled loss.
const oldFarP3=["8538503YJ3983H_part3-0",120,11116178,0,[[897,584,895,583,897,579,891,575,884,587,892,592]],24],oldFarQ1=["8538502YJ3983H_part2-0",70,10852492,0,[[884,587,901,559,891,553,879,571,884,574,882,578,877,575,873,581]]],oldFarQ2=["8538501YJ3983H_part2-0",50,11313809,0,[[869,627,892,592,873,581,866,591,873,596,870,599,863,595,851,615]]];
const newFarP3=["8538503YJ3983H_part3-0",120,11116178,0,[[896.5999999999985,584,895,582.8000000000002,897.2000000000007,579.4000000000001,890.9728717862963,575.5151203522842,890.7999999999993,575.4000000000001,883.5999999999985,586.5999999999999,884.0513572044874,586.9154617809168,888.0350119936265,589.7040201333143,891.5999999999985,592.1999999999998]],24],newFarQ1=["8538502YJ3983H_part2-0",70,10852492,0,[[884.0497867713457,586.9160713955052,883.5999999999985,586.5999999999999,890.7999999999993,575.4000000000001,890.9757227322007,575.5086474599839,901,559,891,553,879,571,884,574,882,578,877,575,873,581,884,587]]],newFarQ2=["8538501YJ3983H_part2-0",50,11313809,0,[[892,592,891.7944971536999,591.8810246679309,891.5999999999985,592.1999999999998,888.0347826086872,589.7043478260825,873,581,866,591,873,596,870,599,863,595,851,615,869,627]]];
const nearFarRows=[["8439619YJ3983H_part1-0",170,11707802,0,[[853,585,848,582,837,599,832,596,829,601,839,608]]],["8538507YJ3983H_part2-0",130,11773335,0,[[897,638,912,615,887,599,872,622],[894,609,899,612,892,626,885,621]]],["8439617YJ3983H_part3-0",118,10655373,0,[[879,545,866,537,857,552,870,560]]],["8538502YJ3983H_part2-0",70,10852492,0,[[884,587,901,559,891,553,879,571,884,574,882,578,877,575,873,581]]],["8439616YJ3983H_part3-0",90,10786190,0,[[856,554,866,537,857,531,846,547]]],["8538504YJ3983H_part1-0",90,13026490,0,[[903,600,922,613,940,586,921,573]]],["8439618YJ3983H_part2-0",80,11181453,0,[[839,576,853,585,863,570,848,561]]],["8538402YJ3983H_part2-0",70,10651772,0,[[832,642,857,658,868,642,843,626]]],["8538501YJ3983H_part2-0",50,11313809,0,[[869,627,892,592,873,581,866,591,873,596,870,599,863,595,851,615]]]];
const rawId=r=>r[0]?.startsWith(':cat-')?r[0].slice(5):r[0]?.startsWith('cat-')?r[0].slice(4):r[0];
function farBounds(r,sx,sz){
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const f of r[4])for(let i=0;i<f.length;i+=2){
  const x=sx*500+.5*f[i],z=sz*500+.5*f[i+1];
  x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
 }
 return x1>=8424.5&&x0<=8451.5&&z1>=1275.5&&z0<=1314.5;
}
const oldGround=(r,heightAt)=>r[4][0].flatMap((v,i)=>i%2===0?[heightAt(8000+v/2,1000+r[4][0][i+1]/2)]:[]).sort((a,b)=>a-b);
export function withLlorente111Far(parcels,key,heightAt){
 if(key!=='aerial-puerto'||!parcels||typeof heightAt!=='function')return null;
 const matches=[],nearRows=[],ids=[oldFarP3[0],oldFarQ1[0],oldFarQ2[0]];
 for(const [sector,rows] of Object.entries(parcels)){
  const [sx,sz]=sector.split('_').map(Number);
  for(const row of rows){
   if(ids.includes(rawId(row)))matches.push([sector,row]);
   if(farBounds(row,sx,sz))nearRows.push([sector,row]);
  }
 }
 if(matches.length!==2||matches.some(([s])=>s!=='16_2')||
    nearRows.length!==nearFarRows.length||nearRows.some(([s,r])=>s!=='16_2'||!nearFarRows.some(v=>same(v,r)))||
    nearFarRows.some(v=>nearRows.filter(([,r])=>same(v,r)).length!==1))return null;
 const a=matches.find(([,r])=>same(r,oldFarQ1))?.[1],b=matches.find(([,r])=>same(r,oldFarQ2))?.[1];
 if(!a||!b)return null;
 const tops=[];
 for(const r of [oldFarQ1,oldFarQ2,oldFarP3]){
  const g=oldGround(r,heightAt),mid=g[g.length>>1],high=g.at(-1);
  if(!g.every(Number.isFinite)||mid<4.2||mid>5.2||high<mid||high>5.4)return null;
  tops.push(Math.max(mid+r[1]*.1,high+.6));
 }
 if(!(deck>tops[2]+.5))return null;
 const records=parcels['16_2'],i=records.indexOf(a),j=records.indexOf(b);
 if(i<0||j<0||i===j)return null;
 const A=structuredClone(newFarQ1),B=structuredClone(newFarQ2),P=structuredClone(newFarP3);
 records[i]=A;records[j]=B;records.push(P);
 return new Map([[A,tops[0]],[B,tops[1]],[P,deck]]);
}
