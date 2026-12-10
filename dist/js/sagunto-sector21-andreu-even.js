// Historic cadastral context on the west side of Arcediano Andreu.
// The municipal photos support two distinct elevations; frame only
// the clear openings on the street face, not the shared returns.
const n4='cat-3459225YJ3935G_part2-0';
const n6='cat-3459226YJ3935G_part1-0';
const fourth=Object.freeze({key:'andreu4',min:3.96,max:4.08,normalMin:.991});
const sixth=Object.freeze({key:'andreu6',min:4.71,max:4.85,normalMin:.964});
const byViewer=Object.freeze({
 atlas:Object.freeze({[n4]:{3:fourth},[n6]:{5:sixth}}),
 territory:Object.freeze({[n4]:{0:fourth},[n6]:{0:sixth}})
});
export function andreuEvenFront(id,edge,viewer){
 return byViewer[viewer]?.[id]?.[edge]??null;
}
export function emitAndreuEvenFront({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||!(L>=front.min&&L<=front.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx>front.normalMin&&nz<.26&&nz>-.05))return 0;
 const [s,t]=a.z>b.z?[a,b]:[b,a],lo=.002,hi=.998,n=16;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const height=u=>groundAt(...xz(u)),rise=u=>roofAt(...xz(u))-height(u);
 const us=Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n);
 if(us.some(u=>!Number.isFinite(rise(u))||rise(u)<5.4))return 0;
 const h=(u,V)=>Math.min(V,rise(u)-.024);
 const at=(u,v,d)=>{const [x,z]=xz(u);return [x+nx*d,height(u)+h(u,v),z+nz*d];};
 let count=0;
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);count++;};
 const box=(u,v,b,t,col,d=.029)=>{
  if(t<=b)return;
  poly([[u,b,d],[v,b,d],[v,t,d],[u,t,d]],col);
 };
 const fourth=front.key==='andreu4';
 const wall=fourth?['#d5c6b0','#d3c4b1','#d2c2ae']:['#d6c5ae','#d8c6b1','#d5c4af'];
 for(let i=0;i<n;i++)box(us[i],us[i+1],-.105,Infinity,wall[(i*7%8+i)%3],.023);
 // Structurally flat low band only. Independent historical photograph
 // does not resolve its hue or later repainting.
 box(lo,hi,-.106,fourth?.57:.64,fourth?'#a69882':'#aa9982',.029);
 box(lo,hi,fourth?.57:.64,fourth?.59:.66,'#b1a18a',.033);
 const frame=(u,v,b,t)=>{
  box(u-.015,v+.015,b-.018,t+.060,'#b5a48c',.042);
  box(u,v,b,t,'#6a5e50',.052);
 };
 const door=(u,v,t,wide)=>{
  frame(u,v,.025,t);
  box(u+.009,v-.009,.039,t-.081,wide?'#7b664f':'#74614c',.060);
  const mid=(u+v)/2;
  for(let i=1;i<(wide?6:5);i++){const x=u+i*(v-u)/(wide?6:5);box(x-.0016,x+.0016,.05,t-.09,'#625443',.067);}
  if(wide)box(mid-.003,mid+.003,.053,t-.086,'#625240',.07);
  box(u-.017,v+.017,-.015,.034,'#b8a78d',.077);
 };
 if(fourth){
  // p.110: wider south opening beneath the balcony, separate north
  // doorway. The lower threshold stays visually closed.
  door(.159,.489,2.50,true);
  door(.644,.854,2.32,false);
  frame(.213,.451,3.015,4.96);
  box(.230,.434,3.066,4.87,'#8e7c63',.058);
  const l=.111,r=.544,y=2.995,d=.312;
  poly([[l,y,.04],[r,y,.04],[r,y,d],[l,y,d]],'#b8a68b');
  box(l,r,y-.112,y,'#ab9a80',d);
  for(const u of [l,r])poly([[u,y-.112,.04],[u,y-.112,d],[u,y,d],[u,y,.04]],'#ac9a7f');
  for(const H of [y+.12,y+.81])box(l,r,H,H+.035,'#59564c',d+.004);
  for(let i=0;i<=10;i++){const u=l+.004+(r-l-.008)*i/10;box(u-.0024,u+.0024,y+.12,y+.821,'#5d594f',d+.01);}
  for(const u of [l,r])for(const H of [y+.12,y+.81])poly([[u,H,.047],[u,H,d],[u,H+.028,d],[u,H+.028,.047]],'#5d594f');
 }else{
  // p.111: one clear broad entry and the slender opening to its
  // north; the balcony in the right foreground belongs to number 4.
  door(.266,.566,2.37,true);
  frame(.677,.816,.83,2.046);
  box(.693,.807,.877,1.98,'#80705b',.064);
  box(.663,.827,.774,.824,'#b7a58d',.078);
  frame(.306,.488,3.23,4.82);
  box(.322,.473,3.273,4.75,'#897962',.060);
  box(.302,.499,3.158,3.224,'#b7a68d',.077);
 }
 return count;
}
