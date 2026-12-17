// CNIG 2023 MDT50cm, EPSG:25830, SCNE CC BY 4.0. Local surface only.
// Restore open plaza ground; the historic masonry, route axes and existing
// closures are not part of this height specimen.
const origin=[-0.28356095043,39.67686521573],east=[-0.28354930321,39.67686494309],south=[-0.28356130325,39.67685621557];
const cols=22,rows=16;
const heights=new Int16Array([16243,16266,16265,16207,16131,16060,16021,15955,15929,15896,15873,15859,15839,15833,15836,15839,15843,15850,15863,15877,15887,15897,16226,16227,16240,16206,16177,16154,16095,16045,15995,15953,15924,15893,15864,15857,15846,15847,15851,15855,15866,15878,15888,15895,16216,16210,16207,16198,16183,16168,16151,16124,16089,16034,15986,15947,15906,15894,15875,15869,15862,15867,15872,15880,15889,15895,16204,16202,16194,16182,16190,16171,16155,16137,16122,16109,16080,16031,15973,15944,15909,15905,15898,15887,15885,15888,15893,15898,16192,16194,16193,16177,16162,16148,16137,16152,16114,16108,16100,16100,16056,16036,15963,15941,15928,15913,15894,15899,15902,15905,16181,16177,16198,16194,16162,16144,16133,16120,16115,16100,16092,16087,16062,16047,16025,15989,15967,15951,15934,15915,15915,15916,16166,16162,16165,16185,16174,16149,16138,16124,16133,16105,16089,16074,16061,16047,16033,16012,15998,15984,15967,15942,15937,15937,16159,16155,16155,16157,16158,16156,16137,16139,16133,16111,16100,16085,16065,16048,16030,16013,16000,15987,15974,15965,15956,15949,16156,16153,16151,16148,16149,16151,16143,16136,16131,16123,16114,16099,16078,16054,16032,16015,16000,15988,15977,15968,15957,15949,16156,16156,16155,16151,16147,16148,16145,16139,16138,16134,16123,16106,16086,16063,16040,16024,16017,16002,15984,15969,15958,15950,15910,15983,16003,16086,16136,16154,16149,16143,16141,16138,16127,16072,16013,15981,15969,15999,16011,16013,15993,15972,15962,15952,15550,15577,15618,15720,15791,15881,15913,15967,16070,16106,16047,15879,15816,15795,15815,15857,15885,15920,15915,15946,15949,15937,15219,15235,15270,15337,15365,15418,15464,15532,15668,15771,15848,15674,15620,15617,15665,15715,15752,15799,15811,15862,15877,15868,15137,15175,15199,15215,15243,15273,15290,15310,15353,15394,15506,15475,15459,15477,15530,15576,15620,15675,15722,15774,15792,15796,15089,15128,15153,15177,15201,15233,15255,15284,15319,15346,15383,15401,15419,15446,15482,15528,15574,15630,15675,15709,15729,15749,15041,15079,15111,15133,15157,15186,15217,15247,15266,15296,15327,15350,15386,15413,15451,15495,15539,15585,15624,15660,15689,15716]);

const cap=(x)=>Math.max(0,Math.min(1,x));
const cubic=x=>x*x*(3-2*x);
const rim=[[.32,2.61],[-1.36,6.48],[-1.20,8],[.35,9.28],[5.74,10.64],[12.78,12.01],[22,14.2]];
function wallDistance(u,v){
 let q=Infinity;
 for(let i=1;i<rim.length;i++){
  const [a,b]=rim[i-1],[x,y]=rim[i],dx=x-a,dy=y-b;
  const s=cap(((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy));
  q=Math.min(q,Math.hypot(u-(a+dx*s),v-(b+dy*s)));
 }
 return q;
}
export function createEspolonSouthBench(project){
 const o=project(...origin),e=project(...east),s=project(...south);
 const a=e.x-o.x,b=s.x-o.x,c=e.z-o.z,d=s.z-o.z,det=a*d-b*c;
 const corners=[[0,0],[cols,0],[0,rows],[cols,rows]].map(([u,v])=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v}));
 const bounds={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  const u=(d*(x-o.x)-b*(z-o.z))/det,v=(a*(z-o.z)-c*(x-o.x))/det;
  if(u<1||v<1||u>cols-1||v>rows-1)return raw;
  const ellipse=Math.hypot((u-9.75)/9.3,(v-7.15)/5.5);
  if(ellipse>=1)return raw;
  const weight=cubic(cap((1-ellipse)/.43))*cubic(cap((wallDistance(u,v)-1.70)/.72));
  if(!weight)return raw;
  const i=Math.floor(u-.5),j=Math.floor(v-.5),fx=u-.5-i,fy=v-.5-j,k=j*cols+i;
  const y=((1-fx)*((1-fy)*heights[k]+fy*heights[k+cols])+fx*((1-fy)*heights[k+1]+fy*heights[k+cols+1]))*.01;
  return raw+Math.max(0,Math.min(3.35,y-raw))*weight;
 }
 // Measured inner shoulder after the angular return. Both terrain
 // flights place a shallow landing here, outside the existing south ramp
 // correction. Recover only part of its height and leave the wall collar.
 const ps=[[.75,3.55],[4.30,3.55],[.75,8.35],[4.30,8.35]]
  .map(([u,v])=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v}));
 const pocketBounds={minX:Math.min(...ps.map(p=>p.x)),maxX:Math.max(...ps.map(p=>p.x)),
  minZ:Math.min(...ps.map(p=>p.z)),maxZ:Math.max(...ps.map(p=>p.z))};
 const pocket={bounds:pocketBounds,grade(x,z,raw){
  if(x<=pocketBounds.minX||x>=pocketBounds.maxX||z<=pocketBounds.minZ||z>=pocketBounds.maxZ)return raw;
  const u=(d*(x-o.x)-b*(z-o.z))/det,v=(a*(z-o.z)-c*(x-o.x))/det;
  if(u<1||v<3.55||u>4.30||v>8.35)return raw;
  const ellipse=Math.hypot((u-2.52)/1.77,(v-5.95)/2.40);
  if(ellipse>=1)return raw;
  const weight=cubic(cap((1-ellipse)/.61))*cubic(cap((u-1)/.70))*cubic(cap((wallDistance(u,v)-1.78)/.70));
  if(!weight)return raw;
  const i=Math.floor(u-.5),j=Math.floor(v-.5),fx=u-.5-i,fy=v-.5-j,k=j*cols+i;
  const y=((1-fx)*((1-fy)*heights[k]+fy*heights[k+cols])+fx*((1-fy)*heights[k+1]+fy*heights[k+cols+1]))*.01;
  return raw+Math.max(0,Math.min(1.48,y-raw))*weight;
 }};
 return {bounds,grade,pocket};
}
