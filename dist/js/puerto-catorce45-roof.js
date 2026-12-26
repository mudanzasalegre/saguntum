// Catorce de Abril 45, cadastral RC8541313YJ3984B part3.
// CNIG 2023 0.5 m matched inner plane, DGC 2003 upper storey.
// Preserve stock lower blind walls, not surveyed windows or parapets.
const target={"id":"cat-8541313YJ3984B_part3-0","height":8.2,"heightSource":"lidar","usage":"residential","levels":4,"roofColor":"#aaa492","rings":[[[8438.4,1042.6],[8440.8,1044.1],[8446,1035.7],[8441.8,1033.2],[8437.7,1039.8],[8439.5,1040.8]]]},profile=["cat-8541313YJ3984B_part3-0","s/s/s/s/s/s",null,null,2003,"dnlddd"];
const pair=["8541313YJ3984B_part2-0",128,11052182,0,[[887,91,901,70,887,61,884,66,892,71,882,88]],40],rear=["8541313YJ3984B_part3-0",82,11183250,0,[[877,85,882,88,892,71,884,66,875,80,879,82]],40];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const at=([x,z])=>19.737290761-.261736225*(x-8441.686782)-.164722001*(z-1038.278736);
const plan=(ring)=>({at,peak:Math.max(...ring.map(at))});
const groundOK=(floor,high)=>Number.isFinite(floor)&&Number.isFinite(high)&&floor>=6.19&&floor<=6.35&&high>=floor&&high<=6.46;
export function catorce45Local(b,rings,fabric,floor,high,overview){
 if(b.id!==target.id||b.height!==target.height||b.levels!==target.levels||
    b.heightSource!==target.heightSource||b.usage!==target.usage||
    b.roofColor!==target.roofColor||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview&&fabric==null))||!groundOK(floor,high))return null;
 return plan(rings[0]);
}
// Only the exact v91 rear row can be reinstated, when the paired facade
// record and terrain still match. No blanket restoration of removed massing.
export function withCatorce45Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const front=[],back=[];
 for(const[k,rs]of Object.entries(parcels))for(const r of rs){
  if(r[0]===pair[0]||r[0]===':cat-'+pair[0])front.push([k,r]);
  if(r[0]===rear[0]||r[0]===':cat-'+rear[0])back.push([k,r]);
 }
 const f=front[0]?.[1];
 if(front.length!==1||front[0][0]!==sector||(!same(f,pair.slice(0,5))&&!same(f,pair))||
    back.length>1||(back.length===1&&(back[0][0]!==sector||!same(back[0][1],rear))))return null;
 const ring=row=>row[4][0].flatMap((v,i)=>i%2===0?[[8000+v*.5,1000+row[4][0][i+1]*.5]]:[]);
 const g=ring(rear).map(p=>heightAt(...p)).sort((a,b)=>a-b);
 const a=ring(pair).map(p=>heightAt(...p)).sort((a,b)=>a-b);
 if(!g.every(Number.isFinite)||!a.every(Number.isFinite)||!groundOK(g[g.length>>1],g.at(-1))||a[a.length>>1]<6.04||a[a.length>>1]>6.20||a.at(-1)>6.48)return null;
 const row=back[0]?.[1]??JSON.parse(JSON.stringify(rear));
 if(!back.length)parcels[sector]=[...parcels[sector],row];
 return new Map([[row,plan(ring(row))]]);
}
