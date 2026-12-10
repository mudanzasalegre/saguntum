// The number 7 and four openings are in the dated photo of 3457103YJ3935E.
// The cadastral west face belongs to Calvario's contextual mesh in Atlas.
const part='cat-3457103YJ3935E_part3-0';
const face=Object.freeze({key:'alcoi7',min:7.80,max:8.06});
export function alcoi7Front(id,edge,viewer){
 return id===part&&(viewer==='calvario'&&edge===1||viewer==='territory'&&edge===5)?face:null;
}
export function emitAlcoi7Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(front!==face||!(L>face.min&&L<face.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx<-.974&&nz>-.112&&nz<-.010))return 0;
 const [s,t]=a.z<b.z?[a,b]:[b,a],xz=u=>[s.x+u*(t.x-s.x),s.z+u*(t.z-s.z)];
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u)),base=ground(.56);
 const probes=Array.from({length:15},(_,i)=>.002+.996*i/14),g=probes.map(ground),r=probes.map(top);
 const cap=Math.min(...r)-base;
 if(![base,...g,...r].every(Number.isFinite)||cap<4.8||Math.max(...g)-Math.min(...g)>1.65)return 0;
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
 const lime=['#e1dfd7','#deded6','#dedcd4','#dfded7','#dbdad2'];
 for(let i=1;i<probes.length;i++){
  const u=probes[i-1],v=probes[i],k=(i*3+(i>>2))%lime.length;
  strip(u,v,-.125,cap+1.5,lime[k],.019);
  strip(u,v,-.127,.70,i%3?'#ae9a7a':'#b8a382',.030);
  strip(u,v,.70,.738,'#b49a74',.040);
 }
 for(let row=0;row<5;row++)for(let col=0;col<19;col++){
  const u=.009+((col+(row%2?.48:0))/19)*.97,l=.035+(col%3)*.004;
  const h=row*.125+(col%4)*.009;
  strip(u,u+l,h,h+.044,((row+col)%3)?'#af9b7a':'#b3a183',.037);
 }
 const recess=(l,r,b,t,c)=>{
  box(l-.016,r+.016,b-.061,t+.081,'#c6af8a',.046);
  box(l,r,b,t,'#51453a',.053);
  box(l+.009,r-.008,b+.038,t-.052,c,.061);
 };
 const grille=(l,r,b,t,gate=false)=>{
  const n=gate?13:8,col='#5c5044';
  recess(l,r,b,t,gate?'#75604c':'#a18a69');
  for(let i=1;i<=n;i++){
   const u=l+i*(r-l)/(n+1);
   box(u-.0017,u+.0017,b+.019,t-.019,col,.084);
  }
  for(const h of [b+.072,(b+t)*.5,t-.105])box(l-.004,r+.004,h,h+.028,col,.088);
  if(gate)box((l+r)*.5-.0034,(l+r)*.5+.0034,b+.024,t-.028,'#493f35',.091);
  else box(l-.011,r+.011,b-.053,b-.012,'#aa8e69',.112);
 };
 const low=ground(.262)-base;
 grille(.176,.355,low+.80,low+2.18);
 const b0=ground(.55)-base+.035;
 grille(.449,.648,b0,2.52,true);
 box(.438,.660,2.55,2.62,'#ae966e',.082);
 const band=Math.max(2.84,Math.min(3.43,cap-1.82));
 grille(.250,.386,band,band+1.36);
 grille(.669,.776,band+.075,band+1.43);
 return count;
}
