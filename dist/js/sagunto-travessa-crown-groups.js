// Travessa de Sant Ramon, sector 21 A (outside the footway / Calvari model).
// CNIG 2023 MDS/MDT 0.5 m and independent cached PNOA support two
// conservative crown group proxies, not individual surveyed trees or species.
// Exact stock tile witness prevents duplication after inventory regeneration.
const source='c70141000d18ceef01410009185f2d004b000a14b768024b000d1459d8056900090eb8140673000b18b632067d000c1c91050791000a3c8e19004f0105215100066d010b14af1406770109149a3e04bd0105145f32065402041a58c6031c030b2abb020426030d14a1c60344030a42780f00ee03072e780f0002040628b65a06880507284b69009c05041a708e047806041a7ed10182060a3a4d7a048206071c5ecc02aa06072d5e7004b4060314565c04d3060620658404d306051ca1b301050706284b8e04050705189b8b010f07041a63eb002d07052185ef012d0705215c9b0041070314604b004b0705214deb004b0706286bff00550705214e0d025507052057af00730705213ed7007307041a4ef5008707041a3a19009107072a4759019107072e4ae50191070521529b009b07062848d7009b0705212f09019b07072e417300a507062863c701a507052158b900af07052140eb00af07052132ef01af07041a3a5402af07051c434b00b907082547a500b90706284ed700b9070628373b01b907052143c004b907060ebb1301c307072e588b01c307041a285402c307041a756900cd0706283ed101cd0706207b3805cd070314ae';
const clearance='181814140e181c392114140a1a2814252920131a1a3a0d2d14201c280e1a21211421282120211a1a2a2e2128212e282121211a1c252828210e2e1a1a282014';
const rows=[[3174.25,-552.25,83.5375,7.1,2.0,98,89,108],
 [3170.75,-544.75,85.4625,6.6,2.0,81,71,104]];
const byte=(s,i)=>parseInt(s.slice(i*2,i*2+2),16);
export function travessaCrownGroups(index,input,radii,heightAt){
 if(index.count!==58628||input.byteLength!==410396||radii.length!==58628)return [];
 let offset=0,found=false;
 for(const [tx,tz,n] of index.tiles){
  if(tx===6&&tz===-2){if(found||offset!==43481||n!==63)return [];found=true;}
  offset+=n;
 }
 if(!found||offset!==index.count)return [];
 for(let i=0;i<441;i++)if(input.getUint8(43481*7+i)!==byte(source,i))return [];
 for(let i=0;i<63;i++)if(radii[43481+i]!==byte(clearance,i))return [];
 if(rows.some(([x,z,y])=>Math.abs(heightAt(x,z)-y)>1e-5))return [];
 return rows.map(([x,z,y,height,radius,red,blue,green])=>({x,z,y,height,radius,
  red:.99+(red-125)/242,blue:.92+(blue-123)/210,shade:.70+Math.min(1,green/150)*.34,
  angle:((Math.round(x*4)*31+Math.round(z*4)*73)%360)*Math.PI/180}));
}
