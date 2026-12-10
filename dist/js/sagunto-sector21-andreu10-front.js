// Historic cadastral frontage: east wall of the street-facing body only.
// The adjacent museum and the rear bodies keep their own geometry.
const id='cat-3459228YJ3935G_part1-0';
const front=Object.freeze({key:'andreu10'});
export function andreu10Front(buildingId,edge,viewer){
 return buildingId===id&&((viewer==='atlas'&&edge===5)||(viewer==='territory'&&edge===6))?front:null;
}
export function emitAndreu10Front({front:chosen,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(chosen!==front||!(L>11.10&&L<11.31))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx>.967&&nz>.15&&nz<.23))return 0;
 const [s,t]=a.z>b.z?[a,b]:[b,a],lo=.002,hi=.998,n=20;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const gy=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u));
 const us=Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n);
 const g=us.map(gy),e=us.map(top);
 if(g.concat(e).some(v=>!Number.isFinite(v)))return 0;
 const base=g[n/2],high=Math.min(...e)-.055,shift=Math.max(...g)-base;
 if(high-base<8.15||Math.min(...g)<base-1.6||shift>1.6)return 0;
 const at=(u,y,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(y,top(u)-.022),z+nz*d];};
 let count=0;
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);count++;};
 const bxy=(u,v,b,t,col,d=.029,follow=false)=>{
  const y=follow?gy:()=>base;
  poly([[u,y(u)+b,d],[v,y(v)+b,d],[v,y(v)+t,d],[u,y(u)+t,d]],col);
 };
 const box=(u,v,b,t,col,d=.029)=>bxy(u,v,b,t,col,d);
 const colors=['#d9c6a9','#dac7ac','#d8c4a8','#d7c4a9','#dac6aa','#dbc8ad','#d8c5a9'];
 for(let i=0;i<n;i++){
  bxy(us[i],us[i+1],-.15,Infinity,colors[(i*4+i%3)%7],.021,true);
  bxy(us[i],us[i+1],-.151,.68,i%4===0?'#ab9b87':'#b0a08d',.026,true);
 }
 const recess=(u,v,b,t,fill)=>{
  box(u-.006,v+.006,b-.03,t+.045,'#c4b397',.039);
  box(u,v,b,t,'#645a4d',.049);
  box(u+.008,v-.008,b+.045,t-.055,fill,.056);
 };
 // Street order in the 2014 photo: grille, wood carriage door,
 // raised grille at the central entrance, north roller shutter.
 recess(.032,.144,.51,2.77,'#79745d');
 for(let i=0;i<8;i++){const u=.044+i*.0127;box(u,u+.0023,.52,2.74,'#6a6654',.069);}
 const south=gy(.322)-base;
 recess(.184,.460,south+.015,2.91,'#b19162');
 box(.193,.451,2.34,2.83,'#625743',.064);
 for(let i=0;i<19;i++){const u=.202+i*.0133;box(u,u+.0023,2.36,2.81,'#bba16b',.071);}
 for(let i=1;i<13;i++){const u=.193+i*.258/13;box(u,u+.0012,south+.08,2.32,'#99815a',.066);}
 box(.318,.323,south+.08,2.34,'#7c684b',.072);
 const gate=gy(.566)-base;
 recess(.506,.625,gate+.18,2.98,'#8e775d');
 box(.506,.625,gate+.24,1.98,'#746555',.068);
 for(let i=0;i<9;i++){const u=.509+i*.014;box(u,u+.0031,gate+.24,2.01,'#4e4b42',.081);}
 box(.507,.626,1.04,1.075,'#565248',.087);
 box(.507,.626,1.96,2.00,'#565248',.087);
 box(.496,.634,gate+.09,gate+.19,'#9b8a73',.112);
 box(.498,.631,gate+.18,gate+.22,'#bbab8f',.107);
 // Narrow display surround between portal and shutter; no invented icon.
 box(.657,.715,1.72,2.83,'#bfaa8a',.038);
 box(.663,.709,1.76,2.78,'#a08a69',.047);
 box(.650,.722,1.685,1.735,'#c0aa8c',.060);
 const north=gy(.858)-base;
 recess(.758,.958,north+.020,2.84,'#918879');
 for(let j=1;j<=23;j++){const v=north+.062+j*(2.70-north)/24;box(.767,.949,v,v+.017,'#7a7467',.062);}
 // Continuous belt with repeated curved soffits, set in front of the
 // original shell. Use triangles per arch to avoid concave fan winding.
 box(lo,hi,3.319,3.441,'#b6a181',.159);
 box(lo,hi,3.441,3.485,'#cfbda2',.166);
 box(lo,hi,3.282,3.345,'#a28e71',.081);
 for(let j=0;j<20;j++){
  const l=.007+j*.0493,w=.0469;
  for(let k=0;k<8;k++){
   const u0=k/8,u1=(k+1)/8;
   const y=f=>base+3.285-.155*Math.sin(Math.PI*f);
   poly([[l+w*u0,y(u0),.142],[l+w*u1,y(u1),.142],[l+w*u1,base+3.35,.150],[l+w*u0,base+3.35,.150]],j%3===0?'#b9a587':'#baa88b');
   poly([[l+w*u0,y(u0),.053],[l+w*u1,y(u1),.053],[l+w*u1,y(u1),.142],[l+w*u0,y(u0),.142]],'#9e8a70');
  }
 }
 const yTop=high-base;
 const rows=[
  {bottom:4.34,top:5.72,spans:[[.09,.26],[.346,.466],[.579,.709],[.820,.943]]},
  {bottom:Math.min(7.43,yTop-1.42),top:Math.min(8.63,yTop-.18),spans:[[.107,.250],[.352,.464],[.584,.706],[.797,.922]]}
 ];
 for(const {bottom,top:cap,spans} of rows)for(const [u,v] of spans){
  recess(u,v,bottom,cap,'#aa9476');
  box(u-.009,v+.009,bottom-.042,bottom+.014,'#bda98f',.078);
  box(u-.006,v+.006,cap-.139,cap-.051,'#988367',.065);
  for(let j=1;j<12;j++){const y=bottom+.046+j*(cap-bottom-.24)/12;box(u+.009,v-.009,y,y+.015,'#9e896d',.063);}
 }
 return count;
}
