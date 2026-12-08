// Historic street-level references checked against current ICV portals and
// cadastral parts. Do not copy image pixels or infer contemporary roof heights.
const fronts={
 'cat-3457706YJ3935E_part1-0':{atlas:3,territory:2,north:true,min:7.7,max:8.9,key:1},
 'cat-3457705YJ3935E_part3-0':{atlas:2,territory:8,north:true,min:6.9,max:7.8,key:3},
 'cat-3457704YJ3935E_part3-0':{atlas:2,territory:1,north:true,min:3.2,max:3.9,key:5},
 'cat-3457911YJ3935G_part1-0':{atlas:0,territory:5,north:false,min:4.6,max:5.4,key:4},
};
// The adjoining parcel's second view registers only the east return of no. 2.
const escola2='cat-3457910YJ3935E_part2-0';
const returnAtlas={key:'2e',min:7.45,max:8.2,span:[0,1],minHeight:4.5};
const returnSim={
 1:{key:'2e',min:3.00,max:3.38,span:[0,.4069]},
 2:{key:'2e',min:1.27,max:1.60,span:[.4069,.5900]},
 3:{key:'2e',min:3.00,max:3.41,span:[.5900,1]}
};

export function escolaFront(id,edge,viewer='atlas'){
 if(id===escola2)return viewer==='atlas'?(edge===5?returnAtlas:null):(viewer==='territory'?returnSim[edge]??null:null);
 const f=fronts[id];
 return f?.[viewer]===edge?f:null;
}

function emitEscola2Return({front,a,b,sign,roofAt,groundAt,emit},l){
 const nx=(b.z-a.z)*sign/l,nz=-(b.x-a.x)*sign/l;
 if(nx<.94||![a.x,a.z,b.x,b.z].every(Number.isFinite))return 0;
 // Facing east: from south (left in the photograph) to north.
 const [left,right]=a.z>b.z?[a,b]:[b,a], [lo,hi]=front.span;
 const g=[left,right].map(p=>groundAt(p.x,p.z));
 const r=[left,right].map(p=>roofAt(p.x,p.z));
 if(g.some((y,i)=>!Number.isFinite(y+r[i])||r[i]-y<(front.minHeight??5)||r[i]-y>13))return 0;
 const point=(u,v,d)=>{
  const t=(u-lo)/(hi-lo), k=1-t;
  return [left.x*k+right.x*t+nx*d,(g[0]*k+g[1]*t)*(1-v)+(r[0]*k+r[1]*t)*v,left.z*k+right.z*t+nz*d];
 };
 let n=0;
 const rect=(a,b,y,z,tint,d=.035)=>{
  const x=Math.max(lo+.0002,a),u=Math.min(hi-.0002,b);
  if(u>x&&z>y){
   emit([point(x,y,d),point(u,y,d),point(u,z,d),point(x,z,d)],tint);
   n++;
  }
 };
 const barred=(x,u,y,z,shade)=>{
  rect(x-.011,u+.011,y-.009,z+.009,'#b09977',.065);
  rect(x,u,y,z,shade,.078);
  for(let i=1;i<9;i++){
   const k=x+(u-x)*i/9;
   rect(k-.0018,k+.0018,y,z,'#584838',.105);
  }
  rect(x,u,y+.011,y+.016,'#584838',.109);
  rect(x,u,z-.014,z-.009,'#584838',.109);
 };
 rect(.001,.999,-.015,.993,'#cba582');
 rect(.003,.997,-.013,.127,'#a69b83',.045);
 rect(.01,.99,.97,.986,'#bb9872',.066);
 for(const [x,u,y,z] of [[.120,.254,.782,.929],[.376,.511,.805,.945],[.741,.888,.697,.897]]){
  rect(x-.009,u+.009,y-.008,z+.008,'#b59672',.060);
  rect(x,u,y,z,'#8e775d',.071);
  rect(x-.005,u+.005,y-.011,y-.006,'#ad8d68',.089);
 }
 barred(.115,.29,.31,.581,'#73614a');
 barred(.382,.555,.306,.598,'#74634c');
 barred(.143,.267,.047,.125,'#645846');
 barred(.410,.556,.045,.128,'#645846');
 rect(.704,.931,.014,.423,'#a08a6e',.058);
 rect(.724,.911,.024,.401,'#9b8261',.077);
 rect(.725,.909,.364,.401,'#584c3f',.085);
 for(let i=1;i<13;i++){
  const u=.724+.187*i/13;
  rect(u-.0018,u+.0018,.024,.362,'#5e4d3a',.087);
 }
 return n;
}

export function emitEscolaFront({front,a,b,sign,roofAt,groundAt,emit}){
 const l=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||l<front.min||l>front.max||Math.abs(sign)!==1)return 0;
 if(front.key==='2e')return emitEscola2Return({front,a,b,sign,roofAt,groundAt,emit},l);
 const nx=(b.z-a.z)*sign/l,nz=-(b.x-a.x)*sign/l;
 if(nz*(front.north?-1:1)<.9)return 0;
 const [left,right]=((a.x>b.x)===front.north)?[a,b]:[b,a];
 const ground=[left,right].map(p=>groundAt(p.x,p.z));
 const roof=[left,right].map(p=>roofAt(p.x,p.z));
 if(ground.some((g,i)=>!Number.isFinite(g+roof[i])||roof[i]-g<3.7||roof[i]-g>14))return 0;
 const p=(u,v,d)=>{
  const g=ground[0]+(ground[1]-ground[0])*u,r=roof[0]+(roof[1]-roof[0])*u;
  return [left.x+(right.x-left.x)*u+nx*d,g+(r-g)*v,left.z+(right.z-left.z)*u+nz*d];
 };
 let n=0;
 const draw=(pts,c)=>{emit(pts,c);n++};
 const rect=(l,r,b,t,c,d=.039)=>{
  if(l<0||r>1||r<=l||t<=b)return;
  draw([p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d)],c);
 };
 const arch=(u,w,b,s,t,c,d)=>{
  const points=[[-1,b],[1,b],[1,s],[.79,s+(t-s)*.48],[.42,s+(t-s)*.85],[0,t],[-.42,s+(t-s)*.85],[-.79,s+(t-s)*.48],[-1,s]];
  draw(points.map(([x,v])=>p(u+w*x,v,d)),c);
 };
 const slats=(l,r,b,t,c,metal=false)=>{
  rect(l-.012,r+.012,b,t+.011,metal?'#9c8b73':'#8c6b48',.066);
  rect(l,r,b,t,c,.074);
  for(let i=1;i<12;i++){
   const x=l+(r-l)*i/12;
   rect(x-.002,x+.002,b,t,metal?'#c3ab8a':'#6d512f',.080);
  }
  rect(l,r,t-.034,t-.020,metal?'#625d51':'#765531',.084);
 };
 const window=(l,r,b,t,{shutter=false,grille=false,count=6,frame='#ad8f71'}={})=>{
  rect(l-.014,r+.014,b-.011,t+.012,frame,.062);
  rect(l,r,b,t,shutter?'#a88e6c':'#49463c',.074);
  if(shutter)for(let i=1;i<11;i++){
   const y=b+(t-b)*i/11;
   rect(l,r,y,y+.0025,'#83725f',.081);
  }
  if(grille){
   for(let i=1;i<=count;i++){
    const u=l+(r-l)*i/(count+1);
    rect(u-.003,u+.003,b,t,'#40352a',.109);
   }
   rect(l,r,b+.035*(t-b),b+.063*(t-b),'#40352a',.113);
   rect(l,r,t-.013,t-.008,'#40352a',.112);
  }
  rect(l-.026,r+.026,b-.015,b,'#98836a',.108);
 };
 const rail=(l,r,b,t,d=.21)=>{
  draw([p(l,b-.019,.039),p(r,b-.019,.039),p(r,b-.019,d),p(l,b-.019,d)],'#88725c');
  for(const u of [l,r])draw([p(u,b,.038),p(u,b,d),p(u,t,d),p(u,t,.038)],'#5d4938');
  for(let i=0;i<11;i++){
   const x=l+(r-l)*i/10;
   rect(x-.0026,x+.0026,b,t,'#48403a',d+.004);
  }
  rect(l,r,t-.007,t,'#55483b',d+.006);
  rect(l,r,b,b+.008,'#55483b',d+.006);
 };
 const barArch=(u,w,b,s,t,frame,fill)=>{
  arch(u,w+.029,b,s+.006,t+.015,frame,.060);
  arch(u,w,b,s,t,fill,.082);
  const crown=[[0,1],[.42,.85],[.79,.48],[1,0]];
  for(let i=-6;i<=6;i++){
   const x=u+w*i/6.5,k=Math.abs(i/6.5)+.003/w;
   const j=crown.findIndex(([q])=>q>=k);
   const [q0,v0]=crown[j-1],[q1,v1]=crown[j];
   const top=s+(t-s)*(v0+(v1-v0)*(k-q0)/(q1-q0))-.004;
   rect(x-.003,x+.003,b,top,'#503b2a',.098);
  }
 };
 const base=(wall,socle,h)=>{
  rect(.001,.999,-.015,.996,wall);
  rect(.001,.999,-.014,h,socle,.049);
 };
 if(front.key===1){
  base('#c37d53','#827361',.17);
  slats(.042,.475,.008,.485,'#93673c');
  slats(.542,.727,.012,.467,'#695341');
  window(.798,.926,.194,.462,{grille:true});
  window(.191,.344,.669,.905,{grille:true});
  window(.518,.642,.667,.875,{shutter:true});
  window(.778,.891,.666,.846,{shutter:true});
  rail(.515,.648,.665,.704,.115);rail(.775,.896,.664,.698,.115);
  rect(.008,.994,.533,.545,'#8a6e53',.062);
 }else if(front.key===3){
  base('#dcd0b3','#aea294',.11);
  slats(.085,.324,.009,.46,'#675c4d',true);
  slats(.404,.871,.012,.481,'#82725a');
  rect(.385,.883,.492,.520,'#b29f82',.13);
  rect(.004,.997,.536,.546,'#a39175',.072);
  window(.161,.316,.704,.867,{shutter:true,frame:'#bcac91'});
  window(.581,.79,.702,.877,{shutter:true,frame:'#bcac91'});
 }else if(front.key===5){
  base('#bc865f','#a59a80',.18);
  barArch(.56,.294,.009,.375,.452,'#a66e46','#665443');
  rect(.31,.801,.104,.317,'#705a43',.102);
  rect(.34,.771,.118,.301,'#64503f',.105);
  window(.361,.713,.591,.876,{frame:'#a18364'});
  rail(.287,.786,.566,.702,.27);
  rect(.05,.94,.503,.515,'#856d56',.073);
 }else{
  base('#d08a50','#a88f70',.10);
  barArch(.48,.372,.006,.382,.466,'#b57b54','#6c5136');
  rect(.461,.479,.010,.449,'#473a2d',.103);
  rect(.124,.836,.188,.196,'#675237',.104);
  window(.337,.622,.585,.925,{shutter:true,frame:'#ad7b53'});
  rail(.318,.644,.577,.938,.14);
  for(const y of [.65,.734,.814,.894])rect(.318,.644,y,y+.007,'#504034',.145);
 }
 return n;
}
