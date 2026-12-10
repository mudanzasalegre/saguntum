// Street elevation visible in the independent 2011 cadastral photo.
// Preserve the backing wall, terrain, eaves, other sides and route.
export const ANDREU2='cat-3459224YJ3935G_part1-0';
const fronts=Object.freeze({
 atlas:Object.freeze({5:Object.freeze({key:'andreu2',min:7.28,max:7.40})}),
 territory:Object.freeze({0:Object.freeze({key:'andreu2',min:7.25,max:7.38})})
});
export function andreu2Front(id,edge,viewer){
 return id===ANDREU2?fronts[viewer]?.[edge]??null:null;
}

export function emitAndreu2Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||!(L>=front.min&&L<=front.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx>.992&&Math.abs(nz)<.116))return 0;
 // Facing the east facade, reproduce the photo in left to right order
 // (south to north) regardless of ring winding.
 const [s,t]=a.z>b.z?[a,b]:[b,a],lo=.001,hi=.999,n=20;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const samples=Array.from({length:n+1},(_,i)=>{
  const u=lo+(hi-lo)*i/n,[x,z]=xz(u),g=groundAt(x,z),r=roofAt(x,z);
  return [g,r];
 });
 if(samples.some(([g,r])=>!Number.isFinite(g+r)||r-g<5.55))return 0;
 const grade=u=>{
  const q=(Math.min(hi,Math.max(lo,u))-lo)*n/(hi-lo);
  const i=Math.min(n-1,Math.floor(q));
  return samples[i][0]+(samples[i+1][0]-samples[i][0])*(q-i);
 };
 const gap=u=>roofAt(...xz(u))-grade(u);
 const pt=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,grade(u)+h,z+nz*d];};
 let count=0;
 const poly=(ps,c)=>{emit(ps.map(([u,h,d])=>pt(u,h,d)),c);count++;};
 const rect=(u,v,b,t,c,d=.033)=>{
  if(t<=b)return;
  poly([[u,b,d],[v,b,d],[v,t,d],[u,t,d]],c);
 };
 const plaster=['#cfc2b0','#d3c7b5','#d0c3b0','#d4c6b4'];
 for(let i=0;i<n;i++){
  const u=lo+(hi-lo)*i/n,v=lo+(hi-lo)*(i+1)/n;
  poly([[u,-.12,.025],[v,-.12,.025],[v,gap(v)-.018,.025],[u,gap(u)-.018,.025]],plaster[[0,0,1,1,2,2,0,1,1,1,0,0,2,2,2,3,3,3,0,0][i]]);
 }
 // Irregular erosion beside the north grille. Represent the historic
 // finish schematically, without tracing or embedding the source image.
 const w=[[.53,-.01,.31],[.543,.20,.64],[.56,.16,.51],[.587,.28,.46],[.625,.30,.48],[.66,.25,.58],[.697,.26,.61],[.733,.19,.63],[.765,.25,.64],[.81,.20,.62],[.845,.12,.59],[.879,.20,.63],[.909,.07,.61],[.940,.03,.60],[.972,-.045,.64],[.997,-.075,.60]];
 for(let i=1;i<w.length;i++){
  const [u,a,b]=w[i-1],[v,c,d]=w[i];
  poly([[u,a,.030],[v,c,.030],[v,d,.030],[u,b,.030]],i%4===0?'#ab9b85':'#a79780');
 }
 // The low north opening is wider than the southern one, but neither
 // bay protrudes as a balcony. Doorway remains visually closed.
 const window=(u,v,b,t,north)=>{
  rect(u-.010,v+.010,b-.025,t+.034,'#a69882',.039);
  rect(u,v,b,t,'#645c4e',.046);
  rect(u+.023,v-.010,b+.032,t-.06,north?'#8f8270':'#766b59',.053);
  if(north)for(let y=b+.63;y<t-.05;y+=.072)rect(u+.022,v-.009,y,y+.026,'#756b59',.058);
  for(const h of [b+.048,b+.52,t-.052])rect(u-.002,v+.002,h,h+.025,'#59564e',.079);
  const bars=north?10:6;
  for(let i=0;i<bars;i++){
   const x=u+.007+(v-u-.014)*i/(bars-1);
   rect(x-.0016,x+.0016,b+.023,t-.022,'#625f55',.086);
  }
  rect(u-.013,v+.013,b-.060,b-.024,'#b3a38b',.088);
 };
 window(.124,.250,.79,2.351,false);
 window(.674,.868,.79,2.858,true);
 rect(.327,.465,-.013,2.330,'#a79782',.044);
 rect(.342,.451,.026,2.287,'#574d40',.051);
 rect(.350,.443,.041,2.257,'#71604b',.058);
 for(const u of [.371,.399,.427])rect(u,u+.0018,.055,2.246,'#685643',.063);
 rect(.332,.462,-.035,.035,'#b1a08a',.087);
 rect(.390,.414,2.62,2.78,'#b8b2a1',.055);
 rect(.398,.409,2.647,2.752,'#74746b',.058);
 // Three upper recesses, left to right, no glazing reflections or bars
 // where their finish is not legible. Clip below the existing eaves.
 for(const [u,v,b,t] of [[.126,.236,3.98,5.08],[.341,.440,4.21,5.71],[.673,.839,4.44,6.18]]){
  const h=Math.min(t,gap(u)-.10,gap(v)-.10);
  if(h-b<.25)continue;
  rect(u-.007,v+.007,b-.022,h+.037,'#b6a58e',.038);
  rect(u,v,b,h,'#8e806b',.045);
  rect(u+.020,v-.005,b+.025,h-.018,'#877b69',.052);
  rect(u-.006,v+.009,b-.047,b-.022,'#b5a48c',.060);
 }
 return count;
}
