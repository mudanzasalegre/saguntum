// Three ordinary street fronts matched to ICV portals and cadastral parts.
// References: PEPCHAS Tome I pp. 5, 6, 19, and Catastro images dated 2014-06-30.
// Approximate elevational proportions only: solid walls and roofs are unchanged.
const fronts={
 'cat-3259504YJ3935G_part2-0':{atlas:1,territory:1,face:-1,min:3.85,max:4.7,key:'bs13'},
 'cat-3259503YJ3935G_part4-0':{atlas:1,territory:14,face:-1,min:7.3,max:8.6,key:'bs15'},
 'cat-3259517YJ3935G_part2-0':{atlas:2,territory:4,face:1,min:3.6,max:4.5,key:'nm12'},
};

export function sector21Front(id,edge,viewer='atlas'){
 const row=fronts[id];
 return row?.[viewer]===edge?row:null;
}

export function emitSector21Front({front,a,b,sign,roofAt,groundAt,emit}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||length<front.min||length>front.max)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 if(nx*front.face<.85)return 0;
 // Facing west: north is left. Facing east: south is left.
 const start=(a.z-b.z)*front.face>0?a:b,end=start===a?b:a;
 const at=(u,level,d)=>{
  const x=start.x+(end.x-start.x)*u,z=start.z+(end.z-start.z)*u;
  const g=groundAt(x,z),r=roofAt(x,z);
  return [x+nx*d,g+(r-g)*level,z+nz*d];
 };
 if(![0,.25,.5,.75,1].every(u=>{
  const lo=at(u,0,0)[1],hi=at(u,1,0)[1];
  return Number.isFinite(lo+hi)&&hi-lo>4.5;
 }))return 0;
 let count=0;
 const poly=(ps,c)=>{emit(ps,c);count++;};
 const rect=(l,r,b,t,c,d=.03)=>{
  if(l<0||r>1||r<=l||t<=b)return;
  poly([at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d)],c);
 };
 const shutter=(l,r,b,t,c,d=.055)=>{
  rect(l,r,b,t,'#c7ab82',d);
  rect(l+.013,r-.013,b+.009,t-.01,c,d+.006);
  for(let i=1;i<18;i++)rect(l+.016,r-.016,b+(t-b)*i/18,b+(t-b)*i/18+.0016,'#95846e',d+.009);
 };
 const opening=(l,r,b,t,{frame='#c8c0ab',glass='#483c31',bars=0,kind='window'}={})=>{
  rect(l-.016,r+.016,b-.009,t+.009,frame,.062);
  rect(l,r,b,t,glass,.074);
  for(let i=1;i<=bars;i++){
   const u=l+(r-l)*i/(bars+1);
   rect(u-.003,u+.003,b,t,kind==='door'?'#6e5945':'#3e3b32',.087);
  }
  if(kind==='window')rect(l-.013,r+.013,b-.01,b,'#958576',.102);
 };
 const balcony=(l,r,b,span)=>{
  poly([at(l,b,.036),at(r,b,.036),at(r,b,span),at(l,b,span)],'#9b7a56');
  rect(l,r,b-.022,b,'#a4764c',span);
  poly([at(l,b-.022,.033),at(l,b-.022,span),at(l,b,span),at(l,b,.033)],'#8b6949');
  poly([at(r,b-.022,.033),at(r,b,.033),at(r,b,span),at(r,b-.022,span)],'#8b6949');
  const rail='#524a3b';
  rect(l,r,b+.092,b+.098,rail,span+.007);
  rect(l,r,b+.014,b+.019,rail,span+.007);
  for(let i=0;i<18;i++){
   const u=l+.007+(r-l-.014)*i/17;
   rect(u-.002,u+.002,b+.017,b+.094,rail,span+.008);
  }
 };

 if(front.key==='bs13'){
  rect(.002,.998,-.018,.993,'#dcd6c4');
  rect(.004,.996,-.016,.082,'#a86042',.035);
  opening(.54,.948,.014,.278,{frame:'#ad9b83',glass:'#615044',bars:8,kind:'door'});
  opening(.105,.392,.094,.253,{frame:'#ab9e85',glass:'#504437',bars:6});
  opening(.68,.918,.398,.656,{frame:'#a59681',glass:'#51473d'});
  balcony(.652,.943,.389,.15);
  opening(.692,.914,.752,.918,{frame:'#b2a692',glass:'#473e35',bars:4});
  rect(.01,.99,.293,.304,'#9b8a73',.06);
 }else if(front.key==='bs15'){
  rect(.002,.998,-.013,.994,'#ac6b45');
  rect(.002,.998,-.009,.12,'#ba9e7a',.038);
  shutter(.067,.404,.013,.254,'#83775d');
  shutter(.598,.946,.013,.254,'#8e8067');
  opening(.451,.542,.012,.274,{frame:'#dbc2a0',glass:'#3b3931',bars:6,kind:'door'});
  rect(.02,.98,.300,.615,'#987454',.038);
  for(const [l,r] of [[.102,.291],[.411,.574],[.697,.885]])shutter(l,r,.366,.577,'#b59f7b');
  balcony(.025,.975,.342,.54);
  rect(.04,.96,.714,.938,'#c18259',.04);
  for(const [l,r] of [[.121,.295],[.39,.562],[.658,.846]])shutter(l,r,.738,.887,'#aa8a6c');
  balcony(.044,.956,.717,.42);
  rect(.035,.968,.933,.969,'#a06c4e',.093);
 }else{
  rect(.004,.996,-.014,.99,'#d4c9ac');
  rect(.006,.994,-.012,.108,'#8f8b81',.038);
  opening(.638,.934,.017,.284,{frame:'#9b8f79',glass:'#444942',bars:5,kind:'door'});
  opening(.174,.503,.103,.257,{frame:'#9c8b70',glass:'#4d4941',bars:7});
  shutter(.561,.783,.448,.552,'#bdad93');
  opening(.565,.735,.81,.929,{frame:'#a4957c',glass:'#514c42'});
 }
 return count;
}
