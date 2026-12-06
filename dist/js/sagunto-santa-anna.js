// Santa Anna: fronts oriented from Catastro; proportions interpret the 2018 photos.
// These are separate from surveyed doors and the cadastral footprint/collision mesh.
const PREFIX='cat-3059414YJ3935G_part';
export function santaAnnaFront(id,index){
 return id===PREFIX+'5-0'&&index===3?'church':id===PREFIX+'2-0'&&index===5?'wing':null;
}
// Streamed territory rings subdivide the wing at one cadastral vertex.
export function santaAnnaTerritoryFront(id,index){
 if(id===PREFIX+'5-0'&&index===3)return {kind:'church',start:3,end:0,owner:3};
 if(id===PREFIX+'2-0'&&(index===6||index===7))return {kind:'wing',start:6,end:8,owner:6};
 return null;
}
export function emitSantaAnnaFront({kind,a,b,sign,roofY,groundAt,emit,faceOffset=0}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!kind||!Number.isFinite(roofY)||length<7||length>35)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 // Both matched Catastro fronts face east. Reverse their original ordering
 // only so v=0 is the south (left when standing in the plaza).
 const start=a.z>b.z?a:b,end=start===a?b:a;
 const ground=t=>groundAt(start.x+(end.x-start.x)*t,start.z+(end.z-start.z)*t);
 const point=(t,y,depth=.055)=>[start.x+(end.x-start.x)*t+nx*(depth+faceOffset),y,start.z+(end.z-start.z)*t+nz*(depth+faceOffset)];
 const plaster='#e1d8be',stone='#b2a08c',shade='#52483e',dark='#343331',mould='#eae0ca';
 let count=0;
 const polygon=(points,color,near=.055)=>{emit(points.map(([t,h])=>point(t,h,near)),color);count++;};
 const rect=(l,r,lo,hi,col,z)=>{if(hi>lo)polygon([[l,lo],[r,lo],[r,hi],[l,hi]],col,z);};
 const g=ground(.5);
 if(!Number.isFinite(g)||roofY-g<3)return 0;
 if(kind==='wing'){
  const intervals=12;
  for(let i=0;i<intervals;i++){
   const l=i/intervals,r=(i+1)/intervals;
   const gl=ground(l),gr=ground(r);
   polygon([[l,gl-.35],[r,gr-.35],[r,roofY],[l,roofY]],plaster);
   polygon([[l,gl-.35],[r,gr-.35],[r,gr+.58],[l,gl+.58]],stone,.067);
  }
  // Restrained interpretive openings, not a counted window schedule.
  for(const [t,h] of [[.11,.74],[.26,.69],[.40,.73],[.58,.72],[.73,.67],[.86,.68],[.20,.34],[.51,.35],[.78,.30]]){
   const y=g+(roofY-g)*h,w=.32/length;
   rect(t-w,t+w,y-.55,y+.55,dark,.072);
   rect(t-w-.002,t+w+.002,y-.62,y-.54,stone,.081);
  }
  rect(0,1,roofY-.20,roofY-.08,'#9b795a',.15);
  return count;
 }
 const foot=g+.15,H=roofY-foot;
 // Light plaster with stepped shoulders and a rounded centre. The moulding
 // is layered and follows the photographed silhouette rather than a gable.
 const crest=[[0,0],[.17,0],[.17,.28],[.28,.28],[.33,.53],[.39,.53],[.43,.78],[.48,.93],[.53,1],[.58,.92],[.63,.74],[.67,.53],[.71,.53],[.76,.28],[.84,.28],[.84,0],[1,0]];
 const rise=Math.min(1.7,H*.14);
 polygon([[0,Math.min(ground(0),g)-.3],[1,Math.min(ground(1),g)-.3],[1,roofY],[0,roofY]],plaster);
 for(let i=0;i+1<crest.length;i++){
  const [l,h]=crest[i],[r,k]=crest[i+1];if(r<=l)continue;
  const u=roofY+rise*h,v=roofY+rise*k;
  if(h||k)polygon([[l,roofY],[r,roofY],[r,v],[l,u]],plaster);
  polygon([[l,u-.12],[r,v-.12],[r,v],[l,u]],mould,.14);
 }
 const w=.16,doorTop=foot+H*.24;
 rect(.53-w*.5-.025,.53+w*.5+.025,foot,doorTop+.21,stone,.15);
 rect(.53-w*.5,.53+w*.5,foot,doorTop,dark,.17);
 rect(.53-w*.63,.53+w*.63,doorTop+.14,doorTop+.36,mould,.22);
 // Two distinct stone details, matched between the 2018 frontage and
 // the 2023 SEMCV worksheet. Their proportions are not survey dimensions.
 const markY=doorTop+.225,glyphs=[
  [[[.68,0],[.68,1]],[[.30,.75],[.68,1]]],
  [[[.12,1],[.89,1]],[[.89,1],[.39,0]]],
  [[[.83,1],[.22,.68]],[[.22,.68],[.17,.13]],[[.17,.13],[.73,.12]],[[.73,.12],[.78,.53]],[[.78,.53],[.22,.55]]],
  [[[.22,1],[.78,1]],[[.78,1],[.78,0]],[[.78,0],[.22,0]],[[.22,0],[.22,1]],[[.22,.51],[.78,.51]]]
 ];
 for(let i=0;i<glyphs.length;i++)for(const [[ax,ay],[bx,by]] of glyphs[i]){
  const X=x=>(.53+(i-1.5)*.084/length+(x-.5)*.064/length);
  const x=X(ax),v=X(bx),y=markY+.092*ay,h=markY+.092*by;
  const dx=(v-x)*length,dy=h-y,n=Math.hypot(dx,dy),thick=.006;
  const P=dy/n*thick/length,Q=-dx/n*thick;
  polygon([[x-P,y-Q],[v-P,h-Q],[v+P,h+Q],[x+P,y+Q]],'#8f795f',.223);
 }
 const plaqueL=.681,plaqueR=.708,plaqueTop=doorTop+.31;
 rect(plaqueL,plaqueR,plaqueTop-.25,plaqueTop,'#625f55',.078);
 rect(plaqueL-.002,plaqueR+.002,plaqueTop-.012,plaqueTop+.037,'#787066',.109);

 rect(.451,.609,foot+H*.46,foot+H*.63,stone,.11);
 rect(.476,.584,foot+H*.48,foot+H*.608,shade,.13);
 const oculus=(w,h)=>Array.from({length:18},(_,i)=>[.53+w*Math.cos(i*Math.PI/9),foot+H*.84+h*Math.sin(i*Math.PI/9)]);
 polygon(oculus(.033,.44),stone,.102);
 polygon(oculus(.024,.32),dark,.12);
 // The belfry sits at the north end; build the two openings as gaps,
 // with side stiles, crossbars and triangular margins (not black panels).
 const l=.82,r=.965,m=(l+r)/2,y=roofY,step=Math.min(1.1,H*.11);
 const solid=(uv,tint)=>{
  const front=uv.map(([t,h])=>point(t,h,.19)),rear=uv.map(([t,h])=>point(t,h,-.38));
  emit(front,tint);emit(rear.slice().reverse(),tint);count+=2;
  for(let i=0;i<front.length;i++){
   const j=(i+1)%front.length;
   emit([front[j],front[i],rear[i],rear[j]],tint);count++;
  }
 };
 const block=(l,r,b,t,c)=>solid([[l,b],[r,b],[r,t],[l,t]],c);
 block(l,r,y,y+.15,mould);
 block(l,l+.026,y+.15,y+1.23*step,plaster);
 block(r-.026,r,y+.15,y+1.23*step,plaster);
 block(l,r,y+1.1*step,y+1.4*step,mould);
 solid([[l,y+1.35*step],[l+.029,y+1.35*step],[m,y+2.42*step],[m,y+2.75*step]],plaster);
 solid([[r-.029,y+1.35*step],[r,y+1.35*step],[m,y+2.75*step],[m,y+2.42*step]],plaster);
 rect(m-.018,m+.018,y+.56*step,y+1.05*step,shade,.14);
 rect(m-.023,m+.023,y+.48*step,y+.58*step,shade,.14);
 return count;
}
