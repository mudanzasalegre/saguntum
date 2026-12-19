// Historic street-front interpretations, Catastro photos (2014; 75 and
// 77 also visible in 2023). Ratios are visual, not survey measurements.
// IDs and edge indices differ between Atlas and the territorial worker.
const key=(p,part=2)=>'cat-'+p+'YJ3925H_part'+part+'-0';
const fronts=new Map([
 [key('2859510',3),{no:63,atlas:3,territory:4,axis:'east',wall:'#ab8767',base:'#ab8767'}],
 [key('2859306'),{no:83,atlas:1,territory:7,wall:'#a6684c',base:'#d6c6aa'}],
 [key('2859307'),{no:81,atlas:1,territory:3,wall:'#d9d4c3',base:'#a4a69e'}],
 [key('2859308'),{no:79,atlas:2,territory:2,wall:'#d3b86e',base:'#afb49a'}],
 [key('2859309'),{no:77,atlas:3,territory:4,wall:'#d8c09b',base:'#d6c0a3'}],
 [key('2859504'),{no:75,atlas:2,territory:1,wall:'#cbb09a',base:'#8c8c82'}],
 [key('2859505'),{no:73,atlas:2,territory:2,wall:'#ddd0b7',base:'#a9794f'}],
]);
export function giletFront(id,edge,viewer='atlas'){
 const row=fronts.get(id);return row?.[viewer]===edge?row:null;
}
export function emitGiletFront({front,a,b,sign,roofAt,groundAt,emit}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||!(length>=6&&length<=11))return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 const east=front.axis==='east';
 if(east?nx<.90:nz>-.84)return 0;
 const left=(east?a.z>b.z:a.x>b.x)?a:b,right=left===a?b:a;
 const x=u=>left.x+(right.x-left.x)*u,z=u=>left.z+(right.z-left.z)*u;
 const top=u=>roofAt(x(u),z(u));
 const y0=groundAt(x(.5),z(.5));
 const eave=Math.min(top(0),top(.5),top(1));
 if(![y0,eave].every(Number.isFinite)||eave-y0<3.6||eave-y0>20)return 0;
 const no=front.no;
 // Raised thresholds read in the photograph, not changes to street grade.
 const base=y0+(no===77?.5:no===79?.65:.08);
 const span=eave-base;
 const pt=(u,y,v)=>[x(u)+nx*v,y,z(u)+nz*v];
 let quads=0;
 const q=(vs,c)=>{emit(vs,c);quads++;};
 const pan=(l,r,b,t,c,v=.038)=>{
  if(t<=b||r<=l)return;
  q([pt(l,b,v),pt(r,b,v),pt(r,t,v),pt(l,t,v)],c);
 };
 const yy=t=>base+span*t;
 const pale='#ddd1b9', dark='#453c33', iron='#302e29', glass='#5e5c52';
 q([pt(0,y0-1.0,.026),pt(1,y0-1.0,.026),pt(1,top(1)-.012,.026),pt(0,top(0)-.012,.026)],front.wall);
 if(no===79||no===83)pan(0,1,y0-.7,yy(no===79?.50:.23),front.base,.029);
 else if(no!==77&&no!==63)pan(0,1,y0-.7,yy(no===73?.22:.16),front.base,.029);
 if(no===77||no===79||no===73){
  pan(.01,.99,eave-.15,eave-.09,'#99846d',.055);
  projection(.006,.994,eave-.095,eave-.023,.19,'#ebd1ac','#c3aa89');
 }
 function opening(l,r,v,w,{bars=0,tint=glass,frame=pale,bay=false}={}){
  const down=yy(v),up=yy(w);
  pan(l-.014,r+.014,down-.04,up+.065,frame,.048);
  pan(l,r,down,up,tint,.061);
  if(v>0&&no!==63){
   // Fit the glazing to the photographic opening. Profiles and blind
   // positions are interpretive and stay behind the existing ironwork.
   const mid=(l+r)/2,blind=up-(up-down)*(bars?.14:bay?.46:no===77?.32:.56);
   const joinery=no===77?'#997456':'#bcb39e';
   pan(l+.004,r-.004,down+.049,blind,'#49575b',.064);
   pan(mid-.0028,mid+.0028,down+.038,blind,joinery,.067);
   pan(l,r,down+.075,down+.128,joinery,.068);
   pan(l,r,blind,up,tint,.066);
   for(let y=blind+.064;y<up-.015;y+=.094)pan(l,r,y,y+.013,joinery,.071);
   pan(l,r,blind-.031,blind+.007,iron,.072);
   if(bars||up-down<1.6)projection(l-.013,r+.013,down-.069,down-.002,.155,frame,pale);
  }
  if(bay)pan(l+.01,r-.01,down+.025,down+(up-down)*.5,'#7c715d',.069);
  for(let i=1;i<=bars;i++){
   const k=l+(r-l)*i/(bars+1);
   pan(k-.0018,k+.0018,down,up,iron,.076);
  }
  if(bars)pan(l,r,down+.085,down+.109,iron,.078);
 }
 function projection(l,r,low,high,depth,color,topColor=color){
  const v=.045;
  pan(l,r,low,high,color,depth);
  q([pt(l,low,v),pt(l,low,depth),pt(l,high,depth),pt(l,high,v)],color);
  q([pt(r,low,depth),pt(r,low,v),pt(r,high,v),pt(r,high,depth)],color);
  q([pt(l,high,depth),pt(r,high,depth),pt(r,high,v),pt(l,high,v)],topColor);
  q([pt(l,low,v),pt(r,low,v),pt(r,low,depth),pt(l,low,depth)],color);
 }
 function balcony(l,r,t,{parapet=false}={}){
  const y=yy(t),v=parapet?.24:.34;
  projection(l,r,y-.11,y+.005,v,'#a89277','#baa68d');
  if(parapet){
   projection(l,r,y,y+.54,v+.018,'#b5a58e');return;
  }
  const h=Math.min(.91,span*.16);
  pan(l,r,y+h-.032,y+h,iron,v+.012);
  pan(l,r,y+.04,y+.065,iron,v+.012);
  for(let j=0;j<=8;j++){
   const xj=l+(r-l)*j/8;
   pan(xj-.0019,xj+.0019,y,y+h,iron,v+.012);
  }
  q([pt(l,y+h,.045),pt(l,y+h,v+.010),pt(l,y+h+.032,v+.010),pt(l,y+h+.032,.045)],iron);
  q([pt(r,y+h,v+.010),pt(r,y+h,.045),pt(r,y+h+.032,.045),pt(r,y+h+.032,v+.010)],iron);
 }
 function door(l,r,h,tint=dark){
  opening(l,r,0,h,{tint,frame:'#a9967b'});
  const y=yy(h),m=(l+r)/2;
  projection(l-.017,r+.017,y+.018,y+.11,.119,pale);
  pan(m-.002,m+.002,base,y,iron,.068);
  const slats=Math.max(4,Math.round((r-l)*length/.165));
  for(let i=1;i<slats;i++){
   const u=l+(r-l)*i/slats;
   pan(u-.0011,u+.0011,base+.14,y-.07,'#816c53',.067);
  }
  pan(l,r,base+.08,base+.145,'#75614d',.07);
  projection(m+.009,m+.021,base+.94,base+1.01,.108,'#c7aa72');
 }
 if(no===63){
  const brick='#a98b71', shutters='#504337';
  // The archival east view shows a pale recessed entry, two upper shutters,
  // barred openings at street level and two low vents. No side walls or steps.
  opening(.21,.36,.72,.90,{frame:brick,tint:shutters});
  opening(.46,.59,.70,.87,{frame:brick,tint:shutters});
  opening(.16,.36,.24,.53,{frame:brick,tint:shutters,bars:8});
  opening(.41,.54,.22,.48,{frame:brick,tint:shutters,bars:7});
  opening(.68,.77,.25,.43,{frame:brick,tint:shutters,bars:6});
  opening(.57,.665,.035,.43,{frame:'#a98b71',tint:'#b08f69'});
  opening(.58,.65,.035,.245,{frame:'#a98b71',tint:'#6b5c4a',bars:5});
  opening(.41,.53,.075,.143,{frame:brick,tint:shutters,bars:6});
  opening(.68,.77,.05,.13,{frame:brick,tint:shutters,bars:5});
 }else if(no===75){
  opening(.12,.25,.64,.83,{tint:'#a39782'});opening(.75,.88,.63,.82,{tint:'#9d8b77'});
  projection(.35,.68,yy(.565),yy(.96),.28,'#a9624a','#b28e78');
  pan(.401,.625,yy(.64),yy(.91),'#bdad96',.292);
  door(.435,.555,.38);opening(.19,.30,.13,.34,{bars:6});opening(.72,.83,.14,.33,{bars:5});
 }else if(no===77){
  for(const [l,r] of [[.23,.37],[.66,.79]]){
   opening(l,r,.60,.88,{tint:'#6e5948',frame:'#b69f81'});
   balcony(l-.055,r+.055,.605);
   opening(l,r,.12,.43,{bars:7,tint:'#6a5746',frame:'#b9a489'});
  }
  door(.445,.605,.47,'#473c31');
 }else if(no===73){
  opening(.20,.29,.69,.83,{tint:'#68564a'});
  opening(.57,.71,.63,.81,{frame:'#c1ac92',tint:'#75695b'});
  balcony(.53,.755,.63);door(.445,.575,.41,'#c7b8a0');
  opening(.15,.31,.12,.36,{bars:7});opening(.76,.87,.13,.35,{bars:5});
 }else if(no===79){
  opening(.41,.57,.60,.88,{tint:'#8a795f'});balcony(.36,.65,.59,{parapet:true});
  for(const [l,r] of [[.19,.28],[.77,.86]]){
   opening(l,r,.65,.86,{bars:5});opening(l,r,.29,.46,{frame:'#d3c7b4'});
  }
  opening(.44,.55,.24,.49,{tint:'#524b41'}); // No invented exterior ramp.
 }else if(no===81){
  door(.42,.54,.35,'#9b8b74');
  for(const [l,r] of [[.14,.24],[.69,.79]]){
   opening(l,r,.10,.31,{bars:5,frame:'#b5b09f'});
   opening(l,r,.61,.80,{tint:'#8a8275',frame:'#e2dccb'});
  }
  opening(.43,.58,.57,.76,{tint:'#858073'});
 }else if(no===83){
  door(.20,.57,.21,'#8e8676');door(.71,.84,.215,'#6d665c');
  for(const h of [.28,.50,.72]){
   opening(.17,.61,h,h+.165,{frame:'#ad8e75',tint:'#8e8067',bay:true});balcony(.12,.66,h);
  }
  for(const h of [.28,.50,.72])opening(.74,.87,h+.015,h+.18,{frame:'#a68a73',tint:'#ab9e8a'});
 }
 return quads;
}
