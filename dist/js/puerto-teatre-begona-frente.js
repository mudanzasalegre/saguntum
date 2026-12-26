// Progrés 38, public northwest-facing historic school/theatre front only.
// DECA p.5 + IGN ortho fix the two contacts with the school wings; the
// municipal photo (2021-02-22) and GeoSanctus (published 2026-05-16)
// fix red render and the three-fold composition. Representative proportions
// only. The ground, solid wall, roof, sash depth and access are not rebuilt.
export const teatroBegonaRed='#a73f3e';
const ID='cat-8839501YJ3984B_part12-0';
const A=[8734.1,1194.8],B=[8728.2,1203.6];
export function teatroBegonaEdge(id,edge,a,b){
 return id===ID&&edge===5&&a[0]===A[0]&&a[1]===A[1]&&b[0]===B[0]&&b[1]===B[1];
}
export function emitTeatroBegona({grade,at,cap,emit}){
 // Same proportion datum in both territorial builders, whose stock roofs
 // differ. Fix it to the registered frontage span, and clip to the stock wall.
 const bottom=(grade(0)+grade(1))*.5,top=Math.min(cap(0),cap(.5),cap(1)),
   h=Math.min(top-bottom,.94*Math.hypot(B[0]-A[0],B[1]-A[1]));
 if(!Number.isFinite(h)||h<7)return;
 const cream='#e6dccb', glass='#596d6d', recess='#743b38';
 const P=(u,v,d)=>at(u,Math.min(bottom+v*h,cap(u)-.04),d);
 const box=(l,r,b,t,d,c)=>emit([P(l,b,d),P(r,b,d),P(r,t,d),P(l,t,d)],c);
 const arch=(u,w,b,s,t,d,c)=>{
  const points=[P(u-w,b,d),P(u+w,b,d)];
  for(let i=0;i<=7;i++){const a=i*Math.PI/7;points.push(P(u+w*Math.cos(a),s+(t-s)*Math.sin(a),d));}
  emit(points,c);
 };
 for(const u of [.243,.500,.757]){
  arch(u,.105,.067,.265,.329,.024,cream);
  arch(u,.093,.069,.261,.317,.042,glass);
  box(u-.103,u+.103,.408,.628,.024,cream);
  box(u-.083,u+.083,.429,.594,.042,glass);
  box(u-.095,u+.095,.668,.814,.024,cream);
  box(u-.075,u+.075,.688,.793,.042,recess);
 }
}
