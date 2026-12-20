import {channels} from './coastal-channels-data.js';
import {north,south,approachLevels} from './queralt-access.js';

// Follow the channel sections, not the roadside. Footprints come from
// ICV 2025, the construction details are interpreted from ground views.
const iron='#534c3e',lid='#c3b39a',rust='#775435',aged='#98907d',slab='#bbb29f',dark='#504f44';
function along(coast,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
 return {l,...coast.frame(...a,dx/l,dz/l)};
}
function banks(coast,{id,sections}){
 const limit=sections.length-(id==='quartell'?4:8);
 for(const side of [0,1])for(let i=1;i<=limit;i++){
  const a=sections[i-1][side],b=sections[i][side],s=side?1:-1;
  const {height,l,face}=along(coast,a,b),n=Math.ceil(l/3.6),edge=-s*.12,outer=s*.32;
  const rim=u=>Math.max(1.02,height(u,s*.53)+.32);
  for(let j=0;j<n;j++){
   const u=l*j/n-.03,v=l*(j+1)/n+.03,y=rim(u),k=rim(v);
   face('#575d4d',[u,edge,-.32],[v,edge,-.32],[v,edge,.49],[u,edge,.49]);
   face((j+i)%3?'#a69984':'#948d78',[u,edge,.49],[v,edge,.49],[v,edge,k],[u,edge,y]);
   face(lid,[u,edge,y],[v,edge,k],[v,outer,k],[u,outer,y]);
   face(aged,[u,outer,y],[v,outer,k],[v,outer,-.12],[u,outer,-.12]);
   face(dark,[u,edge-.005*s,.45],[u+.023,edge-.005*s,.45],[u+.023,edge-.005*s,y],[u,edge-.005*s,y]);
  }
 }
}
function breakwater(coast,path,width){
 const {rng}=coast;
 const stone=['#aa9781','#d9cbb6','#c1ad94','#bfb29f','#aaa698','#8e8d81','#84786a','#bebbaa','#ddceba'];
 for(let i=1;i<path.length;i++){
  const {l,rock,height}=along(coast,path[i-1],path[i]);
  for(let j=0;j<width;j++)for(let u=-rng()*.52;u<l;){
   const v=(j-(width-1)/2)*.94+(rng()-.5)*.81,r=.455+.60*rng();
   const top=Math.max(.06,height(u,v));
   const y=top-.21+.36*rng()+Math.max(0,1-Math.abs(v)/(.5*width))*.4;
   if(top<.5)rock(u,v,-.19,r*1.17,.54,1.14,'#5b635b');
   rock(u,v,y,r,.32+rng()*.49,.53+.66*rng(),stone[Math.floor(rng()*stone.length)]);
   if(rng()<.43)rock(u-.33,v+.56,y+.06,.32,.28,.36,'#978f7d');
   u+=r*(.73+rng()*.49);
  }
 }
}

function quartell(coast){
 // Two screw-operated sluices, centre pier and narrow maintenance ledge
 // visible from Carrer del Teuladí in 2019. Not a new walking itinerary.
 const {block,beam}=coast.frame(10572.94,-4594.55,.884918,.465747),y=2.81;
 for(const v of [-4.84,0,4.84]){
  block(.42,v,-.47,3.8,v?.84:.68,y+.36,'#998c75');
  block(.23,v,y-.45,3.35,.96,.29,'#b3a68e');
 }
 block(-.34,0,y-.25,2.13,10.64,.25,lid);
 block(.86,0,y-.25,.35,10.52,.21,slab);
 for(const side of [-1,1]){
  const v=side*2.39;
  for(let i=0;i<5;i++){
   block(-.34,side*(5.48+.31*i),.39,2.08,.32,y-.39-(i+1)*.172,slab);
   block(-.34,side*(5.48+.31*i),y-(i+1)*.172,2.13,.345,.033,'#d7c6ae');
  }
  block(.91,v,.45,.16,4.17,2.49,'#66523b');
  for(let j=0;j<6;j++)block(1.05,v,.6+j*.4,.089,4.16,.071,iron);
  block(.8,v,y+1.12,.46,4.29,.17,iron);
  block(.8,v,y+1.295,.48,4.37,.06,rust);
  for(const d of [-1,1]){
   const h=v+d*1.63;
   block(.8,h,y-.12,.23,.17,1.38,iron);
   block(.8,h,y+1.18,.285,.23,.22,rust);
   beam([.8,h,.58],[.8,h,y+3.03],.102,'#443933',true);
   for(let j=0;j<6;j++)beam([.8,h,y+1.51+j*.20],[.8,h,y+1.53+j*.20],.122,rust,true);
  }
  const point=a=>[.43,v+.53*Math.cos(a),y+1.21+.53*Math.sin(a)];
  for(let j=0;j<24;j++){
   const p=point(j*Math.PI/12);
   beam(p,point((j+1)*Math.PI/12),.048,iron,true);
   if(j%6===0)beam([.43,v,y+1.21],p,.041,rust,true);
  }
  beam([.29,v,y+1.21],[1.08,v,y+1.21],.15,iron,true);
  block(-6.38,side*4.29,1.04,.63,.94,1.07,aged);
 }
 block(-6.38,0,1.86,.57,8.52,.235,slab);
 // Parallel walk on the south wall.
 const apron=along(coast,[10568.98,-4588.41],[10600.43,-4572.88]);
 const rise=x=>Math.max(1.09,apron.height(x,0)+.16);
 for(let i=0;i<24;i++){
  const a=apron.l*i/24,b=apron.l*(i+1)/24,h=rise(a),k=rise(b);
  apron.face(i%3?slab:lid,[a,-.9,h],[a,.94,h],[b,.94,k],[b,-.9,k]);
  for(const side of [-.9,.94])apron.face(aged,[a,side,h-1.14],[a,side,h],[b,side,k],[b,side,k-1.14]);
  if(i===23)apron.face(aged,[b,-.9,k],[b,.94,k],[b,.94,k-1.1],[b,-.9,k-1.1]);
 }
 breakwater(coast,[[10608.6,-4581.1],[10623.6,-4571.8],[10635.6,-4560.8],[10643.2,-4541.3]],4);
 const barriers=coast.frame(10566.5,-4605.42,.84,.542586);
 for(const u of [-2.5,2.5]){
  const h=barriers.height(u,0);
  barriers.block(u,0,h-.19,2.43,.57,.45,'#578198');
  barriers.block(u,0,h+.25,2.43,.24,.46,'#85aaba');
 }
 // Tamarisk-height cover on the inland bank, sparse low patches towards the beach.
 const hedge=along(coast,[10424.54,-4677.91],[10554.5,-4614.25]);
 for(let i=0;i<116;i++){
  const u=coast.rng()*hedge.l,v=coast.rng()*1.9;
  const scale=1-u/hedge.l;
  hedge.shrub(u,v,.44+coast.rng()*1.67*scale,.67+coast.rng()*1.28);
  if(i%9===1&&scale>.44)hedge.tree(u,v,2.52+coast.rng()*2.92,1.81,'broadleaf');
 }
 for(let i=0;i<120;i++){
  const u=(coast.rng()-.62)*63,v=3.12+coast.rng()*31;
  if(u>0&&u<7&&v<6)continue;
  apron.shrub(u,v,.21+coast.rng()*.52,.48+coast.rng()*.68);
 }
}

function house(coast){
 // Limewashed walls, gabled western head and two barred lights under
 // the lean-to, seen looking from Moncofa. The rear joinery is inferred.
 const {block,beam,height,face}=coast.frame(10934.69,-5713.49,.924865,.380297);
 const y=Math.max(...[-1,1].flatMap(a=>[-1,1].map(b=>height(a*6.37,b*4.04))))+.066;
 const b=(u,v,h,w,d,l,color)=>block(u,v,y+h,w,d,l,color);
 const plaster='#e6ca94',edge='#f0daae',tile='#b7633f',cap='#cd7951',shady='#87432a';
 b(0,0,-1.34,13.03,8.52,1.56,'#ac8460');
 b(0,0,.17,12.95,8.42,4.93,plaster);
 b(-5.71,0,4.93,1.55,8.46,.98,plaster);
 b(-5.68,0,5.91,1.75,8.75,.2,shady);
 b(-5.68,0,6.11,1.81,8.84,.089,tile);
 const sill=(x,z)=>{
  const s=Math.sign(z);
  b(x,z,1.45,1.11,.065,1.24,edge);
  b(x,z+.051*s,1.54,.99,.053,1.106,'#374644');
  b(x,z+.082*s,1.47,1.19,.13,.074,'#d7c6a0');
  for(let i=-3;i<=3;i++)b(x+i*.135,z+.095*s,1.54,.032,.039,1.15,'#686d60');
  for(let i=0;i<2;i++)b(x,z+.095*s,1.55+i*1.07,1.05,.049,.043,'#515447');
 };
 for(const x of [-4.26,.62])sill(x,4.224);
 for(const x of [-4.10,3.8])sill(x,-4.224);
 b(0,-4.23,0,2.52,.1,2.91,'#997552');
 for(const d of [-1,1]){
  b(d*.58,-4.31,0,1.14,.079,2.79,'#455957');
  for(let j=0;j<12;j++)b(d*.58,-4.37,2.13+j*.044,1.04,.044,.020,'#78837a');
  b(d*.18,-4.39,.94,.045,.089,.29,'#c7c5a6');
 }
 for(let i=0;i<4;i++)b(0,-4.54-i*.32,-1,2.61,.337,1.04-i*.154,'#baa486');
 // Hipped roof with alternating half-round pans, raised hips and rafters.
 const u0=-5.15,u1=6.91,v=4.66,h=5.13,top=6.46,lo=-2.15,hi=3.92;
 const apex=(x)=>[x,0,y+top];
 for(const d of [-1,1]){
  b(.84,d*4.41,h-.124,12.06,.61,.12,'#946345');
  for(let i=0;i<=26;i++)b(-4.83+i*.43,d*4.35,h-.26,.11,.57,.15,'#825134');
  face(tile,[u0,d*v,y+h],[u1,d*v,y+h],apex(hi),apex(lo));
  beam([u0,d*v,y+h],apex(lo),.17,cap,true);
  beam([u1,d*v,y+h],apex(hi),.17,cap,true);
  for(let j=0;j<=59;j++){
   const x=u0+(u1-u0)*j/59,k=Math.min(1,(x-u0)/(lo-u0),(u1-x)/(u1-hi));
   if(k>.02)beam([x,d*v,y+h+.009],[x,d*v*(1-k),y+h+(top-h)*k+.009],.092,j%5?cap:tile,true);
  }
  const x=d<0?u0:u1,r=d<0?lo:hi;
  face(shady,[x,-v,y+h],[x,v,y+h],apex(r));
  for(let j=-22;j<=22;j++){
   const z=j*.204,k=1-Math.abs(z)/v;
   beam([x,z,y+h],[x+(r-x)*k,z,y+h+k*(top-h)],.088,cap,true);
  }
 }
 beam(apex(lo),apex(hi),.21,cap,true);
 // Slender open porch attached only to part of the canal facade.
 b(1.74,4.91,-.17,9.23,1.47,.21,slab);
 for(const x of [-2.46,1.74,5.93]){
  b(x,5.51,-.06,.084,.085,2.92,iron);
  b(x,5.51,.02,.145,.145,.12,aged);
  b(x,5.04,2.81,.084,1.76,.12,iron);
 }
 for(let j=0;j<=10;j++){
  const w=4.21+j*.165,h=y+3.1-j*.018;
  face(j%2?'#887669':'#8c7c6f',[-2.9,w,h],[-2.9,w+.17,h-.018],[6.36,w+.17,h-.018],[6.36,w,h]);
 }
 b(1.72,5.99,2.89,9.31,.064,.125,iron);
 // One black disk vent and a narrow downpipe beneath the exposed eaves.
 beam([-3.08,4.17,y+3.97],[-3.08,4.25,y+3.97],.242,dark,true);
 beam([.03,4.3,y+3],[.03,4.3,y+5.04],.071,'#907d64',true);
 for(let i=0;i<3;i++)b(.03,4.29,3.4+i*.665,.114,.11,.049,aged);
 return {base:y,ridge:y+top};
}

function footbridge(coast){
 for(const [path,top]of [[south,2.45],[north,2.53]]){
  const y=approachLevels(path,top,(x,z)=>coast.frame(x,z).height()).map(k=>k+.168);
  for(let i=1;i<path.length;i++){
   const strip=along(coast,path[i-1],path[i]),n=Math.ceil(strip.l/2.5);
   const level=u=>y[i-1]+u/strip.l*(y[i]-y[i-1]);
   for(let j=0;j<n;j++){
    const u=j*strip.l/n,v=u+strip.l/n+.015;
    const a=level(u),b=level(v);
    strip.face(slab,[u,-.827,a],[u,.827,a],[v,.827,b],[v,-.827,b]);
    for(const s of [-.827,.827])strip.face(aged,[u,s,a],[v,s,b],[v,s,b-.76],[u,s,a-.76]);
   }
  }
 }
 // Preserve OSM 1155294551, including its 8 cm change of elevation and the
 // 20 cm walk offset used by the network, approaching from c. Moncofa.
 const {l,face,beam,block}=along(coast,[10937.3,-5699.6],[10939.6,-5704.7]);
 // Sit just under the 1.65 m wide wearing course drawn by the live network.
 const y=u=>2.634+.08*u/l;
 const a=-.16,b=l+.16,w=.913;
 face(slab,[a,-w,y(a)],[a,w,y(a)],[b,w,y(b)],[b,-w,y(b)]);
 for(const edge of [-1,1]){
  const v=edge*w;
  face(aged,[a,v,y(a)],[b,v,y(b)],[b,v,y(b)-.37],[a,v,y(a)-.37]);
  for(let j=0;j<=5;j++){
   const u=a+(b-a)*j/5;
   block(u,.93*v,y(u),.077,.079,1.017,'#747f7c');
   block(u,.93*v,y(u)-.012,.157,.15,.066,'#555d58');
  }
  for(const h of [.31,.64,1.02])beam([a,.93*v,y(a)+h],[b,.93*v,y(b)+h],h>1?.061:.041,'#848f89',true);
  block(edge>0?a:b,0,-.22,.37,1.86,y(edge>0?a:b)+.17,aged);
 }
 for(const i of [1,2,3,4,5]){
  const u=l*i/6;
  beam([u,-w,y(u)],[u,w,y(u)],.018,'#807765');
 }
 return {length:l,slope:y(l)-y(0)};
}

function roundGarden(coast){
 const {rng}=coast;
 const {height,block,beam,tree,shrub,face}=coast.frame(10918.91,-5737.6);
 const polar=(a,r)=>[r*Math.cos(a),r*Math.sin(a)];
 const paved=(a,r,offset=0)=>{
  const [x,z]=polar(a,r);
  return [x,z,height(x,z)+.245+offset];
 };
 // Traced circle at the end of the promenade. Follow the local slope,
 // including on the concentric strip of edging, rather than floating a disk.
 const R=14.20,n=76,da=Math.PI*2/n;
 for(let j=0;j<n;j++){
  const a=j*da,t=(j+1)*da;
  face('#d2af99',paved(a,0),paved(t,1.26),paved(a,1.26));
  let prev=1.26;
  for(let k=1;k<=10;k++){
   const r=k===10?R:k*1.35+1.23;
   const shade=k===1||k===9?'#d9b3a5':k===10?'#dbc9ae':(k+j*3)%8?'#d1ac92':'#cfa78d';
   face(shade,paved(a,prev),paved(t,prev),paved(t,r),paved(a,r));
   prev=r;
  }
  face(slab,paved(a,R),paved(t,R),paved(t,R,-.43),paved(a,R,-.43));
 }
 // Five modules describing the curved timber trellis. Braces at both
 // ends of each span and light laths cast thin stripes across the paving.
 const start=2.49,sweep=1.59,wood='#735739',natural='#886c49',roof=height(-7,1)+3.64;
 for(let i=0;i<6;i++){
  const a=start+i*sweep/5,t=a+sweep/5;
  const on=(angle,r,y=0)=>[...polar(angle,r),roof+y];
  for(const r of [5.82,8.84]){
   const [x,z]=polar(a,r);
   block(x,z,roof-4.6,.18,.18,4.59,wood,-a);
   block(x,z,height(x,z)+.2,.25,.25,.26,'#565248',-a);
   beam(on(a,r,-.76),on(a,r===5.82?6.62:8.04),.115,natural);
   if(i<5){
    beam(on(a,r),on(t,r),.184,wood);
    beam(on(a,r,-.72),on(a+.13,r),.106,natural);
    beam(on(t,r,-.72),on(t-.13,r),.106,natural);
   }
  }
  beam(on(a,5.51),on(a,9.12),.171,wood);
  if(i<5){
   for(let j=0;j<12;j++){
    const u=a+j*(t-a)/12;
    beam(on(u,5.57,.14),on(u,9.1,.14),.074,natural);
   }
   const dir=(a+t)*.5;
   for(const r of [7.6,7.73,7.86]){
    const [x,z]=polar(dir,r);
    block(x,z,height(x,z)+.665,.112,1.66,.067,wood,-dir);
   }
   for(const side of [-.08,.08]){
    const [x,z]=polar(dir+side,7.73);
    block(x,z,height(x,z)+.21,.38,.14,.46,dark,-dir);
   }
  }
 }
 for(const a of [-.21,.18,2.77,3.54]){
  const [x,z]=polar(a,10.05);tree(x,z,5.4+rng()*1.41,1.85+rng(), 'palm',.18);
 }
 for(const sign of [-1,1])for(let i=0;i<34;i++){
  const a=sign*(i/34*1.64-.72)+(sign<0?Math.PI:0),r=9.55+rng()*1.91;
  const [x,z]=polar(a,r);shrub(x,z,.58+rng()*.52,.66+rng()*.51,.21);
 }
 for(let i=0;i<34;i++){
  const x=-15.6-rng()*6.67,z=-11+rng()*18.7;
  shrub(x,z,.3+rng()*.66,.9+rng()*1.37);
  if(!(i%8))tree(x,z,2.65+rng()*.85,1.41,'broadleaf');
 }
 for(const a of [-2.24,-.71,.4,1.46,2.21,3.22]){
  const [x,z,y]=paved(a,12.76);
  beam([x,z,y-.19],[x,z,y+4.18],.099,'#364345',true);
  beam([x,z,y+.02],[x,z,y+.41],.202,'#313b3d',true);
  beam([x,z,y+4.13],[x,z,y+4.16],.394,'#384647',true);
  block(x,z,y+4.17,.348,.347,.169,'#fff5cd',0,true);
  beam([x,z,y+4.36],[x,z,y+4.41],.653,'#313b3d',true);
  beam([x,z,y+4.41],[x,z,y+4.48],.356,'#313b3d',true);
 }
 // Extension of the boardwalk at the dune, separated from the plaza.
 const path=[[10964.46,-5782],[10955.1,-5753.8],[10952,-5743.7],[10951.95,-5739.3],[10953.8,-5733.1],[10958.88,-5726.59]];
 for(let i=1;i<path.length;i++){
  const segment=along(coast,path[i-1],path[i]);
  const count=Math.ceil(segment.l/.239);
  for(let j=0;j<count;j++){
   const u=segment.l*(j+.5)/count;
   segment.block(u,0,segment.height(u,0)-.091,segment.l/count-.006,3.41,.2,j%6?'#b8a893':'#ada18b');
  }
 }
 return {pergolaBays:5,lamps:6};
}
function moncofa(coast){
 const {height,block,beam}=coast.frame(10931.45,-5689.46,.963,.2695);
 const y=height(0,0);
 beam([0,0,y-.45],[0,0,y+6.85],.17,'#836546',true);
 block(0,0,y-.27,.264,.272,1.46,'#9b9686');
 beam([0,0,y+5.51],[-1.42,0,y+6.06],.069,'#8e9287',true);
 block(-1.51,0,y+5.93,.62,.316,.172,'#5d625f');
 block(-1.51,0,y+5.89,.52,.264,.062,'#fff1c7',0,true);
 beam([0,0,y+5.31],[-5.8,1.02,y+4.13],.021,dark,true);
 beam([-5.8,1.02,y+4.13],[-11.46,1.52,y+3.16],.021,dark,true);
 const verge=coast.frame(10923.84,-5690.51,-.224,.97459);
 for(let i=0;i<9;i++){
  verge.shrub(-i*.49,0,.59+coast.rng()*.6,.49);
 }
}
export function tidalOutlets(coast){
 for(const channel of channels)banks(coast,channel);
 quartell(coast);moncofa(coast);
 breakwater(coast,[[10958.3,-5689],[10966.7,-5678.09],[10976.6,-5670.23],[10990.27,-5665.24],[11011.6,-5658.37],[11035,-5648.11]],6);
 breakwater(coast,[[10954.2,-5700.47],[10963.01,-5697.26],[10973.8,-5693.45],[10989.89,-5686.03],[11024,-5677.45]],3);
 return {caseta:house(coast),bridge:footbridge(coast),garden:roundGarden(coast)};
}
