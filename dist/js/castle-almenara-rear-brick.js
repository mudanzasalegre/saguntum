// Exposed, broken brick courses under the render next to the works plaque.
// SEGIPSA, reverse elevation and detail (published 2025). Not a measured
// masonry schedule or an enlarged entrance. All pieces are flat finishes.
export const ALMENARA_REAR_COURSES=Object.freeze({
 reference:'SEGIPSA CASTILLO-DE-SAGUNTO-1 y 2',
 id:'almenara-reverso-ladrillo-bajo',
 measured:false,
 paintOnly:true
});
const rows=[
 [.21,-3.18,-2.16,3],[.30,-3.47,-2.15,4],[.39,-3.31,-2.20,4],
 [.49,-3.40,-2.12,3],[.60,-3.07,-2.16,3],[.70,-2.93,-2.14,3],
 [.82,-2.70,-2.17,2],[.93,-2.53,-2.19,2]
];
export function appendAlmenaraRearBrick({raw,quad,key,brick,rearFloor,behind}){
 const face=behind-.002,put=(u,y,v)=>[u,rearFloor+y,v];
 let fragments=0;
 // Each thin, low strip ends at a different point under the revoco.
 // Empty intervals let the backing show, rather than a second full veneer.
 rows.forEach(([h,left,right,count],row)=>{
  const width=(right-left)/count;
  for(let i=0;i<count;i++){
   if((row===2&&i===1)||(row===5&&i===2))continue;
   const a=left+i*width+.012+(row*7+i*19)%13*.003;
   const b=left+(i+1)*width-.025-(row*11+i*23)%11*.004;
   const bottom=h+((row+i)%3-1)*.008,top=bottom+.040+(row*5+i*11)%16*.0015;
   const v=[],q=(u,y)=>put(u,y,face);
   quad(v,q(b,bottom+.004),q(a,bottom),q(a+.016,top-.004),q(b-.007,top));
   const variation=(row*19+i*11)%7;
   raw(variation===5?key('brick'):brick,v,.91+variation*.033);
   fragments++;
  }
 });
 return {...ALMENARA_REAR_COURSES,face:'east court side',fragments};
}
