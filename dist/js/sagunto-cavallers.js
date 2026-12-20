// Even side opposite the window wall, in west-to-east order. The old
// municipal catalogue (p.119), street panoramas and the exterior photographs
// shown in docs/edificios/calles establish the composition. Finishes and the
// projection of the ironwork are interpretations, not a measured survey.
import {elevation} from './street-elevation.js';

const houses=new Map([
 ['cat-3459238YJ3935N_part1-0',{number:16,atlas:[8,7],territory:[0,1,2,3,4,5,6,7]}],
 ['cat-3459235YJ3935G_part1-0',{number:14,atlas:[13,12],territory:[4,5]}],
 ['cat-3459234YJ3935G_part4-0',{number:12,atlas:[0,11,10],territory:[16,0,1,2]}]
]);
// Two projecting cadastral parts at first-floor level are balconies, open
// underneath. Drawing them as independent houses would seal the four bays.
export const cavallersOverhangs=new Set(['cat-3459238YJ3935N_part2-0','cat-3459238YJ3935N_part3-0']);

export function cavallersFront(id,edge,frame='atlas'){
 const house=houses.get(id);
 if(!house)return null;
 const chain=house[frame];
 const rank=chain.indexOf(edge,frame==='atlas'?1:0);
 if(rank<0||frame==='territory'&&rank===chain.length-1)return null;
 return {number:house.number,chain,owner:rank===(frame==='atlas'?1:0)};
}

const cream='#ece6d8',stone='#bbb4a1',iron='#363330',dark='#292827',wood='#82543c';
function openings(d){
 const {panel,block,quad,edge}=d;
 function upright(x,y,t,v,c,b=.028){
   panel(x-b/2,x+b/2,y,t,v,c);
   quad([x,y,v-.028],[x,y,v+.004],[x,t,v+.004],[x,t,v-.028],c);
 }
 function trim(u,w,l,t,shade,depth=.194){
   const a=u-w/2,b=u+w/2;
   panel(a,b,l,t,.044,'#3b342e');
   for(const s of [-1,1]){
     const x=u+s*w*.5;
     block(x-.073,x+.073,l-.01,t+.01,.041,depth,shade,shade,'#867562');
   }
   block(a-.083,b+.083,t,t+.127,.039,depth+.019,shade);
   block(a-.104,b+.104,l-.074,l,.03,depth+.038,stone,cream);
 }
 function pane(u,w,l,t,seed,bars=0,blind=0,shade=wood){
   const a=u-w/2,b=u+w/2;
   const tint=['#58483b','#475354','#6a6050','#554a3b'][seed%4];
   panel(a,b,l,t,.056,tint,seed*43%997);
   for(const x of [a+.042,u,b-.042])upright(x,l,t,.097,shade,.068);
   for(const y of [l+.035,t-.034,t-(t-l)*.29])block(a,b,y-.032,y+.032,.068,.11,shade);
   if(blind>0){
     const y=t-blind*(t-l);
     const cloth=shade===cream?'#d8d1c5':'#aa795b';
     block(a,b,y,t,.112,.129,cloth);
     for(let v=t-.058;v>y;v-=.076)panel(a,b,v,v+.009,.135,shade===cream?'#a2988b':'#71513d');
     block(a,b,y,y+.042,.113,.148,shade);
   }
   if(bars){
     const bottom=bars===2?l-.021:l+.02,top=bars===2?t-.012:l+.53;
     for(let i=0;i<9;i++)upright(a+(b-a)*(.05+.9*i/8),bottom,top,.192,iron,.019);
     for(const y of [bottom+.041,top-.038,bottom+(top-bottom)*.43])block(a,b,y-.014,y+.017,.154,.206,iron);
   }
 }
 function port(u,w,l,t,c,split=false){
   const a=u-w/2,b=u+w/2;
   panel(a,b,l,t,.062,c);
   if(split){
     for(const sign of [-1,1]){
       for(let j=0;j<3;j++){
         const v=(t-l)/3,y=l+j*v;
         const x=u+w*.25*sign;
         block(x-w*.201,x+w*.201,y+.088,y+v-.066,.066,.094,'#6d4532');
         block(x-w*.166,x+w*.166,y+.138,y+v-.119,.099,.12,'#8e6245');
       }
     }
   }else{
     const n=Math.max(9,Math.ceil(w/.083));
     for(let j=1;j<n;j++)panel(a+j*w/n-.005,a+j*w/n+.005,l,t,.071,'#6b4c37');
   }
   upright(u,l,t,.124,'#63402d',.026);
   for(const x of [u-.06,u+.06])upright(x,l+.83,l+1.12,.162,'#ae915c',.037);
 }
 function scroll(x,y,v){
   // A wrought S bracket in a vertical plane perpendicular to the wall.
   const g=t=>[x,y-.674+.484*t,.176+(v-.258)*t*t*(3-2*t)];
   for(let j=0;j<12;j++)edge(...g(j/12),...g((j+1)/12),.048,iron);
   for(const [base,dir]of [[1,1],[0,-1]]){
     const [,a,b]=g(base);
     const p=j=>{
       const s=j*.41,r=.092*(1-j/24);
       return [x,a+Math.sin(s)*r*dir,b+dir*(Math.cos(s)*r-.092)];
     };
     for(let j=0;j<17;j++)edge(...p(j),...p(j+1),.034,iron);
   }
   block(x-.036,x+.036,y-.71,y-.636,.068,.181,iron);
   block(x-.032,x+.032,y-.195,y-.109,v-.131,v-.059,iron);
 }
 function rail(u,w,y,v,ornament=false){
   const a=u-w/2,b=u+w/2,h=y+.935;
   block(a,b,y-.143,y,.046,v,ornament?iron:stone,'#c6c1af','#a79984');
   block(a,b,y-.082,y-.033,v,v+.016,ornament?dark:cream);
   for(const t of [y+.031,h]){
     block(a,b,t,t+.039,v-.052,v+.022,iron);
     for(const s of [a,b])block(s-.022,s+.022,t,t+.039,.063,v,iron);
   }
   const n=Math.ceil(w/.153);
   for(let i=0;i<=n;i++)upright(a+w*i/n,y,h,v,iron,i===0||i===n?.036:.021);
   for(const s of [a,b]){
     for(let i=1;i<4;i++)upright(s,y,h,.077+(v-.077)*i/4,iron,.021);
     if(ornament)block(s-.043,s+.043,h+.031,h+.119,v-.054,v+.022,iron);
   }
   if(ornament){
     for(const x of [a+.127,u,b-.127]){
       scroll(x,y,v);
       for(const y0 of [y+.51,y+.68]){
         const curve=k=>[x+.092*Math.cos(k*.57),y0+.081*Math.sin(k*.57),v+.017];
         for(let k=0;k<11;k++)edge(...curve(k),...curve(k+1),.019,dark);
       }
     }
   }
 }
 return {trim,pane,port,rail,upright};
}

function gallery(d,l,r,sill,height){
 const {panel,block,quad,edge}=d;
 const step=(r-l)/14.97;
 for(let i=0;i<14;i++){
   const u=l+step*(i+.5+(i<3?0:i<11?.485:.97)),a=.389*step,b=a+.124;
   const spring=sill+height-a;
   for(const s of [-1,1]){
     const x=u+s*(a+.06);
     block(x-.061,x+.061,spring-.064,spring+.073,.049,.156,cream);
   }
   panel(u-a,u+a,sill,spring,.077,i%3===0?'#545356':'#58514c',i*61+5);
   const p=(j,r,v)=>[u+r*Math.cos(Math.PI*j/12),spring+r*Math.sin(Math.PI*j/12),v];
   for(let j=0;j<12;j++){
     quad(p(j,a,.18),p(j,b,.18),p(j+1,b,.18),p(j+1,a,.18),cream);
     quad(p(j,a,.18),p(j+1,a,.18),p(j+1,a,.068),p(j,a,.068),stone);
     // A glazed semicircle with a wooden frame behind the stone arch.
     const y=i%3===1?'#505555':'#504f48';
     const x=p(j,a,.077),z=p(j+1,a,.077);
     quad([x[0],spring-.008,.077],x,z,[z[0],spring-.008,.077],y,i*61+5);
     edge(...p(j,a-.034,.098),...p(j+1,a-.034,.098),.054,wood);
   }
   for(const k of [-1,0,1])panel(u+k*(a-.04)-.028,u+k*(a-.04)+.028,sill,spring,.112,wood);
   for(const k of [-1,1])edge(u,spring,.092,u+k*a*.69,spring+a*.69,.092,.032,wood);
   for(const v of [spring,sill+.436,sill+.538])block(u-a,u+a,v-.021,v+.024,.079,v===spring?.141:.173,v===spring?wood:iron);
 }
}
function gate(d,u,low,high){
 const {panel,block,quad,edge}=d;
 const h=high-low,w=Math.min(h*.305,1.34),wide=w*1.704;
 const base=low+h*.715,top=high-.17;
 panel(u-wide,u+wide,low-.262,high,.067,'#9b8876');
 panel(u-w,u+w,low-.068,base,.094,'#603e2a');
 const palette=['#93816f','#95806c','#8c7360','#a88f76','#a38b70','#897769'];
 for(const side of [-1,1]){
   const x=u+side*(wide+w)/2,z=(wide-w)/2;
   for(let j=0;j<6;j++){
     const t=low-.08+j*(base-low+.08)/6;
     block(x-z,x+z,t,t+(base-low+.08)/6-.018,.07,.159,palette[(j+(side>0?2:4))%6]);
   }
   const a=u+side*w;
   block(a-.081,a+.081,low,base,.071,.194,stone);
   block(a-.124,a+.124,low,low+.377,.083,.231,'#b1a28e');
   for(let j=0;j<5;j++){
     const r=j<2?.11:.13+(j-2)*.08;
     const c=a-side*r;
     block(c-.11,c+.11,base+j*.063-.119,base+j*.063+.008,.075,.233,'#a39279');
   }
 }
 // The wedges fan out from a nearly flat soffit.
 const arc=(j,outer,v)=>{
   const a=Math.PI*j/11;
   return [u+(outer?wide:w)*Math.cos(a),base+(outer?top-base:h*.11)*Math.sin(a),v];
 };
 for(let i=0;i<11;i++){
   const a=arc(i,false,.187),b=arc(i+.97,false,.187);
   quad(a,arc(i,true,.187),arc(i+.97,true,.187),b,palette[(i+2)%6]);
   quad([a[0],base-.02,.094],arc(i,false,.094),arc(i+1,false,.094),[arc(i+1,false,.094)[0],base-.02,.094],'#603e2a');
   quad(arc(i,false,.094),a,b,arc(i+.97,false,.094),'#655040');
 }
 panel(u-.019,u+.019,low,base+h*.108,.123,dark);
 panel(u+.014,u+w-.045,low+h*.63,low+h*.639,.123,dark);
 for(let j=0;j<11;j++)for(let i=0;i<12;i++){
   const px=u+w*((i+.5)/6-1),y=low+.154+.0678*h*j;
   if(y>base-.22&&Math.abs(u-px)>w*.71)continue;
   if(i>0&&i!==5&&i!==6&&i!==11&&j%3===1)continue;
   panel(px-.031,px+.031,y-.031,y+.031,.144,dark);
   panel(px-.027,px+.027,y+.01,y+.027,.15,'#806856');
 }
 const ring=i=>[u+w*.529+.109*Math.cos(i*.449),low+h*.43+.109*Math.sin(i*.449),.175];
 for(let i=0;i<14;i++)edge(...ring(i),...ring(i+1),.027,iron);
 // Read the stone escutcheon as a shallow relief. The heraldic charges
 // are not resolved in a street view and are not invented here.
 for(const [w0,h0,v,c] of [[.243,.334,.222,'#876849'],[.188,.286,.24,'#c0a37c'],[.147,.193,.264,'#a88861']])
   block(u-w0,u+w0,top-.153-h0,top-.153+h0,.165,v,c);
 block(u-.278,u+.278,top+.128,top+.21,.16,.253,'#b39572');
 block(u+w+.26,u+w+.664,low+1.53,low+1.919,.164,.215,'#b69c79');
}

function pallares(d,y,top){
 const {length:w,panel,block,pipe,edge}=d,{rail,pane,trim}=openings(d);
 const h=top-y,first=y+h*.364,sill=y+h*.754;
 const centre=w*.501,left=w*.179,right=w*.822;
 const skirt=y+1.014;
 const stoneBase='#a89d90';
 block(0,w,y-1.6,skirt,.009,.039,stoneBase);
 block(0,w,skirt,first,.009,.032,'#d7cdbf');
 for(let i=0,v=skirt;v<first-.15;v+=.467,i++){
   panel(0,w,v,v+.009,.035,'#b3a493');
   for(let x=(i%2?.588:1.174);x<w;x+=1.174)panel(x,x+.009,v,v+.468,.036,'#c1b6a5');
 }
 panel(0,w,first,top,.037,'#d6a757');
 for(const x of [.013,.323,.674,.986]){
   block(w*x-.24,w*x+.24,first,top,.038,.115,cream);
 }
 for(const v of [first-.15,sill-.153,top-.24]){
   block(0,w,v,v+.184,.042,.212,'#dfd2b9',cream,stone);
   block(0,w,v+.118,v+.212,.068,.254,cream);
 }
 gate(d,centre,d.base(centre)+.147,first-.134);
 for(const [j,x]of [left,centre-3.57,centre+3.57,right].entries()){
   const bottom=d.base(x)+.27,t=first-.873,b=1.36;
   trim(x,b,bottom,t,'#cfc4b0',.117);
   pane(x,b,bottom,t,3+j*11,2);
 }
 const lintel=first+(sill-first)*.67;
 for(const [j,x]of [left,centre,right].entries()){
   const width=j===1?2.16:1.97;
   trim(x,width,first+.145,lintel,cream);
   pane(x,width,first+.146,lintel,24+j*7,0,.074);
   rail(x,j===1?3.77:3.34,first+.109,j===1?.781:.628,true);
   const p=lintel+.417;
   block(x-1.326,x+1.326,lintel+.032,p,.063,.193,cream);
   block(x-1.48,x+1.48,p,p+.139,.07,.252,'#eee5d3');
   for(const s of [-1,1]){
     for(const [offset,v,c]of [[0,.22,'#bbad93'],[.084,.247,cream]])
       edge(x,p+.824+offset,v,x+1.51*s,p+offset+.068,v,.128,c);
     block(x+1.19*s-.081,x+1.19*s+.081,lintel-.165,p+.081,.163,.264,cream);
   }
 }
 for(const off of [-2,-1,0,1])edge(centre+off*.18,first+.317,.764,centre+off*.473,first+3.93,.781,.042,iron);
 gallery(d,.515,w-.515,sill+.11,top-sill-.603);
 for(const u of [.292,w-.292])pipe(u,d.base(u)-.1,top,'#9b9686');
 return {doors:1,bars:4,balconies:3,arches:14};
}
function house(d,y,top,number){
 const {length:w,panel,block,pipe}=d,{rail,pane,trim,port}=openings(d);
 const gold=number===16,h=top-y;
 const first=gold?y+h*.385:y+h*.257;
 const plaster=gold?'#dca548':'#e0dbcc';
 panel(0,w,y-.95,top,.038,plaster);
 const plinth=y+(gold?.651:.976);
 block(0,w,y-1.12,plinth,.009,.043,gold?'#b0a494':'#9a735b');
 if(!gold){
   for(let j=0;j<14;j++){
     const v=plinth-.098*(j+1);
     for(let i=-1;i<w/.389+1;i++){
       const x=i*.389+(j%2?.194:0);
       panel(x+.008,x+.378,v,v+.087,.054,['#c8af97','#c3a382','#d0b59b','#b89573'][Math.abs(3*j+7*i)%4]);
     }
   }
 }
 block(0,w,plinth,plinth+.046,.014,.078,stone);
 block(0,w,first-.239,first-.09,.045,.244,cream,cream,stone);
 const n=gold?4:2;
 for(let j=0;j<n;j++){
   const u=w*(gold?[.125,.365,.625,.867][j]:[.276,.761][j]),door=gold?j===1:j===0;
   const low=d.base(u)+(door?.127:gold?j?.516:.184:.213);
   const width=door?(gold?1.77:1.08):gold?1.157:1.214;
   const lintel=first-(gold?.607:.369);
   const bevel=gold?.201:.15;
   trim(u,width,low,lintel,plaster,bevel);
   if(gold)block(u-width*.5-.274,u+width*.5+.274,lintel,lintel+.239,.108,.237,'#c6af8a');
   if(door){
     port(u,width,low,lintel,gold?'#a16b46':'#684836',!gold);
     block(u-width*.5-.075,u+width*.5+.075,low-.159,low,.039,.249,cream);
     const x=u+width*.5+.315;
     block(x-.113,x+.113,low+.989,low+1.312,.041,.14,iron);
     panel(x-.08,x+.08,low+1.04,low+1.207,.15,'#beb6a8');
     panel(x-.055,x+.055,low+1.226,low+1.25,.15,'#dfd7c5');
   }else pane(u,width,low,lintel,12+j,2,0);
   if(gold){
     const t=y+h*.688;
     trim(u,1.26,first+.16,t,plaster);
     pane(u,1.26,first+.165,t,82+j,0,[.28,.93,.56,.82][j]);
     rail(u,2.079,first+.155,.526);
     trim(u,1.12,y+h*.808,y+h*.93,plaster,.132);
     pane(u,1.12,y+h*.808,y+h*.93,65+j,0,.981);
     block(u-.83,u+.83,t,t+.149,.063,.226,'#c9b797');
   }else{
     for(let f=0;f<3;f++){
       const v=first+f*((top-first)/3),t=v+(top-first)/3-.672;
       const start=v+.397;
       trim(u,1.786,start,t,'#ebe5d7',.18);
       pane(u,1.786,start,t,j*11+f,1,[.183,.756,.397,.05,.956,.417][2*f+j],cream);
     }
   }
 }
 const cornice=gold?.28:.187;
 block(0,w,top-.24,top,.013,cornice,plaster);
 block(0,w,top-.09,top+.011,.06,cornice+.076,cream);
 pipe(gold?w-.126:.195,y-.066,top,gold?'#676461':'#d6d3c6');
 if(!gold)for(let k=0;k<3;k++)block(0,w,first-.317-.046*k,first-.299-.046*k,.17,.206,'#534f45');
 return {doors:1,bars:n-1,balconies:gold?4:0,arches:0};
}

export function emitCavallers(front,ring,groundAt,roofAt,emit){
 if(!front.owner)return;
 const d=elevation(front.chain.map(i=>ring[i]),groundAt,roofAt,emit);
 const y=d.base(d.length/2),top=Math.min(...d.path.map(p=>p.h));
 if(d.length<5||top-y<6)return null;
 const stats=front.number===12?pallares(d,y,top):house(d,y,top,front.number);
 return {...stats,number:front.number,faces:d.faces};
}
