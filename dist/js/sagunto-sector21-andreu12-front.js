// Historic cadastral frontage: the upper stories and broad lintel on
// the street body, not the narrow rear body or the neighboring arch.
const id='cat-3459229YJ3935G_part2-0';
const face=Object.freeze({key:'andreu12'});
export function andreu12Front(buildingId,edge,viewer){
 return buildingId===id&&((viewer==='atlas'&&edge===4)||(viewer==='territory'&&edge===6))?face:null;
}
export function emitAndreu12Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(front!==face||!(L>5.00&&L<5.12))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx>.947&&nz>.237&&nz<.310))return 0;
 const [s,t]=a.z>b.z?[a,b]:[b,a],lo=.002,hi=.998,n=16;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const gy=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u));
 const us=Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n),g=us.map(gy),e=us.map(top);
 if(g.concat(e).some(v=>!Number.isFinite(v)))return 0;
 const base=g[n/2],upper=Math.min(...e)-base;
 if(upper<6.65||Math.max(...g)-Math.min(...g)>1.65)return 0;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.022),z+nz*d];};
 let count=0;
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);count++;};
 const box=(u,v,b,t,col,d=.029)=>{if(t>b&&v>u)poly([[u,b,d],[v,b,d],[v,t,d],[u,t,d]],col);};
 const pier=(l,r,b,t,col,d)=>poly([[l,gy(l)-base+b,d],[r,gy(r)-base+b,d],[r,gy(r)-base+t,d],[l,gy(l)-base+t,d]],col);
 const plaster=['#b9a992','#bcad98','#bbaa94','#bfaf99','#b8a892'];
 for(let i=0;i<n;i++){
  const u=us[i],v=us[i+1];
  pier(u,v,-.125,upper+3,plaster[(i*7+(i>>1))%5],.022);
  pier(u,v,-.126,.40,i%3?'#a69886':'#9e907e',.029);
 }
 const recess=(l,r,b,t,screen)=>{
  box(l-.019,r+.019,b-.011,t+.068,'#a3917a',.046);
  box(l,r,b,t,'#675a4b',.058);
  box(l+.025,r-.025,b+.045,t-.064,screen,.066);
 };
 // Rectangular closed carriage gate. The catalogue's hypothetical
 // future restoration of an arch is not an existing opening.
 const y0=gy(.431)-base;
 const dl=.136,dr=.680,dt=2.58,bottom=y0+.027;
 recess(dl,dr,bottom,dt,'#9b7952');
 const step=(dr-dl)/3;
 for(let k=0;k<3;k++){
  const l=dl+.011+k*step,r=dl+(k+1)*step-.011;
  for(const [low,high] of [[bottom+.09,1.56],[1.68,dt-.088]]){
   box(l,r,low,high,k%2?'#9b734b':'#9f7753',.074);
   for(let j=1;j<10;j++){const u=l+(r-l)*j/10;box(u,u+.0016,low+.02,high-.018,j%2?'#846447':'#8c6b47',.077);}
  }
  box(l,r,1.563,1.672,'#b18c60',.080);
  if(k<2)box(r+.003,r+.009,bottom+.05,dt-.065,'#765c42',.081);
 }
 box(dl-.011,dr+.011,bottom-.021,bottom+.032,'#b3a28b',.089);
 // Single iron balcony, slightly to the north of the gate center.
 const l=.292,r=.746,y=3.10,depth=.376;
 recess(.371,.654,y+.023,5.19,'#937959');
 for(let i=1;i<=26;i++){const h=y+.031+i*(5.08-y)/27;box(.394,.631,h,h+.012,'#7f6a52',.070);}
 poly([[l,y,.044],[r,y,.044],[r,y,depth],[l,y,depth]],'#b4a28a');
 box(l,r,y-.080,y,'#b3a08a',depth+.005);
 for(const u of [l,r])poly([[u,y-.080,.043],[u,y-.080,depth],[u,y,depth],[u,y,.043]],'#a9957d');
 for(const h of [y+.12,y+.865]){
  box(l,r,h,h+.031,'#514b43',depth+.012);
  for(const u of [l,r])poly([[u,h,.042],[u,h,depth],[u,h+.028,depth],[u,h+.028,.042]],'#514b43');
 }
 for(let i=0;i<=15;i++){
  const u=l+.004+(r-l-.008)*i/15;
  box(u-.0024,u+.0024,y+.04,y+.88,'#504a43',depth+.014);
 }
 const h=Math.min(6.72,upper-1.10);
 for(const [u,v] of [[.265,.405],[.632,.770]]){
  recess(u,v,h,h+.66,'#6e6052');
  box(u-.012,v+.012,h-.064,h-.019,'#a8947e',.106);
  box(u-.008,v+.008,h+.18,h+.207,'#856f56',.127);
  for(let i=0;i<5;i++){
   const k=u+.011+(v-u-.022)*i/4;
   box(k-.0026,k+.0026,h-.025,h+.20,'#73624f',.131);
  }
 }
 return count;
}
