// Local axes follow the south elevation of the tower, the inn and the cistern
// building separately. The farmstead is not an orthogonal compound.
const slots=(part,edge)=>part.facades.find(w=>w.edge===edge)?.openings||[];
const rubble=0xc6ab88,iron=0x433e33;
const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

export function aiguaFresca(site,record){
 const {parts,enclosure}=record.model,[tower,house,water]=parts;
 const f=site.frame([tower.ring[1],tower.ring[2]]);
 f.datum(f.ground(1,0)+.16);
 keep(site,f,tower);
 inn(site,house);
 cistern(site,water);
 compound(site,f,parts,enclosure);
}

// Thin blocks project out of the battered edges and the repaired jambs.
function block(f,at,x1,x2,y,h,d,t){
 const edge=v=>[at(x1,v,-d),at(x2,v,-d),at(x2,v,.016),at(x1,v,.016)];
 f.solid('ashlar',t,edge(y),edge(y+h),false);
}
function quoins(site,f,at,w,bottom,top){
 if(site.portable)return;
 let y=bottom,i=0;
 while(y<top-.06){
  const h=Math.min(top-y,.162+.225*site.rnd()),length=.19+.132*(i%2)+.215*site.rnd();
  const x=w?Math.abs(w)-length:0;
  if(site.rnd()>.176)block(f,at,x,x+length,y,h-.009,.021+.047*site.rnd(),site.pick(site.warm));
  y+=h;i++;
 }
}
function arch(f,at,x,y,r,w,tint){
 for(let i=0;i<13;i++){
  const a=i*Math.PI/13+.011,b=(i+1)*Math.PI/13-.011;
  const q=(u,v)=>at(x+Math.cos(u)*v,y+Math.sin(u)*v,-.066);
  f.quad('ashlar',i%3?tint:0xb69b77,q(a,r),q(a,r+w),q(b,r+w),q(b,r));
 }
}
function keep(site,f,tower){
 site.part('Agua Fresca · fábrica de la torre');
 const {ground,panel,local,tri,bar,box}=f;
 const e=tower.height,p=tower.ring.map(local);
 const crown=[];
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],L=span(a,b);
  const at=panel('rubble',tower.wall,a,b,e,e,slots(tower,i),{trim:0xc9ae86,inset:0x302a23});
  if(i!==0)quoins(site,f,at,0,ground(...a)-.085,e+.43);
  if(i!==4)quoins(site,f,at,L,ground(...b)-.083,e+.42);
  if(!site.portable){
   for(const h of slots(tower,i)){
    const x=h.u*L,l=x-h.width*.5,r=x+h.width*.5,y=h.sill;
    for(let n=0;n<3;n++){
     const top=y+n*h.height/3,w1=.13+site.rnd()*.15,w2=.13+site.rnd()*.13;
     if(!h.sealed){
      block(f,at,l-w1,l,top,h.height/3-.013,.082,site.pick(site.warm));
      block(f,at,r,r+w2,top,h.height/3-.013,.076,site.pick(site.warm));
     }
    }
    block(f,at,l-.21,r+.21,y+h.height,.193,.083,0xc3ac8b);
    if(i===2&&y<3)arch(f,at,x,y+h.height-.23,.57,.181,0xc6aa87);
   }
   for(const y of [2.41,5.86,8.48,10.48]){
    for(let j=1;j<=6;j++){
     const u=L*(j-.14)/6.7;
     if(site.rnd()<.48||u/L>.33&&u/L<.69||i===0)continue;
     const v=y+site.rnd()*.14;
     f.quad('shade',0x776451,at(u,v,-.014),at(u+.103,v,-.014),at(u+.112,v+.108,-.014),at(u+.006,v+.086,-.014));
    }
   }
   for(let j=0;j<L*8;j++){
    const u=.18+site.rnd()*(L-.48),h=site.rnd()**2*.96;
    if(i===0&&Math.abs(u-L*.5)<.51)continue;
    const r=.043+.124*site.rnd(),v=.084+site.rnd()*.16,k=.06+.055*site.rnd();
    const corners=[at(u-r,h-.02,.02),at(u-r,h,-k),at(u+v,h+.026,-k),at(u+v,h,.04)];
    f.solid('rubble',site.pick(site.warm),corners,corners.map(([x,y,z])=>[x,y+r*.88+site.rnd()*.049,z]));
   }
  }
  crown.push({a,b,segments:tower.parapetEdges[i]});
 }
 const centre=local(tower.coordinate);
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  tri('render',tower.cover,[a[0],e,a[1]],[b[0],e,b[1]],[centre[0],e,centre[1]]);
 }
 site.part('Agua Fresca · terraza y pretil');
 for(const {a,b,segments}of crown){
  const edges=[...new Set([0,1,...segments.flatMap(([l,r])=>[l,r])])].sort((a,b)=>a-b);
  for(let j=1;j<edges.length;j++){
   const l=edges[j-1],r=edges[j],mid=(l+r)/2;
   const h=segments.find(([x,y])=>mid>x&&mid<y)?.[2]??tower.parapet[0];
   const length=span(a,b)*(r-l);
   const n=site.portable?1:Math.max(3,Math.ceil(length/.152));
   const height=s=>{
    if(site.portable)return e+h;
    const fall=Math.min(.29,h*.31),shoulder=l===0?1-s:(r===1?s:Math.min(s,1-s));
    return e+h-fall*Math.max(0,1-shoulder*length/.32)+(site.rnd()-.5)*.136;
   };
   // Keep the parapet flush with the exterior. Draw the battered
   // inside lip separately.
   const edge=(u,y)=>{
    const outside=between(a,b,u),inside=between(outside,centre,.119);
    const p=(a,h)=>[a[0],h,a[1]];
    return [p(outside,e-.013),p(outside,y),p(inside,y-(site.portable?0:site.rnd()*.073)),p(inside,e-.013)];
   };
   let prev=edge(l,height(0));
   for(let s=1;s<=n;s++){
    const next=edge(l+(r-l)*s/n,height(s/n));
    for(let k=0;k<3;k++)f.quad('rubble',tower.wall,prev[k],next[k],next[k+1],prev[k+1]);
    if(s===1)f.quad('rubble',tower.wall,...prev);
    if(s===n)f.quad('rubble',tower.wall,...next);
    prev=next;
   }
  }
 }
 if(!site.portable){
  // Low guard around the flat roof access seen on the SW corner.
  box('ashlar',0x9e866a,.72,e+.019,-2.61,1.98,e+.229,-.78);
  box('iron',0x8e836f,.83,e+.225,-2.48,1.88,e+.254,-.88);
  for(const z of [-2.4,-1.03])bar('iron',0x635f51,[.78,e+.27,z],[1.94,e+.27,z],.047);
 }
}

function inn(site,part){
 site.part('Agua Fresca · vivienda y posada');
 const f=site.frame(part.ring),{panel,bar,box,ground,width:w}=f;
 const d=-5.84,e=part.height,h=e+part.rise;
 f.datum(ground(w*.44,0)+.211);
 const front=panel('limewash',part.wall,[0,0],[w,0],e,e,slots(part,0),{trim:0xddc69f,door:0x594734});
 panel('rubble',0xc6b090,[w,0],[w,d],e,h);
 const back=panel('rubble',0xceba98,[w,d],[0,d],h,h,slots(part,2));
 panel('rubble',0xd1b793,[0,d],[0,0],h,e,slots(part,3));
 f.roof(-.177,w+.156,d-.11,.4,h+.176,e+.065,part.cover);
 if(site.portable)return;
 quoins(site,f,front,0,-.34,e);quoins(site,f,front,w,-.27,e);
 const bay=w*.926;
 // End arch is filled. A small barred window survives within the masonry.
 arch(f,front,bay,1.32,1.04,.21,0xc0a580);
 for(const x of [bay-1.11,bay+1.11]){
  for(let i=0;i<5;i++)block(f,front,x-.142,x+.127,.256*i,.239,.093,site.pick(site.warm));
 }
 for(const [x0,x1]of [[0,w*.407],[w*.54,w*.744],[w*.891,w]]){
  bar('ashlar',0x9b805f,front(x0,2.77,-.064),front(x1,2.77,-.064),.143,.104);
  bar('render',0xe0cda9,front(x0,2.875,-.112),front(x1,2.875,-.112),.17,.094);
 }
 for(const h of slots(part,0)){
  const y=h.sill,x=w*h.u,a=x-h.width/2,b=x+h.width/2;
  if(h.kind==='door'){
   const f0=h.width>1?.227:.117;
   for(const u of [a-f0,b])for(let n=0;n<6;n++)block(f,front,u,u+f0,n*h.height/6,h.height/6-.009,.097,0xdac6a0);
   block(f,front,a-f0,b+f0,y+h.height,.227,.098,0xcbb390);
   box('ashlar',0xaa9376,a-.23,-.52,0,b+.23,.045,.36);
  }else if(!h.bars){
   bar('wood',0x705238,front(x,y,.158),front(x,y+h.height,.158),.044,.067);
   bar('wood',0x715741,front(a,y+h.height*.65,.17),front(b,y+h.height*.65,.17),.043);
   if(y>3)bar('wood',0x67503a,front(a-.04,y+h.height,.04),front(b+.05,y+h.height,.04),.118,.096);
  }
  if(h.height>2&&h.kind==='window'){
   for(let i=-4;i<=4;i++)bar('iron',iron,front(x+i*.133,y,-.101),front(x+i*.133,y+.81,-.101),.022);
   bar('iron',iron,front(a,y+.812,-.12),front(b,y+.812,-.12),.046);
  }
 }
 for(let i=1;i<40;i++){
  const x0=i*w/40;
  box('wood',0x705342,x0-.042,e-.138,-.01,x0+.044,e+.052,.327);
 }
 bar('wood',0x735640,[0,e-.068,.314],[w,e-.068,.314],.098,.091);
 for(const x of [w*.28,w*.666]){
  bar('ashlar',0xb69d7f,back(x,0,-.031),back(x,h,-.031),.103,.14);
 }
 // Masonry visible beneath the former opening in the second bay.
 for(let j=0;j<4;j++)for(let k=0;k<4;k++){
  const u=w*.251+k*.266+.11*(j%2);
  block(f,front,u,u+.217+site.rnd()*.04,j*.145,.111+site.rnd()*.029,.033+.028*site.rnd(),site.pick(site.warm));
 }
}

function cistern(site,part){
 site.part('Agua Fresca · casa del aljibe');
 const f=site.frame(part.ring),{panel,ground,bar,box,width:w,tri}=f;
 f.datum(ground(w*.44,-1.7)+.143);
 const d=-7.21,e=part.height,h=e+part.rise;
 const front=panel('rubble',part.wall,[0,0],[w,0],e,e,slots(part,0),{infill:0xe5d6b3});
 const side=panel('rubble',part.wall,[w,0],[w,d],e,e,slots(part,1),{infill:0xe7d9bb});
 const courtyard=panel('render',0xc2ac8a,[w,d],[0,d],e,e,slots(part,2));
 panel('rubble',0xc9ae8a,[0,d],[0,0],e,e,slots(part,3));
 for(const x of [0,w])tri('rubble',part.wall,[x,e,0],[x,h,d/2],[x,e,d]);
 f.roof(-.201,w+.22,d-.275,d/2,e+.018,h+.14,part.cover);
 f.roof(-.201,w+.22,d/2,.275,h+.14,e+.018,part.cover);
 bar('tiles',0xc99369,[-.213,h+.163,d/2],[w+.24,h+.163,d/2],.247,.157);
 box('render',0xe8d8ae,6.51,3.54,-2.14,7.65,6.33,-1.02);
 box('ashlar',0xccb38d,6.457,6.25,-2.21,7.706,6.445,-.97);
 box('shade',0x604f3a,6.59,6.453,-2.016,7.55,6.464,-1.13);
 site.part('Agua Fresca · cuerpo abovedado');
 // The section looking west shows a shallow annex beside the gable.
 // Its springing line runs east-west, behind the NE corner of the house.
 // The photo shows masonry closing the street end of the vault.
 const n=site.portable?5:15,back=d-4.47,end=w+.27,top=3.08;
 const lintel=0xc6b796;
 panel('rubble',0xd1b490,[end,d+.09],[end,back],top,top);
 panel('rubble',0xc6ad8d,[end,back],[0,back],top,top);
 box('rubble',0xc3ac8b,-.07,-.63,back,end+.06,2.38,back+.44);
 box('rubble',0xbaa181,-.07,-.63,d-.26,.38,2.39,d+.04);
 box('render',0xc1ac8d,-.06,top-.106,back,end+.05,top,d);
 bar('ashlar',0xbba481,[end,top-.06,d],[end,top-.06,back],.155,.154);
 const archPoint=(i,x,lift=0)=>{
  const t=i/n;
  return [x,2.28+.57*Math.sin(Math.PI*t)+lift,back+.383+t*3.85];
 };
 for(let i=0;i<n;i++){
  const a=archPoint(i,-.058),b=archPoint(i+1,-.058);
  f.quad('render',0x9e8d75,a,b,archPoint(i+1,end-.03),archPoint(i,end-.03));
  f.quad('ashlar',lintel,a,b,archPoint(i+1,-.067,.144),archPoint(i,-.067,.144));
  f.quad('rubble',0xc1ac8b,archPoint(i,-.03,.144),archPoint(i+1,-.03,.144),
   [-.03,top,b[2]],[-.03,top,a[2]]);
 }
 box('earth',0x997d5b,.03,-.33,back+.35,end-.05,.021,d);
 f.fence('rubble',rubble,[.06,back],[-7.26,back+.13],1.46,1.71,.43);
 f.fence('rubble',rubble,[-7.26,back+.13],[-7,.06],1.71,1.98,.43);
 if(site.portable)return;
 for(let i=0;i<94;i++){
  const x=11.46+site.rnd()*4.86,z=-13.6+site.rnd()*14.52;
  f.grass(x,z,.43+site.rnd()*.586);
  if(i%13===0)f.scrub(x,z,.53+site.rnd()*.53,.66+site.rnd()*.31);
 }
 for(let i=0;i<83;i++){
  const x=-6.93+site.rnd()*18.43,z=.25+site.rnd()*2.68;
  f.grass(x,z,.26+site.rnd()*.57);
  if(i%17===2)f.scrub(x,z,.47,.77);
 }
 site.part('Agua Fresca · sillería y arcos del aljibe');
 quoins(site,f,front,0,-.224,e);quoins(site,f,front,w,-.33,e);
 quoins(site,f,side,0,-.32,e);quoins(site,f,side,-d,-.31,e);
 for(const [w0,at,edge]of [[w,front,0],[-d,side,1]]){
  for(const h of slots(part,edge)){
   const x=h.u*w0,k=h.width/2,y=h.sill+h.height;
   block(f,at,x-k-.25,x+k+.25,y,.306,.122,0xdec7a1);
   for(const a of [x-k-.232,x+k]){
    for(let i=0;i<5;i++)block(f,at,a,a+.232,h.sill+h.height*i/5,h.height/5-.019,.135,site.pick(site.warm));
   }
  }
 }
 for(const i of [1,2,3]){
  const h=slots(part,2)[i];
  arch(f,courtyard,h.u*w,h.sill+h.height-.074,h.width*.546,.196,0xb1987b);
 }
 for(let i=0;i<17;i++){
  const x=.19+(w-.34)*i/16;
  box('wood',0x7f6247,x-.043,e-.15,.003,x+.054,e-.019,.23);
 }
}

function compound(site,f,parts,enclosure){
 const {ground,fence,local,course,bar,box}=f;
 const a=enclosure.ring.map(local),t=parts[0].ring.map(local),m=parts[1].ring.map(local);
 const color=0xc6b18e;
 site.part('Agua Fresca · tapia perimetral');
 // The buildings themselves close the missing intervals of the recorded
 // perimeter. Keep the two links on either side of the gap by the tower.
 for(const i of [0,1,2,5,6,7,8]){
  const p=i===0?m[0]:a[i],q=i===8?t[3]:a[i+1];
  const h=enclosure.heights[i],j=enclosure.heights[i+1];
  if(i===5){
   const b=between(p,q,.942);
   fence('rubble',color,p,b,h,j,.54,.25);
   fence('rubble',color,between(p,q,.988),q,j,j,.54);
   const other=between(p,q,.988),y=ground(...b);
   for(const pt of [b,other]){
    const [x,z]=pt;
    box('ashlar',0xccb891,x-.32,y-.5,z-.32,x+.32,y+2.99,z+.32);
   }
   bar('ashlar',0xc3ac8b,[b[0],y+2.83,b[1]],[other[0],y+2.83,other[1]],.59,.26);
   if(!site.portable){
    for(let j=1;j<17;j++){
     const [x,z]=between(b,other,j/17);bar('iron',iron,[x,y-.08,z],[x,y+2.72,z],.05);
    }
    for(const dy of [.31,1.79,2.45])bar('iron',iron,[b[0],y+dy,b[1]],[other[0],y+dy,other[1]],.06);
   }
   continue;
  }
  fence('rubble',color,p,q,h,j,.56,.317);
  if(!site.portable&&(i===1||i===0)){
   // A surviving run, with irregular infills along the rest of the wall.
   const n=Math.floor(span(p,q)/1.21);
   for(let j=0;j<n;j++){
    const u=j/n,v=(j+.484)/n,x=between(p,q,u),z=between(p,q,v);
    const k=i===1?.44:.114+site.rnd()*.171;
    const y=ground(...x)+h+(enclosure.heights[i+1]-h)*u;
    const end=ground(...z)+h+(enclosure.heights[i+1]-h)*v;
    course('rubble',site.pick(site.warm),x,z,y-.21,end-.21,y+k,end+k+.042*site.rnd(),.556);
   }
  }
 }
 const low=parts[2].ring.map(local);
 fence('rubble',rubble,low[2],a[5],2.93,2.87,.528);
 fence('rubble',rubble,m[2],t[4],3.02,3.08,.544);
 const door=between(m[1],t[1],.46);
 fence('rubble',0xc2aa85,m[1],door,2.827,2.39,.51);
 const q=between(m[1],t[1],.89);
 fence('rubble',0xbea681,q,t[1],2.61,2.85,.5);
 if(!site.portable)for(let i=0;i<7;i++){
  const [x,z]=between(q,door,i/7);
  bar('iron',iron,[x,ground(x,z)-.06,z],[x,ground(x,z)+1.85,z],.064);
 }
 site.part('Agua Fresca · margen y ruinas');
 const a0=between(a[1],a[2],.054),a1=[-3.59,2.88],a2=[1.11,7.7],a3=between(a[5],a[6],.14);
 fence('rubble',0xaf9e80,a0,a1,.69,.66,.47);
 fence('rubble',0xb5a180,a1,a2,.65,.51,.47);
 fence('rubble',0xaf9879,a2,[a3[0]-3.2,a3[1]],.51,.21,.458);
 for(const [p,q,h,k]of [
  [[14.24,-6.14],[32.75,-7.11],1.26,.94],
  [[13.54,-5.24],[11.03,6.18],.49,.73],
  [[10.5,6.4],[15.11,6.23],1.06,1.13],
  [[15.11,6.23],[14.68,11.67],1.13,1.73],
  [[30.45,3.11],[27,.74],.54,.47],
  [[29.72,-1.82],[32.12,-4.71],.68,.37]
 ])fence('rubble',0xb99c79,p,q,h,k,.513,.69);
 if(site.portable)return;
 f.path([[-48,3.07],[-25,3],[-15,2.32],[-3.4,1.64],[-.2,2.34],[3.56,6.87],[1.41,19.41],[-3.51,58.07],[-6.71,77.97]],1.5,0xc3ac86,false,.091);
 // Open scrub in the bancal, pineland behind the north edge and surviving
 // fruit trees on the margins. No regular new orchard inside the enclosure.
 site.part('Montanyeta de l’Aigua Fresca · arbolado y bancal');
 for(const tree of [[-31,-7.3,6.91,3.79],[-22.3,-10.07,6.4,3.71],[-14,-9.91,5,2.91],[-5.83,-11.63,7.8,4.38],
  [-1,-13.5,6.66,3.53],[8,-17.8,5.88,3.81],[19,-15.88,6.75,3.64],[27.58,-21,6.95,3.35],
  [-46.7,-9.1,8.29,5.18],[37.19,7.14,5.4,3.48],[18.24,19.85,6.43,3.01],[13.88,23.12,5.14,2.86],
  [-47.51,28.27,5.94,3.02],[-38.99,44,4.52,2.17],[-23.94,77.96,5,3.69],
  [-34,80.03,4.87,2.83],[-53.28,70.05,4.95,2.56],[-48.85,33.18,4,2.17]])f.pine(...tree,tree[1]>0);
 const rnd=site.rnd;
 // The ridge north of the tower is much more wooded than the bancal.
 // Coordinates are crown centres interpreted from the ICV 2025 sheet.
 for(const [x,z,r]of [[-51.72,-2.8,4.35],[-44.91,-11.38,4.4],[-35.21,-5.21,3.29],
  [-25.93,-15.35,3.16],[-68.4,-22.7,4.63],[-40.59,-26.72,4.45],[-16.56,-18.24,2.49],
  [-10.17,-18.31,3.14],[-19.7,-35.66,4.55],[-6.58,-25.89,3.34],[8.22,-32.79,4.27],
  [17.46,-16.54,3.12],[25.36,-29.57,4.33],[4.39,-50.61,4.2],[10.16,-39.33,3.18],
  [17.12,-60.81,3.84],[25.66,-43.74,4.75],[36.09,-47.42,3.64],[40.58,-22.24,3.39],
  [30.24,1.53,3.04],[8.83,23.69,2.78],[48.03,20.78,4.33],[34.91,27.15,3.53],
  [40.17,8.64,3.36],[-36.18,47.94,2.82],[-18.4,71.71,3.39]
 ])f.pine(x,z,2+r*(1.13+rnd()*.41),r,z>0);
 for(let i=0;i<262;i++){
  const x=-52+rnd()*46,v=6.47+rnd()*71.33;
  if(i%11===1)f.scrub(x,v,.39+rnd()*.88,.58+rnd()*.76);
  if(i%6===0)f.rock(x,v,.18+rnd()*.48,.18+rnd()*.24);
  f.grass(x,v,.26+rnd()*.33);
 }
 for(let i=0;i<108;i++){
  const x=8.24+21*rnd(),z=-5.4+16*rnd();
  if(i%5===0)f.scrub(x,z,.51+rnd()*.88,.63+rnd()*.96);
  if(i%6===0)f.rock(x,z,.35+rnd()*.46,.2+rnd()*.23);
  f.grass(x,z,.25+rnd()*.44);
 }
 for(let i=0;i<74;i++){
  const u=-26+32*rnd(),v=1.48+rnd()*1.23;
  f.grass(u,v,.21+rnd()*.312);
  if(i%11===0)f.scrub(u,v,.39,.66);
 }
 for(let i=0;i<157;i++){
  const x=7.68+12*rnd(),z=-6+13*rnd();
  f.grass(x,z,.32+rnd()*.37);
  if(i%6===0)f.rock(x,z,.14+rnd()*.29,.1+rnd()*.145);
 }
}
