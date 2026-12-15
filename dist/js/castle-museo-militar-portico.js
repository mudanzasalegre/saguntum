import {MUSEUM_EAST_COAT,batchMuseumWallCoat,MUSEUM_SHAFT_FINISH,batchMuseumShaft,MUSEUM_PORCH_WALL} from './castle-museo-militar-render.js';
// Museo Histórico-Militar, plaza de Armas. The model preserves the mapped
// outer footprint (OSM 82897960). The front lip and split in the roof were
// distinguished in the 2025 ICV orthophoto; columns are visible in 2014/2020
// photographs and the May 2026 press image. Heights are visual estimates.
export const MILITARY_MUSEUM_ID = '82897960';
const EDGE = [[-.2770634,39.6758119],[-.2769535,39.6758305]];
const DEPTH = 3.78;
const COLUMNS = 6;
export function buildMilitaryMuseumPortico({THREE,batch,keyFor,project,heightAt,poly,regionId,component,detail}) {
 if(poly.length<4||detail==='context')return null;
 const [A,B]=EDGE.map(p=>project(...p));
 const dx=B.x-A.x,dz=B.z-A.z,span=Math.hypot(dx,dz),tx=dx/span,tz=dz/span,yaw=-Math.atan2(dz,dx);
 const pt=(u,v)=>({x:A.x+tx*u-tz*v,z:A.z+tz*u+tx*v});
 const along=p=>(p.x-A.x)*tx+(p.z-A.z)*tz;
 const cross=p=>(p.z-A.z)*tx-(p.x-A.x)*tz;
 const ext=poly.map(cross),backDepth=Math.max(...ext);
 if(span<8||span>12||Math.abs(Math.min(...ext))>.37||backDepth<8||backDepth>17)return null;
 const terrainMaximum=Math.max(...poly.map(q=>heightAt(q.x,q.z)));
 const base=terrainMaximum+.08,eave=base+4.0,deck=base+.145,cap=eave-.25,foot=deck+.28;
 const K=kind=>keyFor(regionId,component,'modern',kind);
 const crossClip=(poly,at,sign)=>{
  const out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],u=(cross(a)-at)*sign,v=(cross(b)-at)*sign;
   if(u>=-1e-8)out.push(a);
   if(u*v< -1e-16){const t=u/(u-v);out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}
  }
  return out;
 };
 const porch=crossClip(poly,DEPTH,-1),body=crossClip(poly,DEPTH,1);
 if(porch.length<3||body.length<3)return null;
 const area=poly=>poly.reduce((v,p,i)=>v+p.x*poly[(i+1)%poly.length].z-poly[(i+1)%poly.length].x*p.z,0);
 const v=(p,y)=>[p.x,y,p.z];
 const face=(g,a,b,c,d)=>g.push(...a,...b,...c,...a,...c,...d);
 const boxAt=(kind,u,v,y,w,h,d,tint)=>{
  const p=pt(u,v);batch.box(K(kind),p.x,y,p.z,w,h,d,yaw,tint);
 };
 function capPoly(poly,y,kind,tint,up=true){
  const indices=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p.x,p.z)),[]),pos=[];
  for(const tri of indices){
   const [a,b,c]=tri.map(i=>poly[i]),s=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
   for(const p of (s>0)===up?[a,c,b]:[a,b,c])pos.push(...v(p,y(p)));
  }
  batch.raw(K(kind),pos,tint);
 }
 // Both side faces show one dark, gridded window under the gable, not
 // one of the annex openings. Dimensions and rebate remain visual estimates.
 const sideWindows=[];
 function windowWall(a,b,low,top,kind,tint,winding){
  const c0=cross(a),c1=cross(b);
  const u0=along(a),u1=along(b);
  const loDepth=Math.min(c0,c1),hiDepth=Math.max(c0,c1);
  if(Math.abs(loDepth-DEPTH)>.04||hiDepth<9)return false;
  const east=Math.min(u0,u1)>span-.24&&Math.max(u0,u1)<span+1.7;
  const west=Math.max(Math.abs(u0),Math.abs(u1))<.64;
  if(east===west)return false;
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),sign=winding?1:-1;
  const nx=sign*dz/len,nz=-sign*dx/len;
  const mid=((east?8.06:8.61)-c0)/(c1-c0),w=east?1.09:1.04,h=east?1.33:1.42;
  const l=mid-w/(2*len),r=mid+w/(2*len),sill=base+(east?1.13:1.02),head=sill+h,depth=.14;
  if(l<.10||r>.90||head>Math.min(top(a),top(b))-.30||sill<Math.max(low(a),low(b))+.3)return false;
  const P=(u,y,recess=0)=>[a.x+dx*u-nx*recess,y,a.z+dz*u-nz*recess];
  const lerp=(x,y,t)=>x+(y-x)*t,lower=t=>lerp(low(a),low(b),t),upper=t=>lerp(top(a),top(b),t);
  const front=(p,u0,u1,y0,y1,y2,y3,recess=0)=>{
   const q=[P(u0,y0,recess),P(u1,y1,recess),P(u1,y2,recess),P(u0,y3,recess)];
   if(winding)face(p,q[1],q[0],q[3],q[2]);else face(p,...q);
  };
  const walls=[],cheeks=[],backing=[],iron=[];
  for(const [a,b] of [[0,l],[r,1]])front(walls,a,b,lower(a),lower(b),upper(b),upper(a));
  front(walls,l,r,lower(l),lower(r),sill,sill);
  front(walls,l,r,head,head,upper(r),upper(l));
  function inside(p,q,n){
   const u=q[1].map((x,i)=>x-q[0][i]),v=q[2].map((x,i)=>x-q[0][i]);
   const d=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];
   if(d<0)face(p,q[0],q[3],q[2],q[1]);else face(p,...q);
  }
  for(const [u,dir] of [[l,1],[r,-1]])
   inside(cheeks,[P(u,sill),P(u,sill,depth),P(u,head,depth),P(u,head)],[dir*dx,0,dir*dz]);
  for(const [y,dir] of [[sill,1],[head,-1]])
   inside(cheeks,[P(l,y),P(r,y),P(r,y,depth),P(l,y,depth)],[0,dir,0]);
  front(backing,l,r,sill,sill,head,head,depth);
  const grid=(x,y)=>P(l+(r-l)*x/w,sill+y,depth*.53);
  if(detail==='full'){
   // The grille reads as dark diamonds. The photographed wire spacing is not
   // resolved exactly, so use a conservative rhythm instead of a wire count.
   for(const slope of [-1,1])for(let i=-16;i<=17;i++){
    const intercept=i*.138;
    const left=Math.max(.025,slope>0?-intercept+.025:intercept-h+.025);
    const right=Math.min(w-.025,slope>0?h-intercept-.025:intercept-.025);
    if(right-left<.02)continue;
    const k=x=>slope*x+intercept;
    const q=[grid(left,k(left)-.008),grid(right,k(right)-.008),grid(right,k(right)+.008),grid(left,k(left)+.008)];
    if(winding)face(iron,q[1],q[0],q[3],q[2]);else face(iron,...q);
   }
   if(east)front(iron,mid-.014/len,mid+.014/len,sill,sill,head,head,depth*.50);
  }
  if(east)batchMuseumWallCoat(THREE,batch,K(MUSEUM_EAST_COAT.key),walls,{cross,dMin:loDepth,dMax:hiDepth,yMin:Math.min(low(a),low(b)),yMax:Math.max(top(a),top(b))},tint);
  else batch.raw(K(kind),walls,tint);
  batch.raw(K('ashlar'),cheeks,.76);
  batch.raw(K('gate-timber'),backing,.33);
  if(iron.length)batch.raw(K('metal'),iron,.84);
  sideWindows.push({side:east?'east':'west',width:w,height:h,sill,depth,closed:true,center:P(mid,sill+h*.5)});
  return true;
 }
 const frontDoors=[];
 // Delso's 3 Jan 2015 front shows three dark closures. The side grilles
 // use stacked arcuate wire. Only the centre has a smaller grille over
 // the studded lower leaves. Push them into the face, not behind it.
 function frontWall(a,b,low,top,kind,tint){
  if([a,b].some(p=>Math.abs(cross(p)-DEPTH)>1e-5))return false;
  const [l,h]=[a,b].sort((a,b)=>along(a)-along(b));
  const u0=along(l),u1=along(h),p0=low(l),p1=low(h),ceil=top(l),sill=deck+.025,recess=.15;
  if(u1-u0<span-.85||Math.abs(top(h)-ceil)>.01||sill<Math.max(p0,p1)+.04)return false;
  const P=(u,y,v=0)=>{const a=pt(u,DEPTH+v);return [a.x,y,a.z];};
  const below=u=>p0+(p1-p0)*(u-u0)/(u1-u0);
  const defs=[{t:.22,w:.99,h:2.43,type:'side'},{t:.50,w:1.26,h:2.62,type:'centre'},{t:.78,w:1.13,h:2.54,type:'side'}];
  const openings=defs.map(item=>({...item,lo:span*item.t-item.w/2,hi:span*item.t+item.w/2}));
  if(openings[0].lo<u0+.12||openings.at(-1).hi>u1-.12||Math.max(...defs.map(x=>sill+x.h))>ceil-.30)return false;
  const wall=[],jamb=[],plate=[],grilles=[],corners=[],studs=[];
  const field=(out,a,b,al,ar,bl,br,v=0)=>face(out,P(b,ar,v),P(a,al,v),P(a,bl,v),P(b,br,v));
  const safeQuad=(out,a,b,c,d,normal)=>{
   const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
   const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   if(cross.reduce((d,x,i)=>d+x*normal[i],0)>0)face(out,a,b,c,d);else face(out,a,d,c,b);
  };
  let cursor=u0;
  for(const def of openings){
   const {lo,hi,h,type}=def,head=sill+h,centre=type==='centre';
   field(wall,cursor,lo,below(cursor),below(lo),ceil,ceil);
   field(wall,lo,hi,below(lo),below(hi),sill,sill);
   field(wall,lo,hi,head,head,ceil,ceil);
   for(const [u,sign] of [[lo,1],[hi,-1]])safeQuad(jamb,P(u,sill),P(u,sill,recess),P(u,head,recess),P(u,head),[tx*sign,0,tz*sign]);
   safeQuad(jamb,P(lo,sill),P(hi,sill),P(hi,sill,recess),P(lo,sill,recess),[0,1,0]);
   safeQuad(jamb,P(lo,head),P(lo,head,recess),P(hi,head,recess),P(hi,head),[0,-1,0]);
   const frameDepth=recess-.033,gridBottom=centre?head-.67:sill+.045,mid=(lo+hi)/2;
   field(plate,lo,hi,sill,sill,head,head,recess);
   const bar=(out,a,b,y,h,v=frameDepth)=>field(out,a,b,y,y,y+h,y+h,v);
   // Smooth jamb strip and rectangular perimeter, with a central upright
   // pattern in the photograph. The plane behind each grille stays closed.
   for(const u of [lo+.023,mid,hi-.029])bar(corners,u-.013,u+.013,sill,head-sill);
   bar(corners,lo,hi,head-.034,.030);
   bar(corners,lo,hi,sill+.012,.025);
   if(centre)bar(corners,lo,hi,gridBottom-.027,.042);
   if(detail==='full'){
    const a=lo+.034,b=hi-.034,top=head-.047,r=.095,stepY=.105,band=.012;
    function segment(x,y,u,v){
     const n=Math.hypot(u-x,v-y),dx=(v-y)*band/n,dz=(x-u)*band/n;
     const w=frameDepth-.004,q=(a,b)=>P(a,b,w);
     safeQuad(grilles,q(x-dx,y-dz),q(u-dx,v-dz),q(u+dx,v+dz),q(x+dx,y+dz),[tz,0,-tx]);
    }
    for(let row=0;gridBottom+row*stepY+r<top;row++)for(let u=a+(row%2)*r;u+2*r<=b+.005;u+=2*r){
     const arc=t=>[u+r-r*Math.cos(t),gridBottom+row*stepY+.114*Math.sin(t)];
     for(let k=0;k<6;k++){const [x,y]=arc(k*Math.PI/6),[v,z]=arc((k+1)*Math.PI/6);segment(x,y,v,z);}
    }
    if(centre){
     for(let i=1;i<=6;i++)for(let j=1;j<=6;j++){
      const u=lo+(hi-lo)*i/7,y=sill+(gridBottom-sill)*j/7,d=.021,v=frameDepth-.008;
      if(Math.abs(u-mid)>.08)safeQuad(studs,P(u-d,y,v),P(u,y+d,v),P(u+d,y,v),P(u,y-d,v),[tz,0,-tx]);
     }
    }
   }
   cursor=hi;
   frontDoors.push({type,lo,hi,sill,head,depth:recess,closed:true,center:P(mid,(sill+head)*.5)});
  }
  field(wall,cursor,u1,below(cursor),below(u1),ceil,ceil);
  batchMuseumWallCoat(THREE,batch,K(MUSEUM_PORCH_WALL.key),wall,{cross:along,dMin:u0,dMax:u1,yMin:Math.min(p0,p1),yMax:ceil},tint);
  batch.raw(K('ashlar'),jamb,.77);
  batch.raw(K('gate-timber'),plate,.52);
  batch.raw(K('metal'),corners,.67);
  if(grilles.length)batch.raw(K('metal'),grilles,.90);
  if(studs.length)batch.raw(K('worn-ashlar'),studs,.77);
  return true;
 }
 function edgeWalls(poly,low,top,kind,tint,skip=()=>false,sideDetail=false,frontDetail=false){
  const winding=area(poly)>0,pos=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   if(skip(a,b)||(frontDetail&&frontWall(a,b,low,top,kind,tint))||(sideDetail&&windowWall(a,b,low,top,kind,tint,winding)))continue;
   if(winding)face(pos,v(b,low(b)),v(a,low(a)),v(a,top(a)),v(b,top(b)));
   else face(pos,v(a,low(a)),v(b,low(b)),v(b,top(b)),v(a,top(a)));
  }
  batch.raw(K(kind),pos,tint);
 }
 const roofRidge=(DEPTH+backDepth)/2,rise=1.49;
 const roofY=p=>eave+rise*Math.max(0,1-Math.abs(cross(p)-roofRidge)/((backDepth-DEPTH)/2));
 for(const side of [-1,1]){
  const half=crossClip(body,roofRidge,side);
  capPoly(half,roofY,'tile',side>0?.83:.79);
  edgeWalls(half,()=>eave,roofY,'ashlar',.88,(a,b)=>Math.abs(cross(a)-roofRidge)<1e-5&&Math.abs(cross(b)-roofRidge)<1e-5);
 }
 edgeWalls(body,p=>Math.min(base,heightAt(p.x,p.z)-.20),()=>eave,'stone',.92,()=>false,true,true);
 // At the east gable, two strands separate the triangular field from
 // the window wall. The two raking edges have a much thinner lip; keep
 // its top below the roof plane. This is a visual profile, not a survey.
 const eastGable=[];
 const winding=area(body)>0;
 for(let i=0;i<body.length;i++){
  const a=body[i],b=body[(i+1)%body.length],d0=cross(a),d1=cross(b);
  if(Math.abs(Math.min(d0,d1)-DEPTH)>.04||Math.max(d0,d1)<9||
   Math.min(along(a),along(b))<=span-.24||Math.max(along(a),along(b))>=span+1.7)continue;
  const dx=b.x-a.x,dz=b.z-a.z,scale=Math.hypot(dx,dz),sign=winding?1:-1;
  const nx=sign*dz/scale,nz=-sign*dx/scale;
  const at=t=>({x:a.x+dx*t,z:a.z+dz*t});
  const P=(u,y,v)=>{const a=at(u);return [a.x+nx*v,y,a.z+nz*v];};
  const mould=(lo,hi,profile,depth,kind,tint,label)=>{
   const [bot0,top0]=profile(lo),[bot1,top1]=profile(hi),back=-.012;
   if(hi-lo<.005||bot0>=top0||bot1>=top1)return;
   const q=[P(lo,bot0,depth),P(hi,bot1,depth),P(hi,top1,depth),P(lo,top0,depth)];
   const r=[P(lo,bot0,back),P(hi,bot1,back),P(hi,top1,back),P(lo,top0,back)];
   const out=[],side=(a,b,c,d)=>winding?face(out,d,c,b,a):face(out,a,b,c,d);
   side(...q);side(q[3],q[2],r[2],r[3]);side(r[0],r[1],q[1],q[0]);side(r[0],q[0],q[3],r[3]);side(q[1],r[1],r[2],q[2]);
   batch.raw(K(kind),out,tint);
   eastGable.push({profile:label,projection:depth,a:q[0],b:q[1]});
  };
  mould(.017,.984,()=>[eave-.237,eave-.164],.057,'ashlar',.88,'lower-rule');
  mould(.010,.991,()=>[eave-.160,eave-.077],.084,'worn-ashlar',.90,'upper-rule');
  const peak=(roofRidge-d0)/(d1-d0);
  if(peak>.02&&peak<.98){
   const rake=t=>{const y=roofY(at(t));return [Math.max(eave-.072,y-.132),y-.033];};
   mould(.013,peak,rake,.063,'ashlar',.93,'raking-left');
   mould(peak,.987,rake,.063,'ashlar',.93,'raking-right');
  }
 }
 edgeWalls(porch,p=>Math.min(base-.06,heightAt(p.x,p.z)-.17),()=>deck,'ashlar',.87,(a,b)=>[a,b].every(p=>Math.abs(cross(p)-DEPTH)<.00001));
 capPoly(porch,()=>deck,'paving',.90);
 edgeWalls(porch,()=>cap,()=>eave,'ashlar',.93,(a,b)=>[a,b].every(p=>Math.abs(cross(p)-DEPTH)<.00001));
 capPoly(porch,()=>cap,'ashlar',.84,false);
 capPoly(porch,()=>eave,'roof',.91);
 // Seen beneath the flat porch in the 2014 frontal photograph and Delso's
 // January 2015 view. Only the visible downstands, not a structural survey:
 // continue them behind the front rank inside the existing porch footprint.
 for(let i=1;i<COLUMNS-1;i++){
  const u=.49+(span-.98)*i/(COLUMNS-1),lo=.54,hi=DEPTH-.045,w=.23;
  const fits=(u,v)=>{
   const p=pt(u,v);let inside=false;
   for(let j=0,k=porch.length-1;j<porch.length;k=j++){
    const a=porch[j],b=porch[k];
    if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)inside=!inside;
   }
   return inside;
  };
  if([u-w/2,u+w/2].every(x=>fits(x,lo)&&fits(x,hi)))
   boxAt('plaster',u,(lo+hi)/2,cap-.045,w,.102,hi-lo,i%2?.85:.88);
 }

 // Only a narrow stone lip goes forward of the slab. No triangular front
 // faces, no inserted wall between columns, and no open room behind it.
 // Delso's 2015 view distinguishes the narrow cornice, exposed smooth
 // frieze, and lower bead. Keep the existing slab/eave and the column datum.
 boxAt('worn-ashlar',span/2,.095,eave-.042,span,.084,.29,.93);
 boxAt('ashlar',span/2,.14,cap+.018,span,.036,.29,.86);
 // Shallow, dark area between the central columns, as photographed in 2015.
 // Do not engrave the inscription visible only in the published 1925 image.
 const friezeCentre={u:span*.5,y:cap+.109,width:.194,height:.120};
 function friezeFinish(u0,u1,y0,y1,tone){
  const at=(u,y)=>v(pt(u,-.004),y),p=[];
  face(p,at(u1,y0),at(u0,y0),at(u0,y1),at(u1,y1));
  batch.raw(K('ashlar'),p,tone);
 }
 friezeFinish(.025,span-.025,cap+.044,cap+.054,.76);
 if(detail==='full')friezeFinish(friezeCentre.u-friezeCentre.width*.5,friezeCentre.u+friezeCentre.width*.5,
  friezeCentre.y-friezeCentre.height*.5+.011,friezeCentre.y+friezeCentre.height*.5,.70);
 const columns=[];
 for(let i=0;i<COLUMNS;i++){
  const u=.49+(span-.98)*i/(COLUMNS-1),side=.49,p=pt(u,side);
  const Kc=K('worn-ashlar');
  boxAt('ashlar',u,side,deck+.098,.67,.196,.67,.88);
  // The visible base in the dated oblique photos reads as a rounded
  // moulding with a shallow neck, not a straight cone. This is a visual
  // profile inside the previous envelope, not a measured section.
  const baseProfile=[[0,0],[.273,0],[.273,.039],[.272,.048],[.269,.056],
   [.263,.065],[.254,.075],[.244,.086],[.237,.097],[.235,.108],[.235,.120],[0,.120]];
  const baseMoulding=new THREE.LatheGeometry(baseProfile.map(([r,y])=>new THREE.Vector2(r,y)),detail==='full'?16:10);
  batch.geometry(Kc,baseMoulding,new THREE.Matrix4().makeTranslation(p.x,foot-.120,p.z),.87);
  baseMoulding.dispose();
  const head=cap-.16,h=head-foot;
  batchMuseumShaft(THREE,batch,K(MUSEUM_SHAFT_FINISH.key),p.x,foot+h/2,p.z,.194,.233,h,detail==='full'?18:10,i);
  // The head reads as a low collar, a recess and a fuller rim below the
  // square top. This is a local visual profile, within the old envelope.
  const profile=[[0,0],[.201,0],[.215,.010],[.215,.021],[.205,.030],
   [.205,.040],[.215,.050],[.228,.062],[.245,.079],[.245,.10],[0,.10]];
  const capital=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),detail==='full'?16:10);
  batch.geometry(Kc,capital,new THREE.Matrix4().makeTranslation(p.x,head,p.z),.95);
  capital.dispose();
  boxAt('ashlar',u,side,cap-.032,.52,.064,.52,.92);
  columns.push([p.x,p.z]);
 }
 // Dark panels read from the photograph, not doors that open into an
 // assumed interior. Their side reveals are kept inside the fitted lip.
 if(!frontDoors.length)for(const t of [.22,.50,.78])boxAt('gate-timber',span*t,DEPTH-.021,deck+1.23,.83,2.38,.043,.55);
 return {base,top:eave+rise,eaveHeight:eave,terrainMaximum,period:'modern',polygon:poly,
  roof:{type:'pitched',ridgeHeight:eave+rise,portico:'flat',porticoDepth:DEPTH,columnCount:columns.length,
  source:'ICV 2025; dated photographs 2014/2020; press photo May 2026',elevation:'visual-estimate'},
  portico:{columns,porch,physicalAccess:false,openBays:columns.length-1,sideWindows,frontDoors,eastGable}
 };
}
