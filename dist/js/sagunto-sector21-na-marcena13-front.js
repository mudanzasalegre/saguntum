// Na Marcena 13, main west face only. PEPCHAS 33591-1 and two July 2018
// public observations distinguish a closed round-headed door, stone plinth,
// three central shutters and a broad higher band. Interpretive proportions,
// hand-generated geometry: no external imagery, survey claim or roof change.
export const NA_MARCENA13_MAIN='cat-3359101YJ3935N_part2-0';
const fronts=Object.freeze({
 atlas:Object.freeze({key:'naMarcena13Main',edge:1,ends:[[-267.376459364341,-28.353203999919288],[-270.6321327352203,-19.737035999683883]],min:9.19,max:9.24}),
 territory:Object.freeze({key:'naMarcena13Main',edge:4,ends:[[3181.3,-692.6],[3178.3,-683.9]],min:9.19,max:9.22})
});
export function naMarcena13Front(id,edge,viewer){
 const f=fronts[viewer];return id===NA_MARCENA13_MAIN&&f?.edge===edge?f:null;
}
export function emitNaMarcena13Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if((front!==fronts.atlas&&front!==fronts.territory)||front.key!=='naMarcena13Main'||!Number.isFinite(L)||L<front.min||L>front.max||Math.abs(sign)!==1)return 0;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nx>-.93||nz>-.31||nz<-.37)return 0;
 const [s,t]=a.z<b.z?[a,b]:[b,a], [[sx,sz],[tx,tz]]=front.ends;
 if(Math.hypot(s.x-sx,s.z-sz)>.026||Math.hypot(t.x-tx,t.z-tz)>.026)return 0;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const g=u=>groundAt(...xz(u)),r=u=>roofAt(...xz(u));
 const datum=g(.23),min=.0008,max=.9992;
 const breaks=Array.from({length:25},(_,i)=>min+(max-min)*i/24);
 if(!Number.isFinite(datum)||!breaks.every(u=>Number.isFinite(g(u))&&Number.isFinite(r(u))&&r(u)-datum>7.44&&g(u)-datum<1.6&&g(u)-datum> -1.6))return 0;
 let count=0; const pts=(u,y,d)=>{const [x,z]=xz(u);return [x+nx*d,y,z+nz*d]};
 function poly(p,col){
  p=p.filter((a,i)=>{const b=p[(i+1)%p.length];return Math.hypot((a[0]-b[0])*L,a[1]-b[1])>1e-6;});
  if(p.length<3||!p.every(([u,y,d])=>u>=min&&u<=max&&Number.isFinite(y)&&Number.isFinite(d)&&y<=r(u)+.002))return;
  const area=p.reduce((q,a,i)=>{const b=p[(i+1)%p.length];return q+a[0]*b[1]-a[1]*b[0];},0);
  if(Math.abs(area)<1e-9)return;
  // Both callers reverse the fan winding; raw winding faces inward.
  if(area>0)p=p.slice().reverse();
  emit(p.map(([u,y,d])=>pts(u,y,d)),col);count++;
 }
 function rect(l,h,bottom,top,col,d){l=Math.max(min,l);h=Math.min(max,h);if(h<=l||top<=bottom)return;
  poly([[l,datum+bottom,d],[h,datum+bottom,d],[h,datum+top,d],[l,datum+top,d]],col);
 }
 // Independent painted sub-panels; bottom tracks road, floor courses stay level.
 const plaster='#c68d78',joint='#70736d',ash=['#8c8d81','#93948a','#9a9b91','#92958c','#878c85','#a1a094'];
 for(let i=0;i<24;i++){
  const l=breaks[i],h=breaks[i+1];
  poly([[l,g(l)-.11,.023],[h,g(h)-.11,.023],[h,r(h)-.02,.023],[l,r(l)-.02,.023]],plaster);
  poly([[l,g(l)-.10,.032],[h,g(h)-.10,.032],[h,Math.max(datum+1.00,g(h)+.115),.032],[l,Math.max(datum+1.00,g(l)+.115),.032]],'#8f8e85');
 }
 // Generic irregular stone texture courses; not a tracing of actual stones.
 for(let y=-.85,j=0;y<1.0;y+=.30,j++){
  for(let i=0;i<15;i++){
   const l=Math.max(min,(i-(j%2)*.5)/14),h=Math.min(max,(i+1-(j%2)*.5)/14);
   if(h<=l)continue;
   const yL=Math.max(datum+y,g(l)-.10),yR=Math.max(datum+y,g(h)-.10);
   const top=Math.min(y+.282,1.00)+datum;
   if(top<=Math.max(yL,yR)+.01)continue;
   poly([[l,yL,.036],[h-.0012,yR,.036],[h-.0012,top,.036],[l,top,.036]],ash[(i*5+j*3)%ash.length]);
  }
 }
 // Stone portal field and strong corner quoins. No new entrance collision.
 rect(.030,.365,1.0,2.96,'#92948b',.041);
 const m=.208,half=.095,ys=1.73,rise=.86,w=half+.018;
 const a0=m-half,a1=m+half, ybase=u=>Math.max(g(u)+.012,datum-.17);
 for(let j=0;j<7;j++){
  const y=1.0+j*.28;
  if(y+.26>2.96)continue;
  for(let i=0;i<6;i++){
   const l=.03+(i-.5*(j%2))*.059,r=l+.058;
   rect(Math.max(.030,l),Math.min(.365,r),y,y+.012,joint,.045);
  }
 }
 // Broad closed timber leaf. Underlying wall is retained; no traversable hole.
 const wood='#855c3a',woodLight='#946946',woodDark='#694a33';
 poly([[a0,ybase(a0),.067],[a1,ybase(a1),.067],[a1,datum+ys,.067],[a0,datum+ys,.067]],wood);
 for(let k=0;k<32;k++){
  const theta=k*Math.PI/32,phi=(k+1)*Math.PI/32;
  const u=m+half*Math.cos(theta),v=m+half*Math.cos(phi),y=datum+ys+rise*Math.sin(theta),z=datum+ys+rise*Math.sin(phi);
  poly([[m,datum+ys,.067],[u,y,.067],[v,z,.067]],wood);
  const ax=m+w*Math.cos(theta),bx=m+w*Math.cos(phi),ay=datum+ys+(rise+.18)*Math.sin(theta),by=datum+ys+(rise+.18)*Math.sin(phi);
  poly([[u,y,.076],[v,z,.076],[bx,by,.076],[ax,ay,.076]],ash[(k/2|0)%ash.length]);
 }
 // Radial voussoirs and vertical ashlar sides remain opaque outside the leaf.
 for(let i=0;i<6;i++){
  const b=i*ys/6,top=(i+1)*ys/6-.009;
  rect(a0-.018,a0,b,top,ash[i%ash.length],.076);
  rect(a1,a1+.018,b,top,ash[(i+2)%ash.length],.076);
 }
 // Chevron timber joints clipped to door contour, with a centre meeting stile.
 const doorTop=u=>ys+rise*Math.sqrt(Math.max(0,1-((u-m)/half)**2));
 const clip=(poly0,fn)=>{
  const out=[];for(let i=0;i<poly0.length;i++){
   const p=poly0[i],q=poly0[(i+1)%poly0.length],dp=fn(p),dq=fn(q);
   if(dp>=0)out.push(p);
   if((dp>=0)!==(dq>=0)){
    const k=dp/(dp-dq);out.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]);
   }
  }return out;
 };
 const leaf=(l,h,dir)=>{
  for(let k=-13;k<=25;k++){
   let x0=l+.003,x1=h-.003,y0=k*.118,y1=y0+dir*.62,H=.018;
   let p=[[x0,y0],[x1,y1],[x1,y1+H],[x0,y0+H]];
   p=clip(p,v=>datum+v[1]-ybase(v[0])-.014);
   for(let j=0;j<32&&p.length;j++){
    const u0=m+half*Math.cos(j*Math.PI/32),u1=m+half*Math.cos((j+1)*Math.PI/32);
    const y0=doorTop(u0),y1=doorTop(u1),gradient=(y1-y0)/(u1-u0);
    p=clip(p,v=>y0+gradient*(v[0]-u0)-v[1]-.015);
   }
   if(p.length>=3)poly(p.map(([u,h])=>[u,datum+h,.081]),k%2?woodLight:woodDark);
  }
 };
 leaf(a0,m,1);leaf(m,a1,-1);
 rect(m-.0018,m+.0018,.01,ys+rise-.02,woodDark,.085);
 // Closed, shaded windows and hand-built blinds, not image sampling.
 const frame='#a56f5d',glass='#434b48',reed='#c1a08a',blind='#a28471';
 function opening(l,h,bot,top,shutter=false){
  rect(l-.008,h+.008,bot-.06,top+.035,frame,.043);
  rect(l,h,bot,top,shutter?blind:glass,.054);
  if(shutter)for(let y=bot+.045;y<top;y+=.075)rect(l+.004,h-.004,y,Math.min(y+.009,top),reed,.061);
  rect(l-.007,h+.007,bot-.045,bot+.013,'#858d82',.069);
 }
 opening(.479,.557,1.18,1.91);opening(.753,.833,1.18,1.91);
 rect(0,1,2.95,3.015,'#ddd7c8',.055);
 opening(.179,.253,4.14,5.38,true);opening(.476,.574,4.14,5.38,true);opening(.750,.848,4.14,5.38,true);
 // High ribbon, two distinguishable shutter fields and a central support.
 rect(.395,.925,6.53,7.20,'#675d51',.044);
 opening(.415,.648,6.57,7.135,true);opening(.668,.909,6.57,7.135,true);
 rect(.65,.665,6.55,7.17,'#6f7871',.066);
 rect(.39,.93,6.43,6.545,'#9b9d92',.080);
 // Corner ashlar strip: stop at this face; its return and the northern
 // terrace are explicitly untouched until their independent roof QA.
 for(let j=0;j<9;j++)rect(.963,.998,1.0+j*.28,1.0+j*.28+.265,ash[(j+3)%ash.length],.047);
 return count;
}
