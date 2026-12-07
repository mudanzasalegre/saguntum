// Districte parish, cadastral part 5. Not the Santa Anna hermitage.
// A dated front photograph and the Catastro frame constrain proportions;
// they do not justify rebuilding the nave, bell tower or ground levels.
const id='cat-3161602YJ3936A_part5-0';
const bays={atlas:[2,1,0],territory:[8,9,10]};
const colors={fill:'#bfa481',pier:'#ccb88f',trim:'#95836b',door:'#36362e',glass:['#53606a','#3e4851','#78654a','#858066']};

export function churchFront(buildingId,edge,viewer='atlas'){
 if(buildingId!==id||!bays[viewer])return null;
 const n=bays[viewer].indexOf(edge);
 if(n!==-1)return {kind:'bay',n};
 if(viewer==='territory'&&(edge===7||edge===11))return {kind:'tip'};
 return null;
}

export function emitChurchFront({front,a,b,sign,roofAt,groundAt,emit}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||length<1||length>6.5||Math.abs(sign)!==1)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 if(nz<.87)return 0;
 const [left,right]=a.x<=b.x?[a,b]:[b,a];
 const ground=[left,right].map(p=>groundAt(p.x,p.z));
 const roof=[left,right].map(p=>roofAt(p.x,p.z));
 if(ground.some((g,i)=>!Number.isFinite(g+roof[i])||roof[i]-g<9||roof[i]-g>23))return 0;
 const p=(u,v,d)=>{
  const lo=ground[0]+(ground[1]-ground[0])*u,hi=roof[0]+(roof[1]-roof[0])*u;
  return [left.x+(right.x-left.x)*u+nx*d,lo+(hi-lo)*v,left.z+(right.z-left.z)*u+nz*d];
 };
 let count=0;
 const poly=(ps,c)=>{emit(ps,c);count++;};
 const rect=(l,r,b,t,c,d=.043)=>poly([p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d)],c);
 const arch=(u,w,base,spring,apex,c,d)=>{
  const profile=[[-1,base],[1,base],[1,spring],[.91,spring+(apex-spring)*.23],[.69,spring+(apex-spring)*.48],[.35,spring+(apex-spring)*.74],[0,apex],[-.35,spring+(apex-spring)*.74],[-.69,spring+(apex-spring)*.48],[-.91,spring+(apex-spring)*.23],[-1,spring]];
  poly(profile.map(([x,v])=>p(u+w*x,v,d)),c);
 };
 const pier=(l,r,d)=>{
  rect(l,r,.003,.996,colors.pier,d);
  poly([p(l,.003,.05),p(l,.003,d),p(l,.996,d),p(l,.996,.05)],'#a59172');
  poly([p(r,.003,d),p(r,.003,.05),p(r,.996,.05),p(r,.996,d)],'#ad9673');
 };
 rect(0,1,-.016,1,colors.fill,.028);
 rect(0,1,.005,.047,'#a68a62',.041);
 rect(0,1,.944,.985,colors.pier,.092);
 if(front.kind==='tip'){
  pier(.26,.64,.19);
  return count;
 }
 // Build glazing and door as recessed-looking inserts, not openings in the wall.
 const n=front.n,u=n===0?.60:n===2?.43:.5,w=n===1?.176:.161;
 const spring=.768;
 arch(u,w+.032,.48,spring+.006,.90,colors.trim,.060);
 arch(u,w,.494,spring,.886,colors.glass[n],.071);
 for(let i=0;i<5;i++){
  const y=.5+i*.053;
  rect(u-w+.008,u-.008,y,y+.044,colors.glass[(n+i+1)%4],.081);
  rect(u+.008,u+w-.008,y,y+.044,colors.glass[(n+i+2)%4],.081);
 }
 rect(u-.010,u+.010,.502,.857,'#4e4b40',.092);
 for(let i=1;i<=5;i++)rect(u-w,u+w,.494+i*.053,.499+i*.053,'#504e42',.094);
 rect(0,1,.395,.421,'#ad906c',.09);
 if(n===1){
  arch(.5,.263,.004,.279,.390,colors.trim,.076);
  arch(.5,.225,.009,.265,.368,colors.door,.095);
  for(let i=-6;i<=6;i++){
   const x=.5+i*.029;
   rect(x-.002,x+.002,.011,.259+.087*(1-Math.abs(i)/6),'#535145',.103);
  }
  rect(.496,.505,.017,.278,'#827660',.106);
 }else if(n===0){
  const disc=(rx,ry,c,d)=>poly(Array.from({length:20},(_,i)=>p(.27+rx*Math.cos(i*Math.PI/10),.28+ry*Math.sin(i*Math.PI/10),d)),c);
  disc(.078,.030,colors.trim,.055);
  disc(.061,.024,'#69674c',.068);
  rect(.264,.276,.260,.300,'#b4a17d',.077);
  rect(.220,.320,.277,.283,'#b4a17d',.077);
 }
 pier(0,.046,.21);
 pier(.957,1,.21);
 return count;
}
