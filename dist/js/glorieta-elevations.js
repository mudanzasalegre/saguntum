// Parcel assignments follow the equipment plan and the west elevation in
// López Herranz, pp. 90–91, 96–97. Each profile is applied to one public face.
const fronts=new Map([
 ['3460903YJ3936A',terraces], ['3460904YJ3936A',brickHouse],
 ['3460905YJ3936A',library], ['3460906YJ3936A',ribbonHouse],
 ['3460907YJ3936A',rodrigoHouse], ['3560501YJ3936B',auditorium],
 ['3661101YJ3936B',market]
]);
const pale='#d9cdb6',iron='#4d504d';
const length=f=>Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]);

export function selectGlorietaElevation(ref,faces){
 const draw=fronts.get(ref);
 if(!draw)return null;
 const direction=draw===auditorium||draw===market?-1:1;
 const front=faces.filter(f=>f.n[0]*direction>.82).sort((a,b)=>length(b)-length(a))[0];
 return front?{front,draw}:null;
}

// A surveyed frontage carries an address point about 0–2 m outside its wall.
// Ports farther away or behind the parcel boundary cannot locate a doorway.
export function matchGlorietaPortals(data,project){
 const result=new Map();
 for(const entry of data.portals){
  const [x,z]=project(entry.coordinate);
  let nearest=null,limit=2.75;
  for(const f of data.frontages[entry.ref]||[]){
   const [ax,az]=f.a,dx=f.b[0]-ax,dz=f.b[1]-az,L=Math.hypot(dx,dz);
   const u=((x-ax)*dx+(z-az)*dz)/L;
   if(u<.55||u>L-.55||(x-ax)*f.n[0]+(z-az)*f.n[1]<-.35)continue;
   const distance=Math.hypot(x-ax-dx*u/L,z-az-dz*u/L);
   if(distance<=limit){limit=distance;nearest={f,u};}
  }
  if(nearest)result.set(nearest.f,nearest.u);
 }
 return result;
}

function shop(w,x,y,width,h,split=2,offset=.11){
 w.box(x,y,width,h,.03,offset,'#777c78','metal');
 const pitch=width/split;
 for(let i=0;i<split;i++){
  const u=x-width/2+(i+.5)*pitch;
  w.plate(u,y+.12,pitch-.09,h-.27,offset+.015,i%2?'#606965':'#475759','glass');
  w.plate(u,y+h*.76,pitch-.1,.064,offset+.024,'#a49e8c','metal');
 }
}
function shutter(w,x,y,width,h,fraction,offset=.16){
 const drop=h*fraction,top=y+h;
 w.plate(x,top-drop,width,drop,offset,'#b8b6a8','metal');
 for(let i=1;i<drop/.22;i++)w.plate(x,top-i*.22,width,.018,offset+.012,'#8e9289','metal');
}
export function drawGlorietaDoor(w,x,width,h){
 shop(w,x,.12,width,h,2,.15);
 w.box(x,.13,width+.13,.09,.04,.28,'#a59f91');
 w.plate(x+width*.13,.92,.035,.28,.19,'#d0cdc1','metal');
}
function shopBase(w,maxY,centres,door){
 w.plate(w.L/2,.02,w.L,maxY,.04,'#b9b6aa');
 for(const [x,width] of centres){
  if(door!=null&&Math.abs(door-x)<(width+1.6)/2)continue;
  shop(w,x,.17,width,maxY-.33);
 }
 if(door!=null)drawGlorietaDoor(w,door,1.52,maxY-.23);
}

function terraces(w,h,levels,door){
 const {L}=w,base=3.45,pitch=(h-base)/(levels-1);
 shopBase(w,base,[[L*.18,L*.29],[L*.52,L*.30],[L*.82,L*.27]],door);
 for(let i=0;i<levels-1;i++){
  const y=base+i*pitch;
  w.plate(L/2,y,L-.36,pitch-.08,.035,'#8f8073','plaster');
  for(let col=0;col<5;col++){
   const x=L*(col+.5)/5;
   shop(w,x,y+.23,L*.162,pitch*.68,2,.10);
   if((col+i)%4===0)shutter(w,x,y+.26,L*.148,pitch*.65,.47);
  }
  w.box(L/2,y-.07,L+.10,.19,.015,.83,'#d7cdb5');
  w.box(L/2,y+.16,L-.23,.48,.74,.83,'#c7beb0','stone');
  w.box(L/2,y+.96,L-.22,.055,.72,.81,iron,'metal');
  for(let k=0;k<8;k++)w.plate(.2+(L-.4)*k/7,y+.61,.036,.35,.80,iron,'metal');
 }
}
function brickHouse(w,h,levels,door){
 const {L}=w,base=3.15,pitch=(h-base-.28)/3;
 w.plate(L/2,base,L,h-base,.04,'#bb795e','brick');
 shopBase(w,base,[[L*.14,L*.2],[L*.49,L*.25],[L*.84,L*.22]],door);
 w.box(L/2,base-.12,L,.23,.05,.22,'#ac9c90');
 for(let floor=0;floor<3;floor++)for(const fraction of [.27,.73]){
  const x=L*fraction,y=base+.48+floor*pitch,width=L*.27,win=pitch*.68;
  w.sash(x,y,width,win,{trim:'#ac9281',pane:'#596465',offset:.12});
  shutter(w,x,y,width,win,(floor===1&&fraction<.5)?.71:.96,.183);
 }
 w.box(L/2,h-.27,L,.17,.03,.24,pale);
}
function ribbonHouse(w,h,levels,door){
 const {L}=w,base=3.10,step=(h-base)/(levels-1);
 shopBase(w,base,[[L*.23,L*.34],[L*.76,L*.38]],door);
 w.plate(L/2,base,L,h-base,.05,'#ac795d','brick');
 for(let i=0;i<levels-1;i++){
  const y=base+step*i+step*.16,edge=L*.09,span=L-2*edge;
  w.box(L/2,y-.12,span+.18,step*.59+.17,.05,.15,'#c2af97');
  shop(w,L/2,y,span,step*.57,3,.18);
  for(let j=0;j<3;j++)
   shutter(w,edge+span*(j+.5)/3,y+.05,span/3-.13,step*.51,[.94,.37,.76][(i+j)%3],.205);
 }
 w.box(L/2,h-.20,L,.16,0,.24,'#c4b8a4');
}

function library(w,h,levels,door){
 const {L}=w,base=2.98,shoulder=h*.565,bronze='#877347';
 w.plate(L/2,0,L,h,.035,'#a89c70');
 // Older pale two-bay elevation framed by the full-height glazed return.
 const old=L*.63;
 w.box(old/2,base,old,shoulder-base,0,.15,'#d9cbb0');
 shopBase(w,base,[[old*.24,old*.31],[old*.76,old*.29],[L*.84,L*.22]],door);
 for(let r=0;r<2;r++)for(const x of [old*.26,old*.74]){
  const y=base+.43+r*(shoulder-base)/2;
  w.sash(x,y,old*.19,(shoulder-base)*.34,{trim:'#b8a483',pane:'#645750',offset:.17});
  if(r)w.rail(x,y,old*.21,.38);
 }
 w.box(old/2,shoulder-.19,old+.13,.24,.14,.49,'#b8ab92');
 function curtain(left,right,bottom,top,cols,rows,depth){
  const span=right-left,rise=top-bottom,bay=span/cols,pitch=rise/rows;
  w.box((left+right)/2,bottom,span,rise,.04,depth,bronze,'metal');
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const u=left+bay*(i+.5),y=bottom+j*pitch;
   w.plate(u,y+.10,bay-.10,pitch*.76,depth+.012,
    ['#90876a','#777761','#98886a','#83816a'][(2*j+i)%4],'glass');
   w.plate(u,y+pitch*.79,bay-.09,pitch*.18,depth+.013,'#afa477','metal');
  }
  for(let i=0;i<=cols;i++)w.box(left+i*bay,bottom,.065,rise,depth,depth+.07,bronze,'metal');
 }
 curtain(old,L-.10,base,shoulder,4,3,.43);
 const top=h-1.45;
 curtain(.08,L-.10,shoulder,top,11,3,.58);
 const pitch=(L-.2)/11;
 for(let i=0;i<11;i++){
  const left=.08+pitch*i;
  w.slopedPanel(left,left+pitch,top,h-.13,.62,.06,'#9b987f','glass');
  w.slopedPanel(left,left+.078,top,h-.12,.64,.08,bronze,'metal');
 }
 w.box(L/2,top-.08,L+.14,.14,.04,.72,'#b4a07d');
}

function rodrigoHouse(w,h){
 const {L}=w,bg='#b16d61',trim='#ddd1b9',floor=h*.328;
 w.plate(L/2,0,L,h,.045,bg,'plaster');
 for(let i=1;i<Math.floor(h/.49);i++)w.plate(L/2,i*.49,L,.060,.064,'#dbc5b0');
 for(const x of [.18,.51,.83].map(f=>f*L)){
  w.sash(x,.30,L*.17,floor*.73,{trim,pane:'#5c534b',offset:.12});
  w.sash(x,floor+.37,L*.15,floor*.67,{trim,pane:'#5b6764',offset:.14});
  w.box(x,floor*1.77,L*.20,.17,.04,.29,trim);
  w.box(x,floor*1.81,L*.115,.13,.06,.24,'#d4b8a2');
  w.sash(x,2*floor+.28,L*.14,floor*.59,{trim,pane:'#565e59',offset:.12});
 }
 w.rail(L*.51,floor+.22,L*.84,.51);
 for(const x of [L*.04,L*.96]){
  w.box(x,.1,L*.055,h-.22,.07,.17,'#d0baa4');
  for(let y=.4;y<h-.32;y+=.62)w.box(x,y,L*.068,.24,.12,.19,'#dfcfb7');
 }
 w.box(L/2,2*floor-.11,L,.14,.02,.22,trim);
 w.box(L/2,h-.68,L,.19,.05,.29,'#c5ad96');
 w.box(L/2,h-.22,L+.12,.20,.02,.40,trim);
}

function auditorium(w,h){
 const {L}=w,body='#cbbcb0',silver='#a7a5a0';
 w.plate(L/2,0,L,h,.05,body,'plaster');
 // Three stacked panes on the plaza, paired upper lights and the dark glazed
 // corner underneath the projecting upper storey (municipal exterior photo).
 for(const fraction of [.30,.48,.66]){
  const x=L*fraction,width=L*.115;
  w.box(x,h*.12,width+.22,h*.43,0,.15,'#a79e95');
  for(let j=0;j<3;j++){
   const y=h*(.123+j*.141);
   w.plate(x,y,width,h*.119,.163,['#6d8990','#869c9e','#798c8e'][j],'glass');
   w.box(x,y+h*.119,width+.04,.095,.15,.25,silver,'metal');
   w.box(x-width*.51,y+.13,.11,.2,.11,.34,'#7c7976','metal');
  }
  w.sash(x,h*.59,width,h*.073,{trim:body,pane:'#80989d',sill:false});
  for(const sign of [-1,1])w.sash(x+sign*width*.29,h*.70,width*.33,h*.126,{trim:body,pane:'#91a3a6',sill:false});
  w.plate(x,h*.883,width,h*.055,.105,'#64706e','glass');
 }
 const x=L*.903,span=L*.173,base=h*.09,top=h*.64;
 w.box(x,base,span,top-base,.02,.27,'#464d4b','metal');
 for(let side=0;side<3;side++)for(let r=0;r<6;r++)
  w.plate(x+(side-1)*span/3,base+(top-base)*r/6+.05,span/3-.07,(top-base)/6-.10,.286,'#536766','glass');
 w.box(x,top,span+.28,.31,.05,.89,'#6a625a','metal');
 w.box(x,top+.30,span+.14,h-top-.30,.04,.78,body);
 w.sash(L*.125,h*.29,L*.032,h*.32,{trim:body,pane:'#536563',sill:false});
 w.box(L*.45,h*.09,L*.61,.21,0,.40,'#b7b0a7');
}
function market(w,h){
 const {L}=w,base=Math.min(2.5,h*.60),head=h-.34;
 const count=2*Math.floor(L/7)+1,pitch=L/count,center=Math.floor(count/2),cream='#cabc9d';
 for(let i=0;i<count;i++){
  const x=(i+.5)*pitch;
  w.plate(x,base,pitch-.29,Math.max(.45,head-base),.09,'#625f50','glass');
  for(let j=1;j<=3;j++)w.plate(x+(j-2)*pitch*.23,base,.06,Math.max(.45,head-base),.11,'#aa9c83','metal');
  if(i===center){
   shop(w,x,.06,pitch*.80,base*.91,2);
  }else{
   w.plate(x,.05,pitch-.37,base-.08,.07,'#b9ad90','plaster');
   w.box(x-pitch*.46,.03,.28,head,.02,.24,cream);
  }
 }
 w.box(L/2,h-.29,L+.14,.21,.03,.39,'#9b8c76');
}
