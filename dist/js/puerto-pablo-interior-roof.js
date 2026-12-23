// RC8441619YJ3984A part8, interior upper body in Puerto.
// CNIG 2023 matched 0.5 m deck plateau: 23.40 m absolute.
// Keep the existing 0.34 m wall/deck convention, not a measured parapet.
// The cadastral front photo does not show this roof or its rear facade.
// No additional window, floor count, or material claim is made.
const target={"id":"cat-8441619YJ3984A_part8-0","height":14,"heightSource":"lidar","usage":"residential","levels":5,"roofColor":"#bba79b","rings":[[[8382.3,1047.5],[8384.8,1043.3],[8380.7,1040.8],[8380.2,1041.6],[8378.1,1045],[8376.4,1047.8],[8380.5,1050.4]]]},
 profile=["cat-8441619YJ3984A_part8-0","s/s/s/s/s/s/s",null,null,2007,"7777666"],
 lower=["8441619YJ3984A_part7-0",130,11971743,0,[[765,95,773,100,783,83,767,73,761,82,770,87]]],
 upper=["8441619YJ3984A_part8-0",140,12298139,0,[[761,101,770,87,761,82,753,96]],40];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),top=23.74;
const datumOK=(floor,high)=>Number.isFinite(floor)&&Number.isFinite(high)&&floor>=6.99&&floor<=7.01&&high>=floor&&high<=7.01;
export function pabloInteriorTop(b,rings,fabric,floor,high,overview=false){
 if(b.id!==target.id||b.usage!==target.usage||b.heightSource!==target.heightSource||
    b.height!==target.height||b.levels!==target.levels||b.roofColor!==target.roofColor||
    !same(b.rings,target.rings)||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview===true&&fabric==null))||!datumOK(floor,high))return null;
 return top;
}
// Restore only the exact old v91 low-poly P8 if its retained P7, absence
// of other RC rows, package and terrain still match. No blanket recovery.
export function withPabloInteriorAerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const low=[],high=[];
 for(const[k,rs]of Object.entries(parcels))for(const r of rs){
  const id=r[0][0]===':'?r[0].slice(1):'cat-'+r[0];
  if(!id.startsWith('cat-8441619YJ3984A_part'))continue;
  if(id==='cat-'+lower[0])low.push([k,r]);
  else if(id==='cat-'+upper[0])high.push([k,r]);
  else return null;
 }
 if(low.length!==1||low[0][0]!==sector||!same(low[0][1],lower)||
    high.length>1||(high.length===1&&(high[0][0]!==sector||!same(high[0][1],upper))))return null;
 for(const row of [lower,upper]){
  const ground=row[4].flatMap(a=>a.flatMap((v,i)=>i%2===0?[heightAt(8000+v/2,1000+a[i+1]/2)]:[])).sort((a,b)=>a-b);
  if(!ground.every(Number.isFinite)||!datumOK(ground[ground.length>>1],ground.at(-1)))return null;
 }
 const row=high[0]?.[1]??JSON.parse(JSON.stringify(upper));
 if(!high.length)parcels[sector]=[...parcels[sector],row];
 return row;
}
