// The exterior doorway, side grille and two high openings are documented
// by the dated photo of parcel 3457102YJ3935E. This is Alcoi, not Escola 28.
const part='cat-3457102YJ3935E_part3-0';
const face=Object.freeze({key:'alcoi9',min:8.39,max:8.68});
export function alcoi9Front(id,edge,viewer){
 return id===part&&edge===1&&(viewer==='atlas'||viewer==='territory')?face:null;
}
export function emitAlcoi9Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(front!==face||!(L>face.min&&L<face.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx<-.974&&nz>-.105&&nz<-.010))return 0;
 const [s,t]=a.z<b.z?[a,b]:[b,a],xz=u=>[s.x+u*(t.x-s.x),s.z+u*(t.z-s.z)];
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u)),base=ground(.53);
 const probes=Array.from({length:13},(_,i)=>.002+.996*i/12),g=probes.map(ground),r=probes.map(top);
 const cap=Math.min(...r)-base;
 if(![base,...g,...r].every(Number.isFinite)||cap<4.55||Math.max(...g)-Math.min(...g)>1.65)return 0;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.022),z+nz*d];};
 let count=0;
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);count++;};
 const box=(l,r,b,t,c,d=.043)=>{
  if(t>b&&r>l&&l>.001&&r<.999)poly([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);
 };
 const strip=(u,v,b,t,col,d)=>{
  const gl=ground(u)-base,gr=ground(v)-base;
  poly([[u,gl+b,d],[v,gr+b,d],[v,gr+t,d],[u,gl+t,d]],col);
 };
 const lime=['#dedcd4','#dfddd6','#dbd9d2','#dddcd5','#dedbd3'];
 for(let i=1;i<probes.length;i++){
  const u=probes[i-1],v=probes[i],k=(i*3+(i>>2))%lime.length;
  strip(u,v,-.125,cap+1.5,lime[k],.019);
  strip(u,v,-.127,.64,i%3?'#9c978c':'#a19c90',.026);
  strip(u,v,.64,.682,'#a09680',.032);
 }
 const recess=(l,r,b,t,c)=>{
  box(l-.010,r+.012,b-.047,t+.065,'#b59d7c',.042);
  box(l,r,b,t,'#64513e',.049);
  box(l+.009,r-.008,b+.038,t-.052,c,.056);
 };
 const sill=(l,r,h,col)=>{
  box(l,r,h-.054,h,col,.124);
  poly([[l,h,.052],[r,h,.052],[r,h,.125],[l,h,.125]],col);
 };
 const gl=ground(.30)-base;
 recess(.198,.372,gl+.78,gl+2.17,'#98836b');
 for(let i=1;i<=9;i++){
  const u=.202+i*.164/10;
  box(u-.00165,u+.00165,gl+.814,gl+2.10,'#75664f',.078);
 }
 for(const h of [gl+.89,gl+1.49,gl+2.03])box(.206,.363,h,h+.025,'#80705b',.081);
 sill(.188,.380,gl+.786,'#b09570');
 const b0=ground(.53)-base+.038;
 recess(.435,.629,b0,2.50,'#86664a');
 box(.413,.654,2.46,2.59,'#9b7955',.088);
 box(.424,.646,2.486,2.508,'#816240',.096);
 const leaves=[[.454,.529],[.537,.611]];
 for(const [l,r] of leaves){
  box(l,r,b0+.085,2.41,'#a27e5c',.071);
  box(l+.006,r-.006,b0+.27,Math.min(1.13,b0+.97),'#8f6e54',.076);
  box(l+.012,r-.013,b0+.314,Math.min(1.084,b0+.925),'#a58466',.081);
  box(l+.007,r-.008,1.22,2.25,'#776657',.082);
  for(let i=1;i<=4;i++){
   const u=l+.007+i*(r-l-.015)/5;
   box(u-.00145,u+.00145,1.24,2.229,'#b29b77',.089);
  }
  for(const z of [1.32,1.82,2.19])box(l+.008,r-.009,z,z+.016,'#b49a74',.093);
 }
 box(.527,.538,b0+.06,2.41,'#6b523d',.097);
 sill(.429,.634,b0+.011,'#a8957b');
 // The first photograph crops the lower-right aperture. Keep just a
 // limited shadow at its visible end, with no guess about the whole bay.
 recess(.875,.942,ground(.905)-base+.69,1.88,'#9a805e');
 const y=cap-.72;
 for(const [l,r,b] of [[.285,.396,cap-1.42],[.648,.748,cap-1.56]]){
  recess(l,r,b,y,'#8e775d');
  box(l+.020,r-.017,b+.068,y-.055,'#88765c',.064);
  sill(l-.007,r+.008,b-.012,'#b9a284');
 }
 box(.009,.991,cap-.33,cap-.235,'#bca88c',.041);
 return count;
}
