// Current furniture at the observed south and east edges of the Forum excavation.
// Source: SEGIPSA gallery photo 6 (linked, not copied); alignment: ICV 2025.
// Heights and individual spacings are visual approximations, not a survey.
const metalComponent='foro-proteccion-sur-2025',eastComponent='foro-proteccion-este-2025',lectern='foro-atril-2025';
const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});

export function appendForumFurniture({point,batch,keyFor,heightAt,qa,forumGrade}){
 const key=(id,kind)=>keyFor('armas',id,'modern',kind);
 // The south fence stays as previously documented; do not close the whole ruin or add
 // an inferred gate. Avoid crossing the gravel strip towards the portal.
 const a=point(714,654),b=point(842,621);
 function fence(a,b,id,caption){
  const length=Math.hypot(b.x-a.x,b.z-a.z);
  const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length,nx=-dz,nz=dx;
  const at=(s,v)=>({x:a.x+dx*s+nx*v,z:a.z+dz*s+nz*v});
  const base=q=>forumGrade(q)+.19;
  const y=(s,h,v)=>{const q=at(s,v);return[q.x,base(q)+h,q.z];};
  const rail=(out,s0,s1,v,half,h,thick)=>{
   const a=y(s0,h,v-half),b=y(s1,h,v-half),c=y(s1,h,v+half),d=y(s0,h,v+half);
   const a1=y(s0,h+thick,v-half),b1=y(s1,h+thick,v-half),c1=y(s1,h+thick,v+half),d1=y(s0,h+thick,v+half);
   quad(out,b,a,a1,b1);quad(out,d,c,c1,d1);quad(out,a1,d1,c1,b1);
  };
  const face=[],walkingRails=[],n=Math.max(1,Math.ceil(length/1.76)),kind=key(id,'shelter-grey');
  const baseDo=(x,h,v=0)=>{const q=at(x,v);return base(q)+h;};
  for(let i=0;i<n;i++){
   const l=length*i/n,r=length*(i+1)/n;
   // Represent only the installed metal between the existing posts. Thin
   // bars and low rails are too narrow for the generic wall-section sampler.
   walkingRails.push(...y(l,.36,0),...y(r,.36,0));
   rail(face,l,r,0,.022,.89,.036);
   rail(face,l,r,0,.017,.127,.025);
   const bars=Math.max(1,Math.round((r-l)/.118)-1);
   for(let j=1;j<=bars;j++){
    const s=l+(r-l)*j/(bars+1),q=at(s,0),h=.89-.152;
    batch.box(kind,q.x,baseDo(s,.152+h/2),q.z,.016,h,.016,-Math.atan2(dz,dx),.94);
   }
  }
  for(let i=0;i<=n;i++){
   const s=i*length/n,q=at(s,0);
   batch.box(kind,q.x,baseDo(s,.461),q.z,.039,.922,.039,-Math.atan2(dz,dx),.89);
   batch.box(kind,q.x,baseDo(s,.021),q.z,.10,.018,.105,-Math.atan2(dz,dx),.86);
  }
  batch.raw(kind,face,.98);
  return {id,panels:n,length,walkingRails,label:caption,source:'segipsa-sagunt-2025',metricSurvey:false};
 }
 const south=fence(a,b,metalComponent,'Barandilla sur observada');
 // Far side of the same gravel path along the east edge of the excavation.
 // The photo shows a straight run, the ortho distinguishes the inner edge.
 // Stop before both turns: no drawn corner, gate, or alignment across the path.
 const eastStart=point(817,497),eastEnd=point(832,613);
 const eastern=fence(eastStart,eastEnd,eastComponent,'Tramo oriental observado de barandilla');
 const L=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/L,dz=(b.z-a.z)/L,nx=-dz,nz=dx;
 
 // Low lectern, pale face with a blue frame. The print and photographs are
 // not replicated; simple linework and shapes make the board readable in 3D.
 const c=point(798,667),W=1.86,D=.64,h=heightAt(c.x,c.z);
 const toWorld=(u,v,z=0)=>[c.x+dx*u+nx*v,h+.87+(v/D)*.26+z,c.z+dz*u+nz*v];
 const board=(material,u0,u1,v0,v1,shift,tint)=>{
  if(u1<=u0||v1<=v0)return;
  const aa=toWorld(u0,v0,shift),bb=toWorld(u1,v0,shift),cc=toWorld(u1,v1,shift),dd=toWorld(u0,v1,shift);
  const V=[];
  quad(V,aa,dd,cc,bb);
  batch.raw(key(lectern,material),V,tint);
 };
 const box=(u,v)=>{
  const a=toWorld(u,v),postHeight=a[1]-h-.026;
  batch.box(key(lectern,'shelter-grey'),a[0],h+postHeight/2,a[2],.109,postHeight,.074,-Math.atan2(dz,dx),.87);
 };
 box(-.49,-.025);box(.49,-.025);
 // SEGIPSA photo 6 shows a thin silver edge with a warmer substrate below.
 // Close the sheet without changing the existing graphics, supports or footprint.
 const rimAt=[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]];
 const rim=[],lower=[],under=[];
 const on=(i,height)=>toWorld(...rimAt[i],height);
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  quad(rim,on(i,-.01),on(j,-.01),on(j,-.024),on(i,-.024));
  quad(lower,on(i,-.024),on(j,-.024),on(j,-.052),on(i,-.052));
 }
 quad(under,on(0,-.052),on(1,-.052),on(2,-.052),on(3,-.052));
 batch.raw(key(lectern,'shelter-grey'),rim,.99);
 batch.raw(key(lectern,'gate-brick'),lower,.65);
 batch.raw(key(lectern,'shelter-grey'),under,.78);
 board('sign-blue',-W/2,W/2,-D/2,D/2,-.01,.92);
 board('sign-cream',-W/2+.033,W/2-.033,-D/2+.046,D/2-.046,.005,.96);
 // Viewed from its low edge (the reading side), figures occupy the left
 // and the three abstract columns the right. No text or picture is copied.
 for(const [u,v,k,t] of [[.52,-.20,'sign-blue',.42],[.18,-.20,'forum-stone',.70],[.52,.05,'forum-stone',.82],[.18,.05,'gate-brick',.82]]){
  board(k,u,u+.26,v,v+.144,.014,t);
 }
 for(let j=0;j<3;j++){
  const x=-.81+j*.306;
  board('cut-groove',x,x+.248,.206,.219,.013,.78);
  for(let i=0;i<8;i++){
   const v=.173-.050*i,end=x+.205+(i%3)*.016;
   board('cut-groove',x,end,v,v+.008,.013,.78+(i%4)*.045);
  }
 }
 qa.features.push(south);
 qa.features.push({id:lectern,position:c,label:'Atril de la Plaza de Armas',source:'segipsa-sagunt-2025',layoutOnly:true,metricSurvey:false});
 qa.features.push({...eastern,start:eastStart,end:eastEnd,noGate:true,positionSource:'icv-valencia-rgb-2025'});
}
