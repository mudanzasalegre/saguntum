// Historic facade and return, procedurally shaded. The front is one
// elevation parameter split across only the two north-facing territory edges.
export const ABRIL9='cat-3459223YJ3935G_part2-0';
const face=(key,min,max,u0=0,u1=1)=>Object.freeze({key,min,max,u0,u1});
const fronts={
 atlas:{1:face('abril9Return',10.29,10.48),2:face('abril9North',14,14.18)},
 territory:{
  4:face('abril9North',9.45,9.58,.3217595766,.9971765875),
  5:face('abril9North',4.45,4.58,.0015683908,.3217595766),
  6:face('abril9Return',10.32,10.45)
 }
};
export function abril9Front(id,edge,viewer){
 return id===ABRIL9?fronts[viewer]?.[edge]??null:null;
}
export function emitAbril9Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const {key,u0,u1}=front,back=key==='abril9Return';
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(back?(nx>-.948||nz<-.309||nz>-.24):(nz>-.986||Math.abs(nx)>.10))return 0;
 const [s,t]=(back?a.z>b.z:a.x<b.x)?[a,b]:[b,a],span=u1-u0;
 const xz=u=>{const f=(u-u0)/span;return [s.x+(t.x-s.x)*f,s.z+(t.z-s.z)*f];};
 const g=u=>groundAt(...xz(u)),c=u=>roofAt(...xz(u))-g(u);
 const lo=Math.max(u0+.000013,.0011),hi=Math.min(u1-.000013,.9989);
 if(!(hi>lo)||![lo,(lo+hi)/2,hi].every(u=>Number.isFinite(c(u))&&c(u)>(back?5.4:8.38)))return 0;
 const at=([u,h,d])=>{const [x,z]=xz(u);return [x+nx*d,g(u)+h,z+nz*d];};
 // Keep lintels, arcs, brickwork and rails inside the same source edge.
 const clip=(ps,u,lower)=>{
  const keep=p=>lower?p[0]>=u:p[0]<=u;
  const out=[];
  for(let i=0;i<ps.length;i++){
   const a=ps[i],b=ps[(i+1)%ps.length],inA=keep(a),inB=keep(b);
   if(inA)out.push(a);
   if(inA!==inB){const f=(u-a[0])/(b[0]-a[0]);out.push([u,a[1]+f*(b[1]-a[1]),a[2]+f*(b[2]-a[2])]);}
  }
  return out;
 };
 let count=0;
 const p=(ps,col)=>{
  const q=clip(clip(ps,lo,true),hi,false);
  if(q.length<3)return;
  emit(q.map(at),col);count++;
 };
 const rect=(l,r,b,t,col,d=.029)=>{
  if(t<=b||r<=lo||l>=hi)return;
  p([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],col);
 };
 const fields=Math.ceil(12*span);
 for(let i=0;i<fields;i++){
  const l=lo+(hi-lo)*i/fields,r=lo+(hi-lo)*(i+1)/fields;
  p([[l,-.10,.024],[r,-.10,.024],[r,c(r)-.025,.024],[l,c(l)-.025,.024]],back?'#d6c6ab':'#dbceb9');
 }
 const hash=(i,j,k)=>{const a=Math.sin(i*37.31+j*19.67+k*8.109)*19491.161;return a-Math.floor(a);};
 if(back){
  // Procedural uneven rubble rather than repeating an external wall photo.
  rect(0,1,-.10,2.52,'#887b69',.031);
  const shades=['#a2957f','#928570','#b6a384','#a08f78','#8d816e','#a99d87','#817665','#b2a08a'];
  for(let j=0;j<13;j++)for(let i=-1;i<28;i++){
   const edge=n=>(n+.52*(j%2)+.55*(hash(n,j,5)-.5))/28;
   const l=edge(i),r=edge(i+1)-.0009,y=-.09+j*.197+(hash(i,j,7)-.5)*.045;
   const h1=hash(i,j,1),h2=hash(i,j,2),h3=hash(i,j,3),h4=hash(i,j,4);
   const v=.034+h1*.021,col=shades[Math.floor(h3*shades.length)];
   const a=l+.001+h1*.002,b=r-.001-h2*.0025;
   p([[a,y+.019+h2*.021,v],[a+.006,y+.006,v],[b-.004,y+.009+h4*.024,v],[b,y+.057,v],
    [b-.003,y+.151+h1*.019,v],[a+.006,y+.179+h2*.014,v],[a,y+.132+h4*.025,v]],col);
   if(h4>.76)rect(a+.005,b-.004,y+.137,y+.151,'#b7a995',v+.006);
  }
  rect(0,1,2.49,2.548,'#a89278',.055);
  // Only the two legible slender recesses, not generic ranks of openings.
  for(const [u,v,b,t] of [[.67,.76,3.12,5.02],[.64,.718,6.42,8.35]]){
   const H=Math.min(t,c((u+v)/2)-.08);
   if(H<=b+.30)continue;
   rect(u-.008,v+.008,b-.027,H,'#a58c70',.046);
   rect(u,v,b+.014,H-.02,'#85755d',.057);
   rect(v-.017,v,b+.02,H-.024,'#ad987c',.067);
   rect(u-.012,v+.012,b-.033,b+.013,'#c3ac8e',.072);
  }
  return count;
 }
 rect(0,1,-.09,3.12,'#9b795a',.031);
 const brick=['#b39a81','#b2967d','#aa9077','#c1a68b','#a78b71','#bda188'];
 for(let j=0;j<29;j++)for(let i=-1;i<44;i++){
  const l=(i+.5*(j%2))/44,r=l+1/44,y=-.087+j*.11;
  rect(l+.00055,r-.00055,y+.009,y+.104,brick[Math.floor(hash(i,j,6)*brick.length)],.036);
 }
 rect(0,1,3.10,3.205,'#c6af95',.045);
 const flatDoor=(l,r,h,w)=>{
  rect(l-.012,r+.012,-.015,h+.075,'#85715b',.049);
  rect(l,r,.002,h,w,.062);
  const n=r-l>.16?20:5;
  for(let j=1;j<=n;j++){
   const t=(h-.01)*j/(n+1);
   rect(l+.004,r-.004,t,t+.018,'#a17b56',.069);
  }
 };
 flatDoor(.068,.287,2.84,'#73573e');
 flatDoor(.397,.477,2.79,'#775234');
 const arch=(u,v,b,s,r,col,d)=>{
  const m=(u+v)/2,R=(v-u)/2;
  for(let j=0;j<21;j++){
   const x=u+(v-u)*j/21,y=u+(v-u)*(j+1)/21;
   const h=q=>s+Math.sqrt(Math.max(0,1-((q-m)/R)**2))*r;
   p([[x,b,d],[y,b,d],[y,h(y),d],[x,h(x),d]],col);
  }
 };
 // Facing north: the larger ground arch is east of the narrow door.
 const u=.705,v=.883,m=(u+v)/2,R=(v-u)/2;
 arch(u,v,-.015,1.52,1.12,'#765639',.056);
 for(let i=1;i<=16;i++){
  const y=i*.156;
  const s=y<=1.52?1:Math.sqrt(Math.max(0,1-((y-1.52)/1.12)**2));
  rect(m-R*s+.002,m+R*s-.002,y,y+.017,'#9a7350',.066);
 }
 for(let i=0;i<22;i++){
  const a=i*Math.PI/22+.012,b=(i+1)*Math.PI/22-.012;
  const pt=(t,r,h)=>[m+r*Math.cos(t),1.52+h*Math.sin(t),.082];
  p([pt(a,R,1.12),pt(b,R,1.12),pt(b,R+.018,1.367),pt(a,R+.018,1.367)],brick[i%brick.length]);
 }
 for(const [l,r] of [[u-.017,u],[v,v+.017]])for(let j=0;j<13;j++)rect(l,r,j*.117,j*.117+.108,brick[j%brick.length],.077);
 // Small blocked ashlar arch at the Arcediano end, distinct from the
 // large working-looking door. The masonry is a facade, not an opening.
 rect(.914,.998,-.09,2.71,'#a59884',.043);
 for(let j=0;j<7;j++){
  const y=-.086+j*.40,k=.917+(j%2)*.007;
  rect(.914,.998,y+.002,y+.012,'#8e806b',.048);
  rect(k,k+.0014,y+.012,y+.395,'#8e806b',.048);
 }
 const Lu=.936,Ru=.975,Mu=(Lu+Ru)/2,Ra=(Ru-Lu)/2,Hs=1.48;
 arch(Lu,Ru,-.012,Hs,.36,'#a38a73',.063);
 for(let j=0;j<16;j++){
  const y=j*.112,fr=y<=Hs?1:Math.sqrt(Math.max(0,1-((y-Hs)/.36)**2));
  rect(Mu-Ra*fr+.0007,Mu+Ra*fr-.0007,y,y+.010,'#796756',.071);
 }
 for(let i=0;i<9;i++){
  const a=i*Math.PI/9+.048,b=(i+1)*Math.PI/9-.035;
  const pt=(t,r,h)=>[Mu+r*Math.cos(t),Hs+h*Math.sin(t),.077];
  p([pt(a,Ra,.36),pt(b,Ra,.36),pt(b,Ra+.009,.55),pt(a,Ra+.009,.55)],i%2?'#b4a893':'#a99d87');
 }
 const rail=(u,v,b,depth)=>{
  const d=depth+.012,top=b+.77;
  if(depth>.12){
   p([[u,b,.038],[v,b,.038],[v,b,depth],[u,b,depth]],'#ac8a69');
   rect(u,v,b-.079,b,'#957a5e',depth);
   for(const x of [u,v])p([[x,b-.079,.036],[x,b-.079,depth],[x,b,depth],[x,b,.036]],'#957a5e');
  }
  for(const h of [b+.05,b+.19,top])rect(u,v,h,h+.028,'#51493d',d);
  const n=Math.ceil((v-u)*101);
  for(let i=0;i<=n;i++){
   const x=u+.001+(v-u-.002)*i/n;
   rect(x-.0008,x+.0008,b+.058,top,'#574d40',d+.004);
  }
 };
 for(const [l,r] of [[.094,.227],[.639,.747],[.792,.903]]){
  arch(l-.004,r+.004,3.98,5.57,.54,'#aa9781',.046);
  arch(l,r,4.01,5.56,.52,'#82715d',.058);
  rect(l+.023,r-.022,4.064,5.43,'#a28b72',.066);
  rect(l-.006,r+.006,7.05,8.35,'#ac9780',.048);
  rect(l,r,7.08,8.29,'#94826c',.061);
  rail(l,r,7.105,.075);
 }
 arch(.433,.61,4.02,5.11,.76,'#927d66',.054);
 for(let j=0;j<8;j++){
  const x=.449+j*.02;
  rect(x,x+.002,4.06,5.18,'#5a4f40',.065);
 }
 rail(.054,.270,3.98,.40);
 rail(.596,.927,3.98,.415);
 return count;
}
