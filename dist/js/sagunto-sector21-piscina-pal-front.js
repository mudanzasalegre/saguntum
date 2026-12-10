/*
 * Pabellón de la Casa de la Joventut, northern elevation to Doctor Palos.
 * Architectural layers only; the contemporary mural is not reproduced.
 * Source: the municipal June 2026 photo, matching roof and Catastro span.
 */
const front=Object.freeze({
 key:'piscinaPal',id:'cat-3261601YJ3936A_part5-0',atlas:3,territory:2
});

export function piscinaPalFront(id,edge,viewer){
 return id===front.id&&(viewer==='atlas'||viewer==='territory')&&front[viewer]===edge?front:null;
}

export function emitPiscinaPalFront({front:row,a,b,sign,roofAt,groundAt,emit}){
 if(row!==front||![-1,1].includes(sign))return 0;
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!(L>20.02&&L<20.63))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(Math.abs(nx)<.13&&nz<-.98))return 0;
 const [s,t]=a.x<=b.x?[a,b]:[b,a],xz=u=>[s.x+u*(t.x-s.x),s.z+u*(t.z-s.z)];
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u));
 const stations=Array.from({length:13},(_,i)=>i/12);
 const G=stations.map(ground),H=stations.map(top),base=G[6];
 const cap=Math.min(...H)-base;
 if(![...G,...H].every(Number.isFinite)||Math.max(...G)-Math.min(...G)>.9||
    Math.max(...H)-Math.min(...H)>.78||cap<7.05||cap>9.15)return 0;
 let count=0;
 const emitFace=(pts,tint)=>{
  const vs=pts.map(([u,y,d])=>{const [x,z]=xz(u);return [x+nx*d,Math.max(ground(u)-.06,Math.min(y,top(u)-.012)),z+nz*d];});
  if((a!==s)!==(sign<0))vs.reverse();
  emit(vs,tint);count++;
 };
 const rect=(l,r,b0,t0,c,d)=>emitFace([[l,b0,d],[r,b0,d],[r,t0,d],[l,t0,d]],c);
 const strip=(l,r,low,high,tint,d)=>emitFace([[l,low(l),d],[r,low(r),d],[r,high(r),d],[l,high(l),d]],tint);
 const y=f=>base+cap*f;
 const l=.001,r=.999,plinth=1.04,wall='#aaa98f',mortar='#766e63';
 const windows=[[.03,.168],[.226,.363],[.425,.56],[.622,.758],[.82,.956]];
 const sill=y(.465),lintel=y(.801),fold=y(.825);
 // Opaque wall retained. Outward layered glass is inset behind the wall
 // finish/reveals and carries no fake opening to an interior.
 strip(l,r,u=>ground(u)-.04,u=>top(u)-.014,'#7f7970',.016);
 strip(l,r,u=>ground(u)+plinth,()=>sill,wall,.043);
 rect(l,r,lintel,fold,wall,.043);
 let prev=l;
 for(const [a0,b0] of windows){
  rect(prev,a0,sill,lintel,wall,.043);
  prev=b0;
 }
 rect(prev,r,sill,lintel,wall,.043);

 // Rubble stone plinth with staggered horizontal joints.
 strip(l,r,u=>ground(u)-.025,u=>ground(u)+plinth+.012,mortar,.053);
 const stone=['#afa18f','#b7ab9a','#a49582','#a89b8c','#bbb19d'];
 for(let j=0;j<4;j++){
  const n=48,shift=j%2?.54:0;
  let k=0;
  for(let i=-1;i<n;i++){
   const L=Math.max(l,(i+shift+.04)/n),R=Math.min(r,(i+shift+.96)/n);
   if(R-L<.002)continue;
   const low=(j*.25)+.021,high=((j+1)*.25)+.01;
   strip(L,R,u=>ground(u)+low,u=>ground(u)+high,stone[(7*j+3*k++)%stone.length],.063+(i+11)%3*.006);
  }
 }
 strip(l,r,u=>ground(u)+plinth,u=>ground(u)+plinth+.037,'#a69b88',.075);
 // Two small low grilles in the photographed stonework at the corner.
 for(const [u,w] of [[.031,.020],[.077,.018]]){
  const g=ground(u),d=w/2;
  rect(u-d,u+d,g+.62,g+1.12,'#8e8875',.093);
  rect(u-d+.0015,u+d-.0015,g+.65,g+1.09,'#504f43',.100);
  for(let j=0;j<5;j++){
   const h=g+.68+j*.09;
   rect(u-d+.002,u+d-.002,h,h+.012,'#8a8269',.103);
  }
 }

 // Five industrial window banks, drawn with deep reveals and steel grids.
 const shades=['#626863','#555f62','#4d5451','#606967','#485154'];
 for(const [i,[a0,b0]] of windows.entries()){
  const w=b0-a0,left=a0+.002,right=b0-.002;
  rect(a0,b0,sill,lintel,'#55584a',.023);
  rect(left,right,sill+.04,lintel-.035,'#a6a99a',.026);
  for(let m=0;m<7;m++)for(let n=0;n<3;n++){
   const x=left+(m+.075)*(right-left)/7,z=left+(m+.95)*(right-left)/7;
   const Y=sill+.06+(n+.04)*(lintel-sill-.12)/3,X=sill+.06+(n+.95)*(lintel-sill-.12)/3;
   rect(x,z,Y,X,shades[(m+2*n+3*i)%shades.length],.032);
  }
  emitFace([[a0,sill,.024],[a0,sill,.058],[a0,lintel,.058],[a0,lintel,.024]],'#888d76');
  emitFace([[b0,sill,.058],[b0,sill,.024],[b0,lintel,.024],[b0,lintel,.058]],'#9a9b85');
  emitFace([[a0,sill,.025],[b0,sill,.025],[b0,sill-.022,.086],[a0,sill-.022,.086]],'#b2ac98');
  emitFace([[a0,lintel,.056],[b0,lintel,.056],[b0,lintel,.025],[a0,lintel,.025]],'#777b69');
 }

 // Corrugated red fascia above the openings, not a change to the roof.
 strip(l,r,()=>fold,u=>top(u)-.09,'#824448',.048);
 const ribs=101;
 for(let i=0;i<ribs;i++){
  const a0=l+(i+.18)*(r-l)/ribs,b0=l+(i+.53)*(r-l)/ribs;
  strip(a0,b0,()=>fold+.015,u=>top(u)-.104,['#a05b5d','#995658','#a96160'][i%3],.066);
 }
 strip(l,r,u=>top(u)-.105,u=>top(u)-.020,'#764044',.080);
 rect(l,r,fold-.038,fold+.017,'#7a4545',.068);
 return count;
}
