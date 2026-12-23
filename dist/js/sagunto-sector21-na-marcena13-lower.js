// Na Marcena 13 P4: lower two facade fields only. July 2018 imagery
// establishes a narrow lower opening and one tall caged middle opening.
// The actual roof/upper terrace remains unresolved; never manufacture a
// third/upper opening by compressing it into Classic's low stock cap.
// Procedural, opaque backing screens denote unseen private interiors.
export const NA_MARCENA13_LOWER='cat-3359101YJ3935N_part4-0';
const CUT=64.01;
const tileEnds=[[3181.7,-696.3],[3180.8,-693.0]];
const cityEnds=[[-266.8281354281911,-32.093556000125716],[-267.8648103699729,-28.765087999986747]];
const tileRing=[[3185.9,-691.6],[3186.7,-695.3],[3181.7,-696.3],[3180.8,-693],[3181.3,-692.6]];
const exact=(a,b)=>a?.length===b.length&&a.every((p,i)=>p.length===2&&p[0]===b[i][0]&&p[1]===b[i][1]);
export function naMarcena13LowerTile(b,rings,fabric,i,roof,floor,bays,classes){
 return b.id===NA_MARCENA13_LOWER&&i===2&&b.height===11&&b.levels===2&&b.heightSource==='lidar'&&b.usage==='residential'&&b.roofColor==='#b4a49e'&&
  rings.length===1&&exact(rings[0],tileRing)&&fabric?.[0]===b.id&&fabric[1]==='s/s/f/c/s'&&fabric[2]===null&&fabric[3]===null&&fabric[4]===1998&&fabric[5]==='6f345'&&
  Math.abs(roof-69.51)<.025&&Math.abs(floor-58.51)<.025&&bays===1&&classes==='f';
}
export function naMarcena13LowerClassic(b,part,i,roof,h){
 return b.id===NA_MARCENA13_LOWER&&b.parentId==='3359101YJ3935N'&&i===1&&b.levels===2&&b.height===null&&b.surfaceHeightEstimate===undefined&&
  b.roofColor==='#b49b90'&&part?.year===1998&&part.edges?.join('/')==='c/f/s/s/s'&&part.portal==null&&part.profile==null&&h===6&&roof>64.25&&roof<64.62;
}
export function naMarcena13LowerDetail(r,i,bays,a,b){
 return !r.classic&&r.id===NA_MARCENA13_LOWER&&r.naMarcena13Lower===true&&i===2&&bays===1&&r.style===2&&r.edgeKinds?.[i]==='f'&&
  a[0]===3181.7&&a[1]===-696.3&&b[0]===3180.8&&b[1]===-693&&Math.abs(r.roof-69.51)<.025;
}
// All dimensions below describe an interpretive, bounded lower elevation.
export function naMarcena13LowerPlan({viewer,a,b,sign,groundAt,roofAt,bottomOffset}){
 const ends=viewer==='territory'?tileEnds:viewer==='classic'?cityEnds:null,L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!ends||!Number.isFinite(L)||Math.abs(sign)!==1||L<3.40||L>3.51)return null;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nx>-.95||nz<-.302||nz>-.26)return null;
 const [s,t]=a.z<b.z?[a,b]:[b,a],[[sx,sz],[tx,tz]]=ends;
 if(Math.hypot(s.x-sx,s.z-sz)>.026||Math.hypot(t.x-tx,t.z-tz)>.026)return null;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const g=u=>groundAt(...xz(u)),upper=u=>roofAt(...xz(u));
 const datum=g(.5);
 if(![0,.25,.5,.75,1].every(u=>Number.isFinite(g(u))&&Number.isFinite(upper(u))&&upper(u)>CUT+.20&&Math.abs(g(u)-datum)<.43)||datum<58.03||datum>58.78||!Number.isFinite(bottomOffset))return null;
 const faces=[],at=(u,y,d=0)=>{const [x,z]=xz(u);return [x+nx*d,y,z+nz*d]};
 function push(ps,col,kind){faces.push({points:ps.map(([u,y,d])=>at(u,y,d)),col,kind})}
 // The callers reverse fan winding. Front raw order is clockwise in (u,Y).
 const rect=(l,r,b,t,d,col,kind)=>push([[l,b,d],[l,t,d],[r,t,d],[r,b,d]],col,kind);
 const pink='#c28f7e',gray='#95958c',leaf='#42443d',iron='#363635',shade='#665950',mortar='#86877d';
 const bottom=u=>g(u)-bottomOffset,plinth=Math.max(g(0),g(1))+.43;
 const holes=[
  {l:.38,r:.59,bot:datum+.84,top:datum+2.10,depth:.17,leaf:'#454c49',kind:'slit'},
  {l:.25,r:.75,bot:datum+2.98,top:datum+5.10,depth:.20,leaf,kind:'middle'}
 ];
 if(holes[1].top+.13>CUT||holes[0].bot<plinth+.08)return null;
 push([[0,bottom(0),0],[0,plinth,0],[1,plinth,0],[1,bottom(1),0]],gray,'wall');
 let last=plinth;
 for(const o of holes){
  const {l,r,bot,top,depth,leaf,kind}=o;
  rect(0,1,last,bot,0,pink,'wall');
  rect(0,l,bot,top,0,pink,'wall');rect(r,1,bot,top,0,pink,'wall');
  // Genuine cutout in the frontage with a four-sided reveal and opaque screen.
  push([[l,bot,0],[l,bot,-depth],[l,top,-depth],[l,top,0]],shade,'reveal');
  push([[r,bot,-depth],[r,bot,0],[r,top,0],[r,top,-depth]],shade,'reveal');
  push([[l,bot,-depth],[l,bot,0],[r,bot,0],[r,bot,-depth]],'#7f756b','reveal');
  push([[l,top,0],[l,top,-depth],[r,top,-depth],[r,top,0]],'#776559','reveal');
  rect(l,r,bot,top,-depth,leaf,kind+'Screen');last=top;
 }
 rect(0,1,last,CUT,0,pink,'wall');
 // The thin horizontal paint band is not a new structural slab.
 rect(0,1,datum+2.66,datum+2.71,.017,'#ded4c7','band');
 const m=holes[1],l=m.l-.030,r=m.r+.030,bot=m.bot-.09,top=m.top+.065,d=.235;
 // Small genuine projecting cage with dark vertical and horizontal bars.
 // The back wall remains opaque; no public/private entry or path changes.
 const bar=.012/L,th=.032;
 for(let k=0;k<8;k++){const u=l+(r-l)*k/7;rect(u-bar,u+bar,bot,top,d,iron,'cage');}
 for(let k=0;k<4;k++){const y=bot+(top-bot)*k/3;rect(l,r,y-th/2,y+th/2,d+.006,iron,'cage');}
 for(const u of [l,r]){
  for(let k=0;k<4;k++){const y=bot+(top-bot)*k/3;push([[u,y-th/2,0],[u,y-th/2,d],[u,y+th/2,d],[u,y+th/2,0]],iron,'cage');}
  push([[u,bot,0],[u,bot,d],[u,bot+.04,d],[u,bot+.04,0]],mortar,'cage');
 }
 // Shallow lintel and base, not an added balcony floor or access.
 push([[l,bot,0],[l,bot,d+.02],[r,bot,d+.02],[r,bot,0]],'#82776e','cageBase');
 rect(l,r,bot-.05,bot,d+.02,'#82776e','cageBase');
 return {cut:CUT,faces,datum};
}
// Clip stock upper quads in their original bay coordinate system. Original
// UV/surface/family data are passed through by the territorial caller.
export function naMarcena13UpperClip(ps,cut){
 const out=[];for(let i=0;i<ps.length;i++){
  const a=ps[i],b=ps[(i+1)%ps.length],A=a[1]>=cut,B=b[1]>=cut;
  if(A)out.push(a);
  if(A!==B){const f=(cut-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*f,cut,(a[2]||0)+((b[2]||0)-(a[2]||0))*f]);}
 }
 return out.filter((p,i)=>{const q=out[(i+1)%out.length];return Math.hypot(p[0]-q[0],p[1]-q[1],(p[2]||0)-(q[2]||0))>1e-8;});
}
