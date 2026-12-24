// Gómez Ferrer 36 P5 only. Independent CNIG 2023–24 regional third
// coverage interior cells and ICV 2025/PNOA 2024 white rear roof. No
// guessed upper projection/windows or changes to P1/P4/P3/P2 near bodies.
// Keep the existing .34 m procedural deck/rim convention in Street/Fine;
// the documented flat deck datum is not a surveyed parapet.
const raw={"id":"cat-8540620YJ3984B_part5-0","height":6.2,"heightSource":"lidar","usage":"residential","levels":3,"roofColor":"#c8c1b3","rings":[[[8474.7,1152.1],[8475.0,1152.3],[8477.3,1148.9],[8474.8,1147.3],[8474.2,1148.5],[8472.2,1151.7],[8471.1,1153.5],[8473.0,1154.7]]]};
const fabricRow=["cat-8540620YJ3984B_part5-0","s/s/s/s/s/s/s/s",null,null,1975,"54clddd4"];
const classicRings=[[-0.2201535,39.6611688],[-0.2201757,39.6611801],[-0.2201298,39.661235],[-0.2201019,39.6612202],[-0.2201301,39.6611903],[-0.2201336,39.661192],[-0.2201535,39.6611688]];
const deck=15.57273,top=deck+.34;
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const eq6=y=>Number.isFinite(y)&&Math.abs(y-6)<1e-6;
export function gomez36P5Top(b,rings,fabric,floor,high,stockTop,style,storeys){
 if(b?.id!==raw.id||b.usage!==raw.usage||b.heightSource!==raw.heightSource||b.height!==raw.height||b.levels!==raw.levels||
    b.roofColor!==raw.roofColor||!same(b.rings,raw.rings)||!same(rings,raw.rings)||!same(fabric,fabricRow)||
    !eq6(floor)||!eq6(high)||Math.abs(stockTop-12.2)>1e-6||style!==1||storeys!==2)return null;
 return top;
}
export function gomez36P5Classic(b,base,stockRoof,groundHigh){
 if(b?.id!==raw.id||b.parentId!=='8540620YJ3984B'||b.height!==null||b.levels!==3||b.holes?.length||b.roofShape!==null||
    b.surfaceHeightEstimate!==7||b.surfaceHeightP95!==7||b.surfaceHeightSamples!==3||b.surfaceHeightCoverage!==1||
    b.roofColor!=='#c1c2bb'||!same(b.coordinates,classicRings)||!eq6(base)||!eq6(groundHigh)||Math.abs(stockRoof-13)>1e-6)return null;
 return {base:deck-.08,deck};
}
// Aerial contour: previous P5 existed in v91, but its rounded footprint
// missed .88161 m² of true P5 and crossed raw sibling edges. Restore
// the exact source P5 outline, and remove only .063818 m² of the existing
// simplified P2 ring lying outside true P2. Retain the old P2 absolute
// roof, wall tint, height metadata, and neighboring rows.
const previousP5=["8540620YJ3984B_part5-0",62,13156787,0,[[946,309,955,298,950,295,942,307]],24];
const newP5=["8540620YJ3984B_part5-0",62,13156787,0,[[949.4000000000015,304.1999999999998,950.0,304.5999999999999,954.5999999999985,297.8000000000002,949.5999999999985,294.5999999999999,948.4000000000015,297.0,944.4000000000015,303.4000000000001,942.2000000000007,307.0,946.0,309.4000000000001]],24];
const oldP2=["8540620YJ3984B_part2-0",30,11971998,0,[[950,305,955,308,956,306,952,303,955,299,959,301,963,295,953,289,950,295,955,298]]],newP2=["8540620YJ3984B_part2-0",30,11971998,0,[[955.0,308.0,956.0,306.0,952.0,303.0,955.0,299.0,959.0,301.0,963.0,295.0,953.0,289.0,950.0545454545463,294.89090909090964,953.5999999999731,297.15999999998394,955.0,298.0,950.0,305.0]]];
const localRows=[["8540607YJ3984B_part5-0",144,11441033,0,[[941,276,944,271,949,274,958,261,942,251,939,257,942,259,937,268,939,268,937,272,932,269,931,270]]],["8540622YJ3984B_part2-0",70,11113866,0,[[943,284,940,282,935,289,929,285,920,300,929,306]]],["8540617YJ3984S_part6-0",100,11575187,0,[[985,337,991,327,986,324,990,318,995,321,998,316,986,309,984,314,985,315,982,320,980,319,975,331]]],["8540608YJ3984B_part1-0",86,12232856,0,[[951,284,950,283,952,279,958,282,968,267,958,261,953,268,957,271,953,276,949,274,943,284,949,287]]],["8540621YJ3984B_part2-0",60,10656142,0,[[939,312,944,303,939,300,946,288,947,289,949,287,943,284,929,306]]],["8540623YJ3984B_part2-0",90,9471610,0,[[915,289,911,295,920,300,924,294]]],["8540624YJ3984B_part1-0",70,11181711,0,[[911,295,925,273,921,270,917,278,914,276,908,287,904,284,901,289]]],["8540911YJ3984B_part2-0",70,11904150,0,[[908,343,924,320,915,315,910,322,913,324,908,332,910,333,904,341]]],["8540913YJ3984B_part2-0",70,11642263,0,[[936,342,943,332,933,326,927,336]]],["8540618YJ3984B_part3-0",68,11378322,0,[[973,332,983,314,973,308,962,326]]],["8540620YJ3984B_part2-0",30,11971998,0,[[950,305,955,308,956,306,952,303,955,299,959,301,963,295,953,289,950,295,955,298]]],["8540609YJ3984B_part1-0",30,11377289,0,[[958,281,968,288,978,273,968,267]]],["8540912YJ3984B_part1-0",60,11575445,0,[[919,338,924,341,933,326,924,320,909,344,913,346]]],["8540611YJ3984B_part2-0",52,11707284,0,[[978,296,989,303,999,286,989,280]]],["8540619YJ3984B_part1-0",40,9931903,1,[[972,311,958,302,949,318,962,326]]],["8540610YJ3984B_part2-0",30,10917510,0,[[969,287,979,295,989,280,978,273]]]];
const rawId=r=>r[0]?.startsWith(':cat-')?r[0].slice(5):r[0]?.startsWith('cat-')?r[0].slice(4):r[0];
function localBounds(row,sx,sz){
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const ring of row[4])for(let i=0;i<ring.length;i+=2){
  const x=sx*500+.5*ring[i],z=sz*500+.5*ring[i+1];
  x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
 }
 return x1>=8462&&x0<=8490&&z1>=1137&&z0<=1166;
}
const heights=(row,heightAt)=>row[4][0].flatMap((v,i)=>i%2===0?[heightAt(8000+v/2,1000+row[4][0][i+1]/2)]:[]);
export function withGomez36P5Far(parcels,key,heightAt){
 if(key!=='aerial-puerto'||!parcels||typeof heightAt!=='function')return null;
 const matches=[],near=[];
 for(const [sector,rows] of Object.entries(parcels)){
  const [sx,sz]=sector.split('_').map(Number);
  for(const row of rows){
   if(rawId(row)===previousP5[0]||rawId(row)===oldP2[0])matches.push([sector,row]);
   if(localBounds(row,sx,sz))near.push([sector,row]);
  }
 }
 if(matches.length!==1||matches[0][0]!=='16_2'||!same(matches[0][1],oldP2)||near.length!==localRows.length||
    near.some(([s,row])=>s!=='16_2'||!localRows.some(old=>same(row,old)))||
    localRows.some(old=>near.filter(([,row])=>same(row,old)).length!==1))return null;
 if(![previousP5,newP5,oldP2,newP2].every(row=>heights(row,heightAt).every(eq6)))return null;
 const stock=matches[0][1],records=parcels['16_2'],index=records.indexOf(stock);
 if(index<0)return null;
 const restored=structuredClone(newP5),trimmed=structuredClone(newP2);
 records[index]=trimmed;records.push(restored);
 return new Map([[trimmed,9],[restored,deck]]);
}
