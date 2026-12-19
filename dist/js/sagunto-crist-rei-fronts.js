// Interpretive elevations from cadastral photographs (metadata June 2014; not surveyed).
// East is the image left. Preserve the cadastral footprint, eaves and routing.
const rows={
 'cat-2859907YJ3925H_part2-0':{atlas:{1:[.52,1],2:[0,.52]},territory:{7:[0,.52],8:[.52,1]},no:39},
 'cat-2859906YJ3925H_part2-0':{atlas:{1:[0,1]},territory:{7:[0,1]},no:41},
 'cat-2859905YJ3925H_part1-0':{atlas:{1:[0,1]},territory:{2:[0,1]},no:43},
 'cat-2859904YJ3925H_part1-0':{atlas:{1:[.51,1],3:[0,.51]},territory:{6:[0,.51],8:[.51,1]},no:45},
 'cat-2859903YJ3925H_part1-0':{atlas:{1:[0,1]},territory:{5:[0,1]},no:47},
};
export function cristReiFront(id,edge,viewer='atlas'){
 const row=rows[id];
 const span=row?.[viewer]?.[edge];
 return span?{no:row.no,span}:null;
}
const plasters={39:'#8d4336',41:'#cdb77c',43:'#a0927d',45:'#e0dcd2',47:'#b49a9d'};
export function emitCristReiFront({front,a,b,sign,roofAt,groundAt,emit}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||length<1||length>12)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 if(nz>-.7)return 0; // Guard against accidental use on another cadastral edge.
 const start=a.x>b.x?a:b,end=start===a?b:a;
 const [left,right]=front.span,no=front.no;
 const coord=u=>{const t=(u-left)/(right-left);return [start.x+t*(end.x-start.x),start.z+t*(end.z-start.z)];};
 const roof=u=>roofAt(...coord(u)),ground=u=>groundAt(...coord(u));
 if(![roof(left),roof(right),ground(left),ground(right)].every(Number.isFinite))return 0;
 let count=0;
 // Input polygons are convex in elevation. Clip at subdivision points so
 // trim and openings follow the exact frontage without hiding a bend.
 function polygon(shape,tint,depth=.025){
  let clipped=shape;
  for(const [boundary,side] of [[left,1],[right,-1]]){
   const next=[];
   for(let i=0;i<clipped.length;i++){
    const [u,v]=clipped[i],[p,q]=clipped[(i+1)%clipped.length];
    const inside=(u-boundary)*side>=0,after=(p-boundary)*side>=0;
    if(inside)next.push([u,v]);
    if(inside!==after)next.push([boundary,v+(q-v)*(boundary-u)/(p-u)]);
   }
   clipped=next;
  }
  if(clipped.length<3)return;
  const twice=clipped.reduce((s,[u,v],i)=>{const [p,q]=clipped[(i+1)%clipped.length];return s+u*q-p*v;},0);
  if(Math.abs(twice)<1e-8)return;
  if(twice<0)clipped.reverse();
  emit(clipped.map(([u,down])=>{const [x,z]=coord(u);return [x+nx*depth,roof(u)-down,z+nz*depth];}),tint);
  count++;
 }
 const box=(l,r,t,d,c,k)=>{if(r>l&&d>t)polygon([[l,t],[r,t],[r,d],[l,d]],c,k);};
 const trim='#eee5cd',bar='#393736';
 // Keep the existing wall below the skin where terrain locally falls away.
 polygon([[left,.025],[right,.025],[right,roof(right)-ground(right)+.62],[left,roof(left)-ground(left)+.62]],plasters[no]);
 if(no===41||no===43){
  const level=u=>roof(u)-ground(u);
  const mid=(left+right)*.5;
  if(no===41)polygon([[left,level(left)-1.0],[right,level(right)-1.0],[right,level(right)+.57],[left,level(left)+.57]],'#95866f',.029);
  const startAt=no===43?.21:level(mid)-.97;
  for(let i=0;i<17;i++)for(let j=0;j<7;j++){
   const h=.29+((i*3+j)%4)*.035,w=.147,y=startAt+i*.34+((j*5+i)%7-3)*.035;
   if(y-startAt>(no===43?6:.95)||y>Math.max(level(left),level(right))+.15)continue;
   const x=j*w+(i%2?.046:0),c=['#968a74','#9f947e','#9a8b73','#a39780'][(i*19+j*11)%4];
   const u=Math.min(.99,x+w*.79),v=Math.min(.997,x+w*.94);
   if(u<=x+.008)continue;
   polygon([[x+.009,y+.045],[u,y+.018],[v,y+h*.68],[x+w*.57,y+h*.83],[x+.024,y+h*.76]],c,.032);
  }
 }
 const window=(l,r,t,d,{frame=trim,glazing='#434a4b',bars=0}={})=>{
  box(l-.02,r+.02,t-.045,d+.055,frame,.043);
  box(l,r,t,d,glazing,.052);
  if(bars){
   const mid=(l+r)*.5;
   box(mid-.004,mid+.004,t,d,frame,.057);
   box(l,r,t+.18,t+.21,frame,.057);
   box(l-.02,r+.02,d-.01,d+.055,frame,.089);
  }
  for(let j=1;j<=bars;j++){const u=l+(r-l)*j/(bars+1);box(u-.002,u+.002,t,d,bar,.064);}
  if(bars)box(l,r,d-.13,d-.10,bar,.063);
 };
 const door=(l,r,t,d,c)=>{
  box(l-.017,r+.017,t-.07,d,trim,.042);box(l,r,t,d,c,.054);
  if(no!==39){
   const mid=(l+r)*.5;
   box(mid-.002,mid+.002,t,d,bar,.056);
   for(let j=1;j<10;j++){
    const u=l+(r-l)*j/10;box(u-.0012,u+.0012,t+.065,d-.05,'#858076',.058);
   }
   box(l,r,t+.09,t+.13,trim,.059);
   box(l,r,d-.18,d-.14,'#5d574e',.059);
  }
  box(r-.026,r-.013,(t+d)*.5-.037,(t+d)*.5+.043,'#b1aa9d',.062);
 };
 if(no===39){
  box(0,1,.23,.31,'#69554a',.074);
  window(.12,.27,.54,1.66,{frame:'#774039',bars:6});
  door(.435,.565,.53,2.4,'#655b4f');
  for(let j=0;j<6;j++){const u=.443+j*.02;box(u,u+.003,.63,2.29,'#494741',.065);}
  window(.73,.88,.57,1.69,{frame:'#774039',bars:6});
 }else if(no===41){
  // The neighbouring 39 is on the left; two arched openings are left
  // of the separate metal door. Lower voids read as small balusters.
  const arch=(l,r,top,bottom,c,depth)=>{
   const cy=top+.32,m=(l+r)/2,rad=(r-l)/2;
   const points=Array.from({length:13},(_,i)=>[m-rad*Math.cos(i*Math.PI/12),cy-.32*Math.sin(i*Math.PI/12)]);
   polygon([...points,[r,bottom],[l,bottom]],c,depth);
  };
  for(const [l,r] of [[.125,.34],[.365,.60]]){
   arch(l-.018,r+.018,.46,1.86,'#e6dfc7',.048);
   arch(l,r,.535,1.73,'#514838',.059);
   box(l-.012,r+.012,1.48,1.80,'#ded4b6',.074);
   for(let j=1;j<6;j++){const u=l+(r-l)*j/6;box(u-.009,u+.009,1.53,1.73,'#666055',.086);}
   box(l-.02,r+.02,1.44,1.52,'#ede3c8',.098);
  }
  const foot=roof(.775)-ground(.775)-.07;
  door(.68,.87,foot-2.20,foot,'#77776f');
 }else if(no===43){
  const foot=roof(.225)-ground(.225)-.05;
  const wt=foot-3.34,wb=foot-2.09;
  door(.12,.33,foot-2.02,foot,'#d7d4cb');
  window(.112,.338,wt,wb,{frame:'#b9b6aa',glazing:'#576162'});
  for(let j=1;j<5;j++){const u=.112+.226*j/5;box(u-.004,u+.004,wt,wb,'#bbbbb0',.068);}
  for(let j=1;j<6;j++){const y=wt+(wb-wt)*j/6;box(.112,.338,y-.012,y+.012,'#aaaca7',.068);}
  window(.66,.83,wt+.03,wb-.22,{frame:'#80735f',glazing:'#4f4239'});
  const low=roof(.66)-ground(.66);
  box(.62,.705,low-.7,low-.32,'#51483c',.049);
 }else if(no===45){
  box(.03,.46,.075,.29,'#97614a',.044);
  window(.12,.36,.48,1.47,{frame:'#bcb9ac',bars:6});
 }else{
  window(.24,.37,.53,1.68,{frame:'#eee8d7',bars:4});
  window(.54,.67,.55,1.70,{frame:'#eee8d7',bars:4});
 }
 return count;
}
