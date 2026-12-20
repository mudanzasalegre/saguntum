// The Almenara promenade, access and breakwater are traced on PNOA-MA
// (EPSG:25830). Z is south. The viewpoint is a platform over the sloping
// revetment. Heights and the carpentry are a visual reconstruction.
export function casablanca(coast){
 const {rng}=coast;
 const f=coast.frame(12068.5,-8131.9,.59,-.807403);
 const {point,height,block,beam,rock,tree,floor}=f;
 const top=height(0,-11.8)+.30,wall='#d9bb96',coping='#f3dfb3',tread='#c7a687';
 const b=(u,v,y,w,d,h,c)=>block(u,v,top+y,w,d,h,c);
 const margin=(u,v,W,D,H=.48)=>{
  b(u,v,-.15,W,D,H+.15,wall);b(u,v,H,W+.06,D+.06,.061,coping);
 };
 // Terrace surround, central deck and stepped front beneath the coping.
 b(0,0,-3.04,8.35,14.4,3.027,'#b5987b');
 for(let i=0;i<16;i++)for(let j=0;j<28;j++){
   const u=-4.16+i*.52,v=-7.20+j*.514;
   floor(u,v,u+.515,v+.508,top,((i+2*j)%5===1)?'#d1b294':'#d9b999');
 }
 for(const side of [-1,1]){
  margin(side*4.06,.04,.28,14.37,.54);
  margin(side*2.99,-7,1.87,.31,.52);
  b(side*3.06,2.65,.006,.56,6.53,.39,'#c69c7a');
  b(side*3.06,2.65,.396,.61,6.58,.084,'#edd3ac');
  for(const z of [-6.6,-2.36,2.31,6.88])b(side*4.067,z,-.11,.40,.45,.82,'#e1c49b');
 }
 margin(0,7,7.86,.34,.62);
 for(let i=0;i<3;i++)b(0,7.5+i*.38,-3.25,7.42,.4,3.126-i*.175,tread);
 b(0,-7.42,-.19,7.95,.68,.15,tread);
 b(0,-7.96,-.24,6.55,.47,.14,'#dbc2ab');
 const sand=['#c5b8a2','#dfd1bd','#aea292','#777973','#9c9587','#af9f8d','#d5c6ad','#848078','#686b68','#cbbb9d'];
 for(let row=0;row<11;row++){
  let u=-79+rng();
  while(u<82){
    const r=.45+rng()*.69,d=.58+rng()*.58,v=-3.3+row*1.41+.97*rng()+Math.max(0,u)*.069;
    const floor=height(u,v);
    if(!(Math.abs(u)<4.2+r&&v<8.4+d)&&floor>-.85){
     const y=Math.max(-.55,floor)-.1+rng()*.37;
     rock(u,v,y,r,(.34+rng()*.49),d,sand[Math.floor(rng()*sand.length)]);
    }
    u+=r*(1.07+rng()*.44);
  }
 }
 // The main strip follows the facades. Lay each course on a locally
 // sampled grade to avoid a single flat runway across the beach.
 const path=(u,v)=>Math.min(top,Math.max(top-.18,height(u,v)+.20));
 for(let i=-38;i<=37;i++){
  const u=i*1.65;
  const centre=-11.48;
  for(let j=-2;j<=2;j++){
   const v=centre+j*1.65;
   floor(u-.825,v-.825,u+.825,v+.825,path,j===2||j===-2?'#d8c4ac':i%6?'#bc937c':'#d3b59b');
  }
  block(u,centre+4.16,path(u,centre+3.3)-.32,1.67,.2,.34,'#e1ccb0');
 }
 // Palm-lined short link to c. d'Aranda, pergola and benches.
 floor(-2.01,-8.22,2.01,-7.12,(u,v)=>top+.008+(v+7.12)*.074,'#d7b99b');
 const pole=(x,z)=>{
  const y=path(x,z);
  beam([x,z,y-.34],[x,z,y+4.35],.114,'#657073',true);
  block(x,z,y-.18,.29,.27,.39,'#4e585c');
  beam([x,z,y+4.26],[x,z-.59,y+4.33],.069,'#495657',true);
  block(x,z-.68,y+4.2,.32,.6,.16,'#3f5050');block(x,z-.68,y+4.12,.286,.53,.085,'#fff2d6',0,true);
 };
 for(let i=0;i<22;i++){
  const v=-16.6-i*1.57;
  if(v< -47.7)break;
  const x=.71+v*.028;
  floor(x-3.76,v-.785,x+3.76,v+.785,path,i%4?'#b68f7a':'#d5af97');
 }
 for(const side of [-1,1]){
  for(const v of [-21.4,-30,-41.2])tree(side*3.04+.61,v,5.23+rng()*1.7,2.15+.56*rng());
  for(const v of [-14.45,-10.65]){
   block(side*3.77,v,top-.94,.18,.18,4.14,'#684735');
   beam([side*3.77,v,top+2.17],[side*2.87,v,top+3.1],.13,'#79523c');
   b(0,v,3,7.98,.17,.22,'#734832');
  }
 }
 for(let i=0;i<=24;i++)b(-4+i/3,-12.56,3.21,.112,4.31,.153,'#966a4d');
 for(const u of [-48,-35.7,-23.25,-11.37,11,25,39.6,51.25]){
  const v=-6.93;
  tree(u,v,2.76+rng()*1.5,1.03+.58*rng(),rng()>.57?'palm':'olive');
 }
 for(const u of [-56,-31.2,-7.25,16.2,38,61.25])pole(u,-8.25);
 for(const u of [-42,-16.3,9.3,32]){
   const v=-8.67,y=path(u,v)+.043;
   for(const a of [-.65,.65])block(u+a,v,y-.16,.084,.48,.56,'#465245');
   for(let j=-1;j<2;j++)block(u,v+j*.147,y+.40,1.99,.137,.06,'#547564');
   for(let j=0;j<3;j++)block(u,v-.22,y+.53+j*.119,1.99,.05,.093,'#527460');
   for(const a of [-.65,.65])block(u+a,v-.22,y+.36,.055,.05,.49,'#43504c');
 }
 return {point,top};
}
