// Confirmed south-facing street wall of Abril 14, from cadastral photos.
// No opening is cut out of the solid building or assigned a navigable doorway.
export const ABRIL14='cat-3460801YJ3936A_part2-0';
const face=Object.freeze({key:'abril14',min:15.55,max:15.95});
export function abril14Front(id,edge,viewer){
 return id===ABRIL14&&edge===(viewer==='atlas'?0:viewer==='territory'?11:-1)?face:null;
}
export function emitAbril14Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nz<.958||nx<-.27||nx>-.15)return 0;
 const [e,w]=a.x>b.x?[a,b]:[b,a],xz=u=>[e.x+(w.x-e.x)*u,e.z+(w.z-e.z)*u];
 const ground=u=>groundAt(...xz(u)),cap=u=>roofAt(...xz(u))-ground(u);
 if(![0,.25,.5,.75,1].every(u=>Number.isFinite(cap(u))&&cap(u)>8))return 0;
 const at=([u,h,d])=>{const [x,z]=xz(u);return [x+nx*d,ground(u)+h,z+nz*d];};
 let count=0;
 const poly=(ps,c)=>{emit(ps.map(at),c);count++;};
 const rect=(l,r,b,t,c,d=.029)=>poly([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);
 for(let i=0;i<16;i++){
  const l=.001+i*.998/16,r=l+.998/16;
  poly([[l,-.16,.024],[r,-.16,.024],[r,cap(r)-.025,.024],[l,cap(l)-.025,.024]],'#c4af97');
 }
 // A light facing brick, not a reconstruction of the strong orange glare of the photo.
 rect(.002,.998,.83,3.54,'#c7b198',.026);
 const brick=['#c9b297','#d1bda6','#c3aa90','#caaf94','#d2bda5','#c6af98','#cfb99f'];
 for(let j=0;j<20;j++){
  const h=.846+j*.134;
  for(let i=-1;i<37;i++){
   const off=.5*(j%2),l=Math.max(.004,(i+off)/37+.00035),r=Math.min(.996,(i+1+off)/37-.00035);
   if(r>l)rect(l,r,h,h+.113,brick[(i+2+3*j+i*j+147)%brick.length],.032);
  }
 }
 rect(.002,.998,-.16,.84,'#858481',.036);
 for(let j=0;j<2;j++)for(let i=-1;i<19;i++){
  const off=.5*j,l=Math.max(.003,(i+off)/19+.0008),r=Math.min(.997,(i+1+off)/19-.0008);
  if(r>l)rect(l,r,-.144+j*.49,.333+j*.49,['#979590','#898b86','#92948f','#878b86'][(i+1+j)%4],.041);
 }
 rect(.002,.998,.824,.881,'#a9a49a',.046);
 rect(.002,.998,3.518,3.685,'#d7cbb8',.050);
 const arc=(c,rx,head,rise,bottom,kind)=>{
  const t=(r,h,phi)=>[c+r*Math.cos(phi),head+h*Math.sin(phi)];
  for(let n=0;n<17;n++){
   const p=Math.PI*n/17+.007,q=Math.PI*(n+1)/17-.007;
   poly([t(rx,rise,p),t(rx+.009,rise+.155,p),t(rx+.009,rise+.155,q),t(rx,rise,q)].map(([u,h])=>[u,h,.062]),brick[(n*5+2)%brick.length]);
  }
  const silhouette=[[c-rx,bottom],[c+rx,bottom],...Array.from({length:19},(_,i)=>t(rx,rise,i*Math.PI/18))];
  poly(silhouette.map(([u,h])=>[u,h,.071]),kind==='window'?'#51483c':kind==='portal'?'#514533':'#7b5738');
  const top=u=>head+rise*Math.sqrt(Math.max(0,1-((u-c)/rx)**2));
  if(kind==='garage'){
   for(let j=0;j<30;j++){
    const u=c-rx+2*rx*(j+.22)/30,r=u+rx*1.27/30;
    poly([[u,bottom+.025,.076],[r,bottom+.025,.076],[r,top(r)-.025,.076],[u,top(u)-.025,.076]],['#92704d','#865f3f','#987352','#a17b54'][j%4]);
   }
  }else if(kind==='window'){
   for(let j=0;j<11;j++){
    const u=c-rx+2*rx*(j+.5)/11;rect(u-.0011,u+.0011,bottom+.028,top(u)-.03,'#373633',.094);
   }
   rect(c-rx+.004,c+rx-.004,bottom+.31,bottom+.342,'#464039',.097);
   rect(c-rx-.007,c+rx+.007,bottom-.043,bottom+.013,'#a89b8b',.100);
  }else{
   rect(c-rx*.59,c+rx*.59,bottom+.027,head-.38,'#9b6946',.087);
   rect(c-rx*.45,c+rx*.45,bottom+.20,head-.55,'#8a5c3a',.094);
   for(const side of [-1,1])for(let n=0;n<3;n++){
    const u=c+side*(.66+n*.13)*rx;
    rect(u-.001,u+.001,bottom+.10,head-.38,'#474138',.086);
   }
   rect(c-rx+.004,c+rx-.004,head-.39,head-.34,'#986d4b',.094);
   for(const phi of [.18,.52,.86,1.22,1.58,1.92,2.25,2.63,2.96]){
    const [u,h]=t(rx*.94,rise*.89,phi);
    poly([[c-.002,head-.386,.089],[u-.001,h,.089],[u+.001,h+.035,.089],[c+.002,head-.385,.089]],'#9f744d');
   }
  }
 };
 // East end entry, central tall grille, larger west joinery. The farther
 // recess and party wall are not inferred from the foreshortened photograph.
 arc(.205,.083,2.70,.47,.006,'portal');
 arc(.457,.052,2.42,.34,.69,'window');
 arc(.687,.103,2.53,.39,-.029,'garage');
 for(const [u,w,y] of [[.205,.052,5.23],[.462,.044,5.19],[.687,.046,5.12]]){
  rect(u-w,u+w,y,y+1.47,'#9d876f',.046);
  rect(u-w+.008,u+w-.008,y+.046,y+1.394,'#75614e',.054);
  rect(u-.002,u+.002,y+.062,y+1.382,'#a48b72',.060);
  rect(u-w-.006,u+w+.006,y-.043,y+.009,'#b0a393',.079);
 }
 return count;
}
