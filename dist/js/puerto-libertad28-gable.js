// Libertad 28, RC8538216YJ3983H P3. Exposed gable visible Aug 2022;
// CNIG third-coverage asymmetric gable fit (regional 2023–24) and ICV 2025 brown roof. Preserve all stock
// lower walls/openings/storey datum; no inferred visible upper apertures.
const target={"id":"cat-8538216YJ3983H_part3-0","height":5,"heightSource":"lidar","usage":"industrial","levels":2,"roofColor":"#9e9486","rings":[[[8421.5,1379],[8416.8,1376],[8411.9,1383.6],[8416.6,1386.6]]]};
const fabricRow=[target.id,"s/s/f/c",null,null,1930,"lkkk"];
const classic=[[-0.2208948,39.6590983],[-0.2209475,39.6591266],[-0.2208888,39.6591935],[-0.2208346,39.6591647],[-0.2208948,39.6590983]];
const priorAerial=["8538216YJ3983H_part3-0",50,10392710,1,[[843,758,834,752,824,767,833,773]],9];
// Retain the v91 geometry within its exact cadastral boundary: the old
// north corner extended .291045 m² outside true P3, across the P1 seam.
// Move only that corner to the intersection; lose no true prior area.
const aerial=[...priorAerial.slice(0,4),[[843,758,833.88059701492,752.17910447762,824,767,833,773]],priorAerial[5]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const U=[.8429222095775883,.5380354529218648],V=[-.5380354529218648,.8429222095775883],cx=8416.7,cz=1381.3;
const along=p=>(p[0]-cx)*U[0]+(p[1]-cz)*U[1],crest=p=>(p[0]-cx)*V[0]+(p[1]-cz)*V[1]-.45;
const at=p=>12.766081309247918+.002528059940799965*along(p)+.4053001408330859*Math.min(crest(p),0)-.39579525730505033*Math.max(crest(p),0);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function sectionFor(rings,world=p=>p){
 const d=p=>crest(world(p)),fit=p=>at(world(p)),cuts=(a,b)=>{const u=d(a),v=d(b);return u*v<0&&u/(u-v)>.0001&&u/(u-v)<.9999?[u/(u-v)]:[]};
 const peak=Math.max(...rings[0].flatMap((a,i,r)=>[fit(a),...cuts(a,r[(i+1)%r.length]).map(t=>fit(mix(a,r[(i+1)%r.length],t)))]));
 const clip=(poly,sign)=>poly.flatMap((a,i,r)=>{const b=r[(i+1)%r.length],u=sign*d(a),v=sign*d(b),out=[];if(u>=-1e-8)out.push(a);if((u<-1e-8&&v>1e-8)||(u>1e-8&&v<-1e-8))out.push(mix(a,b,u/(u-v)));return out;}).filter((p,i,r)=>Math.hypot(p[0]-r[(i+r.length-1)%r.length][0],p[1]-r[(i+r.length-1)%r.length][1])>1e-7);
 return {peak,finish:'tile',at:fit,wallAt:()=>fit,cuts,inside:()=>true,rear:()=>peak,emit(tris,face){for(const tri of tris)for(const sign of [-1,1]){const p=clip(tri,sign);if(p.length>=3)face(p,p.map(fit),'rear');}}};
}
const datum=y=>Number.isFinite(y)&&y>=3.75&&y<=4.5;
export function libertad28Gable(b,rings,floor,fabric){
 if(b?.id!==target.id||b.usage!==target.usage||b.heightSource!==target.heightSource||b.height!==target.height||b.levels!==target.levels||b.roofColor!==target.roofColor||!same(rings,target.rings)||!same(fabric,fabricRow)||!datum(floor))return null;
 return sectionFor(rings);
}
export function libertad28Classic(b,rings,base,stockRoof,world){
 if(b?.id!==target.id||b.parentId!=="8538216YJ3983H"||b.height!==null||b.levels!==2||b.holes?.length||b.roofShape!==null||b.surfaceHeightEstimate!==5||b.surfaceHeightP95!==7||b.surfaceHeightSamples!==8||b.surfaceHeightCoverage!==1||b.roofColor!=="#9e9486"||!same(b.coordinates,classic)||!datum(base)||!Number.isFinite(stockRoof)||stockRoof<8.75||stockRoof>9.5||typeof world!=="function")return null;
 return sectionFor(rings,world);
}
const neighbors=[["8538217YJ3983H_part1-0",50,10326918,1,[[814,761,825,745,811,736,800,752]]],["8538216YJ3983H_part2-0",40,11116947,1,[[824,767,840,742,831,736,827,741,834,746,830,751,823,747,814,761]]]];
const rawId=r=>r[0]?.startsWith(":cat-")?r[0].slice(5):r[0]?.startsWith("cat-")?r[0].slice(4):r[0];
export function withLibertad28Aerial(parcels,key,heightAt){
 if(key!=="aerial-puerto"||!Array.isArray(parcels["16_2"]))return null;
 const matches=[],near=[];
 for(const[k,rows]of Object.entries(parcels)){const [sx,sz]=k.split("_").map(Number);for(const r of rows){
  if(rawId(r)===aerial[0]){matches.push([k,r]);continue;}
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(const loop of r[4])for(let i=0;i<loop.length;i+=2){const x=sx*500+.5*loop[i],z=sz*500+.5*loop[i+1];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
  if(x0<8421.5&&x1>8412&&z0<1386.5&&z1>1376)near.push([k,r]);
 }}
 if(matches.length>1||(matches.length===1&&(matches[0][0]!=="16_2"||!same(matches[0][1],aerial)))||near.length!==neighbors.length||!neighbors.every(w=>near.filter(([k,r])=>k==="16_2"&&same(r,w)).length===1))return null;
 const rings=aerial[4].map(loop=>loop.flatMap((v,i)=>i%2===0?[[8000+v/2,1000+loop[i+1]/2]]:[]));
 if(!rings.every(loop=>loop.every(p=>datum(heightAt(...p)))))return null;
 const row=matches[0]?.[1]??JSON.parse(JSON.stringify(aerial));if(!matches.length)parcels["16_2"]=[...parcels["16_2"],row];
 return {row,section:sectionFor(rings)};
}
