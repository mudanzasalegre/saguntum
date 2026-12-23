
// Ermita urbana Bon Succés, distinto del RC de la parroquia.
// Dimensiones de los adornos son interpretación acotada a la huella, no levantamiento.
export const BON_SUCCES_ERMITA_PART='cat-3259901YJ3935G_part1-0';
const LOCAL=[[3104,-747.9],[3097.2,-747.2],[3097.3,-743.8],[3103.8,-743.6]];
const AERIAL=[[3104,-748],[3097,-747],[3097.5,-744],[3104,-743.5]];
export function bonSuccesErmitaPlan({id,rings,mode='local',levels,height,stockTop,heightAt,toWorld=(x,z)=>[x,z]}){
 if(id!==BON_SUCCES_ERMITA_PART||!Array.isArray(rings)||rings.length!==1||
    !Number.isFinite(height)||Math.abs(height-6.6)>.025||!Number.isFinite(stockTop)||
    (mode!=='aerial'&&Number(levels)!==1))return null;
 const template=mode==='aerial'?AERIAL:LOCAL,tol=mode==='aerial'?.02:.14;
 let input=rings[0].map(p=>toWorld(...p));
 if(input.length===5&&Math.hypot(input[0][0]-input[4][0],input[0][1]-input[4][1])<.01)input=input.slice(0,4);
 if(input.length!==4||input.some(q=>!q.every(Number.isFinite)))return null;
 const ring=template.map(p=>input.filter(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=tol));
 if(ring.some(v=>v.length!==1)||new Set(ring.flat()).size!==4)return null;
 const [eastNorth,westNorth,westSouth,eastSouth]=ring.flat(), faces=[];
 const X=(u,v)=>[0,1].map(k=>(1-u)*((1-v)*westNorth[k]+v*westSouth[k])+u*((1-v)*eastNorth[k]+v*eastSouth[k]));
 const P=(u,v,y)=>{const [x,z]=X(u,v);return [x,y,z]};
 const ground=(u,v)=>heightAt(...X(u,v));
 const gt=[ground(0,0),ground(1,0),ground(1,1),ground(0,1)];
 if(gt.some(g=>!Number.isFinite(g))||stockTop-Math.max(...gt)<4.0)return null;
 const apex=stockTop,eave=apex-.52,roofY=v=>eave+.52*(1-Math.abs(2*v-1));
 const C={wall:'#d7b57d',trim:'#ddba73',plinth:'#aa865a',door:'#51392e',roof:'#995539',dome:'#53634b',bell:'#544e3f',iron:'#514b3d'};
 function add(points,part,tint,want){
  const [a,b,c]=points, u=b.map((n,k)=>n-a[k]),v=c.map((n,k)=>n-a[k]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.hypot(...n)<1e-8)return;
  if(n.reduce((a,t,i)=>a+t*want[i],0)<0)points=points.slice().reverse();
  faces.push({points,tint,part});
 }
 const f=(part,tint,want,...pts)=>add(pts,part,tint,want);
 const w=[-1,0,0], e=[1,0,0], n=[0,0,-1], s=[0,0,1], up=[0,1,0], down=[0,-1,0];
 const wall=(pts,normal)=>add(pts,'wall',C.wall,normal);
 for(const [v,normal] of [[0,n],[1,s]])wall([P(0,v,ground(0,v)-1.2),P(1,v,ground(1,v)-1.2),P(1,v,eave),P(0,v,eave)],normal);
 wall([P(1,0,ground(1,0)-1.2),P(1,1,ground(1,1)-1.2),P(1,1,eave),P(1,0,eave)],e);
 for(const [u,normal] of [[0,w],[1,e]])wall([P(u,0,eave),P(u,.5,apex),P(u,1,eave)],normal);
 const front=(l,r,b0,b1,t0,t1,part='wall',tint=C.wall,inset=0)=>f(part,tint,w,
   P(inset,l,b0),P(inset,r,b1),P(inset,r,t1),P(inset,l,t0));
 if(mode==='aerial'||mode==='overview'){
   front(0,1,ground(0,0)-1.2,ground(0,1)-1.2,eave,eave);
 }else{
   const a=.27,b=.79,d=.54,y=ground(0,d),head=y+2.10;
   // Do not open a route. Closed timber leaf, recessed slightly, and one lintel.
   front(0,a,ground(0,0)-1.2,ground(0,a)-1.2,eave,eave);
   front(b,1,ground(0,b)-1.2,ground(0,1)-1.2,eave,eave);
   front(a,b,head,head,eave,eave);
   front(a,b,ground(0,a)-1.2,ground(0,b)-1.2,y+.02,y+.02);
   front(a,b,y+.02,y+.02,head,head,'door',C.door,.008);
   for(const [v,normal] of [[a,s],[b,n]])f('trim',C.trim,normal,
      P(0,v,y+.02),P(.008,v,y+.02),P(.008,v,head),P(0,v,head));
   f('trim',C.trim,down,P(0,a,head),P(0,b,head),P(.008,b,head),P(.008,a,head));
 }
 for(const [a,b] of [[0,.5],[.5,1]])f('tile',C.roof,up,P(0,a,roofY(a)),P(1,a,roofY(a)),P(1,b,roofY(b)),P(0,b,roofY(b)));
 const [cx,cz]=X(.64,.52), segments=mode==='aerial'||mode==='overview'?8:12;
 const R=(r,y,i)=>{const t=2*Math.PI*i/segments;return [cx+r*Math.cos(t),y,cz+r*Math.sin(t)]};
 const slips=[[.63,apex-.33],[.63,apex+.10],[.55,apex+.36],[.34,apex+.56],[.09,apex+.66]];
 const outer=(part,c,b,i)=>{const [r,y]=slips[b],[rr,yy]=slips[b+1], t=2*Math.PI*(i+.5)/segments;
  f(part,c,[Math.cos(t),.4,Math.sin(t)],R(r,y,i),R(r,y,i+1),R(rr,yy,i+1),R(rr,yy,i));};
 for(let j=0;j+1<slips.length;j++)for(let i=0;i<segments;i++)outer('dome',C.dome,j,i);
 for(let i=0;i<segments;i++)f('dome',C.dome,up,R(.09,apex+.66,i),R(.09,apex+.66,i+1),[cx,apex+.67,cz]);
 const pos=(u,v,y)=>P(u,v,apex+y), d0=.012,d1=.057;
 function prism(poly,part,tint){
   for(const [u,normal] of [[d0,w],[d1,e]])add(poly.map(([v,y])=>pos(u,v,y)),part,tint,normal);
   let area=poly.reduce((q,[v,y],i)=>{const [a,b]=poly[(i+1)%poly.length];return q+v*b-a*y},0);
   for(let i=0;i<poly.length;i++){
    const [v,y]=poly[i],[a,b]=poly[(i+1)%poly.length],k=Math.sign(area);
    f(part,tint,[0,-(a-v)*k,(b-y)*k],pos(d0,v,y),pos(d1,v,y),pos(d1,a,b),pos(d0,a,b));
   }
 }
 const rect=(a,b,h,k)=>prism([[a,h],[b,h],[b,k],[a,k]],'espadaña',C.trim);
 // Aperture is physically open; nothing placed across it as an opaque proxy.
 rect(.35,.65,-.12,.15);rect(.35,.438,.15,.65);rect(.562,.65,.15,.65);
 const M=mode==='aerial'||mode==='overview'?4:6;
 for(let j=0;j<M;j++){
   const a=Math.PI*j/M,b=Math.PI*(j+1)/M;
   const arc=t=>[.5+.062*Math.cos(t),.65+.25*Math.sin(t)];
   const [u,y]=arc(a),[v,z]=arc(b);
   prism([[v,z],[u,y],[u,.98],[v,.98]],'espadaña',C.trim);
 }
 rect(.35,.438,.65,.98);rect(.562,.65,.65,.98);
 prism([[.32,.98],[.68,.98],[.61,1.08],[.39,1.08]],'espadaña',C.trim);
 prism([[.39,1.08],[.61,1.08],[.52,1.20],[.48,1.20]],'espadaña',C.trim);
 if(mode!=='aerial'&&mode!=='overview'){
  // Photograph-backed small metal cross on the dome, not added to the bell's arch.
  for(const [y,axis] of [[apex+.67,0],[apex+.80,1]]) {
   if(axis===0)f('iron',C.iron,w,[cx,y,cz-.017],[cx,y,cz+.017],[cx,y+.20,cz+.017],[cx,y+.20,cz-.017]);
   else f('iron',C.iron,w,[cx,y,cz-.085],[cx,y,cz+.085],[cx,y+.031,cz+.085],[cx,y+.031,cz-.085]);
  }
 }
 return {id,eave,apex,faces,ring:input,domeCenter:[cx,cz],opening:{v:[.438,.562],y:[apex+.15,apex+.90]}};
}
