// Only the missing street walls. The registered interiors, authored building
// fronts, gutters, Portalet and Hermitage remain with their original owners.
import {fachadas03} from './entorno-juderia-huellas.js';

const bar='#514941',mortar='#a99a88',sand='#d0bfa5';
const random=i=>{const x=Math.sin(87.393*i+11.19)*42758.518;return x-Math.floor(x);};
const pigment=(palette,i)=>palette[Math.floor(random(i)*palette.length)];
const direction=([x,z],[a,b])=>{
 const l=Math.hypot(a-x,b-z);
 return [(a-x)/l,(b-z)/l,l];
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];

// Miter both faces of adjoining returns at the same cadastral corner.
// Depth zero is the parcel boundary. The bulk lies on the courtyard side.
function wall(batch,ground,a,b,before,after){
 const t=direction(a,b),len=t[2],n=[t[1],-t[0]];
 const slope=d=>(t[0]*d[1]-t[1]*d[0])/(1+dot(t,d));
 const left=before?slope(direction(before,a)):0,right=after?slope(direction(b,after)):0;
 function p(u,y,d=0){
  const s=u+(u===0?left:u===len?right:0)*d;
  return [a[0]+s*t[0]+d*n[0],y,a[1]+s*t[1]+d*n[1]];
 }
 const grade=u=>{const [x,,z]=p(u,0,.03);return ground(x,z)+.105;};
 const h=(level,u)=>typeof level==='number'?level:level(u);
 const quad=(k,points,c)=>batch.quad(k,...points,c);
 function face(k,x,z,y,w,d,c){
  quad(k,[p(x,h(y,x),d),p(z,h(y,z),d),p(z,h(w,z),d),p(x,h(w,x),d)],c);
 }
 function sill(k,x,z,y,d,e,c){
  quad(k,[p(x,h(y,x),d),p(z,h(y,z),d),p(z,h(y,z),e),p(x,h(y,x),e)],c);
 }
 function reveal(k,x,y,w,d,e,c){
  quad(k,[p(x,h(y,x),d),p(x,h(y,x),e),p(x,h(w,x),e),p(x,h(w,x),d)],c);
 }
 function rail(k,x,z,y,w,d,e,c){
  face(k,x,z,y,w,d,c);face(k,x,z,y,w,e,c);
  sill(k,x,z,y,d,e,c);sill(k,x,z,w,d,e,c);
  reveal(k,x,y,w,d,e,c);reveal(k,z,y,w,d,e,c);
 }
 const foot=u=>grade(u)-.38;
 function body(x,z,y,w,tint){
  const n=Math.max(1,Math.ceil((z-x)/1.07));
  for(let i=0;i<n;i++){
   const l=i?x+(z-x)*i/n:x,r=i+1===n?z:x+(z-x)*(i+1)/n;
   face('plaster',l,r,y,w,0,tint);
   face('plaster',l,r,y,w,-.245,tint);
   sill('plaster',l,r,w,-.245,0,tint);
  }
  if(x===0&&!before)reveal('plaster',x,y,w,-.245,0,tint);
  if(z===len&&!after)reveal('plaster',z,y,w,-.245,0,tint);
 }
 // Limestone and rubble are individually chipped faces on a continuous
 // backing. Sloping courses follow the local coping instead of floating.
 function rubble(x,z,y,w,seed,large=false){
  const stones=['#dbcbb2','#aa927d','#dac293','#bba997','#e6d4bb','#a88172','#cab392','#d8c6b0','#d3c8b3','#ab9888'];
  const rise=Math.min(h(w,x)-h(y,x),h(w,z)-h(y,z));
  const rows=Math.max(1,Math.round(rise/(large?.245:.207)));
  let index=seed;
  for(let j=0;j<rows;j++){
   const band=(u,f)=>{
    const bed=f===0||f===rows?0:.027*Math.sin(3*u+f*21.64)+.013*Math.sin(7.7*u+f);
    return h(y,u)+(h(w,u)-h(y,u))*f/rows+bed;
   };
   let l=x;
   while(l<z-.06){
    const len=(large?.411:.319)*(.63+.77*random(++index))*(j%2&&l===x?.56:1);
    const r=z-l-len<.14?z:l+len;
    if(r-l<.076)break;
    const a=l+.009+.013*random(index+52),b=r-.009-.009*random(index+75);
    const a0=band(a,j)+.009+.011*random(index+18),a1=band(a,j+1)-.009-.013*random(index+20);
    const b0=band(b,j)+.008+.015*random(index+17),b1=band(b,j+1)-.009-.014*random(index+36);
    const d=.012+.024*random(index+90),tint=pigment(stones,index+77);
    const chip=Math.min((b-a)*.24,.037);
    const contour=[[a+chip*random(index+9),a0],[b-chip*random(index+11),b0],
     [b,b1-.024-.035*random(index+10)],[b-chip*(.48+random(index+12)),b1],
     [a+chip*random(index+13),a1-.011*random(index+14)]];
    const crest=contour.map(([u,v],k)=>p(u,v,d+.005*random(index*7+k)));
    const toe=contour.map(([u,v])=>p(u+(u<(a+b)/2?-.006:.006),v+(v<(a0+a1+b0+b1)*.25?-.006:.006),0));
    for(let i=1;i<crest.length-1;i++)batch.triangle('stone',crest[0],crest[i],crest[i+1],tint);
    for(let i=0;i<crest.length;i++){
     const j=(i+1)%crest.length;
     quad('stone',[toe[i],toe[j],crest[j],crest[i]],i===0?mortar:i===3?sand:tint);
    }
    l=r;
   }
  }
 }
 return {p,len,grade,foot,h,face,sill,reveal,rail,body,rubble,quad};
}

function doorway(w,a,b,base,top,colour,cap=true){
 const {len,body,reveal,foot,sill}=w,head=base+2.18;
 body(0,a,foot,top,colour);body(b,len,foot,top,colour);
 if(cap){body(a,b,head,top,colour);sill('stone',a,b,head,-.245,0,mortar);}
 reveal('stone',a,foot,head,-.245,0,sand);reveal('stone',b,foot,head,-.245,0,sand);
 sill('stone',a,b,base,.022,-.245,sand);
 w.face('stone',a,b,foot,base,.022,mortar);
 w.face('stone',a,b,foot,base,-.245,mortar);
}

function portal(w,centre,width,base,paint,paired){
 const {p,quad,face,reveal,rail,sill}=w;
 const a=centre-width/2,b=centre+width/2,y=base+.025,head=base+2.18;
 face('wood',a,b,base,head,-.15,'#433329');
 const n=paired?2:1,span=width/n;
 for(let j=0;j<n;j++){
  const l=a+j*span+.012,r=l+span-.021;
  for(const [x,z] of [[l,l+.065],[r-.065,r]])rail('wood',x,z,y,head-.018,-.13,-.062,paint);
  for(const [lo,hi] of [[y,y+.08],[y+.678,y+.754],[head-.12,head-.018]]){
   face('wood',l+.065,r-.065,lo,hi,-.068,paint);
   sill('wood',l+.065,r-.065,hi,-.068,-.128,paint);
  }
  const lower=y+.754,higher=head-.12;
  for(const [lo,hi,tint] of [[y+.08,y+.678,paint],[lower,higher,'#494744']]){
   face('wood',l+.065,r-.065,lo,hi,-.112,tint);
   reveal('wood',l+.065,lo,hi,-.112,-.071,paint);
   reveal('wood',r-.065,lo,hi,-.112,-.071,paint);
  }
  // Raised lower panel with recessed fillets and a narrow metal lattice.
  for(const [x,z]of [[l+.08,l+.108],[r-.108,r-.08]])
   rail('wood',x,z,y+.103,y+.647,-.111,-.085,paint);
  for(const h of [y+.12,y+.61])rail('wood',l+.107,r-.107,h,h+.025,-.111,-.084,paint);
  if(paired)for(const edge of [l+.073,r-.073]){
   const mid=(l+r)/2;
   for(const [u,v]of [[lower+.05,lower+.56],[higher-.06,higher-.56]])
    quad('iron',[p(edge,u,-.069),p(mid,v,-.069),p(mid+.012,v,-.069),p(edge+.012,u,-.069)],bar);
  }
  for(const v of [.25,.5,.75]){
   const x=l+.065+(r-l-.13)*v;
   face('iron',x-.007,x+.007,lower,higher,-.076,'#342c25');
  }
  for(const v of [.34,.65]){
   const h=lower+(higher-lower)*v;
   face('iron',l+.066,r-.066,h,h+.016,-.075,'#342c25');
  }
 }
}

// The two small courts are in front of recessed footprint bodies. Their
// opposing doors and coping are attested in the public street views.
function sangVella(b,g){
 const [u,v]=fachadas03['3557908'],[,w]=fachadas03['3557907'];
 const r=wall(b,g,u,v,null,w),a=wall(b,g,v,w,u,null);
 const c=r.len*.51,base=r.grade(c)+.024,top=r.grade(r.len/2)+3.03;
 const left=c-.577,right=c+.577;
 doorway(r,left,right,base,top,mortar);
 portal(r,c,right-left,base,'#885d3c',true);
 for(const [x,z] of [[0,left],[right,r.len]])r.rubble(x,z,s=>r.grade(s)-.036,top,71+Math.round(x*13));
 r.rubble(left,right,base+2.18,top,65);
 for(const x of [left-.084,right])r.rail('stone',x,x+.084,base-.024,base+2.25,.003,.041,'#b3997d');
 r.rail('stone',left,right,base+2.18,base+2.25,.003,.042,'#ad9378');
 r.rail('stone',0,r.len,top,top+.075,-.25,.054,sand);
 for(let j=0;j<2;j++)r.rail('iron',.026,r.len-.055,top+.093+j*.12,top+.117+j*.12,-.008,.018,bar);
 for(const x of [.05,r.len*.49,r.len-.08])r.rail('iron',x,x+.024,top+.075,top+.25,-.016,.009,bar);
 const mid=.5*a.len,y=a.grade(mid)+.032,height=a.grade(a.len/2)+3.53;
 const x=mid-.598,z=mid+.598;
 doorway(a,x,z,y,height,'#abd2d3');
 portal(a,mid,z-x,y,'#b57b50',false);
 for(const [l,h]of [[0,x],[z,a.len]]){
  a.face('plaster',l,h,a.foot,y+.51,.004,'#7c9096');
  a.face('stone',l,h,a.foot,y+.112,.013,'#777675');
  a.sill('stone',l,h,y+.112,.004,.013,'#a49d92');
 }
 a.rail('wood',x-.15,z+.15,y+2.18,y+2.30,-.04,.018,'#625047');
 a.rail('plaster',0,a.len,height,height+.098,-.25,.091,'#d7e1d8');
 // The shallow terracotta roll terminates against the return on the east.
 const n=19;
 for(let i=0;i<n;i++){
  const lo=a.len*i/n,hi=a.len*(i+1)/n;
  const edge=(u,k)=>{
   const h=Math.PI*k/4;
   return a.p(u+(hi-lo)*(.5-.5*Math.cos(h)),height+.098+.05*Math.sin(h),.117);
  };
  for(let k=0;k<4;k++){
   const p=edge(lo,k),q=edge(lo,k+1);
   const shift=([x,y,z])=>[x-.31*(w[1]-v[1])/a.len,y+.028,z+.31*(w[0]-v[0])/a.len];
   b.quad('plaster',p,q,shift(q),shift(p),i%3?'#aabfc0':'#b7cbca');
  }
  b.triangle('plaster',edge(lo,0),edge(lo,2),edge(lo,4),'#719198');
 }
}

function segovia(batch,ground){
 const [,a,,b,c]=fachadas03['3558230'];
 const w=wall(batch,ground,a,b,null,c),r=wall(batch,ground,b,c,a,null);
 const crest=w.grade(w.len/2)+3.12;
 for(const f of [w,r]){
  f.body(0,f.len,f.foot,crest,'#cd8c79');
  const top=u=>f.grade(u)+.165;
  f.face('stone',0,f.len,f.foot,top,.009,'#b6a894');
  f.sill('stone',0,f.len,top,.009,0,sand);
  f.rail('plaster',0,f.len,crest,crest+.066,-.27,.032,'#dba78d');
 }
}

function antigons(batch,ground){
 const [a,b,,c]=fachadas03['3557802'];
 const r=wall(batch,ground,a,b,null,c),w=wall(batch,ground,b,c,a,null);
 // The long leg rises by more than two metres. The top loses height above
 // grade near the upper end, matching the kerb and the high returns.
 const top=u=>r.grade(u)+1.08+1.04*u/r.len;
 r.body(0,r.len,r.foot,top,'#988d7e');
 const spans=10;
 for(let k=0;k<spans;k++){
  const x=k*r.len/spans,z=k+1===spans?r.len:(k+1)*r.len/spans;
  r.rubble(x,z,u=>r.grade(u)-.025,top,147+k*65,true);
  r.face('stone',x,z,top,u=>top(u)+.073,.028,'#c7b9a2');
  r.sill('stone',x,z,u=>top(u)+.073,.028,-.263,'#d1c5ae');
  r.face('stone',x,z,top,u=>top(u)+.073,-.263,mortar);
 }
 const height=top(r.len),base=w.grade(3.19)+.034;
 const l=.85,h=1.51,lower=w.grade((l+h)/2)+.84,upper=height-.18;
 const e=2.432,f=4.266;
 // Recessed grille in a real opening rather than bars on top of a wall.
 for(const [x,z,y,t]of [[0,l,w.foot,height],[l,h,w.foot,lower],[l,h,upper,height],[h,e,w.foot,height]]){
  w.body(x,z,y,t,mortar);
  w.rubble(x,z,y===w.foot?u=>w.grade(u)-.026:y,t,147+Math.round(54*x));
 }
 for(const x of [l,h])w.reveal('stone',x,lower,upper,0,-.245,sand);
 w.sill('stone',l,h,upper,0,-.245,mortar);
 w.face('iron',l,h,lower,upper,-.22,'#625d51');
 for(let i=0;i<5;i++){
  const x=l+.069+i*(h-l-.138)/4;
  w.rail('iron',x-.009,x+.009,lower,upper,-.04,-.023,'#745e4c');
 }
 for(const u of [.012,.36,.68,.982]){
  const y=lower+u*(upper-lower);
  w.rail('iron',l,h,y-.009,y+.009,-.022,-.007,'#665848');
 }
 w.rail('stone',0,e,height,height+.073,-.25,.042,sand);
 w.reveal('stone',e,w.foot,height,-.245,0,sand);
 const head=base+2.016;
 w.body(f,w.len,w.foot,head,'#a79c8c');
 w.reveal('stone',f,w.foot,head,-.245,0,sand);
 w.sill('stone',e,f,base,.01,-.245,mortar);
 w.face('stone',e,f,w.foot,base,.01,mortar);
 w.face('wood',e,f,base,head,-.164,'#453c35');
 const aged=['#64554a','#706051','#7b6e60','#65574b','#6f6356'];
 for(let i=0;i<18;i++){
  const x=e+(f-e)*i/18,z=e+(f-e)*(i+1)/18-.006;
  w.face('wood',x,z,base,head-.02*random(i+44),-.112-.007*random(i),pigment(aged,i+927));
 }
 for(const x of [e+.05,(e+f)/2,f-.05])w.rail('wood',x-.046,x+.046,base,head+.01,-.113,-.058,'#5d5146');
 for(const y of [base+.12,head-.482,head-.081])w.rail('wood',e+.086,f-.086,y,y+.074,-.112,-.067,'#69584c');
 w.rail('iron',(e+f)/2-.16,(e+f)/2+.13,base+.934,base+.966,-.052,-.026,bar);
}

export function tapiasJuderia(contextData,ground,batches){
 if(contextData.id!=='juderia-context'||!contextData.pavementMesh?.coverage?.visita03SangVellaPublicMargin)return;
 const owner=batches.get('juderia-caserio-sur');
 // Never create a new material or change the native traversal order.
 if(!owner||!['plaster','stone','iron','wood'].every(k=>owner.parts.has(k)))return;
 sangVella(owner,ground);
 segovia(owner,ground);
 antigons(owner,ground);
}
