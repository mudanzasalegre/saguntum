/** Local bare-earth correction between the Conejera diagonal and the temple.
 * CNIG MDT50cm v2, 0668-6-8 (2023), CC BY 4.0, sampled every 2 m. The data
 * do not model an excavated layer, cistern, or the heights of the ruins.
 */
const anchors=[[-.276973979,39.676278437],[-.276484802,39.676266958],[-.276963368,39.67654844]];
const grid=[
 [168,281,397,512,622,715,738,779,781,859,1072,1229,1272,1294,1395,1506,1731,1991,1984,2010,2040,2044],
 [149,260,332,383,416,532,552,588,653,755,1067,1217,1261,1292,1354,1418,1677,1798,1862,1930,1950,1985],
 [184,244,358,365,434,487,515,559,619,692,1095,1224,1226,1242,1356,1427,1582,1730,1812,1865,1908,1924],
 [242,286,314,325,365,418,455,572,606,681,1140,1212,1225,1239,1334,1454,1597,1660,1732,1798,1866,1936],
 [209,233,254,300,328,360,410,590,607,649,1078,1172,1172,1186,1316,1443,1566,1624,1701,1782,1871,1952],
 [160,181,221,393,381,335,443,647,658,685,1031,1158,1174,1190,1347,1400,1523,1613,1703,1792,1882,1966],
 [108,130,275,453,619,486,831,755,765,790,1017,1107,1160,1204,1339,1406,1517,1602,1703,1801,1892,1980],
 [56,157,335,513,691,828,859,856,885,905,980,981,1035,1143,1299,1400,1502,1573,1659,1774,1886,1989],
 [19,190,372,553,726,845,883,952,980,954,940,945,987,1106,1260,1404,1487,1561,1620,1708,1821,1986],
 [6,57,123,271,541,837,907,1023,1008,894,912,919,922,1020,1224,1386,1464,1546,1610,1669,1747,1836],
 [72,116,155,194,461,817,908,1018,975,876,883,908,962,1112,1261,1377,1476,1532,1601,1684,1771,1880],
 [88,146,188,252,535,806,902,1024,1054,988,916,912,1009,1159,1269,1353,1435,1495,1620,1714,1779,1874],
 [71,148,183,347,651,809,905,1021,1055,1067,980,958,1029,1156,1275,1354,1425,1482,1580,1713,1778,1860],
 [93,152,189,468,742,820,918,1007,1038,1062,1102,1136,1168,1251,1313,1342,1379,1426,1554,1662,1756,1845],
 [110,148,264,584,754,854,955,999,1025,1059,1117,1185,1255,1315,1350,1346,1357,1420,1540,1626,1704,1801],
 [129,148,379,681,778,893,957,982,1013,1052,1115,1191,1259,1304,1336,1311,1300,1412,1532,1611,1670,1751]
];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
export function createForumNorthSlope(project){
 const [p,e,q]=anchors.map(a=>project(...a));
 const dx=(e.x-p.x)/42,dz=(e.z-p.z)/42,nx=(q.x-p.x)/30,nz=(q.z-p.z)/30,det=dx*nz-dz*nx;
 const world=(u,v)=>({x:p.x+u*dx+v*nx,z:p.z+u*dz+v*nz});
 const boundary=[p,e,q,world(42,30)];
 const bounds={minX:Math.min(...boundary.map(p=>p.x)),maxX:Math.max(...boundary.map(p=>p.x)),
  minZ:Math.min(...boundary.map(p=>p.z)),maxZ:Math.max(...boundary.map(p=>p.z))};
 const detail={minX:bounds.minX-.8,maxX:bounds.maxX+.8,minZ:bounds.minZ-.8,maxZ:bounds.maxZ+.8,step:.85};
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  const px=x-p.x,pz=z-p.z,u=(px*nz-pz*nx)/det,v=(pz*dx-px*dz)/det;
  if(u<=0||v<=0||u>=42||v>=30)return raw;
  // Preserve the southern transverse crest and main forum terrace. The west
  // slope below the courtyard blends back before meeting the known rim.
  const curiaEdge=mix(37.24,34.21,clamp((v-1.07)/22.92,0,1));
  const protectCuria=smooth((curiaEdge-2.60-u)/6.0);
  const blend=smooth(u/3)*protectCuria*smooth(v/5)*smooth((30-v)/5.5);
  const a=u/2,b=v/2,i=Math.min(20,Math.floor(a)),j=Math.min(14,Math.floor(b));
  const ref=110+.01*mix(mix(grid[j][i],grid[j][i+1],a-i),mix(grid[j+1][i],grid[j+1][i+1],a-i),b-j);
  return raw-Math.min(14,Math.max(0,raw-ref-.045))*blend;
 }
 return {bounds,detail,grade};
}
