// Plaça dels Furs, cadastral 3360804YJ3936A part2 only.
// August 2022 and the historic PEPCHAS photo support a narrow three-level
// front (not an industrial bay). CNIG COB3 2023 supplies the two roof planes.
// Door/window, balcony and eave dimensions are interpretive; no private access.
import {ShapeUtils,Vector2} from '../assets/vendor/three.core.js';
export const FURS_PART='cat-3360804YJ3936A_part2-0';
const tile=[[[3237.8,-829.6],[3239.4,-838.5],[3239.8,-840.6],[3236.3,-841.7],[3234,-829.4],[3237.6,-828.7]]],
 tileFabric=[FURS_PART,'s/s/f/s/s/s',[2,.75],null,1932,'nmannn'],
 geo=[[-.2804166,39.680464],[-.2804579,39.6804718],[-.2804274,39.6805814],[-.280387,39.6805706],[-.2804166,39.680464]],
 geoRing=[[3237.6021649,-828.6668251],[3234.0334269,-829.4252402],[3236.2805347,-841.6709981],[3239.7821715,-840.5772207]],
 aerial=['3360804YJ3936A_part2-0',116,6971480,1,[[475,343,480,319,473,317,468,341]],9],
 aerialRing=[[3237.5,-828.5],[3240,-840.5],[3236.5,-841.5],[3234,-829.5]];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),close=(a,b,e=.045)=>Number.isFinite(a)&&Math.abs(a-b)<e;
const F=p=>60.15104042-.10876320*(p[0]-3237)+.33145071*(p[1]+835),
 R=p=>59.43067253+.09565766*(p[0]-3237)-.31229625*(p[1]+835);
export const fursHeight=p=>Math.min(F(p),R(p));
const dif=p=>F(p)-R(p),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clip=(poly,fn,sign)=>{
 const out=[];
 for(let i=0;i<poly.length;i++){let p=poly[i],q=poly[(i+1)%poly.length],a=sign*fn(p),b=sign*fn(q);if(a>=-1e-8)out.push(p);if(a*b< -1e-16)out.push(mix(p,q,a/(a-b)));}
 return out.filter((p,i)=>dist(p,out[(i+out.length-1)%out.length])>.0001);
};
function ringMatch(a,b,e){
 return a?.length===b.length&&[1,-1].some(s=>b.some((_,k)=>a.every((p,i)=>dist(p,b[(k+s*i+b.length)%b.length])<e)));
}
function outwardSign(r){return Math.sign(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-p[1]*q[0]},0));}
function cross(a,b,c){const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];}
export function fursPlan({id,mode,raw,rings,fabric,stockTop,groundAt,sideTint,roofTint}){
 if(id!==FURS_PART||rings?.length!==1||!Number.isFinite(stockTop)||typeof groundAt!=='function')return null;
 const r=rings[0];
 if(mode==='tile'){
  if(raw?.id!==id||raw.height!==11.6||raw.heightSource!=='lidar'||raw.levels!==3||raw.usage!=='industrial'||raw.roofColor!=='#6a6058'||!same(rings,tile)||!same(fabric,tileFabric)||!close(stockTop,60.94))return null;
 }else if(mode==='classic'){
  if(raw?.id!==id||raw.parentId!=='3360804YJ3936A'||raw.levels!==3||raw.surfaceHeightEstimate!==16||raw.roofColor!=='#615856'||!same(raw.coordinates,geo)||!same(raw.holes,[])||
   fabric?.year!==1932||fabric.profile!=null||fabric.edges?.join('/')!=='s/s/f/s'||!same(fabric.portal,[2,.253])||!ringMatch(r,geoRing,.06)||!close(stockTop,65.557747,.08))return null;
 }else if(mode==='aerial'){
  if(!same(raw,aerial)||!ringMatch(r,aerialRing,.001)||!close(stockTop,60.95,.08))return null;
 }else return null;
 const east=r.find(p=>dist(p,[3239.8,-840.6])<.32),west=r.find(p=>dist(p,[3236.3,-841.7])<.32);
 if(!east||!west||!r.some((p,i)=>p===east&&r[(i+1)%r.length]===west||p===west&&r[(i+1)%r.length]===east))return null;
 const L=dist(east,west),tx=(west[0]-east[0])/L,tz=(west[1]-east[1])/L,nx=-tz,nz=tx;
 if(L<3.4||L>3.9||nz>-.9)return null;
 const grades=r.map(p=>groundAt(...p)),g0=groundAt(...east),g1=groundAt(...west),datum=(g0+g1)/2;
 if(grades.some(g=>!Number.isFinite(g)||g<48.4||g>50.6)||Math.abs(g0-g1)>.38||datum<48.6||datum>49.4)return null;
 const eave=Math.min(fursHeight(east),fursHeight(west)),story=(eave-datum)/3;
 if(story<2.8||story>3.2)return null;
 const faces=[];
 const normal=(a,b,c)=>cross(a,b,c);
 function tri(a,b,c,col,kind,want){
  if(![...a,...b,...c].every(Number.isFinite))throw Error('nonfinite Furs');
  const n=normal(a,b,c),len=Math.hypot(...n);if(len<1e-8)return;
  if(n[0]*want[0]+n[1]*want[1]+n[2]*want[2]<0)[b,c]=[c,b];
  faces.push({points:[a,b,c],tint:col,kind});
 }
 function polygon(ps,col,kind,want){for(let i=1;i<ps.length-1;i++)tri(ps[0],ps[i],ps[i+1],col,kind,want)}
 const xy=(p,y)=>[p[0],y,p[1]];
 const roofTris=ShapeUtils.triangulateShape(r.map(p=>new Vector2(...p)),[]);
 let apex=-Infinity,projectedArea=0;
 for(const t of roofTris)for(const sg of [-1,1]){
  const q=clip(t.map(i=>r[i]),dif,sg);if(q.length<3)continue;
  const ps=q.map(p=>xy(p,fursHeight(p)));
  for(const p of ps)apex=Math.max(apex,p[1]);
  for(let i=1;i<q.length-1;i++)projectedArea+=Math.abs((q[i][0]-q[0][0])*(q[i+1][1]-q[0][1])-(q[i][1]-q[0][1])*(q[i+1][0]-q[0][0]))*.5;
  polygon(ps,roofTint||'#6a6058','roof',[0,1,0]);
 }
 const sign=outwardSign(r),area=Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-p[1]*q[0]},0))*.5;
 if(Math.abs(projectedArea-area)>.002||apex<59.65||apex>59.9)return null;
 const under=mode==='classic'?1.3:1.2;
 for(let i=0;i<r.length;i++){
  const a=r[i],b=r[(i+1)%r.length];if(a===east&&b===west||a===west&&b===east)continue;
  const L=dist(a,b),out=[(b[1]-a[1])*sign/L,0,-(b[0]-a[0])*sign/L];
  const d0=dif(a),d1=dif(b),ts=d0*d1<0?[0,d0/(d0-d1),1]:[0,1];
  for(let j=1;j<ts.length;j++){let p=mix(a,b,ts[j-1]),q=mix(a,b,ts[j]),bottom=u=>groundAt(...u)-under;
   polygon([xy(p,bottom(p)),xy(q,bottom(q)),xy(q,fursHeight(q)),xy(p,fursHeight(p))],sideTint||'#b9b1a6','party',out);
  }
 }
 // The entire public face is tessellated around four actual opaque recesses.
 // Plan order from east (observer's left) to west; no generic openings survive.
 const out=[nx,0,nz],along=[tx,0,tz],up=[0,1,0],minus=v=>v.map(x=>-x);
 const plaster='#d8d5ca',plinth='#9baeb7',wood='#69584b',wood2='#89705c',paint='#778b91',glass='#4f5c5b',reveal='#888a80',iron='#666c69',slab='#b5b3a5';
 const pos=(u,y,d=0)=>[east[0]+(west[0]-east[0])*u+nx*d,y,east[1]+(west[1]-east[1])*u+nz*d];
 const top=u=>fursHeight(mix(east,west,u)),base=u=>g0+(g1-g0)*u-under,plinthY=datum+.95;
 const box=(l,h,b,t,d0,d1,col,kind)=>{
  if(h-l<1e-6||t-b<1e-6||d1-d0<1e-6)return;
  const A=pos(l,b,d0),B=pos(h,b,d0),C=pos(h,t,d0),D=pos(l,t,d0),E=pos(l,b,d1),F=pos(h,b,d1),G=pos(h,t,d1),H=pos(l,t,d1);
  polygon([A,B,C,D],col,kind,minus(out));polygon([E,F,G,H],col,kind,out);
  polygon([A,E,H,D],col,kind,minus(along));polygon([B,F,G,C],col,kind,along);
  polygon([A,B,F,E],col,kind,minus(up));polygon([D,C,G,H],col,kind,up);
 };
 const rect=(l,h,b,t,d,col,kind='front')=>polygon([pos(l,b,d),pos(h,b,d),pos(h,t,d),pos(l,t,d)],col,kind,out);
 function wall(l,h,b,t){
  if(h-l<1e-7)return;const lo=typeof b==='function'?b:()=>b,hi=typeof t==='function'?t:()=>t;
  const p=[[l,lo(l)],[h,lo(h)],[h,hi(h)],[l,hi(l)]];
  for(const sg of [-1,1]){const q=clip(p,v=>v[1]-plinthY,sg);if(q.length>=3)polygon(q.map(([u,y])=>pos(u,y)),sg<0?plinth:plaster,'front',out)}
 }
 const omitted=mode==='aerial';
 function aperture({l,h,b,t,type}){
  if(omitted){
   // Distant face is still the actual four-field composition, but flush
   // opaque coloured fields replace sub-pixel reveal, frame and rail boxes.
   rect(l,h,b,t,0,type==='wood'?wood:glass,'closure');
   if(type==='wood'||type==='balcony'){const m=(l+h)*.5,w=.013/L;rect(m-w,m+w,b+.025,t-.025,.004,type==='wood'?wood2:paint,'closure');}
   else for(let j=1;j<=3;j++){const u=l+(h-l)*j/4;rect(u-.012/L,u+.012/L,b+.03,t-.03,.004,iron,'iron')}
   return;
  }
  const d=-.12;
  rect(l,h,b,t,d,type==='wood'?wood:glass,'closure');
  polygon([pos(l,b),pos(l,b,d),pos(l,t,d),pos(l,t)],reveal,'reveal',along);
  polygon([pos(h,b,d),pos(h,b),pos(h,t),pos(h,t,d)],reveal,'reveal',minus(along));
  polygon([pos(l,t),pos(l,t,d),pos(h,t,d),pos(h,t)],reveal,'reveal',minus(up));
  polygon([pos(l,b),pos(h,b),pos(h,b,d),pos(l,b,d)],reveal,'reveal',up);
  const mid=(l+h)*.5,w=.013/L;
  if(type==='wood'){
   rect(mid-w,mid+w,b+.025,t-.025,d+.015,wood2,'closure');
   if(!omitted)for(const [a,c] of [[l+.012,mid-.012],[mid+.012,h-.012]])for(let k=0;k<2;k++){
    const bot=b+.15+k*(t-b)*.47,head=bot+(t-b)*.35;
    rect(a,c,bot,head,d+.018,wood2,'closure');
    rect(a+.009,c-.009,bot+.025,head-.025,d+.023,wood,'closure');
   }
  }else if(type==='balcony'){
   rect(l,h,b,b+.035,d+.014,paint,'closure');rect(l,h,t-.04,t,d+.014,paint,'closure');
   rect(l,l+.015,b,t,d+.014,paint,'closure');rect(h-.015,h,b,t,d+.014,paint,'closure');
   rect(mid-w,mid+w,b,t,d+.02,paint,'closure');
   rect(l,h,b+(t-b)*.50-.024,b+(t-b)*.50+.024,d+.024,paint,'closure');
  }else{
   const bars=omitted?3:5;
   for(let j=1;j<=bars;j++){const u=l+(h-l)*j/(bars+1);box(u-w,u+w,b+.035,t-.035,-.028,.002,iron,'iron')}
   for(let y of [b+.45*(t-b),b+.77*(t-b)])box(l+.008,h-.008,y-.013,y+.013,-.024,.005,iron,'iron');
  }
 }
 const groundOpen=[{l:.095,h:.55,b:datum+.025,t:datum+.86*story,type:'wood'},
  {l:.68,h:.94,b:datum+.14,t:datum+.83*story,type:'barred'}];
 const balcony=(level)=>{const row=datum+level*story;return {l:.14,h:.50,b:row+.09,t:row+.82*story,type:'balcony'}};
 for(let level=0;level<3;level++){
  const bottom=level===0?base:datum+level*story,ceiling=level===2?top:datum+(level+1)*story;
  const ops=level===0?groundOpen:[balcony(level)];let stop=0;
  for(let o of ops){
   wall(stop,o.l,bottom,ceiling);wall(o.l,o.h,bottom,o.b);wall(o.l,o.h,o.t,ceiling);aperture(o);stop=o.h;
   if(o.type==='balcony'){
    const l=.065,h=.575,y=o.b-.048,depth=.34,railY=y+.84,barW=.011/L;
    box(l,h,y-.105,y,0,depth,slab,'balcony');
    if(omitted){
     rect(l,h,railY-.022,railY,depth,iron,'iron');
     for(let k=0;k<=4;k++){const u=l+.01+(h-l-.02)*k/4;rect(u-barW,u+barW,y,railY-.022,depth,iron,'iron')}
     continue;
    }
    box(l+.006,h-.006,railY-.022,railY,depth-.024,depth,iron,'iron');
    for(let u of [l+.012,h-.012]){
     box(u-barW,u+barW,y,railY,depth-.023,depth,iron,'iron');
     box(u-barW,u+barW,railY-.022,railY,.025,depth,iron,'iron');
    }
    const n=omitted?3:7;
    for(let k=1;k<=n;k++){let u=l+(h-l)*k/(n+1);box(u-barW,u+barW,y+.035,railY-.022,depth-.020,depth,iron,'iron')}
    if(!omitted)for(let u of [l+.012,h-.012])box(u-barW,u+barW,y,railY,.16-.012,.16+.012,iron,'iron');
   }
  }
  wall(stop,1,bottom,ceiling);
 }
 // Low eave cue, hand-authored (not a surveyed tile projection).
 polygon([pos(0,top(0)-.12,.025),pos(1,top(1)-.12,.025),pos(1,top(1),.025),pos(0,top(0),.025)],'#9d8c74','eave',out);
 return {faces,apex,eave,story,area,projectedArea,front:[east,west]};
}
