// The front door faces the landing at the NW end. Read the south-west
// elevation from left to right: nave, curved belfry and house with rising
// eaves. Dimensions beyond the footprint are interpretations of the sources
// in ermita-sant-cristofol-catalog.json.
const slots=(part,edge)=>part.facades.find(w=>w.edge===edge)?.openings||[];
const lime=0xf5f2e7,aged=0xe6e1d3,chalk=0xf4f3e8,iron=0x383531;

export function santCristofol(site,record){
 const [chapel,tower,home,court]=record.model.parts;
 const f=site.frame(chapel.ring),{panel,tri,roof,ground,bar,local,box}=f;
 const a=f.width,b=local(tower.ring[1])[0],c=local(home.ring[1])[0];
 const d=chapel.depth,ridge=a*.508,low=chapel.height,high=low+chapel.rise;
 const landing=Math.max(ground(-7,-5)+1.03,ground(-11,-5)+.94,ground(-2,-6)+.28);
 f.datum(landing);
 site.part('Sant Cristòfol · nave y portada');
 const left=panel('chalk',lime,[0,0],[a,0],low,low,slots(chapel,0));
 panel('render',lime,[0,-d],[0,0],low,low,slots(chapel,3),{trim:0xbcab98,door:0x372c25});
 panel('chalk',aged,[a,-d],[0,-d],low,low);
 panel('chalk',aged,[a,0],[a,-d],low,low);
 for(const z of [0,-d])tri('chalk',lime,[0,low,z],[ridge,high,z],[a,low,z]);
 roof(-.33,ridge,-d-.13,.15,low+.09,high+.15,chapel.cover,true);
 roof(ridge,a+.09,-d-.13,.15,high+.15,low+.11,chapel.cover,true);
 bar('tiles',0xc39775,[ridge,high+.18,-d-.14],[ridge,high+.18,.17],.19,.095);
 if(!site.portable){
  for(const z of [0,-d]){
   bar('render',aged,[0,low-.04,z],[ridge,high-.04,z],.17,.155);
   bar('render',aged,[ridge,high-.04,z],[a,low-.04,z],.17,.155);
  }
  for(const z of [-8.87,-.75])lantern(f,[-.04,3.32,z],-1,0);
  lantern(f,left(3.9,2.77),0,1);
  // Dressed jambs, the dark grille, stepped tile plaque and brackets.
  for(const z of [-5.83,-3.77])for(let i=0;i<5;i++){
   box('ashlar',site.pick([0xb4a38e,0xb7ae9e,0xb8a894]),-.099,.49*i,z-.076,.012,.49*i+.48,z+.076);
  }
  for(let i=-6;i<=6;i++){
   const h=Math.abs(i)<3?.43:.129,z=-4.8+i*.154;
   box('plain',site.pick([0x9e6d50,0x966449,0xb0805c,0xa77b5c]),-.034,2.98-h/2,z-.074,.02,2.98+h/2,z+.074);
  }
  box('ashlar',0x9a8676,-.49,.004,-5.95,.04,.067,-3.62);
  for(const dz of [-1,1]){
   bar('iron',0x756454,[-.04,3.12,-4.8+dz*1.41],[-.045,2.91,-4.8+dz*3.1],.043);
   bar('iron',0x837464,[-.04,3.32,-4.8+dz*.56],[-.04,3.43,-4.8],.038);
  }
 }
 belfry(site,f,a,b,tower);
 // A low link closes the surveyed rear wall up to the patio.
 box('chalk',aged,a,-3.36,-4.77,b,3.46,-3.22);
 box('render',0xcabda6,a,3.46,-4.77,b,3.54,-3.22);
 site.part('Sant Cristòfol · casa del ermitaño');
 const east=home.height+home.rise,inner=-4.77;
 const face=panel('chalk',chalk,[b,0],[c,0],home.height,east,slots(home,0),{door:0x595c5c});
 panel('chalk',aged,[c,0],[c,inner],east,east,slots(home,1));
 panel('chalk',aged,[c,inner],[b,inner],east,home.height);
 panel('chalk',aged,[b,inner],[b,-3.18],home.height,home.height);
 roof(b-.075,c+.34,inner-.17,.15,home.height+.115,east+.19,home.cover,true);
 if(!site.portable){
  for(const z of [0,inner]){
   bar('render',lime,[b,home.height-.067,z],[c,east-.063,z],.188,.205);
  }
  box('render',aged,c-.17,east-.24,inner-.08,c+.175,east-.017,.12);
  lantern(f,face(3.78,1.8),0,1);
  bar('iron',0x826856,face(.05,.94,-.028),face(c-b,.94,-.028),.02);
  for(const i of [1,2,4,5,7,8]){
   const y=home.height+home.rise*i/(c-b)-1.4;
   if(i!==2&&i!==5)box('ashlar',0xd1c9b8,b+i-.087,y,-.02,b+i+.05,y+.133,.095);
  }
  // The door on the low side is set below chapel level on a rough ledge.
  box('ashlar',0xbbb5a2,b+4.7,-3.22,.01,b+6.46,-2.047,.79);
  for(let i=0;i<4;i++){
   const z=.79+i*.31;
   box('ashlar',0xbda991,b+4.78,-3.52,z,b+6.37,-2.23-.205*i,z+.316);
  }
  for(const x of [b+4.76,b+6.46]){
   bar('iron',iron,[x,-2.14,.36],[x,-1.17,.36],.059);
   bar('iron',iron,[x,-3.12,2],[x,-1.99,2],.062);
   bar('iron',iron,[x,-1.15,.36],[x,-1.98,2],.059);
  }
 }
 site.part('Sant Cristòfol · patio sobre la roca');
 const points=court.ring.map(local),level=[2.5,1.72,1.16,.83,1.03];
 for(let i=1;i<level.length;i++){
  const p=points[i-1],q=points[i];
  f.course('chalk',aged,p,q,ground(...p)-.65,ground(...q)-.65,level[i-1],level[i],.52);
  if(!site.portable){
   bar('render',0xd3cbb6,[p[0],level[i-1],p[1]],[q[0],level[i],q[1]],.565,.074);
  }
 }
 if(!site.portable){
  for(const [x,z,r]of [[26.74,-.21,.08],[25.4,-.14,.056],[18.12,-9.5,-.05]]){
   box('shade',0x645749,x-r,-.13,z-.042,x+r,.307,z+.042);
  }
  f.quad('earth',0xbcaa8d,[9.93,-.7,-9.36],[22.75,-1.1,-8.51],[22.75,-1.15,-4.72],[9.93,-.7,-3.14]);
  f.quad('earth',0xb69d7f,[22.75,-1.1,-8.51],[27.39,-1.55,-8.1],[27.79,-1.55,-.56],[22.75,-1.15,0]);
  // Only a low parapet suggests the cistern. No underground circulation.
  f.spindle('rubble',0xc8beb0,14.57,-6.84,[[-1.42,.65],[-.31,.65],[-.26,.69],[-.18,.69],[-.18,.46],[-.49,.46]],12);
  f.spindle('shade',0x4f5248,14.57,-6.84,[[-.48,.46],[-.48,0]],12);
  for(const [x,z]of [[11,-7.3],[12.35,-7.75],[18.92,-7.04],[24.57,-3.4],[25.84,-6.45]])f.scrub(x,z,.64,1.8,x>22?-1.42:-.92);
 }
 arrival(site,f);
 slope(site,f,record);
}

function lantern(f,p,dx,dz){
 const [x,y,z]=p,point=(r,h)=>[x+dx*r,y+h,z+dz*r];
 const [u,,v]=point(.395,0);
 f.bar('iron',iron,point(0,-.43),point(.395,-.16),.037);
 f.bar('iron',iron,point(0,-.13),point(.395,-.13),.04);
 f.spindle('iron',iron,u,v,[[y-.21,.045],[y-.12,.113],[y-.09,.113]],4);
 f.spindle('plain',0xffe6ae,u,v,[[y-.09,.113],[y+.197,.18]],4);
 f.spindle('iron',iron,u,v,[[y+.19,.21],[y+.226,.21],[y+.332,.029],[y+.39,.022]],4);
 for(const [a,b]of [[1,0],[-1,0],[0,1],[0,-1]])f.bar('iron',iron,[u+a*.116,y-.092,v+b*.116],[u+a*.182,y+.19,v+b*.182],.023);
}

function belfry(site,f,a,b,tower){
 site.part('Sant Cristòfol · espadaña');
 const {panel,box,bar,quad,solid,spindle}=f;
 const y=4.94,z=.13,back=-.49,m=(a+b)/2,r=tower.slot/2,peak=tower.height;
 panel('chalk',aged,[a,z],[b,z],y,y,slots(tower,0));
 panel('chalk',aged,[b,z],[b,-3.22],y,y);
 panel('chalk',0xd5ccba,[b,-3.22],[a,-3.22],y,y);
 panel('chalk',aged,[a,-3.22],[a,z],y,y);
 quad('render',0xc2b7a5,[a,y,z],[b,y,z],[b,y,-3.22],[a,y,-3.22]);
 const archHeight=5.84;
 const rim=x=>peak-.59*((x-m)/(m-a))**2;
 const span=(x1,x2,base1,base2)=>{
  const lo=[[x1,base1,z],[x2,base2,z],[x2,base2,back],[x1,base1,back]];
  const hi=lo.map(([x,_,v])=>[x,rim(x),v]);
  quad('chalk',lime,lo[0],lo[1],hi[1],hi[0]);
  quad('chalk',aged,lo[2],lo[3],hi[3],hi[2]);
  quad('render',aged,...hi);
  if(base1>y)quad('chalk',0xbfae98,...lo);
 };
 const count=site.portable?2:6;
 for(let i=0;i<count;i++){
  const t=(m-a-r)/count;
  span(a+t*i,a+t*(i+1),y,y);
  span(m+r+t*i,m+r+t*(i+1),y,y);
 }
 for(const x of [a,m-r,m+r,b]){
  const h=x===a||x===b?rim(x):archHeight;
  quad('chalk',aged,[x,y,z],[x,y,back],[x,h,back],[x,h,z]);
 }
 for(let i=0;i<count*2;i++){
  const u=Math.PI*i/(2*count),v=Math.PI*(i+1)/(2*count);
  span(m-r*Math.cos(u),m-r*Math.cos(v),archHeight+r*Math.sin(u),archHeight+r*Math.sin(v));
 }
 if(site.portable)return;
 // Sant Cristòfol (Campaners 3928), mouth Ø 30 cm. Leave daylight through
 // the slot all the way to the rear of the curved masonry.
 site.part('Sant Cristòfol · bronce, yugo y eje');
 const d=-.117,R=tower.bellDiameter/2;
 spindle('iron',0x887044,m,d,[[5.19,R],[5.225,R],[5.257,.118],[5.346,.082],[5.43,.074],[5.47,.04]],18);
 spindle('iron',0x463c2b,m,d,[[5.158,.02],[5.195,.033],[5.244,.018],[5.415,.019]],8);
 box('wood',0x714437,m-.121,5.46,d-.052,m+.121,5.563,d+.05);
 box('wood',0x834c38,m-.094,5.552,d-.065,m+.094,5.735,d+.061);
 bar('iron',iron,[m-r-.03,5.476,d],[m+r+.03,5.476,d],.038);
 for(let i=0;i<10;i++){
  const at=t=>[m+.154,5.48+.134*Math.cos(t),d+.134*Math.sin(t)];
  bar('iron',iron,at(i*Math.PI/5),at((i+1)*Math.PI/5),.016);
 }
 for(const [x,v]of [[m,.02],[b-.35,-2.55]])bar('iron',0x9e9a83,[x,4.52,v],[x,9.21,v],.038);
 for(const x of [a,b])bar('render',0xd8d1c5,[x,4.02,z],[x,6.11,z],.095);
}

function arrival(site,f){
 site.part('Sant Cristòfol · explanada');
 const {box,bar,ground,quad,pine}=f;
 const front=-11.2;
 box('chalk',aged,front,-2.36,-9.6,.02,-.029,.35);
 quad('cobbles',0xd8c6a9,[front,0,-9.6],[0,0,-9.6],[0,0,.35],[front,0,.35]);
 const parapet=(x1,z1,x2,z2,h)=>box('chalk',chalk,x1,-.34,z1,x2,h,z2);
 parapet(front,-9.78,-.34,-9.35,.392);parapet(front,.13,-.34,.5,.38);
 parapet(front,-9.69,front+.42,-6.29,.53);parapet(front,-1.96,front+.42,.44,.53);
 if(site.portable)return;
 for(const z of [-9.39,.15])box('render',lime,-10.9,.384,z-.18,-.34,.436,z+.18);
 const walkLum=0xe0d5bf;
 function steps(start,end,z0,z1,n){
  const level=Math.max(ground(end,z0),ground(end,z1),ground(end,(z0+z1)/2))+.133;
  for(let i=0;i<n;i++){
   const x=start+(end-start)*i/n,u=start+(end-start)*(i+1)/n,y=level*(i+1)/n;
   box('chalk',lime,u,Math.min(level-1.11,y-.24),z0,x+.006,y,z1);
   quad('walk',walkLum,[u,y+.006,z0],[x,y+.006,z0],[x,y+.006,z1],[u,y+.006,z1]);
   bar('render',0xf3eddf,[u,y,z0],[u,y,z1],.083,.062);
  }
  for(const z of [z0,z1])f.course('chalk',aged,[start,z],[end,z],level-1.8,level-1.3,.065,level+.095,.206);
  const apron=z=>[end-.84,ground(end-.84,z)+.108,z,.85];
  quad('walk',0xd3c2a8,apron(z0),[end,level-.012,z0],[end,level-.012,z1],apron(z1));
 }
 steps(front,-14.22,-4.51,-1.98,6);
 steps(-5.52,-9.23,.51,1.98,8);
 f.course('chalk',chalk,[-5.48,2],[-9.26,2],-3.98,-3.98,.49,ground(-9.2,2)+.41,.295);
 f.course('chalk',chalk,[0,2],[-5.5,2],-3.98,-3.98,.44,.45,.31);
 box('chalk',aged,-5.53,-3.5,.415,.12,-.047,2.035);
 quad('cobbles',0xcbbca3,[0,0,.35],[0,0,2],[-5.55,0,2],[-5.55,0,.35]);
 const m=-18.01;
 const rampStart=ground(m,-5.55)+.095;
 const ramp=[[m,rampStart,-6.46],[m,rampStart,-4.59],[front+.02,.03,-4.59],[front+.02,.03,-6.46]];
 f.solid('chalk',aged,ramp.map(([x,_,z])=>[x,-3.1,z]),ramp);
 quad('walk',0xd8c8ad,...ramp.map(([x,y,z])=>[x,y+.009,z]));
 for(const z of [-6.46,-4.59]){
  f.course('chalk',lime,[m,z],[front,z],-2.85,-2.85,rampStart+.074,.076,.124);
 }
 // Photographs show an uncovered iron frame spanning the forecourt.
 const head=-7.65;
 for(const z of [-8.98,-.62]){
  const treeZ=z< -4?-8.63:-.83;
  for(const x of [-9.55,-6.67]){
   box('earth',0x907e57,x-.44,.003,treeZ-.397,x+.44,.022,treeZ+.411);
   pine(x,treeZ,4.14+site.rnd()*.59,1.07,true,.016);
  }
  bar('iron',0x68665a,[head,0,z],[head,3.35,z],.081);
  bar('iron',0x777a72,[head,3.35,z],[.01,2.98,z],.079);
  bar('iron',0x686960,[head,3.35,z],[head,3.96,-4.8],.075);
 }
 bar('iron',0x696b64,[head,3.383,-8.98],[head,3.383,-.62],.066);
 bar('iron',0x696b64,[head,3.957,-4.8],[.08,3.5,-4.8],.052);
 bar('iron',0x60584c,[head,3.225,-4.8],[head,3.921,-4.8],.026);
 for(const x of [-20.3,-16.2]){
  const z=-9.56,y=ground(x,z)+.12;
  for(const a of [-.78,.78]){
   box('iron',iron,x+a-.061,y-.43,z-.23,x+a+.06,y+.43,z+.24);
   bar('iron',iron,[x+a,y+.33,z-.24],[x+a,y+.88,z-.34],.067);
  }
  for(let i=0;i<3;i++){
   box('wood',0x976548,x-1,y+.38,z-.21+i*.156,x+1,y+.454,z-.071+i*.156);
   box('wood',0x8c5c45,x-1,y+.537+i*.112,z-.298,x+1,y+.627+i*.112,z-.26);
  }
 }
 const h=ground(-17,-7.2);
 box('chalk',aged,-17.5,h-.36,-7.95,-16.93,h+1.25,-6.62);
 box('ashlar',0xc4a987,-17.562,h+.433,-7.67,-17.47,h+1.15,-6.96);
 bar('iron',iron,[-17.587,h+.555,-7.32],[-17.587,h+1.044,-7.32],.079);
 bar('iron',iron,[-17.587,h+.824,-7.48],[-17.587,h+.824,-7.152],.072);
}

function slope(site,f,record){
 if(site.portable)return;
 site.part('Muntanyeta · camino y muro de piedra');
 const {pine,rock,scrub,grass}=f;
 const track=record.model.paths[0].map(f.local);
 f.path(track.slice(0,3),3.35,0xdac6a0);
 f.path(track.slice(2,8),2.86,0xd2c3ad,true,.134);
 // A low apron at the two stair feet. The outside edge follows the cliff.
 f.path([[-24,-4.2],[-18,-3.71],[-14,-3.38],[-12.6,.09],[-7.9,3.39]],3.51,0xd1bb93,false,.079);
 site.part('Muntanyeta · roca y matorral');
 const rand=site.rnd;
 for(let i=0;i<77;i++){
  const x=-1.85+rand()*33.25,z=1.3+rand()*(x>25?1.12:1.75);
  const close=x>17.61&&x<20.68;
  if(!close&&i%3===0)rock(x,z,.49+rand()*.78,.31+rand()*.84);
  if(!close&&i%4===0)scrub(x,z,.59+rand()*.47,.65+rand()*1.04);
  grass(x,z,.34+rand()*.25);
 }
 for(let i=0;i<96;i++){
  const x=-18+49*rand(),z=8.55+12*rand();
  if(Math.abs(z-26.1+x*.578)<3||x>27&&z<11)continue;
  if(i%3===0)rock(x,z,.64+rand()*1.36,.62+rand());
  if(i%4===0)scrub(x,z,.47+rand(),.73+rand());
  grass(x,z,.32);
 }
 site.part('Muntanyeta · pinar y arbolado del rellano');
 for(const tree of [[-21,-11,5.6,2.41],[-10,-16,8,4.51],[0,-17.56,6.43,3.62],
  [9.18,-19,8.33,4.7],[21.21,-14.58,8.15,4.03],[29,-15,7.77,3.4],
  [31.9,-7.57,6.33,3.05],[-4.08,11.82,5.12,2.8],[13.4,23.57,7.6,3.83],
  [35.8,8.46,5.8,2.42],[3.58,2.08,3.6,1.61,true],[8,2.13,3.92,1.98,true],
  [-21.06,9.23,5.43,2.7,true],[-16.45,16.76,5.2,3.13,true]])pine(...tree);
 for(let i=0;i<43;i++){
  const x=rand()*49-15,z=-14-rand()*12;
  scrub(x,z,.68+rand()*1.6,.87+rand()*1.93);
 }
 // Groups of crowns traced on the ICV 2025 plate. Heights and the
 // number of stems beneath overlapping crowns remain estimates.
 for(const [x,z,r]of [
  [-36.96,12.03,4.16],[-31.85,17.46,4.1],[-25.9,24.15,3.57],[-27.85,31.65,4.58],
  [-16.29,39.94,3.71],[5.64,29.43,3.12],[39.04,13.31,2.44],[43.19,-14.91,4.06],
  [51.59,-9.36,3.76],[49.26,-26.48,4.18],[46.08,-40.42,4.53],[35.32,-36.05,4.06],
  [24.32,-30.86,4.5],[10.25,-32.7,4.78],[16.21,-38.09,3.63],[-3.72,-25.42,5.1],
  [-9.46,-21.51,4.32],[-20.78,-25.84,4.27],[-24.82,-16.21,3.67],[-32.76,-24.72,4.63],
  [-34.8,-10.37,3.84],[-47.7,-5.87,4.67],[60.43,2.42,4.1],[47.65,14.16,4.56],
  [51.54,24.32,3.47],[19.3,46.11,4.37],[26.22,-55.33,4.19],[12.11,-51.2,3.32],
  [6.88,-50.8,3.94],[-25.29,-33.98,3.9],[-21.06,-36.57,3.49],[-48.17,-13.78,4.5]
 ])pine(x,z,2.05+r*(1.15+rand()*.45),r);
 for(let i=0;i<136;i++){
  const x=rand()*35-9,z=6.9+rand()*7.32;
  if(z>24.6-x*.6)continue;
  grass(x,z,.36+rand()*.35);
  if(i%8===1)scrub(x,z,.34+rand()*.54,.47+rand()*.61);
  if(i%6===1)rock(x,z,.23+rand()*.51,.17+rand()*.41);
 }
}
