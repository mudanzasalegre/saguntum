import * as THREE from '../assets/vendor/three.core.js';
import {rearGratingUV,REAR_GRATING_04A} from './theatre-rear-grating-04b.js';

// Immediate setting of the theatre, in its registered local metre frame.
// These OSM traces are a compact extract of cartography.json (2026-11-19),
// rounded to centimetres after projection. This precision is storage only.
// Tree centres are visually registered canopy centres in the supplied PNOA
// mosaic; species, heights and crown volumes remain a photographic reading.
const TAU=Math.PI*2;
const SOURCE_FRAME={center:[-.27795671425,39.67686986465],yaw:-.5027};
const PATHS=[
 {id:'180732340',kind:'steps',width:1.45,points:[[-38.35,-29.43],[-38,-12.38],[-43.48,-11.25],[-42.99,-4.25],[-42.72,-.42],[-41.88,11.03]]},
 {id:'180732347',kind:'path',width:1.4,points:[[-34.02,-44.23],[-34.37,-35.19],[-38.21,-34.84],[-38.35,-29.43]]},
 {id:'180732352',kind:'path',width:1.6,points:[[-41.88,11.03],[-46.54,11.36],[-52.45,11.56],[-59.11,14.7],[-62.24,19.03],[-63.34,22.27],[-60.95,25.67],[-51.56,30.38],[-42.15,31.76],[-33.56,34.48],[-25.15,40.25]]},
 {id:'733053998',kind:'steps',width:1.45,points:[[-17.49,47.15],[-25.15,40.25]]},
 {id:'733058698',kind:'path',width:1.4,points:[[40.43,-30.45],[47.01,-19.83],[57.54,-5.44],[62.79,5.06],[60.23,14.47],[55.09,23.72],[54.09,28.64]]}
];
const WALLS=[
 {id:'1419279909',height:.8,width:.48,points:[[22.09,-73.86],[25.73,-70.14],[27.79,-65.32],[31.9,-56.05],[35.42,-48.43],[35.5,-44.07],[35.46,-37.31],[35.27,-32.81],[36.42,-32.61],[35.83,-28.77]]},
 {id:'1419279910',height:.68,width:.42,points:[[24.41,-76.82],[28.15,-74.72],[29.9,-71.27],[30.71,-69.41],[31.94,-66.58],[33.02,-64.07],[34.45,-60.75],[38.24,-53.28],[41.08,-47.33],[44.53,-40.05],[47.37,-33.94],[50.73,-27.16],[53.95,-20.75],[55.54,-17.47],[58.32,-12.62],[64,-2.03],[65.68,10.65],[63.55,13.91],[60.88,18.12],[57.25,23.67],[55.55,24.5]]},
 {id:'1419279911',height:.58,width:.45,points:[[53.04,25.38],[41.16,29.96],[37.71,31.55],[29.48,34.91],[23.77,37.1],[22.79,36.13],[18.89,38.23],[15.31,39.93],[9.2,41.84],[1.67,42.88],[-4.56,42.79],[-11.17,41.62],[-19.13,38.73],[-24.74,35.43]]}
];
// Road centre lines are clearance constraints only: createCity retains these.
const ADJACENT_ROADS=[
 {id:'163560117',width:3.2,points:[[64.71,-3.81],[69.66,4.22],[71.01,10.03],[68.68,17.31],[66.95,20.1],[66.25,23.28],[54.09,28.64],[49.14,31.47],[35.38,36.4],[27.23,38.7],[3.9,44.36],[-3.13,45.28],[-17.26,47.12],[-18.62,47.3],[-32.39,49.32],[-28.33,51.23],[-9.72,61.12],[6.01,63.18],[34.93,66.98],[80.38,64.82]]},
 {id:'82322788',width:3.2,points:[[22.31,-76.58],[26.44,-72.51],[35.08,-52.31],[40.48,-36.91],[40.43,-30.45],[41,-3.05]]},
 {id:'163560119',width:3.4,points:[[-20.69,-35.05],[-9.41,-34.72],[.65,-35.53],[.11,-43.01]]},
 {id:'1365045238',width:3.4,points:[[.11,-43.01],[-16.53,-43.48],[-24.16,-45.33]]},
 {id:'1365045237',width:3.2,points:[[29.67,-75.59],[32.88,-69.75],[35.51,-64.26],[38.94,-56.82],[42.96,-47.19],[46.32,-40.12],[58.2,-15.18],[64.71,-3.81]]}
];
// x, z, estimated height, maximum crown radius, crown form. Canopy centres
// trace visible crowns, not an OSM inventory of individual botanical specimens.
const CANOPIES=[
 [17.8,-65.7,8.8,4.4,'pine'],[17.28,-47.44,7.3,3.5,'pine'],
 [6.43,-47.47,6.9,3.2,'pine'],[23.64,-47.81,7.1,3.5,'pine'],
 [52.87,-1.39,7.6,3.7,'pine'],[61.5,1.85,7.2,3.3,'pine'],
 [78.68,9.23,8.4,3.8,'pine'],[-20.09,47,6.8,2.9,'pine'],
 [-8.66,47.56,6.4,2.6,'pine'],[2.84,55.5,7.5,3.5,'pine'],
 [25.24,64.58,7.8,3.5,'pine'],[30.57,55.09,7.2,3.3,'pine'],
 [58.76,60.7,8.3,4.1,'pine'],[80.06,55.84,7.5,3.4,'pine'],
 [81.81,14.93,6.4,2.8,'pine'],[-66.6,42.32,8.8,4.2,'pine'],
 [-49.53,43.78,8.4,3.9,'pine'],[-38.24,49.27,7.9,3.8,'pine'],
 [-72.05,23.07,7.2,3.7,'pine'],[-42.96,28.76,6.9,3.1,'pine'],
 [-64.17,64.38,8.5,4.0,'pine'],[-20.65,58.43,8.2,.85,'cypress'],
 [-14.75,63.46,8.8,.95,'cypress'],[-6.42,67.72,8.4,.9,'cypress'],
 [1.78,71.2,9.3,1.0,'cypress']
];
// The area inspected in the orthophoto owns its vegetation placement. This
// outline is a replacement domain for generic scattering, not a mapped fence
// or botanical habitat boundary. The surrounding hillside keeps its atlas
// vegetation; only the immediate documented setting uses these canopy centres.
const VEGETATION_COVERAGE=[[-82,-10],[-52,-17],[-47,-48],[1,-80],[40,-81],[89,-57],[92,25],[88,76],[10,83],[-43,75],[-81,72]];
// Exposed limestone areas read in PNOA. Relief stays on the IGN MDT; these
// patches add shallow surface strata and fissures, never an invented platform.
const ROCK_BEDS=[
 {id:'oeste',points:[[-75,5],[-67,-5],[-55,-4],[-46,5],[-47,18],[-57,25],[-73,22]],seed:31},
 {id:'este',points:[[70,-48],[76,-52],[83,-43],[81,-25],[75,-17],[69,-25]],seed:67}
];

// Local resampling of MDT LiDAR 1 m, ICV 2015, sheet 0668 (CC BY 4.0).
// Centimetres above 85 m. This is pre-work relief, not a 2026 survey.
const Z08_MDT = [
 30,17,17,19,17,18,20,24,26,47,80,114,130,143,148,140,139,149,152,161,160,123,54,6,0,6,7,-11,
 31,24,19,24,28,28,31,36,44,66,99,136,156,167,167,159,154,156,168,181,183,163,122,92,88,76,59,37,
 34,42,40,37,39,43,43,58,63,93,139,179,183,188,182,175,180,183,191,203,203,192,182,164,152,130,107,86,
 40,64,62,60,62,73,82,123,135,167,186,207,201,200,198,204,210,206,212,212,209,198,194,206,200,177,154,135,
 58,100,98,97,117,124,144,183,188,199,201,201,201,202,205,208,211,213,216,216,212,203,195,223,235,225,202,186,
 89,128,145,148,157,173,179,193,197,200,203,203,203,205,210,212,214,221,222,234,228,223,225,238,260,273,250,237,
 134,156,166,169,179,182,193,198,205,213,223,227,215,232,244,241,240,249,263,272,270,259,258,271,284,302,299,290,
 158,164,174,186,208,218,220,235,234,253,268,274,270,275,288,290,285,287,302,310,301,290,281,289,309,331,347,343,
 172,171,197,230,253,267,274,276,287,298,314,325,328,316,325,331,331,329,333,332,327,317,299,304,329,354,377,387,
 207,213,242,266,280,292,300,311,331,331,354,359,353,355,364,365,362,364,374,362,357,343,321,323,353,385,407,419,
 254,266,294,299,302,318,328,355,368,366,371,374,376,386,391,387,392,400,414,413,397,366,339,343,372,406,423,438,
 288,312,332,328,328,345,376,407,413,397,389,392,394,401,406,411,422,439,455,468,451,417,381,385,406,435,446,460,
 330,345,357,357,359,376,406,443,448,437,421,416,434,433,430,430,457,479,496,506,500,479,448,441,465,486,500,516,
 362,367,372,374,384,412,439,458,463,457,458,472,495,491,483,485,512,539,543,541,533,525,503,499,513,532,551,579,
 377,381,381,388,407,431,456,466,476,484,503,533,553,553,546,548,584,599,596,582,571,563,551,541,554,573,602,639,
 385,395,401,422,438,457,465,472,496,525,556,595,617,613,605,600,611,625,628,623,605,612,597,588,597,617,659,702,
 403,416,431,454,463,469,476,500,539,568,608,642,659,658,654,648,643,641,651,654,649,656,652,634,652,680,722,765,
 430,440,454,466,473,480,495,539,582,611,653,678,688,692,703,702,694,688,694,703,714,733,720,707,720,747,784,829,
 460,465,472,473,485,509,541,580,623,644,680,695,702,723,755,755,746,748,762,780,791,801,796,795,796,809,845,892
];
const Z08_CONTROLS={"stairStartA":[-57.474,2.564],"stairStartB":[-56.107,4.498],"stairEndA":[-56.487,1.867],"stairEndB":[-55.12,3.8],"toeLandingA":[-55.368,1.137],"toeLandingB":[-54.83,1.898],"walkTurnA":[-54.817,1.087],"walkTurnB":[-54.323,1.786],"existingStairA":[-54.401,0.978],"existingStairB":[-53.913,1.712],"rockLanding":[-57.889,2.981]};
const Z08_BASE=86.1991832522,Z08_DATUM=88.63; // interpreted metric tie of the lower steel approach
// CO.01 types 1 and 2, the two runs shown at the west bridge on EP.10–11.
// These are project profiles, not an inspection of installed guardrails.
const Z08_GUARD=Object.freeze({
 plateWidth:.050,plateDepth:.010,top:.90,toe:.140,rodDiameter:.012,
 rodPitch:.10,pilasterPitch:1.50,secondary:.75,secondaryInset:.050
});
function zone08Icv(x,z){
 const u=x+65,v=z+4,i=clamp(Math.floor(u),0,26),j=clamp(Math.floor(v),0,17),k=j*28+i;
 const dx=clamp(u-i,0,1),dz=clamp(v-j,0,1),mix=THREE.MathUtils.lerp;
 return 85+.01*mix(mix(Z08_MDT[k],Z08_MDT[k+1],dx),mix(Z08_MDT[k+28],Z08_MDT[k+29],dx),dz);
}
const z08Smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
export function theatreWestGround(x,z,raw,base=Z08_BASE){
 if(x<-63||x>-39||z< -2||z>13.5)return raw;
 const datumShift=base-Z08_BASE;
 const {station,length}=theatreWestPassageDesign(),{u,v}=station(x,z);
 const left=Z08_CONTROLS.stairStartA,right=Z08_CONTROLS.stairEndA;
 const run=Math.hypot(right[0]-left[0],right[1]-left[1]);
 const ax=(right[0]-left[0])/run,az=(right[1]-left[1])/run;
 const r=(x-left[0])*ax+(z-left[1])*az,along=(x-left[0])*(-az)+(z-left[1])*ax;
 // EP.11 B–B: thin deck over a hollow rather than a terrain ramp. The project
 // section constrains the ground envelope under the grating, not exposed rock detail.
 const d=Math.min(length+.55,Math.max(-1.25,u));
 const levels=[[-1.25,-.17],[0,-.25],[1.5,-.51],[3.6,-.62],[6,-.28],[8.5,.36],[10.8,.74],[13,.94],[length+1,1.31]];
 const i=Math.max(1,levels.findIndex(p=>p[0]>=d)),[a,h]=levels[i-1],[b,j]=levels[i];
 const floor=Z08_DATUM+THREE.MathUtils.lerp(h,j,(d-a)/(b-a));
 const deckMask=(1-z08Smooth(Math.abs(v),1.27,3.8))*z08Smooth(u,-3.3,-1.2)*(1-z08Smooth(u,length+.55,length+2.55));
 // Cap the terrain under the new stone treads without levelling the hillside.
 const stairMask=z08Smooth(r,-.8,0)*(1-z08Smooth(r,run+.18,run+1.25))*z08Smooth(along,-1.12,-.14)*(1-z08Smooth(along,2.52,3.45));
 const stairFloor=Z08_DATUM-.145-.83*clamp(r/run,0,1);
 const local=zone08Icv(x,z),rock=THREE.MathUtils.lerp(local,Math.min(local,floor),deckMask);
 const constrained=THREE.MathUtils.lerp(rock,Math.min(rock,stairFloor),stairMask);
 const mask=z08Smooth(x,-63,-58)*(1-z08Smooth(x,-41,-39))*z08Smooth(z,-2,1.0)*(1-z08Smooth(z,11,13.5));
 return THREE.MathUtils.lerp(raw,constrained+datumShift,mask);
}

export function theatreWestPassageDesign(){
  const low=[-56.31,5.52],gate=[-42.0,9.16],length=Math.hypot(gate[0]-low[0],gate[1]-low[1]);
  const dx=(gate[0]-low[0])/length,dz=(gate[1]-low[1])/length,nx=-dz,nz=dx,ww=1.96;
  const get=(u,v)=>[low[0]+u*dx+v*nx,low[1]+u*dz+v*nz];
  const sourceHorizontal=[0,.80,2.28,11.81,14.95],sourceRise=[0,.628,.628,1.70,1.73];
  const stations=sourceHorizontal.map(t=>t/sourceHorizontal.at(-1)*length);
  function slope(u){
   const b=Math.min(stations.length-1,Math.max(1,stations.findIndex(x=>x>=u)));
   return THREE.MathUtils.lerp(sourceRise[b-1],sourceRise[b],(u-stations[b-1])/(stations[b]-stations[b-1]));
  }
  function rise(u){if(u<stations[1])return Math.min(4,Math.floor(u/stations[1]*4)+1)*.157;return slope(u);}
  const station=(x,z)=>({u:(x-low[0])*dx+(z-low[1])*dz,v:(x-low[0])*nx+(z-low[1])*nz});
  return{low,gate,length,stations,sourceRise,sourceHorizontal,get,rise,station,ww,datum:Z08_DATUM-Z08_BASE};
}

// EP.06 projects a separate metal passage below the south edge of the
// upper seating. The metric tie is an interpreted fit to the existing MDT,
// not a measured level of the received works. Preserve relative section.
const Z04A_DATUM=104.792;
function theatreRearDeckA(){
 const a=[-4.73,40.44],b=[6.51,40.32],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length,nx=-uz,nz=ux;
 const station=(x,z)=>({u:(x-a[0])*ux+(z-a[1])*uz,v:(x-a[0])*nx+(z-a[1])*nz});
 const point=(u,v)=>[a[0]+u*ux+v*nx,a[1]+u*uz+v*nz];
 const stations=[0,3.56,6.27,11.24].map(t=>t*length/11.24);
 const relative=[-.42,0,0,-.61];
 function rise(u){
  const q=clamp(u,0,length),i=Math.max(1,stations.findIndex(t=>t>=q));
  return THREE.MathUtils.lerp(relative[i-1],relative[i],(q-stations[i-1])/(stations[i]-stations[i-1]));
 }
 function width(u){return THREE.MathUtils.lerp(1.20,1.10,clamp(u/length,0,1));}
 return{a,b,length,point,station,stations,relative,rise,width};
}
const Z04A=theatreRearDeckA();
function theatreRearGroundA(x,z,raw,base){
 if(x<-9.4||x>8||z<38.4||z>44)return raw;
 const {u,v}=Z04A.station(x,z),l=Z04A.length;
 // Only inside the documented recess. The roadside beyond the narrow
 // pre-existing parapet does not move. The opening profile is interpretive.
 const lateral=1-z08Smooth(Math.abs(v),.90,1.85);
 const end=z08Smooth(u,.04,1.4)*(1-z08Smooth(u,l-1.4,l-.04));
 const central=z08Smooth(u,0,2.1)*(1-z08Smooth(u,l-2.1,l));
 const limit=Z04A_DATUM+(base-Z08_BASE)+Z04A.rise(u)-(.19+.43*central);
 const g=THREE.MathUtils.lerp(raw,Math.min(raw,limit),lateral*end);
 // At the two shoulders the road-side face remains a retaining edge, not
 // a bank of soil crossing the metal tread. Keep the centreline grade intact.
 const right=z08Smooth(v,.06,.36)*(1-z08Smooth(v,1.66,2.52));
 const t0=z08Smooth(u,-2.25,-.65)*(1-z08Smooth(u,.56,2.25));
 const t1=z08Smooth(u,l-1.95,l-.56)*(1-z08Smooth(u,l+.65,l+2.25));
 return THREE.MathUtils.lerp(g,Math.min(g,limit-.39),right*Math.max(t0,t1));
}

// EP.07: the platform is beside and higher than the pre-existing arch;
// the +.15-m platform is not an at-grade continuation through the arch.
const Z04B_DATUM=103.31; // model tie to the road; drawing uses relative levels
function theatreRearDeckB(){
 const a=[19.06,36.38],b=[24.34,33.53],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),ux=d[0]/l,uz=d[1]/l,nx=-uz,nz=ux;
 const station=(x,z)=>({u:(x-a[0])*ux+(z-a[1])*uz,v:(x-a[0])*nx+(z-a[1])*nz});
 const point=(u,v)=>[a[0]+u*ux+v*nx,a[1]+u*uz+v*nz];
 const landing=4.28*l/6.09,leg=2.98,clear=1.20;
 const top=u=>-.36+.51*clamp(u/landing,0,1);
 return{a,b,l,landing,leg,clear,station,point,top};
}
const Z04B=theatreRearDeckB();
function theatreRearGroundB(x,z,raw,base){
 if(x<17||x>28.5||z<31||z>38.4)return raw;
 const {u,v}=Z04B.station(x,z),{l,landing,leg}=Z04B;
 const datum=Z04B_DATUM+(base-Z08_BASE);
 const main=(1-z08Smooth(Math.abs(v),.65,1.30))*z08Smooth(u,-1.15,.42)*(1-z08Smooth(u,l+.04,l+1.12));
 const side=z08Smooth(u,landing-.25,landing+.16)*(1-z08Smooth(u,l+.04,l+.78))*
  z08Smooth(v,.36,.78)*(1-z08Smooth(v,leg-.52,leg+.26));
 const h0=datum+Z04B.top(u)-.18;
 const h1=datum+.15*(1-z08Smooth(v,leg-1.77,leg))-.14;
 const g=THREE.MathUtils.lerp(raw,Math.min(raw,h0),main);
 return THREE.MathUtils.lerp(g,Math.min(g,h1),side);
}

export const theatreEnvironsRoadIds=new Set(PATHS.map(p=>p.id));
export const theatreEnvironsSourceData={frame:SOURCE_FRAME,paths:PATHS,walls:WALLS,adjacentRoads:ADJACENT_ROADS,canopies:CANOPIES,vegetationCoverage:VEGETATION_COVERAGE,rockBeds:ROCK_BEDS};
export const theatreEnvironsSources=[
 {id:'teatro-osm',url:'https://www.openstreetmap.org/copyright',label:'Trazados de caminos y contención · OpenStreetMap',license:'ODbL 1.0',retrieved:'2026-11-19'},
 {id:'teatro-entorno-pnoa',url:'https://www.ign.es/wms-inspire/pnoa-ma',label:'Mosaico PNOA Máxima Actualidad incorporado al atlas',license:'CC BY 4.0 · IGN/PNOA',retrieved:'2026-11-19',captureDate:null},
 {id:'teatro-foto-2014',url:'https://commons.wikimedia.org/wiki/File:Teatre_Rom%C3%A0_de_Sagunt_02.jpg',label:'Mike1979 Russia · 29 julio 2014',license:'CC BY-SA 3.0',referenceOnly:true},
 {id:'teatro-icv-mdt-2015',url:'https://datos.gob.es/es/catalogo/a10002983-modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valencia-2015',label:'ICV · MDT LiDAR 1 m 2015, hoja 0668',license:'CC BY 4.0',retrieved:'2026-12-11'},
 {id:'teatro-fotos-turisme',url:'https://www.comunitatvalenciana.com/es/valencia/sagunt-sagunto/monumentos/teatro-romano',label:'Turisme Comunitat Valenciana · galería del teatro',captureDate:null,referenceOnly:true}
];

const noise=n=>{const f=Math.sin(n*127.13+43.7)*43758.5453;return f-Math.floor(f);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function inside(x,z,p){let result=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])result=!result;return result;}
function distance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz,t=n?clamp(((x-a[0])*dx+(z-a[1])*dz)/n,0,1):0;return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
function quad(p,a,b,c,d){p.push(...a,...b,...c,...a,...c,...d);}
const circle=(x,z,r,n=16)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*TAU/n)*r,z+Math.sin(i*TAU/n)*r]);
function edgePolygon(a,b,w){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;return[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]];}

/**
 * Append scenery to the theatre's Batch before finish(). Components beginning
 * with entorno- are context and must be excluded from architectural fit bounds.
 *
 * Integration: union roadIds into the generic-road exclusions; pass
 * vegetationExclusions to createCity; use pathPolygons/solidPolygons as local
 * prop masks, never as blanket claims that remove neighbouring buildings.
 * After finish(), call bindGround(group, meshHeightAt)
 * for the Atlas and worker. Rebinding starts from immutable original vertices.
 */
export function appendTheatreEnvirons({batch,key,plan=()=>{},localWorld,toLocal,heightAt,base}){
 if(!batch||typeof key!=='function'||typeof localWorld!=='function'||typeof toLocal!=='function'||typeof heightAt!=='function'||!Number.isFinite(base))throw new TypeError('Theatre environs require a batch and the registered theatre frame.');
 const componentKinds={
  'entorno-castell-barandilla':'furniture',
  'entorno-accesos':'paths','entorno-contencion':'walls','entorno-roca':'natural',
  'entorno-arbolado':'vegetation','entorno-matorral':'vegetation',
  'entorno-arco-04b':'walls','entorno-arco-04b-verja':'furniture','entorno-pasarela-trasera-b':'paths','entorno-pasarela-trasera-b-defensas':'furniture','entorno-murete-04a':'walls','entorno-pasarela-trasera-a':'paths','entorno-pasarela-trasera-a-defensas':'furniture','entorno-pasarela-oeste':'paths','entorno-pasarela-oeste-defensas':'furniture','entorno-pasarela-oeste-escalera':'paths'
 };
 const ranges=new Map(),counts=new Map(),snapshots=new WeakMap(),environsBounds=new THREE.Box3();
 const pathPolygons=[],solidPolygons=[],treeExclusions=[],vegetationExclusions=[],qa={
  sourceWayIds:PATHS.map(p=>p.id),sourceRetainingWallIds:WALLS.map(p=>p.id),
  paths:[],walls:[],trees:[],rockPatches:[],rejectedCanopies:[],
  sourceFrame:SOURCE_FRAME,sourceKeys:theatreEnvironsSources.map(s=>s.id),
  attribution:'© OpenStreetMap contributors · Obra derivada de IGN/PNOA e ICV (MDT LiDAR 2015, CC BY 4.0)',
  limits:['Trazados OSM; anchuras, huellas y alturas de muros interpretadas.',
   'Copas localizadas visualmente en PNOA; especies y alzados estimados, sin inventario botánico.',
   'Fecha de consulta del mosaico: 19/11/2026; fecha de toma no determinada.',
   'Roca superficial interpretada sobre IGN y, en zona 08, MDT ICV 2015 ajustado por EP.11. No es un levantamiento posterior a obra.',
   'No se reproduce ni se sustituye arquitectura del castillo.'],
  terrainPolicy:'Localized terrain correction only in zone 08; other scenery rebound to the rendered ground.',
  vegetationCoverage:{localOutline:VEGETATION_COVERAGE,basis:'Immediate area inspected in supplied PNOA',policy:'Replace generic scattering with registered canopies; this is not a physical boundary.'},
  rebinding:{calls:0,maximumShiftM:0}
 };
 const worldPoint=([x,z])=>{const p=localWorld(x,0,z);return{x:p.x,z:p.z};};
 const ground=(x,z)=>{const p=localWorld(x,0,z);return heightAt(p.x,p.z)-base;};
 // Clearance excludes the full current cavea and scene, including the rough
 // lateral archaeological returns. It deliberately does not level that area.
 const architectureClear=(x,z,margin=0)=>{
  if(z>=-2.8&&Math.hypot(x,z)<43.5+margin)return false;
  if(z>=-32.5-margin&&z< -2.8&&x> -39.2-margin&&x<37.8+margin)return false;
  return true;
 };
 const routeClear=(x,z,margin)=>[...PATHS,...ADJACENT_ROADS].every(r=>r.points.slice(1).every((b,i)=>distance(x,z,r.points[i],b)>r.width/2+margin));
 const worldPolygon=p=>p.map(worldPoint);
 const vegetationCoverage=[worldPolygon(VEGETATION_COVERAGE)];
 vegetationExclusions.push(...vegetationCoverage);
 function record(k,count,anchor,mount){
  const start=counts.get(k)||0;counts.set(k,start+count);
  if(!ranges.has(k))ranges.set(k,[]);
  ranges.get(k).push({start,count,mount,anchor:anchor==='fixed'?'fixed':anchor?{x:anchor[0],z:anchor[1],ground:ground(...anchor)}:null});
 }
 function raw(component,period,material,p,tint=1,anchor=null,uv=null,mount=null){
  if(!p.length)return;const k=key(component,period,material);record(k,p.length/3,anchor,mount);batch.raw(k,p,tint,0,uv);
  for(let i=0;i<p.length;i+=3)environsBounds.expandByPoint(localWorld(p[i],p[i+1],p[i+2]));
 }
 function geometry(component,material,g,m,tint,anchor){
  const k=key(component,'interpretation',material);record(k,g.index?g.index.count:g.attributes.position.count,anchor);batch.geometry(k,g,m,tint);
  g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(m);for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])environsBounds.expandByPoint(localWorld(x,y,z));
 }
 const matrix=(x,y,z,sx,sy,sz,yaw=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(sx,sy,sz));

 // Rebuild the five mapped approaches that otherwise disappear within the
 // generic city's monument buffer. No line is extrapolated to a fictional gate.
 for(const route of PATHS){
  const item={id:route.id,kind:route.kind,interpretedWidthM:route.width,segments:0,treads:0,clippedSegments:0};
  for(let i=1;i<route.points.length;i++){
   const a=route.points[i-1],b=route.points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const rise=Math.abs(ground(...b)-ground(...a));
   const count=Math.max(1,Math.ceil(length/.85),route.kind==='steps'?Math.ceil(rise/.18):1);
   for(let j=0;j<count;j++){
    const p=[a[0]+(b[0]-a[0])*j/count,a[1]+(b[1]-a[1])*j/count],q=[a[0]+(b[0]-a[0])*(j+1)/count,a[1]+(b[1]-a[1])*(j+1)/count],outline=edgePolygon(p,q,route.width);
    if(!outline.every(v=>architectureClear(...v,.15))){item.clippedSegments++;continue;}
    const v=[],isStair=route.kind==='steps',level=Math.max(ground(...p),ground(...q))+.18;
    const top=outline.map(([x,z])=>[x,isStair?level:ground(x,z)+.18,z]);
    quad(v,...top);
    for(let e=0;e<4;e++){const A=top[e],B=top[(e+1)%4];quad(v,A,[A[0],ground(A[0],A[2])-.15,A[2]],[B[0],ground(B[0],B[2])-.15,B[2]],B);}
    raw('entorno-accesos','contemporary',isStair?'limestone':'paving',v,.89+(i%3)*.025,isStair?[(p[0]+q[0])/2,(p[1]+q[1])/2]:null);
    pathPolygons.push(worldPolygon(outline));item.segments++;if(isStair)item.treads++;
   }
  }
  qa.paths.push(item);plan('entorno-acceso-'+route.id,route.points,'path','contemporary',false);
 }

 // Zona 08 of project EP.10 / EP.11: separate high west approach, NOT
 // the ancient western aditus. End points are registered against the
 // situation plan and PNOA. The original ground datum was not published.
 {
  const component='entorno-pasarela-oeste',guard='entorno-pasarela-oeste-defensas';
  const {low,gate,length,stations,sourceRise,sourceHorizontal,get,rise,station,ww,datum}=theatreWestPassageDesign();
  const P=(u,v,h)=>{const[x,z]=get(u,v);return[x,h,z];};
  const deck=[],grid=[],supports=[],railing=[],pilasters=[],lowerGrip=[];
  const design=Z08_GUARD;
  const guardCounts={plates:0,toeStrips:0,rods:0,pilasters:0,secondarySpans:0};
  function box(out,u0,u1,v0,v1,y0,y1,y2=y0,y3=y1){
   const a=P(u0,v0,y0),b=P(u1,v0,y2),c=P(u1,v1,y2),d=P(u0,v1,y0),A=P(u0,v0,y1),B=P(u1,v0,y3),C=P(u1,v1,y3),D=P(u0,v1,y1);
   quad(out,A,D,C,B);quad(out,a,b,c,d);quad(out,a,A,B,b);quad(out,d,c,C,D);quad(out,a,d,D,A);quad(out,b,B,C,c);
  }
  function rod(u,v,y0,y1){
   const radius=design.rodDiameter/2;
   for(let i=0;i<6;i++){
    const a=TAU*i/6,b=TAU*(i+1)/6;
    const at=(t,y)=>P(u+radius*Math.cos(t),v+radius*Math.sin(t),y);
    quad(railing,at(a,y0),at(a,y1),at(b,y1),at(b,y0));
   }
   guardCounts.rods++;
  }
  const n=stations[1]/4,segments=Array.from({length:4},(_,i)=>[n*i,n*(i+1),.157*(i+1),.157*(i+1)]);
  for(let i=1;i<stations.length-1;i++)segments.push([stations[i],stations[i+1],sourceRise[i],sourceRise[i+1]]);
  for(const [a,b,y,z] of segments){
   const ya=datum+y,yb=datum+z;
   // D02 5.7/5.8: the treads and sloping panels share the 35 x 70
   // grid of 04-B. Keep the two faces and all frame triangles in place
   // so the relief contacts and the two-sided outline do not move.
   const panel=[];
   box(panel,a,b,-ww/2,ww/2,ya-.095,ya,yb-.095,yb);
   grid.push(...panel.slice(0,36)); // top and bottom; local UV on both
   deck.push(...panel.slice(36));   // sides and step risers
   for(const v of[-ww/2,ww/2]){
    box(supports,a,b,v-.03,v+.03,ya-.18,ya-.012,yb-.18,yb-.012);
    const inside=v<0?1:-1,center=v+inside*.022,half=design.plateWidth/2;
    // EP.11 BB: the handrails over the steps follow a continuous inclined
    // line, while the toe strip and inner base still follow each tread.
    const tip=u=>u<=stations[1]?datum+THREE.MathUtils.lerp(.157,sourceRise[1],u/stations[1]):datum+rise(u);
    const plate=(out,centre,h,followPitch=true)=>{
     const pa=followPitch?tip(a):ya,pb=followPitch?tip(b):yb;
     box(out,a,b,centre-half,centre+half,pa+h-design.plateDepth,pa+h,pb+h-design.plateDepth,pb+h);
    };
    plate(railing,center,design.top);plate(railing,center,.022,false);guardCounts.plates+=2;
    box(railing,a,b,v-.005,v+.005,ya+.002,ya+design.toe,yb+.002,yb+design.toe);
    guardCounts.toeStrips++;
    const baseAt=u=>datum+THREE.MathUtils.lerp(y,z,(u-a)/(b-a));
    const posts=[];
    for(let u=.084+Math.max(0,Math.ceil((a+.050-.084)/design.pilasterPitch))*design.pilasterPitch;u<=b-.050;u+=design.pilasterPitch){
     posts.push(u);const h=baseAt(u),cap=tip(u);
     box(pilasters,u-.025,u+.025,center-.005,center+.005,h+.015,cap+design.top-.005);
     box(pilasters,u-.034,u+.034,center-.050,center+.050,h+.005,h+.015);
     if(v<0){
      const offset=design.secondaryInset-.011;
      box(pilasters,u-.006,u+.006,center-.004,center+offset,cap+design.secondary-.021,cap+design.secondary-.009);
     }
     guardCounts.pilasters++;
    }
    for(let u=a+.049;u<b-.040;u+=design.rodPitch){
     if(posts.some(x=>Math.abs(x-u)<.032))continue;
     const h=baseAt(u);rod(u,center,h+.017,tip(u)+design.top-.008);
    }
    // The existing model's inner grip is on only one side (type 2).
    // EP.11 and CO.01 support a low flat rail, not a second high rail.
    if(v<0){plate(lowerGrip,center+design.secondaryInset,design.secondary);guardCounts.secondarySpans++;}
   }
  }
  // The EP.11 upper landing meets the exterior wall. A short metal lip
  // covers our approximate plan registration without creating a corridor.
  box(deck,length,length+.50,-ww*.49,ww*.49,datum+1.635,datum+1.73);
  // CO.03 (zone 08) distinguishes 9 double support axes, edge beams
  // marked HEB 160 and five closely spaced HEB 100 cross pieces. Positions
  // below are scaled along our existing deck, not surveyed anchor points.
  // Keep the terminal interface schematic: the skew at the real wall
  // is not determined by the rectangular plan envelope in this scene.
  const primary=[0,1.33,3.70,6.07,8.44,10.81,11.50,13.03,14.52];
  const secondary=[3.04,4.61,6.18,7.75,9.32];
  const axis=u=>.18+u/primary.at(-1)*(length-.50);
  const beamSide=ww/2-.078;
  const endY=u=>datum+rise(u)-.096;
  const details={mainFrames:0,crossPieces:0,pipes:0,edgePieces:0};
  function edgeBeam(a,b,v,y0,y1){
   const h=.16,f=.013,half=.074,web=.008/2;
   box(supports,a,b,v-half,v+half,y0-f,y0,y1-f,y1);
   box(supports,a,b,v-web,v+web,y0-h+f,y0-f,y1-h+f,y1-f);
   box(supports,a,b,v-half,v+half,y0-h,y0-h+f,y1-h,y1-h+f);
   details.edgePieces++;
  }
  for(const [a,b,y,z] of segments)
   for(const v of [-beamSide,beamSide])edgeBeam(a,b,v,datum+y-.096,datum+z-.096);
  function cross(u,h,half,f,web){
   const y=endY(u);
   box(supports,u-half,u+half,-beamSide,beamSide,y-f,y);
   box(supports,u-web,u+web,-beamSide,beamSide,y-h+f,y-f);
   box(supports,u-half,u+half,-beamSide,beamSide,y-h,y-h+f);
  }
  function tube(u,v,bottom,top){
   const R=.05,r=.038,point=(a,h,r)=>P(u+Math.cos(a)*r,v+Math.sin(a)*r,h);
   for(let i=0;i<10;i++){
    const a=TAU*i/10,b=TAU*(i+1)/10;
    quad(supports,point(a,bottom,R),point(a,top,R),point(b,top,R),point(b,bottom,R));
    quad(supports,point(a,top,R),point(a,top,r),point(b,top,r),point(b,top,R));
   }
   details.pipes++;
  }
  for(const u of primary.map(axis)){
   cross(u,.16,.074,.013,.004);details.mainFrames++;
   for(const v of [-beamSide,beamSide]){
    const [x,z]=get(u,v);
    const top=endY(u)-.158;
    const floor=theatreWestGround(x,z,ground(x,z)+base,base)-base;
    // Do not infer the form or elevation of a buried foundation.
    tube(u,v,Math.min(floor-.24,top-.045),top);
   }
  }
  for(const u of secondary.map(axis)){cross(u,.10,.045,.010,.003);details.crossPieces++;}
  // Datum from the same registered model as the west arch; do not rebase this
  // rigid assembly onto the coarser triangle mesh once terrain tessellates.
  const anchor='fixed';
  raw(component,'contemporary','rail',deck,.87,anchor);
  raw(component,'contemporary','rearGrating04B',grid,.95,anchor,rearGratingUV(grid,station));
  raw(guard,'contemporary','metal',railing,.94,anchor);
  raw(guard,'contemporary','metal',pilasters,.87,anchor);
  raw(guard,'contemporary','metal',lowerGrip,.91,anchor);
  raw(guard,'contemporary','metal',supports,.83,anchor);
  const stone='entorno-pasarela-oeste-escalera',stair=[],land=[];
  const {stairStartA:A,stairStartB:B,stairEndA:C,stairEndB:D,toeLandingA:E,toeLandingB:F,walkTurnA:G,walkTurnB:H,existingStairA:I,existingStairB:J,rockLanding:R}=Z08_CONTROLS;
  const mix=(a,b,t)=>a.map((v,k)=>THREE.MathUtils.lerp(v,b[k],t));
  function slab(out,poly,heights,bases){
   const ps=poly.map(([x,z],i)=>[x,heights[i],z]),qs=poly.map(([x,z],i)=>[x,bases[i],z]);
   const isClockwise=poly.reduce((q,a,i)=>{const b=poly[(i+1)%poly.length];return q+a[0]*b[1]-b[0]*a[1];},0)>0;
   if(isClockwise){ps.reverse();qs.reverse();}
   for(let i=1;i<ps.length-1;i++)out.push(...ps[0],...ps[i],...ps[i+1]);
   for(let i=0;i<ps.length;i++){const j=(i+1)%ps.length;quad(out,ps[i],qs[i],qs[j],ps[j]);}
  }
  function ledge(out,poly,heights){
   const ys=typeof heights==='number'?poly.map(()=>heights):heights;
   slab(out,poly,ys,poly.map((p,i)=>Math.min(ys[i]-.24,theatreWestGround(...p,ground(...p)+base,base)-base-.47)));
  }
  // Five new masonry risers, aligned across the width of the rectangular
  // stone flight in EP.10, separate from the existing stair continuing NE.
  const stoneSteps=[];
  for(let i=0;i<5;i++){
   const t=i/5,v=(i+1)/5,poly=[mix(A,C,t),mix(A,C,v),mix(B,D,v),mix(B,D,t)],height=datum-.166*i;
   ledge(stair,poly,height);stoneSteps.push({corners:poly,top:height});
  }
  // Articulated landings only to the plotted existing stair, not a rebuilt
  // continuation. The small paved lip meets the steel stair at model datum.
  const lowLevel=datum-.83,near=get(0,-ww/2),far=get(0,ww/2),neck=get(-.88,-.36),outer=get(-.96,.97);
  ledge(land,[R,A,B,near,neck],[datum-.045,datum,datum,datum,datum-.025]);
  ledge(land,[neck,near,far,outer],[datum-.025,datum,datum,datum-.04]);
  ledge(land,[C,E,F,D],lowLevel);ledge(land,[E,G,H,F],[lowLevel,lowLevel-.034,lowLevel-.034,lowLevel]);
  ledge(land,[G,I,J,H],[lowLevel-.034,lowLevel-.075,lowLevel-.075,lowLevel-.034]);
  raw(stone,'contemporary','masonry',stair,.82,anchor);
  raw(stone,'contemporary','concrete',land,.81,anchor);
  const walkOutline=edgePolygon(low,gate,ww);
  plan('entorno-pasarela-oeste-08',walkOutline,'path','contemporary',true);
  plan('entorno-escalera-oeste-08',[A,C,D,B],'path','contemporary',true);
  qa.westAccess08={label:'Paso exterior oeste · pasarela de la zona 08',low,gate,clearWidth:ww,planLength:14.95,modelLength:length,designRises:sourceRise,designHorizontal:sourceHorizontal,meshGroundDatum:'ICV pre-work MDT and EP.11 relative section, not as-built',connectionCertified:false,
   guardProfile:{source:'EP.11 BB and CO.01 types 1/2 · D06 Planos II pp. 11, 13',dimensions:Z08_GUARD,counts:guardCounts,asBuiltMeasured:false},
   frameReading:{source:'CO.03 zone 08, D06-II p. 15',projectAxes:primary,secondaryAxes:secondary,layoutScale:'existing deck',asBuiltMeasured:false,...details},
   modelDatum:datum,stoneSteps,lowerSill:[near,far],ends:[0,length].map(u=>({local:get(u,0),deck:datum+rise(u),ground:theatreWestGround(...get(u,0),ground(...get(u,0))+base,base)-base})),slopeReference:'EP.11 Section BB; D01 p46 of PDF for material. No trace of temporary wooden decking.'};
 }
 // Zona 04-A: a narrow consecutive pair of ramps and a level span,
 // documented as a replacement of the prior timber boards. It does not
 // connect to the vaulted west exit or define a public navigation route.
 {
  const part='entorno-pasarela-trasera-a',guard='entorno-pasarela-trasera-a-defensas';
  const {a,b,length,point,stations,relative,rise,width,station}=Z04A,datum=Z04A_DATUM-Z08_BASE;
  const edge=(u,side,y)=>{const[x,z]=point(u,side);return[x,y,z];};
  const deck=[],grid=[],rail=[],supports=[];
  function strip(out,u0,u1,v0,v1,w0,w1,y0,y1,t,skin=out){
   const a=edge(u0,v0,y0),b=edge(u1,v1,y1),c=edge(u1,w1,y1),d=edge(u0,w0,y0),
    A=edge(u0,v0,y0-t),B=edge(u1,v1,y1-t),C=edge(u1,w1,y1-t),D=edge(u0,w0,y0-t);
   quad(skin,a,d,c,b);quad(skin,A,B,C,D);quad(out,a,b,B,A);quad(out,d,D,C,c);quad(out,a,A,D,d);quad(out,b,c,C,B);
  }
  for(let i=1;i<stations.length;i++){
   const u0=stations[i-1],u1=stations[i],w0=width(u0)/2,w1=width(u1)/2,y0=datum+relative[i-1],y1=datum+relative[i];
   strip(deck,u0,u1,-w0,-w1,w0,w1,y0,y1,i===2?.094:.064,grid);
   for(const side of[-1,1]){
    const h=side<0?.90:.80,lo=Math.min(side*w0,side*w0-.028),hi=Math.min(side*w1,side*w1-.028);
    strip(rail,u0,u1,lo,hi,lo+.029,hi+.029,y0+h,y1+h,.029);
    strip(rail,u0,u1,lo,hi,lo+.024,hi+.024,y0+.074,y1+.074,.023);
    for(let u=u0+.055;u<u1-.025;u+=.10){
     const y=datum+rise(u),v=side*width(u)/2;
     strip(rail,u-.006,u+.006,v-.007,v-.007,v+.007,v+.007,y+h-.018,y+h-.018,h-.065);
    }
   }
  }
  for(const u of[.87,2.21,3.39,6.36,8.05,9.78,10.64])if(u<length-.07){
   const d=datum+rise(u);
   strip(supports,u-.048,u+.048,-width(u)/2,-width(u)/2,width(u)/2,width(u)/2,d-.068,d-.068,.13);
   for(const v of[-.36,.36]){
    const [x,z]=point(u,v),floor=theatreRearGroundA(x,z,ground(x,z)+base,base)-base;
    strip(supports,u-.032,u+.032,v-.045,v-.045,v+.045,v+.045,d-.19,d-.19,Math.max(.26,d-floor+.42));
   }
  }
  raw(part,'contemporary','rail',deck,.90,'fixed');
  // D02 5.9: 04-A uses a tighter 34 x 38 mm mesh, not the 04-B grid.
  raw(part,'contemporary','rearGrating04A',grid,.95,'fixed',rearGratingUV(grid,station,false,REAR_GRATING_04A));
  raw(guard,'contemporary','metal',rail,.93,'fixed');raw(guard,'contemporary','metal',supports,.83,'fixed');
  plan('entorno-acceso-04a',edgePolygon(a,b,1.16),'path','contemporary',true);
  qa.rearDeckA={mode:'project profile and pre-work orthophoto; no as-built survey',a,b,datum,stations,relative,widths:[1.20,1.10],asBuiltCertified:false,physicalAccessCertified:false};
 }

 // Cut-side of the documented roadside parapet, read independently of
 // the modern metal deck. EP.01 fixes alignment; D01 p34 shows stone face
 // and coping. Wall course thicknesses are visual interpretations only.
 {
  const edge=[[-4.969,41.778],[2.188,41.695],[7.976,41.418]],face=[],coping=[];
  const bottom=[],top=[];
  for(let i=1;i<edge.length;i++){
   const [ax,az]=edge[i-1],[bx,bz]=edge[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len,n=Math.ceil(len/.48);
   for(let j=0;j<=n;j++){
    if(i>1&&!j)continue;
    const u=j/n,x=ax+u*dx,z=az+u*dz;
    const blend=.032*Math.sin(x*2.7)+.018*Math.cos(x*5);
    const inner=[x-.15*nx,z-.15*nz],outer=[x+.23*nx,z+.23*nz];
    // Grade taken on the road side of the foundation, not below the deck.
    const crown=ground(x+.45*nx,z+.45*nz)+.12+blend;
    const foot=theatreRearGroundA(...inner,ground(...inner)+base,base)-base-.30;
    bottom.push([inner,outer,Math.min(foot,crown-.50)]);
    top.push([inner,outer,crown]);
   }
  }
  for(let i=1;i<top.length;i++){
   const at=(p,side,y)=>[p[side][0],y,p[side][1]],
    a=top[i-1],b=top[i],c=bottom[i-1],d=bottom[i];
   // Inward and road-side faces, with joined top strip and buried footing.
   quad(face,at(a,0,a[2]-.07),at(b,0,b[2]-.07),at(d,0,d[2]),at(c,0,c[2]));
   quad(face,at(b,1,b[2]-.07),at(a,1,a[2]-.07),at(c,1,c[2]),at(d,1,d[2]));
   quad(coping,at(a,0,a[2]),at(a,1,a[2]),at(b,1,b[2]),at(b,0,b[2]));
   quad(coping,at(a,0,a[2]-.07),at(a,0,a[2]),at(b,0,b[2]),at(b,0,b[2]-.07));
   quad(coping,at(b,1,b[2]-.07),at(b,1,b[2]),at(a,1,a[2]),at(a,1,a[2]-.07));
  }
  raw('entorno-murete-04a','mixed','passageMasonry',face,.87,'fixed');
  raw('entorno-murete-04a','mixed','limestone',coping,.85,'fixed');
  plan('borde-calzada-04a',edge,'wall','mixed',false);
  qa.rearRimA={plan:edge,source:'EP.01 alignment and D01 p34 photographs',retainsRoadGrade:true,measuredCourseHeights:false,minFootLocal:Math.min(...bottom.map(v=>v[2])),maxCopingLocal:Math.max(...top.map(v=>v[2]))};
 }
 // The EP.07 grated L-shaped platform is separate from the masonry gate.
 // The app does not open a new walking route or represent a surveyed profile.
 {
  const part='entorno-pasarela-trasera-b',guard='entorno-pasarela-trasera-b-defensas';
  const {a,b,l,landing,leg,clear,point,top,station}=Z04B,datum=Z04B_DATUM-Z08_BASE;
  const deck=[],straightGrid=[],turnGrid=[],rail=[],supports=[],w=clear/2;
  const P=(u,v,y)=>{const[x,z]=point(u,v);return[x,y,z];};
  function cell(out,u0,u1,v0,v1,f,thickness=.067,skin=out){
   const ps=[[u0,v0],[u0,v1],[u1,v1],[u1,v0]].map(([u,v])=>P(u,v,f(u,v))),bs=ps.map(([x,y,z])=>[x,y-thickness,z]);
   quad(skin,...ps);quad(skin,...bs.slice().reverse());
   for(let j=0;j<4;j++){const k=(j+1)%4;quad(out,ps[j],bs[j],bs[k],ps[k]);}
  }
  const main=(u,v)=>datum+top(u),side=(u,v)=>datum+THREE.MathUtils.lerp(.15,0,clamp((v-(leg-1.765))/1.765,0,1));
  cell(deck,0,landing,-w,w,main,.067,straightGrid);
  cell(deck,landing,l,-w,w,main,.067,straightGrid);
  // Flush join at v=+.60: the side arm only extends towards the live street.
  const legWidth=1.36,legStart=l-legWidth;
  for(const [a,b] of [[w,leg-1.765],[leg-1.765,leg]])cell(deck,legStart,l,a,b,side,.067,turnGrid);
  function bars(path,calc,h){
   for(let i=1;i<path.length;i++){
    const [a,b]=[path[i-1],path[i]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L/.102));
    const off=(t,d,y)=>P(a[0]+t*dx-dz/L*d,a[1]+t*dz+dx/L*d,y);
    const y0=calc(...a),y1=calc(...b);
    // Flat painted steel, rectangular handrail and a low bottom strip.
    for(const [z,tall] of [[h,.029],[.067,.023]]){
     const x=off(0,-.013,y0+z),y=off(0,.013,y0+z),z1=off(1,.013,y1+z),z2=off(1,-.013,y1+z);
     quad(rail,y,x,z2,z1);quad(rail,x,[x[0],x[1]-tall,x[2]],[z2[0],z2[1]-tall,z2[2]],z2);
     quad(rail,z1,[z1[0],z1[1]-tall,z1[2]],[y[0],y[1]-tall,y[2]],y);
    }
    for(let j=0;j<n;j++){
     const t=(j+.5)/n,u=a[0]+t*dx,v=a[1]+t*dz,y=calc(u,v);
     cell(rail,u-.007,u+.007,v-.007,v+.007,()=>y+h-.012,h-.071);
    }
   }
  }
  // Type 1 at the inner edge. The street-side silhouette steps to follow
  // the change in pavement grade in Sections AA' / CC'.
  bars([[0,-w],[landing,-w],[l,-w]],main,.90);
  bars([[0,w],[legStart,w]],main,.80);
  bars([[legStart,w],[legStart,leg-1.765],[legStart,leg-.11]],side,.80);
  bars([[l,w],[l,leg-1.765],[l,leg-.11]],side,.80);
  for(const [u,v,f] of[[.75,-.38,main],[2.35,.37,main],[3.93,-.35,main],[l-.43,.32,main],[l-.39,leg-1.02,side]]){
   const p=point(u,v),y=f(u,v),baseAt=theatreRearGroundB(...p,ground(...p)+base,base)-base;
   cell(supports,u-.044,u+.044,v-.039,v+.039,()=>y-.065,Math.max(.22,y-baseAt+.36));
  }
  raw(part,'contemporary','rail',deck,.90,'fixed');
  // Keep the frame and walking surface at their existing levels. The
  // cutout only affects drawing, so the deck's ray targets are continuous.
  raw(part,'contemporary','rearGrating04B',straightGrid,.95,'fixed',rearGratingUV(straightGrid,station));
  raw(part,'contemporary','rearGrating04B',turnGrid,.95,'fixed',rearGratingUV(turnGrid,station,true));
  raw(guard,'contemporary','metal',rail,.91,'fixed');raw(guard,'contemporary','metal',supports,.83,'fixed');
  plan('borde-pasarela-04b',[[0,-w],[l,-w],[l,leg],[legStart,leg],[legStart,w],[0,w]].map(q=>point(...q)),'path','contemporary',true);
  qa.rearDeckB={a,b,landingLengthM:1.81,initialRampM:4.28,streetArmM:leg,relative:[-.36,.15,0],archSillRelative:-.39,roadConnectionLocal:point(l-legWidth/2,leg),groundDatumM:Z04B_DATUM,asBuiltCertified:false,physicalAccessCertified:false};
 }

 // Transverse masonry gate seen beside, not at the top of, the modern
 // ramps. Shape comes from EP.07 BB/CC and the D01 pre-work photograph.
 // The recorded sill is 39 cm below the road. No tunnel is inferred.
 {
  const part='entorno-arco-04b',iron='entorno-arco-04b-verja';
  const {point,l}=Z04B,u=l+.26,v=-.85,floor=Z04B_DATUM-Z08_BASE-.39;
  const half=.52,imp=1.53,rise=.55,outer=.73,cap=2.56,thick=.47;
  const p=(n,s,h)=>{const[x,z]=point(u+n,v+s);return[x,floor+h,z];};
  const stone=[],arch=[],gate=[];
  function wallBox(arr,v0,v1,y0,y1,n0=-thick/2,n1=thick/2){
   const f0=p(n0,v0,y0),f1=p(n0,v1,y0),f2=p(n0,v1,y1),f3=p(n0,v0,y1);
   const b0=p(n1,v0,y0),b1=p(n1,v1,y0),b2=p(n1,v1,y1),b3=p(n1,v0,y1);
   quad(arr,f0,f1,f2,f3);quad(arr,b1,b0,b3,b2);quad(arr,f1,b1,b2,f2);quad(arr,b0,f0,f3,b3);quad(arr,f3,f2,b2,b3);
  }
  wallBox(stone,-1.45,-half,-.52,imp);wallBox(stone,half,1.87,-.52,imp);
  wallBox(stone,-1.45,-outer,imp,cap+.07);wallBox(stone,outer,1.87,imp,cap-.045);
  // Fill the head with real wedge faces around, but never across, the opening.
  for(let j=0;j<20;j++){
   const L=Math.PI*j/20,R=Math.PI*(j+1)/20;
   const q=(n,r,h,t)=>p(n,r*Math.cos(t),imp+h*Math.sin(t));
   const a0=q(-thick/2,half,rise,L),a1=q(-thick/2,half,rise,R),a2=q(-thick/2,outer,rise+.155,R),a3=q(-thick/2,outer,rise+.155,L);
   const b0=q(thick/2,half,rise,L),b1=q(thick/2,half,rise,R),b2=q(thick/2,outer,rise+.155,R),b3=q(thick/2,outer,rise+.155,L);
   quad(arch,a0,a3,a2,a1);quad(arch,b1,b2,b3,b0);quad(arch,b0,a0,a1,b1);
   // Above each voussoir the masonry stays solid up to the coping.
   const x=outer*Math.cos(L),z=outer*Math.cos(R);
   quad(stone,a3,p(-thick/2,x,cap),p(-thick/2,z,cap),a2);
   quad(stone,b2,p(thick/2,z,cap),p(thick/2,x,cap),b3);
  }
  // D01 shows an irregular crest above the left part of the arch with
  // a flatter right end. Neither the loose stones nor joints are measured.
  for(const [a,b,h,n] of[
   [-1.46,-1.23,.061,.009],[-1.238,-.94,.085,.015],[-.945,-.66,.111,.025],
   [-.664,-.42,.155,.014],[-.428,-.15,.090,.005],[-.155,.145,.077,-.009],
   [.14,.43,.042,.013],[.425,.73,.027,.01],[.725,1.08,.019,0],
   [1.075,1.49,.009,-.008],[1.485,1.87,.013,.008]
  ])wallBox(stone,a,b,cap-.055,cap+h,-thick/2+n,thick/2+n);

  // Fine, dark late grille shown in the 2023 survey. This isn't an access
  // switch; the historic sill stays visibly below the separate metal deck.
  const n=-thick*.31;
  for(const s of[-half+.025,0,half-.025])wallBox(gate,s-.013,s+.013,.048,imp+.039,n-.018,n+.018);
  for(const y of[.065,.432,.799,1.166,1.53])wallBox(gate,-half+.013,half-.013,y,y+.027,n-.02,n+.02);
  function brace(x,z,aa,bb){
   for(const [a,b] of [[x,z],[z,x]]){
    const dx=b-a,dy=bb-aa,L=Math.hypot(dx,dy),wx=-dy/L*.009,wy=dx/L*.009;
    quad(gate,p(n+.01,a-wx,aa-wy),p(n+.01,b-wx,bb-wy),p(n+.01,b+wx,bb+wy),p(n+.01,a+wx,aa+wy));
    quad(gate,p(n-.01,a+wx,aa+wy),p(n-.01,b+wx,bb+wy),p(n-.01,b-wx,bb-wy),p(n-.01,a-wx,aa-wy));
   }
  }
  for(const y of[.092,.459,.826,1.193])brace(-half+.026,half-.026,y,y+.31);
  for(let i=1;i<8;i++){
   const angle=Math.PI*i/8,x=(half-.041)*Math.cos(angle),y=imp+(rise-.029)*Math.sin(angle);
   const tx=.008*Math.sin(angle),ty=.008*Math.cos(angle);
   quad(gate,p(n-.012,-tx,imp-.006+ty),p(n-.012,x-tx,y+ty),p(n-.012,x+tx,y-ty),p(n-.012,tx,imp-.006-ty));
   quad(gate,p(n+.012,tx,imp-.006-ty),p(n+.012,x+tx,y-ty),p(n+.012,x-tx,y+ty),p(n+.012,-tx,imp-.006+ty));
  }
  raw(part,'mixed','passageMasonry',stone,.91,'fixed');
  raw(part,'mixed','masonry',arch,.84,'fixed');
  raw(iron,'contemporary','metal',gate,.74,'fixed');
  plan('arco-04b',[point(u,v-half),point(u,v+half)],'wall','mixed',false);
  qa.rearPortalB={local:point(u,v),station:u,transverse:v,clearHalfWidthM:half,impostM:imp,riseM:rise,sillModelM:floor+Z08_BASE,deckMinusSillM:.54,certifiedDimensions:false,sources:'D01 p34; EP.07 BB/CC'};
 }
 // Only separately mapped external retaining lines are included. Their tops
 // follow the existing slope; all unrecorded wall dimensions are estimates.

 // The municipality's views in both directions (2017), contrasted with
 // Molina Soria fig. 74, distinguish a brick-red open rail and small
 // dark anchors on the theatre side; do not extend it to the upper lane.
 const castRail={id:'entorno-castell-barandilla',edgeId:'1419279909',segmentIndices:[2,3,4],curb:.17,height:.91,measured:false,physicalAccess:false};
 const railPos=[];
 function castellRail(p,q,tieStart){
  const [dx,dz]=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
  const get=(s,o,h)=>{const a=s/l,x=p[0]+a*dx+o*nx,z=p[1]+a*dz+o*nz;
   return [x,THREE.MathUtils.lerp(ground(...p),ground(...q),a)+castRail.curb+h,z];};
  function block(arr,a,b,u,v,lo,hi){
   const f0=get(a,u,lo),f1=get(b,u,lo),f2=get(b,u,hi),f3=get(a,u,hi);
   const t0=get(a,v,lo),t1=get(b,v,lo),t2=get(b,v,hi),t3=get(a,v,hi);
   quad(arr,f0,f1,f2,f3);quad(arr,t1,t0,t3,t2);quad(arr,f3,f2,t2,t3);
   quad(arr,f0,t0,t1,f1);quad(arr,f0,f3,t3,t0);quad(arr,f1,t1,t2,f2);
  }
  const rail=[],foot=[],cap=[];
  block(cap,0,l,-.237,.237,-.031,0.008);
  block(rail,0,l,-.030,.030,.855,.91);
  block(rail,0,l,-.026,.026,.072,.113);
  const heightCount=Math.max(2,Math.round(l/.115));
  for(let i=1;i<heightCount;i++){
   const t=l*i/heightCount;block(rail,t-.010,t+.010,-.011,.011,.10,.863);
  }
  const bays=Math.max(1,Math.round(l/1.26));
  for(let i=tieStart?0:1;i<=bays;i++){
   const t=Math.min(l-.027,Math.max(.027,l*i/bays));
   block(rail,t-.024,t+.024,-.017,.017,0,.892);
   block(foot,t-.09,t+.09,-.052,.216,.009,.031);
   const A=get(t-.034,.18,.029),B=get(t-.034,.024,.153),C=get(t-.034,.024,.026);
   const D=get(t+.034,.18,.029),E=get(t+.034,.024,.153),F=get(t+.034,.024,.026);
   foot.push(...A,...C,...B,...D,...E,...F);quad(foot,A,B,E,D);
  }
  const mount={p,q,kind:'mounted'};
  raw(castRail.id,'contemporary','metal',rail,.92,null,null,mount);
  raw(castRail.id,'contemporary','rail',foot,.68,null,null,mount);
  raw(castRail.id,'contemporary','limestone',cap,.90,null,null,mount);
  railPos.push({p,q,length:l,relativeHeight:castRail.height});
 }

 for(const wall of WALLS){
  const item={id:wall.id,interpretedHeightM:wall.height,interpretedWidthM:wall.width,segments:0,clippedSegments:0};
  for(let i=1;i<wall.points.length;i++){
   const a=wall.points[i-1],b=wall.points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.2));
   for(let j=0;j<n;j++){
    const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],q=[a[0]+(b[0]-a[0])*(j+1)/n,a[1]+(b[1]-a[1])*(j+1)/n],outline=edgePolygon(p,q,wall.width);
    if(!outline.every(v=>architectureClear(...v,.6))){item.clippedSegments++;continue;}
    const railing=wall.id===castRail.edgeId&&castRail.segmentIndices.includes(i);
    const v=[],top=outline.map(([x,z])=>[x,ground(x,z)+(railing?castRail.curb:wall.height),z]);quad(v,...top);
    if(railing)castellRail(p,q,i===castRail.segmentIndices[0]&&j===0);
    for(let e=0;e<4;e++){const A=top[e],B=top[(e+1)%4];quad(v,A,[A[0],ground(A[0],A[2])-.28,A[2]],[B[0],ground(B[0],B[2])-.28,B[2]],B);}
    raw('entorno-contencion','mixed','masonry',v,.83+noise(i*23+j)*.11,null,null,railing?{p,q,kind:'stone'}:null);solidPolygons.push(worldPolygon(outline));item.segments++;
   }
  }
  qa.walls.push(item);plan('entorno-muro-'+wall.id,wall.points,'wall','mixed',false);
 }

 qa.castellRailing={...castRail,parts:railPos};
 const crownGeometry=new THREE.IcosahedronGeometry(1,2),trunkGeometry=new THREE.CylinderGeometry(.68,1,1,8),cypressGeometry=new THREE.SphereGeometry(1,10,9);
 for(const [i,spec]of CANOPIES.entries()){
  const[x,z,h,r,form]=spec;
  // A crown may overhang a path, as in PNOA, but its trunk never blocks one.
  if(!architectureClear(x,z,r+.5)||!routeClear(x,z,.24)){
   qa.rejectedCanopies.push({index:i,local:[x,z],reason:'architectural or mapped-path clearance'});continue;
  }
  const y=ground(x,z),anchor=[x,z],stem=form==='cypress'?h*.34:h*.62;
  geometry('entorno-arbolado','bark',trunkGeometry,matrix(x,y+stem/2-.2,z,.17+.018*h,stem,.17+.018*h),.87+noise(i)*.12,anchor);
  if(form==='cypress')geometry('entorno-arbolado','foliage',cypressGeometry,matrix(x,y+h*.55,z,r,h*.45,r*.9),.69+noise(i)*.1,anchor);
  else{
   const clusters=[[0,.72,0,.7,.24,.64],[-.35,.64,.15,.53,.22,.55],[.37,.67,.13,.54,.23,.53],[.04,.67,-.32,.6,.23,.54],[.02,.81,-.03,.55,.19,.51]];
   for(const [n,[dx,hy,dz,sx,sy,sz]]of clusters.entries())geometry('entorno-arbolado','foliage',crownGeometry,matrix(x+dx*r,y+hy*h,z+dz*r,r*sx,h*sy,r*sz,noise(i+5)*TAU),.77+noise(i*17+n)*.25,anchor);
  }
  const p=localWorld(x,0,z);qa.trees.push({index:i,local:[x,z],world:{x:p.x,z:p.z},baseM:y+base,heightM:h,maximumCrownRadiusM:r,form,positionSource:'PNOA canopy registration',dimensions:'interpreted'});
  const exclusion=worldPolygon(circle(x,z,r+5.6));treeExclusions.push(exclusion);vegetationExclusions.push(exclusion);
 }
 crownGeometry.dispose();trunkGeometry.dispose();cypressGeometry.dispose();

 for(const bed of ROCK_BEDS){
  const minX=Math.min(...bed.points.map(p=>p[0])),maxX=Math.max(...bed.points.map(p=>p[0])),minZ=Math.min(...bed.points.map(p=>p[1])),maxZ=Math.max(...bed.points.map(p=>p[1]));let cells=0;
  for(let x=minX;x<maxX;x+=1.15)for(let z=minZ;z<maxZ;z+=1.15){
   const q=[[x,z],[x,z+1.15],[x+1.15,z+1.15],[x+1.15,z]];
   if(!q.every(p=>inside(...p,bed.points)&&architectureClear(...p,1)&&routeClear(...p,.6)))continue;
   if(qa.trees.some(t=>Math.hypot(x+.57-t.local[0],z+.57-t.local[1])<t.maximumCrownRadiusM*.7))continue;
   const lift=(xx,zz)=>.07+.11*noise(Math.floor(xx/2.3)*7+Math.floor(zz/1.15)+bed.seed);
   const v=[],top=q.map(([xx,zz])=>[xx,ground(xx,zz)+lift(xx,zz),zz]);quad(v,...top);
   raw('entorno-roca','interpretation','rock',v,.9+noise(Math.floor(x*11+z*7)+bed.seed)*.17);cells++;
  }
  qa.rockPatches.push({id:bed.id,cells,maximumSurfaceReliefM:.18,source:'Exposed rock in supplied PNOA and contemporary photographs'});
 }

 // Each geometry retains its own original positions. A second ground bind
 // replaces the prior displacement instead of adding to it (Atlas/worker).
 function bindGround(group,finalHeightAt=heightAt,castellMountHeight=null){
  if(typeof finalHeightAt!=='function')return api;
  let maximumShift=0,castellMounted=0;
  const mountGrade=([x,z])=>{
   const w=worldPoint([x,z]),original=finalHeightAt(w.x,w.z)-base+castRail.curb;
   const road=castellMountHeight?.(w.x,w.z);
   if(!road)return {height:original,weight:0};
   const target=road.height-base+.018;
   if(!Number.isFinite(target)||Math.abs(target-original)>.8)return {height:original,weight:0};
   return {height:target,weight:1-z08Smooth(road.distance,.17,.44)};
  };
  group.updateMatrixWorld(true);
  group.traverse(mesh=>{
   if(!mesh.isMesh||!componentKinds[mesh.userData.component])return;
   const k=key(mesh.userData.component,mesh.userData.period,mesh.userData.materialKind),items=ranges.get(k),attr=mesh.geometry.attributes.position;
   if(!items||!attr)return;
   if(mesh.userData.component===castRail.id&&mesh.userData.materialKind==='metal'&&mesh.material?.color){
    mesh.material.color.set('#91534a');
    mesh.userData.baseColor?.copy(mesh.material.color);
   }
   let snapshot=snapshots.get(mesh.geometry);
   if(!snapshot){const originals=attr.array.slice(),oldGround=new Float64Array(attr.count);for(let i=0;i<attr.count;i++)oldGround[i]=ground(originals[i*3],originals[i*3+2]);snapshot={originals,oldGround};snapshots.set(mesh.geometry,snapshot);}
   attr.array.set(snapshot.originals);
   for(const range of items){
    let fixedShift;
    const mount=castellMountHeight&&range.mount;
    const ends=mount?[mountGrade(mount.p),mountGrade(mount.q)]:null;
    const segment=ends&&ends.some(x=>x.weight>0);
    const authored=segment?[ground(...mount.p)+castRail.curb,ground(...mount.q)+castRail.curb]:null;
    const dx=segment?mount.q[0]-mount.p[0]:0,dz=segment?mount.q[1]-mount.p[1]:0;
    if(range.anchor==='fixed')fixedShift=0;
    else if(range.anchor){const p=localWorld(range.anchor.x,0,range.anchor.z);fixedShift=finalHeightAt(p.x,p.z)-base-range.anchor.ground;}
    for(let i=range.start;i<range.start+range.count;i++){
     const p=localWorld(snapshot.originals[i*3],0,snapshot.originals[i*3+2]),delta=range.anchor?fixedShift:finalHeightAt(p.x,p.z)-base-snapshot.oldGround[i];
     if(!Number.isFinite(delta))continue;
     const original=snapshot.originals[i*3+1],fitted=original+delta;
     let level=fitted;
     if(segment&&(mount.kind!=='stone'||original-snapshot.oldGround[i]>.02)){
      const u=clamp(((snapshot.originals[i*3]-mount.p[0])*dx+(snapshot.originals[i*3+2]-mount.p[1])*dz)/(dx*dx+dz*dz),0,1);
      const mix=THREE.MathUtils.lerp,weight=mix(ends[0].weight,ends[1].weight,u);
      const along=mix(ends[0].height,ends[1].height,u),rel=mount.kind==='stone'?0:original-mix(authored[0],authored[1],u);
      level=mix(fitted,along+rel,weight);if(Math.abs(level-fitted)>.001)castellMounted++;
     }
     attr.array[i*3+1]=level;maximumShift=Math.max(maximumShift,Math.abs(level-original));
    }
   }
   attr.needsUpdate=true;
   // Rigid crown/trunk shifts preserve their original smooth shading.
   if(items.some(item=>!item.anchor))mesh.geometry.computeVertexNormals();
   mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
  });
  environsBounds.makeEmpty();group.traverse(mesh=>{if(mesh.isMesh&&componentKinds[mesh.userData.component])environsBounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));});
  for(const t of qa.trees)t.baseM=finalHeightAt(t.world.x,t.world.z);
  qa.rebinding.calls++;qa.rebinding.maximumShiftM=maximumShift;qa.rebinding.castellMountedVertices=castellMounted;return api;
 }
 const api={
  qa,environsBounds,componentKinds,componentIds:Object.keys(componentKinds),vegetationComponents:['entorno-arbolado','entorno-matorral'],
  roadIds:theatreEnvironsRoadIds,vegetationExclusions,vegetationCoverage,treeExclusions,pathPolygons,solidPolygons,
  claims:[...pathPolygons,...solidPolygons],propMask:{paths:pathPolygons,solids:solidPolygons,vegetation:vegetationExclusions},
  surfaceHeight:(x,z,raw)=>{const p=toLocal(x,z);return theatreRearGroundB(p.x,p.z,theatreRearGroundA(p.x,p.z,theatreWestGround(p.x,p.z,raw,base),base),base);},bindGround,sources:theatreEnvironsSources,
  architectureClear:(x,z,margin=0)=>{const p=toLocal(x,z);return architectureClear(p.x,p.z,margin);}
 };
 return api;
}
