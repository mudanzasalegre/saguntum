// Use an ICV 2015 bare-earth crop only on the open rocky shelf. Do not fit
// the cliff line itself or fill gaps beneath the curtain. All heights CC BY.
const anchors=[[-0.2828158807453,39.6765414865866],[-0.282699409168,39.6765387594153],[-0.2828194099128,39.6764514850597]];
const width=20,height=13;
const floor=[15806,15892,15955,15971,15950,15945,15972,15998,16010,16062,16111,16110,16159,16076,16015,16014,16014,16008,16016,16044,15692,15788,15872,15911,15886,15920,15965,15984,16002,16022,16029,16068,16056,16036,16028,16022,16016,16014,16022,16046,15612,15635,15740,15801,15869,15914,15950,15963,15980,15977,16003,16031,16041,16050,16050,16043,16033,16026,16030,16049,15527,15548,15584,15664,15755,15833,15927,15934,15926,15930,15953,15976,15989,15997,16007,16020,16031,16038,16033,16055,15453,15491,15518,15555,15613,15728,15839,15881,15873,15882,15901,15920,15937,15944,15954,15964,15975,15988,16025,16063,15308,15408,15398,15451,15507,15607,15700,15763,15835,15853,15834,15865,15884,15891,15899,15909,15920,15942,15989,16066,15295,15269,15235,15324,15417,15468,15478,15499,15541,15709,15721,15750,15766,15805,15841,15855,15864,15897,15944,15963,15245,15237,15233,15214,15297,15362,15388,15386,15359,15347,15446,15446,15519,15726,15763,15801,15816,15827,15827,15855,15202,15203,15193,15169,15170,15140,15183,15221,15227,15227,15253,15234,15300,15333,15617,15730,15756,15751,15750,15748,15173,15169,15142,15131,15123,15149,15205,15196,15173,15188,15199,15205,15205,15206,15219,15320,15491,15489,15313,15301,15129,15134,15093,15071,15080,15103,15142,15141,15148,15161,15167,15157,15160,15180,15186,15205,15230,15277,15284,15273,15047,15043,15038,15031,15044,15078,15099,15101,15095,15135,15166,15097,15087,15119,15134,15175,15202,15249,15284,15247,14997,14998,14994,15001,14987,15010,15021,15017,15034,15061,15089,15031,15005,15097,15114,15147,15175,15190,15210,15228];
const surface=[15827,16002,16183,16446,16824,16791,16545,16330,16132,16062,16111,16110,16158,16117,16056,16116,16074,16016,16016,16044,15692,15788,15872,16061,16444,16575,16787,16663,16392,16132,16055,16068,16118,16093,16028,16079,16023,16014,16022,16046,15612,15635,15742,15841,15984,16179,16499,16523,16707,16736,16404,16193,16336,16119,16231,16104,16126,16026,16030,16049,15527,15548,15584,15704,15792,15982,16162,16277,16545,16742,16796,16723,16644,16551,16577,16632,16242,16212,16033,16055,15524,15513,15566,15630,15677,15763,15896,16031,16286,16353,16434,16681,16591,16648,16770,16762,16590,16551,16186,16093,15474,15527,15594,15541,15520,15607,15700,15763,15924,15988,16028,16089,15993,16335,16452,16470,16724,16725,16476,16371,15448,15383,15428,15364,15421,15478,15543,15536,15541,15726,15749,15753,15766,15816,15841,16133,16384,16554,16730,16764,15284,15237,15261,15240,15297,15374,15406,15388,15397,15417,15448,15635,15691,15726,15763,15814,15996,16041,16166,16644,15317,15225,15193,15169,15170,15261,15289,15253,15273,15351,15371,15372,15345,15554,15695,15730,15754,15751,15750,15887,15199,15169,15142,15131,15123,15164,15228,15268,15294,15331,15343,15308,15234,15252,15239,15488,15508,15515,15537,15356,15142,15170,15133,15071,15109,15190,15234,15258,15280,15217,15225,15259,15223,15191,15186,15205,15261,15318,15284,15273,15120,15119,15085,15031,15044,15126,15224,15219,15180,15188,15170,15161,15163,15163,15161,15206,15226,15280,15284,15274,14997,14998,14994,15001,15063,15068,15145,15171,15086,15136,15153,15141,15120,15133,15161,15216,15189,15193,15210,15378];
const alignment=[[0,0],[2,0],[8,2],[13,4],[20,6]];
const clamp=v=>Math.max(0,Math.min(1,v));
const fade=v=>{const t=clamp(v);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function raster(data,u,v){
 const i=Math.floor(u-.5),j=Math.floor(v-.5),p=u-.5-i,q=v-.5-j,k=i+j*width;
 return .01*mix(mix(data[k],data[k+1],p),mix(data[k+width],data[k+width+1],p),q);
}
// The nearby east lip contains both the scarp and the shelf within one
// 1 m raster cell. Control only the lower shelf with classified returns,
// preserving the break and the standing curtain above it.
const eastAnchors=[
 [-0.282586325897214,39.67644963067806],
 [-0.282469854496378,39.67644690328172],
 [-0.282589149461661,39.67637762946922]
];
function createLowerShelf(project){
 const [p,e,s]=eastAnchors.map(a=>project(...a));
 const a=(e.x-p.x)/10,b=(s.x-p.x)/8,c=(e.z-p.z)/10,d=(s.z-p.z)/8,det=a*d-b*c;
 const corners=[[0,0],[10,0],[0,8],[10,8]].map(([u,v])=>({x:p.x+a*u+b*v,z:p.z+c*u+d*v}));
 function grade(x,z,raw){
  const u=(d*(x-p.x)-b*(z-p.z))/det,v=(a*(z-p.z)-c*(x-p.x))/det;
  if(u<=.7||u>=8.6||v<=0||v>=3.65)return raw;
  const blend=fade((u-.7)/2.40)*fade((8.6-u)/2.9)*fade(v/.78)*fade((3.65-v)/1.45);
  const target=154.36+.44*(u-4.1)-.39*(v-.80);
  return raw-blend*Math.min(1.15,Math.max(0,(raw-target-.15)*.64));
 }
 return {corners,grade};
}
// Local continuation of the exposed rock shoulder immediately outside
// vertices 105–106. The same upper/lower break occurs in both ICV flights.
// This is a conservative terrain cap, not the measured top of the rock.
// Keep the first 2 m, the lower hillside and the stone curtain untouched.
const shoulderAxis=[[-.282643866333,39.676504397958],[-.282538666623,39.676465675705],[-.282693976915,39.676423106486]];
function createUpperShoulder(project){
 const [o,e,s]=shoulderAxis.map(p=>project(...p));
 const a=(e.x-o.x)/10,b=(s.x-o.x)/10,c=(e.z-o.z)/10,d=(s.z-o.z)/10,det=a*d-b*c;
 const corners=[[-.65,2.08],[4.96,2.08],[-.65,4.94],[4.96,4.94]].map(([u,v])=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v}));
 function grade(x,z,raw){
  const u=(d*(x-o.x)-b*(z-o.z))/det,v=(a*(z-o.z)-c*(x-o.x))/det;
  if(u<=-.65||u>=4.96||v<=2.08)return raw;
  const limit=4.94-.85*fade((u-3.45)/1.13);
  if(v>=limit)return raw;
  const across=(v-2.08)/(limit-2.08);
  const taper=1.95*(1-fade((u+.65)/1.18)+fade((u-3.63)/1.33));
  const target=155.21-.066*u-.065*(v-2.08)-taper-2.2*fade((across-.62)/.38);
  return Math.max(raw,target);
 }
 return {corners,grade};
}
export function createDosMayoSouthRock(project){
 const [p,e,s]=anchors.map(a=>project(...a));
 const a=(e.x-p.x)/10,b=(s.x-p.x)/10,c=(e.z-p.z)/10,d=(s.z-p.z)/10,det=a*d-b*c;
 const corners=[[0,0],[width,0],[0,height],[width,height]].map(([u,v])=>({x:p.x+a*u+b*v,z:p.z+c*u+d*v}));
 const east=createLowerShelf(project),high=createUpperShoulder(project),both=[...corners,...east.corners,...high.corners];
 const bounds={minX:Math.min(...both.map(z=>z.x)),maxX:Math.max(...both.map(z=>z.x)),minZ:Math.min(...both.map(z=>z.z)),maxZ:Math.max(...both.map(z=>z.z))};
 function gradeOldRock(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  const u=(d*(x-p.x)-b*(z-p.z))/det,v=(a*(z-p.z)-c*(x-p.x))/det;
  if(u<=1||u>=width-1||v<=1||v>=height-1)return east.grade(x,z,raw);
  const i=alignment.findIndex(q=>q[0]>u),[lo,hi]=[alignment[i-1],alignment[i]];
  const edge=mix(lo[1],hi[1],(u-lo[0])/(hi[0]-lo[0])),out=v-edge;
  // No changes within the wall/contact exclusion, and taper before
  // the lower slope and the eastern boundary where the LiDAR varies.
  const blend=fade((u-1)/2.8)*fade((width-1-u)/3.3)*fade((out-3.1)/1.2)*fade((7.3-out)/1.9);
  if(!blend)return raw;
  const f=raster(floor,u,v),q=raster(surface,u,v);
  const confidence=1-fade((q-f-.38)/.65);
  return raw+blend*confidence*Math.min(1.05,Math.max(0,(f-raw-.18)*.70));
 }
 return {bounds,detail:{minX:bounds.minX-.8,maxX:bounds.maxX+.8,minZ:bounds.minZ-.8,maxZ:bounds.maxZ+.8},grade:(x,z,raw)=>high.grade(x,z,gradeOldRock(x,z,raw))};
}
