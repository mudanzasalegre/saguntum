// Santa Anna: fronts oriented from Catastro; proportions interpret the 2018 photos.
// These are separate from surveyed doors and the cadastral footprint/collision mesh.
const PREFIX='cat-3059414YJ3935G_part';
export function santaAnnaFront(id,index){
 return id===PREFIX+'5-0'&&index===3?'church':id===PREFIX+'2-0'&&index===5?'wing':null;
}
// The outer ends of part 7 flank the nave. The northern segment is
// the link to the convent, the shorter southern one meets the uphill lane.
export function santaAnnaAisle(id,index,frame='atlas'){
 if(id!==PREFIX+'7-0')return null;
 const [north,south]=frame==='territory'?[2,8]:[6,0];
 return index===north?'northAisle':index===south?'southAisle':null;
}
// Streamed territory rings subdivide the wing at one cadastral vertex.
export function santaAnnaTerritoryFront(id,index){
 if(id===PREFIX+'5-0'&&index===3)return {kind:'church',start:3,end:0,owner:3};
 if(id===PREFIX+'2-0'&&(index===6||index===7))return {kind:'wing',start:6,end:8,owner:6};
 return null;
}
export function emitSantaAnnaFront({kind,a,b,sign,roofY,groundAt,emit,faceOffset=0}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!kind||!Number.isFinite(roofY)||length<(kind?.endsWith('Aisle')?1.8:7)||length>35)return 0;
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
 // Depth is exterior-positive. Independent reveals, slabs and returns keep
 // their shadow lines when the visitor looks along the building.
 function band(l,r,lo,hi,colour,front,back=.054,edge=colour){
  if(!(hi>lo&&r>l))return;
  rect(l,r,lo,hi,colour,front);
  for(const [a,b,c,d] of [[l,lo,r,lo],[r,lo,r,hi],[r,hi,l,hi],[l,hi,l,lo]]){
   emit([point(a,b,back),point(c,d,back),point(c,d,front),point(a,b,front)],edge);count++;
  }
 }
 const ashlar=['#bba290','#c7aa91','#bda593','#af9483','#cfb59e','#c3aa9a'];
 function courses(left,right,lo,hi,depth,pitch=.26){
  if(hi<=lo||right<=left)return;
  rect(left,right,lo,hi,'#918378',depth-.004);
  const rows=Math.max(1,Math.round((hi-lo)/pitch)),rh=(hi-lo)/rows;
  for(let i=0;i<rows;i++){
   let l=left,j=0;
   while(l<right){
    const w=(!j&&i%2?.205:.45)+.17*Math.sin(5.41*i+3.8*j)**2;
    const r=right-l<(w+.16)/length?right:l+w/length;
    if(r-l>.02/length)rect(l+.006/length,r-.006/length,lo+rh*i+.006,lo+rh*(i+1)-.006,ashlar[(j*5+i*3+i*j)%6],depth+.002*(j%3));
    l=r;j++;
   }
  }
 }
 function barred(l,r,lo,hi,n){
  band(l,r,lo,hi,'#484039',.113);
  for(const side of [l,r])band(side-.027/length,side+.027/length,lo,hi,'#9b8065',.146);
  for(let i=1;i<n;i++){
   const t=l+(r-l)*i/n;
   rect(t-.012/length,t+.012/length,lo,hi,'#302f2e',.161);
  }
  for(const t of [.09,.52,.9])band(l-.003,r+.003,lo+(hi-lo)*t-.019,lo+(hi-lo)*t+.019,'#373431',.176,.137);
 }
 if(kind==='northAisle'||kind==='southAisle'){
  const north=kind==='northAisle',bottom=Math.min(g,ground(0),ground(1))-.5;
  rect(0,1,bottom,roofY,plaster);
  courses(0,1,bottom,g+(north?1.82:2.24),.072);
  band(0,1,roofY-.16,roofY-.045,mould,.176);
  if(north){
   // The adjoining convent has a single ironwork opening in the upper
   // storey. Keep the two shopfronts and the residential panes off the wall.
   const winTop=g+(roofY-g)*.76,winBase=winTop-1.6;
   barred(.39,.63,winBase,winTop,8);
   band(.374,.646,winBase-.095,winBase,'#c7ab8f',.215);
  }else{
   // Lateral street on the higher side of the square.
   courses(0,.27,g+2.24,g+3.15,.072);
   band(.22,.255,g+4.12,g+4.67,'#48453f',.27);
   band(.147,.328,g+4.59,g+4.9,'#dbbb82',.44,.24);
   band(.13,.35,g+4.9,g+4.99,'#4e4b46',.49,.22);
  }
  return count;
 }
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
 // Frontispiece in the 2018 photographs. The centre has three soft
 // scallops between stepped shoulders, with a projecting layered coping.
 const rise=Math.min(1.86,H*.133);
 const crest=[[0,0],[.17,0],[.17,.33],[.30,.33]];
 for(const [l,r,u,v] of [[.30,.415,.33,.655],[.415,.52,.655,1],[.52,.62,1,.655],[.62,.72,.655,.33]]){
  for(let i=1;i<=7;i++)crest.push([l+(r-l)*i/7,u+(v-u)*(.5-.5*Math.cos(Math.PI*i/7))]);
 }
 crest.push([.836,.33],[.836,0],[1,0]);
 rect(0,1,Math.min(ground(0),g,ground(1))-.52,roofY,plaster);
 for(let i=0;i+1<crest.length;i++){
  const [l,h]=crest[i],[r,k]=crest[i+1];
  const u=roofY+rise*h,v=roofY+rise*k;
  if(r<=l){
   emit([point(l,u,.055),point(l,v,.055),point(l,v,-.265),point(l,u,-.265)],stone);count++;
   continue;
  }
  if(h||k){
   polygon([[l,roofY],[r,roofY],[r,v],[l,u]],plaster);
   polygon([[l,u],[r,v],[r,roofY],[l,roofY]],plaster,-.265);
  }
  for(const [lo,hi,depth,col] of [[-.19,-.121,.13,stone],[-.121,-.068,.183,mould],[-.068,.016,.224,'#d7c6a9']])
   polygon([[l,u+lo],[r,v+lo],[r,v+hi],[l,u+hi]],col,depth);
  emit([point(l,u+.016,.224),point(r,v+.016,.224),point(r,v+.016,-.265),point(l,u+.016,-.265)],mould);count++;
  emit([point(l,u-.19,.13),point(r,v-.19,.13),point(r,v-.19,.055),point(l,u-.19,.055)],stone);count++;
 }
 const w=.16,doorTop=foot+H*.24,dl=.53-w*.5,dr=.53+w*.5;
 const dado=foot+Math.min(2.35,H*.171);
 courses(0,dl-.05,Math.min(ground(0),g)-.48,dado,.072);
 courses(dr+.05,1,Math.min(ground(1),g)-.48,dado,.072);
 // Double leaf with smaller wicket on the right, and exposed stone surrounds.
 const metal='#777e86',iron='#3d4044',brass='#b69554';
 band(dl-.05,dr+.05,foot-.11,doorTop+.21,'#aa8d78',.103);
 rect(dl,dr,foot-.055,doorTop,metal,.113);
 rect(.529,.531,foot,doorTop,iron,.121);
 const wicket=foot+(doorTop-foot)*.639;
 for(let i=0;i<10;i++){
  const x=.535+i*.0069;
  rect(x,x+.00665,foot+.07,wicket,i%3===0?'#687380':'#758091',.122);
 }
 for(const x of [.534,.605])band(x-.0016,x+.0016,foot+.05,wicket,'#58616c',.145);
 for(const y of [foot+.08,foot+.325,wicket-.052])band(.534,.605,y,y+.04,'#667180',.141);
 band(.502,.51,foot+.94,foot+1.05,brass,.162,.117);
 band(.542,.548,foot+.87,foot+.986,iron,.161,.117);
 for(const [l,r] of [[dl-.05,dl],[dr,dr+.05]]){
  courses(l,r,foot,doorTop+.13,.158,.286);
  for(const [dx,depth] of [[0,.202],[.023,.182]]){
   const x=(r===dl?r-.004-dx:l+.004+dx);
   band(x-.0033,x+.0033,foot,doorTop+.12,'#b7967d',depth,.154);
  }
  for(const [y,h] of [[foot-.16,.44],[foot+.28,.08],[doorTop-.12,.13],[doorTop+.02,.078]])
   band(l-.003,r+.003,y,y+h,'#c3a78d',.203,.133);
 }
 band(dl-.05,dr+.05,doorTop,doorTop+.135,'#be9c84',.205,.12);
 band(dl-.054,dr+.054,doorTop+.135,doorTop+.347,mould,.22,.11);
 const bar=doorTop+.354;
 for(const [width,dy,depth,col] of [[.139,0,.252,stone],[.147,.07,.295,'#b49982'],[.151,.14,.338,'#d2b89e']])
  band(.53-width,.53+width,bar+dy,bar+dy+.07,col,depth,.063);
 courses(dl-.046,dr+.046,bar+.21,bar+.595,.126,.4);
 courses(.451,.609,bar+.595,foot+H*.48,.111);
 for(const t of [.423,.637]){
  band(t-.015,t+.015,bar+.51,bar+.655,'#b89b83',.163);
  band(t-.009,t+.009,bar+.655,bar+.845,'#b8a18e',.144);
  polygon(Array.from({length:10},(_,i)=>[t+.008*Math.cos(i*Math.PI/5),bar+.91+.092*Math.sin(i*Math.PI/5)]),'#ab947d',.154);
 }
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

 const sill=foot+H*.48,head=foot+H*.608;
 courses(.451,.476,sill,head,.131);
 courses(.584,.609,sill,head,.131);
 courses(.451,.609,head,foot+H*.63,.132);
 barred(.476,.584,sill,head,10);
 band(.47,.59,sill-.067,sill+.014,'#b19179',.19,.1);
 const ring=(radius,d)=>Array.from({length:24},(_,i)=>point(.53+radius/length*Math.cos(i*Math.PI/12),foot+H*.84+radius*Math.sin(i*Math.PI/12),d));
 const outer=ring(.39,.169),inner=ring(.322,.067);
 emit(inner,'#363940');count++;
 for(let i=0;i<24;i++){
  const j=(i+1)%24;
  emit([outer[i],outer[j],inner[j],inner[i]],i<12?'#a69883':'#dec7a0');count++;
 }
 // Two open arches, a tiled cornice and one suspended bell. The light
 // through each opening is the sky or the actual roof behind the wall.
 const l=.82,r=.965,m=(l+r)/2,y=roofY,step=Math.min(1.16,H*.11);
 const solid=(uv,tint,front=.19,back=-.38)=>{
  const f=uv.map(([t,h])=>point(t,h,front)),rear=uv.map(([t,h])=>point(t,h,back));
  emit(f,tint);emit(rear.slice().reverse(),tint);count+=2;
  for(let i=0;i<f.length;i++){
   const j=(i+1)%f.length;
   emit([f[j],f[i],rear[i],rear[j]],tint);count++;
  }
 };
 const block=(l,r,b,t,c,front,back)=>solid([[l,b],[r,b],[r,t],[l,t]],c,front,back);
 const arch=(radius,spring,cap,half)=>{
  const x=i=>m+Math.cos(i*Math.PI/12)*radius/length;
  const h=i=>spring+Math.sin(i*Math.PI/12)*radius;
  for(let i=0;i<12;i++)
   solid([[x(i+1),h(i+1)],[x(i),h(i)],[x(i),cap],[x(i+1),cap]],mould);
  for(const s of [-1,1]){
   const a=m+s*radius/length,b=m+s*half;
   block(Math.min(a,b),Math.max(a,b),spring,cap,mould);
  }
 };
 block(l-.012,r+.012,y,y+.116,mould,.24,-.43);
 const radius=.046*length,spring=y+step*1.35,cap=spring+radius+.135;
 for(const [a,b] of [[l,m-.046],[m+.046,r]]){
  block(a,b,y+.116,spring,plaster);
  for(let h=y+.27;h<spring;h+=.235)block(a,b,h,h+.026,stone,.215,.173);
 }
 arch(radius,spring,cap,(r-l)*.5);
 for(let i=0;i<3;i++)block(l-.004*(i+1),r+.004*(i+1),cap+i*.073,cap+(i+1)*.073,i===1?'#c2af8d':mould,.241+i*.055,-.45);
 const apex=cap+.22+step*1.64,smallBase=cap+.22,smallTop=smallBase+.385*step;
 const shoulder=smallTop+.023*length+.071;
 for(const sign of [-1,1]){
  const a=m+sign*.057,b=m+sign*.023,tip=m+sign*.034;
  solid([[a,smallBase],[b,smallBase],[b,smallTop],[tip,smallTop]],plaster);
  solid([[tip,smallTop],[b,smallTop],[b,shoulder],[m+sign*.025,shoulder]],plaster);
 }
 arch(.023*length,smallTop,shoulder,.023);
 solid([[m-.025,shoulder],[m+.025,shoulder],[m,apex]],mould);
 const bellY=y+.58*step;
 for(const [h0,r0,h1,r1] of [[0,.23,.06,.22],[.06,.22,.11,.165],[.11,.165,.33,.13],[.33,.13,.385,.074]]){
  const at=(i,h,rad)=>point(m+Math.cos(i*Math.PI/6)*rad/length,bellY+h,-.08+Math.sin(i*Math.PI/6)*rad);
  for(let i=0;i<12;i++){
   emit([at(i,h0,r0),at(i+1,h0,r0),at(i+1,h1,r1),at(i,h1,r1)],'#493f36');count++;
  }
 }
 block(m-.004,m+.004,bellY-.057,bellY+.412,'#514132',-.045,-.115);
 block(m-.034,m+.034,bellY+.382,bellY+.485,shade,.015,-.175);
 block(m-.005,m+.005,bellY+.485,spring+.058,iron,-.025,-.135);
 for(const [centre,baseY,scale] of [[m,apex-.026,.67],[.52,y+rise,.85]]){
  const w=.018/length;
  block(centre-w,centre+w,baseY,baseY+scale,iron,.076,.04);
  block(centre-.19/length,centre+.19/length,baseY+scale*.65,baseY+scale*.65+.03,iron,.077,.041);
 }
 return count;
}
