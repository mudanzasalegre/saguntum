// Bon Succés 12, 3259428YJ3935G: faces registered to the existing model.
// The 2014 photo supports the lower elevation and first balcony, not a survey.
const main='cat-3259428YJ3935G_part1-0';
const lower='cat-3259428YJ3935G_part2-0';
const north='cat-3259428YJ3935G_part3-0';
const strip=(min,max,u0,u1)=>Object.freeze({key:'bon12',min,max,u0,u1});
const faces={
 atlas:{[main]:{0:strip(5.69,5.91,0,.6525)},[north]:{3:strip(3.00,3.18,.6525,1)}},
 territory:{
  [main]:{16:strip(.63,.72,0,.068),0:strip(1.99,2.13,.4167,.646)},
  // This part projects across the lower south face of main:17.
  // Leave the hidden face and its upper reveal untouched.
  [lower]:{2:strip(3.05,3.21,.068,.4167)},
  [north]:{4:strip(2.43,2.59,.646,.928),0:strip(.63,.72,.928,1)}
 }
};
export function bon12Front(id,edge,viewer){
 return Object.hasOwn(faces,viewer)&&Object.hasOwn(faces[viewer],id)?faces[viewer][id][edge]??null:null;
}
export function emitBon12Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||front.key!=='bon12'||!(L>front.min&&L<front.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx>.83&&nx<.93&&nz>.38&&nz<.55))return 0;
 const [s,t]=a.z>b.z?[a,b]:[b,a],{u0,u1}=front,span=u1-u0;
 const xz=u=>{const p=(u-u0)/span;return [s.x+(t.x-s.x)*p,s.z+(t.z-s.z)*p];};
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u)),base=ground(.54);
 const inset=.0014*span;
 const lo=u0+inset,hi=u1-inset,mid=(lo+hi)*.5;
 const points=[lo,mid,hi],g=points.map(ground),r=points.map(top);
 if(![base,...g,...r].every(Number.isFinite)||Math.min(...r)-base<6.45||
    Math.max(...g)-Math.min(...g)>1.3||Math.max(...g.map(y=>Math.abs(y-base)))>1.8)return 0;
 let n=0;
 const at=(u,h,d)=>{
  const [x,z]=xz(u);
  return [x+nx*d,Math.min(base+h,top(u)-.022),z+nz*d];
 };
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);n++;};
 const clips=(l,r)=>[Math.max(lo,l),Math.min(hi,r)];
 const box=(l,r,b,t,c,d=.043)=>{
  [l,r]=clips(l,r);
  if(r>l&&t>b)poly([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);
 };
 const skirting=(l,r,b,t,c,d)=>{
  [l,r]=clips(l,r);
  if(l>=r)return;
  const z1=ground(l)-base,z2=ground(r)-base;
  poly([[l,z1+b,d],[r,z2+b,d],[r,z2+t,d],[l,z1+t,d]],c);
 };
 skirting(0,1,-.10,.59,'#ada495',.031);
 box(0,1,Math.min(...g)-base-.12,22,'#954e3a',.019);
 // Courses along the lower elevation; more subdued above the first floor.
 for(let i=1;i<=53;i++){
  const y=.12*i;
  box(0,1,y,y+.009,i<24?'#aa644c':'#a46048',.022);
  for(let j=0;j<20;j++){
   const u=(j+(i%2?.54:.09))/20;
   box(u,u+.00095,y+.013,y+.12,'#a85e47',.023);
  }
 }
 const bottom=u=>ground(u)-base+.035;
 const shut=bottom(.236);
 box(.076,.398,shut-.027,2.57,'#6c5341',.051);
 box(.098,.379,shut,2.46,'#b8996a',.058);
 for(let i=1;i<=30;i++){
  const u=.099+i*.28/31;
  box(u,u+.00165,shut+.042,2.43,i%3?'#a78b63':'#c3a97c',.063);
 }
 box(.098,.379,1.71,1.757,'#897451',.064);
 const grille=(l,r,b,t,door=false)=>{
  box(l-.016,r+.016,b-.060,t+.092,'#a79a87',.051);
  box(l,r,b,t,'#494642',.057);
  for(let i=1;i<=7;i++){const u=l+i*(r-l)/8;box(u-.00175,u+.00175,b+.014,t-.012,'#8e8b81',.077);}
  box(l,r,b+(t-b)*.45,b+(t-b)*.45+.029,'#8b877b',.081);
  if(!door)box(l-.016,r+.016,b-.044,b-.008,'#b5a590',.085);
 };
 grille(.455,.559,1.15,2.23);
 grille(.678,.828,bottom(.754),2.52,true);
 box(.732,.763,2.68,2.83,'#d7c6a9',.073); // small address plaque, not copied imagery
 // A flat band and a shallow projecting lip mark the level beneath the
 // recessed balcony; keep the volume and every navigable boundary intact.
 const deck=(l,r,h,d,c)=>{[l,r]=clips(l,r);if(r>l)poly([[l,h,.032],[r,h,.032],[r,h,d],[l,h,d]],c);};
 const band=.23;
 deck(.045,.960,2.95,band,'#715041');
 box(.045,.960,2.95,3.22,'#89513c',band);
 box(.064,.946,3.13,3.23,'#a06248',band+.004);
 const balconyL=.413,balconyR=.913,balconyFloor=3.36,rail=.267;
 box(.108,.348,3.81,5.00,'#b7a391',.052);
 box(.119,.336,3.89,4.91,'#565e59',.060);
 box(.222,.229,3.89,4.91,'#bdb3a3',.067);
 box(balconyL,balconyR,balconyFloor,5.38,'#613c31',.046);
 box(.451,.882,balconyFloor+.10,5.27,'#71463a',.052);
 deck(balconyL,balconyR,balconyFloor,rail,'#775447');
 box(balconyL,balconyR,balconyFloor-.105,balconyFloor,'#955640',rail);
 for(const h of [3.69,3.98])box(balconyL+.013,balconyR-.012,h,h+.044,'#d0ccc0',rail+.015);
 for(const u of [.445,.604,.766,.889])box(u-.0016,u+.0016,balconyFloor+.046,4.04,'#928d7c',rail+.010);
 return n;
}
