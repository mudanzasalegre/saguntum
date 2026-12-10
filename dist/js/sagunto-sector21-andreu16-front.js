// Documented frontage of Andreu 16. The adjoining ashlar facade at
// number 14 requires a separate footprint/roof decision in the Atlas.
const id='cat-3459231YJ3935G_part1-0';
const sixteen=Object.freeze({key:'andreu16',lo:3.85,hi:3.97});
export function andreu16Front(buildingId,index,viewer){
 return buildingId===id&&((viewer==='atlas'&&index===3)||(viewer==='territory'&&index===1))?sixteen:null;
}
export function emitAndreu16Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(front!==sixteen||!(L>front.lo&&L<front.hi))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx>.944&&nz>.230&&nz<.316))return 0;
 const [s,t]=a.z>b.z?[a,b]:[b,a],lo=.002,hi=.998,n=12;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const gy=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u));
 const us=Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n),g=us.map(gy),e=us.map(top);
 if(g.concat(e).some(v=>!Number.isFinite(v)))return 0;
 const base=g[n/2],upper=Math.min(...e)-base;
 if(upper<6.40||Math.max(...g)-Math.min(...g)>1.65)return 0;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.022),z+nz*d];};
 let count=0;
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);count++;};
 const box=(u,v,b,t,col,d=.029)=>{if(t>b&&v>u)poly([[u,b,d],[v,b,d],[v,t,d],[u,t,d]],col);};
 const pier=(l,r,b,t,col,d)=>poly([[l,gy(l)-base+b,d],[r,gy(r)-base+b,d],[r,gy(r)-base+t,d],[l,gy(l)-base+t,d]],col);
 const colors=['#e1d5c1','#e0d4c2','#e1d5c3','#ddd1be'];
 for(let i=0;i<n;i++)pier(us[i],us[i+1],-.105,upper+3,colors[(i*7+(i>>1))%4],.021);
 const reveal=(l,r,b,t,inside)=>{
  box(l-.016,r+.016,b-.035,t+.042,'#c6b7a3',.039);
  box(l,r,b,t,'#675c4d',.051);
  box(l+.024,r-.024,b+.036,t-.054,inside,.061);
 };
 const bars=(l,r,b,t,col,d,number)=>{
  for(let i=0;i<number;i++){const u=l+(r-l)*(i+.5)/number;box(u-.0024,u+.0024,b,t,col,d);}
 };
 const shutter=(l,r,b,t)=>{
  reveal(l,r,b,t,'#82715c');
  for(let i=1;i<17;i++){const y=b+.04+(t-b-.10)*i/17;box(l+.027,r-.027,y,y+.013,'#72624e',.066);}
 };
 const balcony=(l,r,y,d,stone)=>{
  poly([[l,y,.04],[r,y,.04],[r,y,d],[l,y,d]],stone);
  box(l,r,y-.094,y,stone,d);
  for(const u of [l,r])poly([[u,y-.094,.04],[u,y-.094,d],[u,y,d],[u,y,.04]],stone);
  for(const h of [y+.12,y+.81]){
   box(l,r,h,h+.038,'#504c43',d+.004);
   for(const u of [l,r])poly([[u,h,.042],[u,h,d],[u,h+.029,d],[u,h+.029,.042]],'#565149');
  }
  bars(l+.008,r-.008,y+.045,y+.833,'#504b43',d+.009,13);
 };
  const c=gy(.354)-base;
  pier(lo,hi,-.106,.57,'#9b9990',.032);
  pier(lo,hi,.57,.612,'#b3aea2',.036);
  reveal(.208,.502,c+.014,2.42,'#695343');
  box(.346,.352,c+.06,2.348,'#4e4036',.074);
  for(const [l,r] of [[.257,.328],[.382,.451]])box(l,r,c+.52,2.202,'#544b42',.068);
  box(.192,.512,c+.018,c+.067,'#9d9688',.089);
  const y=2.72;
  shutter(.225,.494,y+.025,4.87);
  balcony(.166,.555,y,.305,'#c7b9a2');
  const upperBottom=Math.min(6.39,upper-1.10);
  reveal(.247,.502,upperBottom,upperBottom+.67,'#666055');
  box(.369,.376,upperBottom+.051,upperBottom+.61,'#5d5247',.071);
 return count;
}
