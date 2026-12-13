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
  batch.raw(K(kind),walls,tint);
  batch.raw(K('ashlar'),cheeks,.76);
  batch.raw(K('gate-timber'),backing,.33);
  if(iron.length)batch.raw(K('metal'),iron,.84);
  sideWindows.push({side:east?'east':'west',width:w,height:h,sill,depth,closed:true,center:P(mid,sill+h*.5)});
  return true;
 }
 function edgeWalls(poly,low,top,kind,tint,skip=()=>false,sideDetail=false){
  const winding=area(poly)>0,pos=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   if(skip(a,b)||sideDetail&&windowWall(a,b,low,top,kind,tint,winding))continue;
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
 edgeWalls(body,p=>Math.min(base,heightAt(p.x,p.z)-.20),()=>eave,'stone',.92,()=>false,true);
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
 boxAt('worn-ashlar',span/2,.095,eave-.07,span,.14,.29,.93);
 boxAt('ashlar',span/2,.14,cap+.035,span,.07,.29,.86);
 const columns=[];
 for(let i=0;i<COLUMNS;i++){
  const u=.49+(span-.98)*i/(COLUMNS-1),side=.49,p=pt(u,side);
  const Kc=K('worn-ashlar');
  boxAt('ashlar',u,side,deck+.098,.67,.196,.67,.88);
  batch.cylinder(Kc,p.x,foot-.060,p.z,.235,.273,.12,.87,detail==='full'?16:10);
  const head=cap-.16,h=head-foot;
  batch.cylinder(Kc,p.x,foot+h/2,p.z,.194,.233,h,.91,detail==='full'?18:10);
  batch.cylinder(Kc,p.x,head+.05,p.z,.245,.201,.10,.95,detail==='full'?16:10);
  boxAt('ashlar',u,side,cap-.032,.52,.064,.52,.92);
  columns.push([p.x,p.z]);
 }
 // Dark panels read from the photograph, not doors that open into an
 // assumed interior. Their side reveals are kept inside the fitted lip.
 for(const t of [.22,.50,.78])boxAt('gate-timber',span*t,DEPTH-.021,deck+1.23,.83,2.38,.043,.55);
 return {base,top:eave+rise,eaveHeight:eave,terrainMaximum,period:'modern',polygon:poly,
  roof:{type:'pitched',ridgeHeight:eave+rise,portico:'flat',porticoDepth:DEPTH,columnCount:columns.length,
  source:'ICV 2025; dated photographs 2014/2020; press photo May 2026',elevation:'visual-estimate'},
  portico:{columns,porch,physicalAccess:false,openBays:columns.length-1,sideWindows}
 };
}
