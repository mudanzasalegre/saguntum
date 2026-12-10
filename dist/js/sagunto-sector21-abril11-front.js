// The east-facing wall at the corner by Atzucac de la Palmera.
// Catastro 3459237YJ3935G (2014) verifies the stone arch and plaster.
export const ABRIL_11_PART='cat-3459237YJ3935G_part3-0';
const face=Object.freeze({key:'abril11',min:4.04,max:4.33});
export function abril11Front(id,i,viewer){
 return id===ABRIL_11_PART&&i===(viewer==='atlas'?3:viewer==='territory'?4:-1)?face:null;
}
export function emitAbril11Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nx<.905||nz<.30||nz>.41)return 0;
 const [s,n]=a.z>b.z?[a,b]:[b,a],xy=u=>[s.x+(n.x-s.x)*u,s.z+(n.z-s.z)*u];
 const ground=u=>groundAt(...xy(u)),cap=u=>roofAt(...xy(u))-ground(u);
 if(![0,.25,.5,.75,1].every(u=>Number.isFinite(cap(u))&&cap(u)>5.15))return 0;
 const at=(u,h,d)=>{const [x,z]=xy(u);return [x+nx*d,ground(u)+h,z+nz*d];};
 let count=0;
 const poly=(ps,c,d)=>{emit(ps.map(([u,h])=>at(u,h,d)),c);count++;};
 const rect=(l,r,b,t,c,d=.029)=>poly([[l,b],[r,b],[r,t],[l,t]],c,d);
 for(let i=0;i<8;i++){
  const l=.001+i*.998/8,r=l+.998/8;
  poly([[l,-.18],[r,-.18],[r,cap(r)-.025],[l,cap(l)-.025]],'#c5b495',.024);
 }
 // Gray stone base; use varied block tones and keep the original floor.
 rect(.016,.984,-.14,.91,'#999084',.034);
 const blocks=['#a69b8a','#a29b90','#8d877f','#968d83','#aaa08f','#938a80'];
 for(let j=0;j<4;j++)for(let i=-1;i<10;i++){
  const l=Math.max(.018,(i+.5*(j%2))/10+.0024),r=Math.min(.983,(i+1+.5*(j%2))/10-.0024);
  if(r>l)rect(l,r,-.12+j*.257,.121+j*.257,blocks[(i+2+3*j)%blocks.length],.039);
 }
 // One historic semicircular portal in a solid shell. Width and heights
 // are relative design estimates, not measured profile or passable opening.
 const center=.492, spring=1.64, ri=.783, ro=1.061, zu=.014;
 const arc=(rr,t)=>[center+Math.cos(t)*rr/L,spring+Math.sin(t)*rr];
 const doorBottom=.052;
 for(const side of [-1,1]){
  const l=center+(side<0?-ro:ri)/L,r=center+(side<0?-ri:ro)/L;
  for(let i=0;i<4;i++)rect(l,r,-.034+.419*i,Math.min(spring,-.041+.419*(i+1)),blocks[(i+(side+1))%blocks.length],.053);
 }
 for(let i=0;i<11;i++){
  const l=i*Math.PI/11+.006,r=(i+1)*Math.PI/11-.006;
  poly([arc(ri,l),arc(ro,l),arc(ro,r),arc(ri,r)],blocks[(i*3+Math.floor(i/3))%blocks.length],.054);
 }
 const lintel=Array.from({length:22},(_,i)=>arc(ri,Math.PI-i*Math.PI/21));
 poly([[center-ri/L,doorBottom],[center+ri/L,doorBottom],...lintel.toReversed()],'#40382b',.060);
 const top=u=>spring+Math.sqrt(Math.max(0,(ri-zu)**2-((u-center)*L)**2));
 const w=(ri-zu)/L;
 for(let j=0;j<14;j++){
  const l=center-w+2*w*j/14+.0015,r=center-w+2*w*(j+1)/14-.0015;
  poly([[l,doorBottom+.02],[r,doorBottom+.02],[r,top(r)-.014],[(l+r)/2,top((l+r)/2)-.009],[l,top(l)-.014]],['#815d3b','#8b6842','#785738','#95714a','#896747'][(j*3+Math.floor(j/3))%5],.065);
 }
 rect(center-.008,center+.008,doorBottom+.024,2.369,'#563c28',.068);
 rect(center+.029,center+.046,1.04,1.10,'#4e3929',.077);
 rect(center-ro/L-.021,center+ro/L+.021,-.021,.067,'#908477',.098);
 // Upper shutter visible from the same reference. No new roof or side opening.
 rect(.369,.583,3.54,4.90,'#998266',.043);
 rect(.386,.566,3.574,4.862,'#9b8e77',.052);
 for(let h=3.60;h<4.86;h+=.060)rect(.390,.560,h,h+.010,'#756b5a',.057);
 rect(.352,.595,3.535,3.588,'#9a8b79',.078);
 for(const u of [.472,.504])rect(u,u+.008,2.997,3.112,'#625748',.039);
 return count;
}
