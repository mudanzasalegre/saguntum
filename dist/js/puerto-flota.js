// Berths in the 2025 orthophoto guide this interpretation of day-to-day
// activity. No named vessel, current traffic feed or navigation information.
const cream=0xe6e1d3,white=0xe8edeb,blue=0x456880,iron=0x414d56,steel=0x9ca6a8;
const glass=0x294350,orange=0xcd6036,gold=0xd6ac47,dark=0x333b40,red=0x9f4f3d;
const col=(set,i)=>set[(i%set.length+set.length)%set.length];
const lerp=(a,b,t)=>a+(b-a)*t;
const livery=[0x28726b,0x34587a,0x913e35,0x4c6a7c,0x953929];
function vessel({b,frame,axes,compact,stats,at},base,u,v,L,B,free,style,n){
 const {face,box,tube}=b;
 const turn=n%3===2?-1:1;
 const f=axes(base.at(u,v),base.at(u+turn,v));
 frame(f);
 const large=style==='cargo',service=style==='tug',colour=large?col(livery,n):service?0x324d61:n%2?white:0x4082a2;
 const deck=large?n%3===0?0x45736a:0x747e81:0xb8b3a5;
 const sheer=large?.48:.29;
 const level=t=>free+Math.max(0,(t-.272)/.228)**2*sheer*free+Math.max(0,(-t-.37)/.13)*free*.065;
 const stations=[[-.5,.61],[-.478,.83],[-.419,.96],[-.319,1],[.242,1],[.329,.975],[.393,.855],[.444,.64],[.477,.39],[.5,.024]];
 const half=t=>{
   for(let i=1;i<stations.length;i++){
     const [a,z]=stations[i-1],[c,Z]=stations[i];
     if(t<=c)return B*.5*lerp(z,Z,(t-a)/(c-a));
   }
   return .01;
 };
 const colourBand=large?0xb7b5a4:colour===white?blue:cream;
 const shell=(t,side)=>{
   const y=level(t),a=t*L,w=half(t)*side;
   const band=large?.293:.118,lip=large?.087:.051;
   return [[a*.947,-free*.54,w*.775],[a*.983,.158,w*.926],[a*.99,.166*free+.13,w*.973],[a,y-band,w],[a,y,w],[a,y,w*(1-lip/B)]];
 };
 for(const sign of [-1,1]){
   for(let i=1;i<stations.length;i++){
     const prev=stations[i-1][0],t=stations[i][0],a=shell(prev,sign),d=shell(t,sign);
     [0x663f35,red,colour,colourBand,deck].forEach((tint,j)=>face(tint,a[j],a[j+1],d[j+1],d[j]));
     if(sign===1)face(deck,a[5],d[5],shell(t,-1)[5],shell(prev,-1)[5]);
     const h=large?1.12:.45,r=large?.052:.026;
     if(!compact||large){
       const rail=(t,y)=>[t*L,level(t)+y,sign*(half(t)-.085)];
       const up=rail(prev,h),end=rail(t,h);
       tube(up,end,r,white,r,4);
       const steps=Math.ceil((t-prev)*L/(compact?9:large?4:3.1));
       for(let j=0;j<steps;j++){
         const k=lerp(prev,t,j/steps);
         tube(rail(k,-.03),rail(k,h),r,white,r,4);
       }
       if(!compact)tube(rail(prev,h*.5),rail(t,h*.5),r*.62,cream,r*.62,3);
     }
   }
 }
 for(const t of [-.5,.5]){
   const a=shell(t,-1),d=shell(t,1);
   for(let j=0;j<4;j++)face([0x663f35,red,colour,colourBand][j],a[j],a[j+1],d[j+1],d[j]);
 }
 // The bridge with projecting wings, a recessed glazing band and a mast.
 const cx=large?-L*.366:service?-.016*L:.098*L,sz=large?.636*B:.59*B;
 const len=large?Math.min(14,L*.124):L*.24,stories=large?L>146?5:3:service?2:1,step=large?2.54:service?2.27:1.98;
 const top=free+stories*step;
 for(let k=0;k<stories;k++){
   const y=free+step*k,w=k===stories-1?sz*1.127:sz,d=k===stories-1?len*.83:len;
   box(cx,y+step*.5,0,d,step+.1,w,cream);
   box(cx,y+step-.026,0,d+.31,.134,w+.42,white);
   if(k===stories-1){
     for(const side of [-1,1]){
       box(cx,y+step*.65,side*(w*.5+.023),d*.91,.42*step,.113,glass);
       if(large)box(cx,y+.09,side*w*.5,d+.68,.24,B*.18,white);
       for(let i=0;i<5;i++)box(cx+d*(i-2)*.185,y+step*.65,side*(w*.5+.093),.117,.434*step,.069,white);
     }
     const count=large?13:5;
     for(let i=0;i<count;i++)box(cx+d*.5+.035,y+.65*step,w*.91*((i+.5)/count-.5),.095,.453*step,w*.91/count-.081,glass);
   }else if(!compact||k%2===0)for(const side of [-1,1]){
     for(let i=0;i<5;i++)box(cx+d*(i-2)*.164,y+step*.59,side*(w*.5+.016),d*.087,.58,.15,glass);
   }
 }
 const mast=(x,z,y,h)=>{
   const r=h*.019;
   tube([x,y,z],[x,y+h,z],r,white,r*.39,6);
   for(const a of [.48,.73])box(x,y+h*a,z,r*1.25,r*1.25,h*(1.07-a),white);
   box(x,y+h,z,r*1.8,r*1.7,r*1.8,red);
 };
 mast(cx+len*.23,0,top,large?9.5:service?4.7:3.1);
 if(large){
   mast(.409*L,0,level(.409),6.2);
   box(cx-len*.28,top+.23,0,len*.25,.55,sz*.23,white);
   const p=cx-.61*len;
   box(p,(top+free)*.5+1,0,len*.239,top-free+2.7,.24*sz,0x45545f);
   box(p,top+1.23,0,len*.26,1.22,.25*sz,orange);
   box(p,top+2.06,0,len*.25,.49,.243*sz,dark);
   for(const z of [-1.6,1.6])tube([p,top+2.21,z],[p-.24,top+3,z],.41,iron);
   for(const sign of [-1,1]){
     const z=sign*B*.421;
     tube([cx-len*.25,free+2,z],[cx+len*.24,free+2,z],1.12,orange,1.12,7);
     for(const x of [cx-len*.18,cx+len*.16])tube([x,free,sign*B*.38],[x,free+3.46,z],.16,white);
     for(const t of [-.437,.42])box(t*L,level(t)+.37,sign*half(t)*.55,.61,.77,.71,iron);
   }
   const holds=L>153?5:L>110?4:2;
   const pitch=.627*L/holds,span=B*.733;
   for(let i=0;i<holds;i++){
     const u=(-.293*L)+(i+.5)*pitch,H=free+.92;
     const open=n%2===0&&(i===0||i===holds-1);
     box(u,free+.422,0,pitch*.865,.95,span,open?iron:steel);
     if(open){
       box(u,H,0,pitch*.81,.095,span*.923,0x352f2f);
       for(const side of [-1,1]){
         box(u+side*pitch*.43,H+.105,0,.47,.54,span+.52,0xa48463);
         box(u,H+.105,side*span*.5,pitch*.86,.54,.43,0xae8560);
       }
     }else{
       for(let j=0;j<5;j++)box(u+(j-2)*.172*pitch,H+.056,0,pitch*.166,.34,span, n===1?blue:n%2?0xa66953:0xb6b8ae);
       if(n===0&&i===2){
         const r=.404*Math.min(pitch,span);
         box(u,H+.265,0,pitch*.849,.092,span,0x537065);
         const pt=(j,k)=>[u+Math.sin(j*Math.PI/12)*k,H+.34,Math.cos(j*Math.PI/12)*k];
         for(let j=0;j<24;j++)face(cream,pt(j,r),pt(j+1,r),pt(j+1,r-.42),pt(j,r-.42));
         for(const s of [-1,1])box(u+s*r*.291,H+.351,0,r*.11,.07,r*.86,cream);
         box(u,H+.351,0,r*.58,.07,r*.118,cream);
       }
     }
   }
 }else{
   const rear=-.24*L;
   if(!compact||service){
     for(const sign of [-1,1]){
       tube([rear,free,sign*B*.36],[rear-.35,free+step*1.27,sign*B*.36],.059,steel);
       tube([rear-.35,free+step*1.27,sign*B*.36],[cx,top,0],.024,iron);
       for(const t of [-.3,-.08,.17,.33]){
         const a=[t*L,free+.042,sign*half(t)],end=[a[0],free*.535,sign*(half(t)+.12)];
         tube(a,end,.137,service?dark:col([cream,blue,cream],n),.132,5);
       }
     }
     box(rear-.35,free+step*1.27,0,.113,.1,B*.74,steel);
   }
   for(const sign of [-1,1])box(rear,free+.25,sign*.172*B,L*.147,.48,B*.23,sign===1?orange:steel);
 }
 // Lines go to the edge of this same quay, never across the channel.
 for(const t of [-.443,.41]){
   const z=-turn*(v-(-.53));
   tube([t*L,level(t)+.29,-turn*half(t)*.878],[t*L*1.168,at(...base.at(u+t*turn*L*1.168,-.53))+.123,z],large?.066:.029,0x998365,large?.066:.029,4);
 }

 stats.ships.push({kind:style,centre:base.at(u,v),length:L,beam:B,corners:[-.5,.5].flatMap(t=>[-1,1].map(s=>base.at(u+t*L,v+s*B/2)))});
}

// Interpret the mobile harbour cranes documented by APV and the operator.
// Separate wheeled base, rotating counterweight, tower, luffing boom,
// winches, diagonal bracing and a suspended hook.
function crane({b,frame,axes,compact,stats,at},q,u,v,a,h,tint){
 const {face,box,tube}=b,o=q.at(u,v),y=at(...o);
 frame(axes(o,q.at(u+1,v)));
 const hWheel=.85;
 box(0,y+1.93,0,14.2,1.58,6.42,iron);
 for(const side of [-1,1]){
   const z=side*3.1;
   box(0,y+2.6,z,14.31,.29,.45,tint);
   for(const i of [-5.62,-3.84,-2.06,2.06,3.84,5.62]){
     const tyre=[i,y+hWheel,z-side*.61],cap=[i,y+hWheel,z+side*.36];
     tube(tyre,cap,hWheel,dark,hWheel,compact?6:9);
     tube(cap,[i,y+hWheel,z+side*.44],.406,steel,.406,6);
   }
   for(const x of [-6.25,6.25]){
     box(x,y+1.84,z,1.16,.85,5.5,iron);
     box(x,y+.21,side*5.61,2.15,.42,2.17,0x776a57);
     tube([x,y+.39,side*5.61],[x,y+2.61,side*5.61],.43,tint);
   }
 }
 const dir=axes(o,q.at(u+Math.cos(a),v+Math.sin(a)));
 frame(dir);
 const h0=y+3.46,m=compact?8:13;
 tube([0,y+2.45,0],[0,h0,0],3.64,steel,3.57,m);
 tube([0,h0,0],[0,h0+1.16,0],3.94,tint,3.9,m);
 // Machinery house with vents and a heavy rear slab.
 box(-2.28,h0+2.81,0,12.86,3.9,8.35,tint);
 box(-8.04,h0+3.21,0,3.46,4.81,8.93,iron);
 box(-2.29,h0+4.81,0,13.01,.24,8.78,cream);
 for(const side of [-1,1]){
   for(let j=0;j<7;j++)box(-4.92+j*.37,h0+3.19,side*4.21,.19,1.78,.16,iron);
   box(-.41,h0+3.5,side*4.205,1.05,1.2,.14,glass);
   for(let x=-7.6;x<=3.9;x+=1.9)box(x,h0+5.33,side*4.18,.075,1.14,.075,white);
   box(-2.11,h0+5.86,side*4.18,11.88,.094,.088,white);
 }
 const top=h0+22.74;
 tube([-.43,h0+4,0],[-1.88,top,0],2.42,cream,1.37,9);
 for(let i=0;i<2;i++)box(-1.78,top-.48-i*5.69,0,5.84,.36,5.16,tint);
 box(.56,top-4.05,0,3.48,2.61,3.54,cream);
 box(1.59,top-3.85,0,2.47,1.83,3.69,glass);
 box(1.13,top-2.84,0,4,.34,4.03,white);
 box(-1.56,top+.24,0,1.87,.98,2.67,tint);
 tube([-1.6,top+.64,0],[-1.6,top+3.7,0],.073,iron);
 const half=compact?.177:.147,L=48.2,rise=L*Math.sin(h),reach=L*Math.cos(h);
 const pt=(t,r,s)=>{
   const k=1.36*Math.min(1,.51+4*t,.44+(1-t)*3.2);
   return [3.1+t*reach-r*k*Math.sin(h),h0+4.65+t*rise+r*k*Math.cos(h),s*k];
 };
 const corners=[[1,1],[-1,1],[-1,-1],[1,-1]],N=compact?8:13;
 for(let j=0;j<4;j++){
   const k=corners[j],l=corners[(j+1)%4];
   for(let i=0;i<N;i++){
     const a=i/N,d=(i+1)/N;
     tube(pt(a,...k),pt(d,...k),half,tint,half,4);
     tube(pt(a,...k),pt(d,...l),half*.55,tint,half*.55,3);
     if(!compact&&i%2===1)tube(pt(a,...k),pt(a,...l),.073,tint,.073,3);
   }
 }
 for(const s of [-1,1]){
   const g=[-1.6,top+.33,s*1.03],anchor=pt(.89,1,s);
   tube(g,anchor,.079,iron,.079,4);
   tube(pt(.42,-1,s),[3.54,h0+3.1,s*2.88],.235,iron,.28,5);
   tube([-6.1,h0+4.33,s*2.47],g,.113,iron,.113,4);
 }
 const end=pt(1,0,0),hook=[end[0],Math.max(y+16,end[1]-25),0];
 box(end[0],end[1],0,1.7,1.56,1.97,tint);
 for(const s of [-1,1])tube([end[0],end[1],s*.51],[hook[0],hook[1],s*.35],.067,dark,.067,4);
 box(hook[0],hook[1]-.41,0,1.11,1.22,1.11,dark);
 box(hook[0],hook[1]-.9,0,1.17,.399,1.19,gold);
 tube([hook[0],hook[1]-1.5,-1.7],[hook[0],hook[1]-1.5,1.7],.3,iron);
 stats.cranes.push({base:o,tip:dir.at(end[0],0),height:end[1]-y});
}
const tones=[0x677a82,0x426b86,0x456781,0xa5573d,0xaf6349,0x627f82,0xa29776,0x456b8a,0xd3cfc5];
function quaysideCargo({b,frame,stats,quayAxes:q,compact,axes,at}){
 const {box,face,tube}=b;
 const stack=(j,u,v,nu,nv,angle,height,palette=tones)=>{
   const base=q[j],o=base.at(u,v),f=axes(o,base.at(u+Math.cos(angle),v+Math.sin(angle)));
   frame(f);
   for(let i=0;i<nu;i++)for(let k=0;k<nv;k++){
     if((13*i+23*k+j)%17===9)continue;
     const x=(i-(nu-1)*.5)*12.42,z=(k-(nv-1)*.5)*2.71,parts=1+((i*3+k*7+j)%height);
     const y=at(...f.at(x,z));
     for(let r=0;r<parts;r++){
       const c=col(palette,(i+2)*(k+3)+r*7-j),floor=y+2.597*r;
       box(x,floor+1.264,z,12.16,2.587,2.44,c);
       for(const s of [-1,1]){
         const t=x+s*6.084;
         if(i===0&&s===-1||i===nu-1&&s===1){
           for(const d of [-.61,.61])box(t,floor+1.25,z+d,.122,2.52,.087,steel);
           box(t,floor+2.37,z,.091,.115,2.42,iron);
         }
         if(!compact&&(s===-1&&k===0||s===1&&k===nv-1)){
           const v=z+s*1.225;
           for(let a=-5.66;a<6;a+=.761){
             face(col([0x6a695d,0x455b67,0x4e5d60],r+k),[x+a,floor+.19,v],[x+a+.066,floor+.19,v],[x+a+.066,floor+2.39,v],[x+a,floor+2.39,v]);
           }
         }
       }
       stats.containers++;
     }
   }
 };
 const cold=[0x477ab0,0x5486b2,0x48759d,0x7d9bac];
 stack(0,198,-39,2,4,0,2,cold);stack(0,265,-48,3,7,0,2,cold);
 stack(0,286,-36,2,3,0,2,cold);stack(0,365,-43,2,7,0,2);
 stack(1,150,-82,6,6,.026,2,cold);stack(1,199,-63,3,4,0,1);
 stack(1,490,-53,3,5,0,2,cold);stack(1,489,-77,3,8,0,2,[0xbfc4c1,0x919896]);
 stack(1,548,-36,3,4,.46,1);
 // Parallel rows of cylindrical steel cargo. Keep a working lane clear
 // at the foot of the crane and between the two warehouses.
 function coils(j,x,z,n,m,a){
   const f=q[j],p=axes(f.at(x,z),f.at(x+Math.cos(a),z+Math.sin(a)));
   frame(p);
   for(let i=0;i<n;i++)for(let k=0;k<m;k++){
     const u=(i-(n-1)*.5)*3.5,v=(k-(m-1)*.5)*2.54;
     const h=at(...p.at(u,v)),y=h+1.04,c=col([0x6a6964,0x7c8587,0x976749,0x716660,0x615853],i+k*k);
     if(compact){box(u,y-.06,v,2.55,1.85,1.91,c);}
     else{
       tube([u-1.22,y,v],[u+1.22,y,v],1.031,c,1.031,7);
       for(const s of [-1,1])tube([u+s*1.221,y,v],[u+s*1.246,y,v],.511,dark,.511,6);
     }
     stats.coils++;
   }
 }
 coils(0,123,-46,17,5,0);coils(0,327,-47,8,5,0);
 for(let i=0;i<12;i++)coils(2,212+i*17,-49,3,12,0);
 coils(1,241,-58,7,8,0);
 const masts=[
   [0,76,-40],[0,233,-57],[0,456,-31],
   [1,97,-40],[1,244,-46],[1,454,-46],[1,575,-20],
   [2,51,-30],[2,202,-35],[2,427,-47],[2,553,-32],
   [3,0,-12],[3,86,-23],[4,32,-21],[4,142,-22]
 ];
 for(const [j,u,v]of masts){
   const f=q[j],pos=f.at(u,v),h=at(...pos),y=h+(j<3?24.5:9.51);
   frame(f);tube([u,h-.35,v],[u,y,v],j<3?.45:.205,steel,j<3?.19:.084,6);
   box(u,y,v,j<3?4.6:1.75,.23,.49,iron);
   const count=j<3?5:2;
   for(let i=0;i<count;i++){
     const x=u+(i-(count-1)*.5)*.81;
     box(x,y+.42,v,.678,.75,.48,iron);
     face(cream,[x-.31,y+.13,v+.29],[x+.31,y+.13,v+.29],[x+.31,y+.69,v+.24],[x-.31,y+.69,v+.24]);
   }
   stats.lamps.push([...pos,y+.33]);
 }
}

export function harbourFleet(options){
 const {quayAxes:q,stats,finish}=options;
 stats.ships=[];stats.cranes=[];stats.containers=0;stats.coils=0;
 const draw=(j,...args)=>vessel(options,q[j],...args);
 draw(0,359,17.4,184,30,7.36,'cargo',0);
 draw(0,86,8.35,81,12.7,3.8,'cargo',1);
 draw(1,317,17.12,192,29,6.51,'cargo',2);
 draw(1,115,14.22,170,24.8,5.86,'cargo',3);
 draw(2,286,9.34,96,15.2,4.2,'cargo',4);
 finish('Dársena 1 · barcos de carga',null);
 draw(3,25,2.38,11.3,3.17,1.02,'fishing',0);
 draw(3,44,2.68,13.43,3.9,1.12,'fishing',1);
 draw(3,62,2.47,12.3,3.76,1.16,'fishing',3);
 draw(3,117,2.98,15.1,4.45,1.32,'fishing',4);
 draw(4,22,3.98,18.3,6.11,2.06,'tug',0);
 draw(4,56,4.78,23.3,7.03,2.21,'tug',3);
 draw(4,101,2.59,12.2,3.88,1.19,'fishing',5);
 draw(4,124,3.8,19.1,5.91,1.56,'fishing',6);
 finish('Pesquero y varadero · flotilla',null);
 crane(options,q[0],416,-10,1.31,1.071,gold);
 crane(options,q[1],25,-12,1.4,.986,0xd2a238);
 crane(options,q[1],332,-12,1.24,1.14,0xd79838);
 crane(options,q[1],382,-13,1.89,1.072,0xe5b537);
 crane(options,q[2],164,-11,1.67,.88,0xe2ad31);
 finish('Grúas móviles · primera dársena',null);
 quaysideCargo(options);
 finish('Bobinas, mercancía y torres de luz','concrete');
}
