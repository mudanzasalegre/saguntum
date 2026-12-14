// L2_32: vertically set bricks on the documented north upper lintel.
export function appendTelegraphNorthLintel({batch,brick,p,base,half,thick}){
 const count=11,span=.69,spacing=span/count;
 for(let i=0;i<count;i++){
  const x=p.x-span/2+spacing*(i+.5),shade=.82+.17*((i*7)%11)/10;
  batch.box(brick,x,base+4.496,p.z-half-.059,spacing-.006,.171,.010,0,shade);
  if(i>0&&i<count-1){
   batch.box(brick,x,base+4.396,p.z-half+thick/2,spacing-.006,.008,thick-.025,0,shade*.92);
  }
 }
}

// Brick corners are visibly interrupted by pale irregular blocks. Preserve
// the previous corner envelope and do not assume the hidden SW bond.
const surveyReadings={
 '-1:-1':[3,6,9,13,16,19],
 '1:-1':[2,6,9,13,17,20],
 '1:1':[2,3,6,13,16,20]
};
export function appendTelegraphMixedQuoins({batch,brick,stone,p,base,half}){
 const send=(kind,x,y,z,w,h,d,tint=.97)=>batch.box(kind,p.x+x,base+y,p.z+z,w,h,d,0,tint);
 for(const x of [-1,1])for(const z of [-1,1])for(let row=0;row<22;row++){
  const y=.13+row*.255,w=row%2?.42:.62,zf=z*(half+.008),xf=x*(half+.008);
  const x0=x*(half-.20),z0=z*(half-.20);
  if(!surveyReadings[x+':'+z]?.includes(row)){
   send(brick,x0,y,zf,w,.225,.055);send(brick,xf,y,z0,.055,.225,w);continue;
  }
  // One pale block turns the corner, then gives way to brick. The vertical
  // facets vary but stay below the original quoin row height at both ends.
  const length=w*(.59+(row%4)*.068),local=(w-length)/2,h=.205+(row%3)*.008;
  const shade=1.09+(row%5)*.046;
  send(stone,x0+x*local,y,zf,length,h,.055,shade);
  send(stone,xf,y,z0+z*local,.055,h,length,shade*.97);
  const remain=w-length;
  send(brick,x0-x*length/2,y,zf,remain,.225,.055,.94);
  send(brick,xf,y,z0-z*length/2,.055,.225,remain,.94);
 }
}

// The inter-floor cordon shows two narrow shadow lines in the opposite
// COIT/Ricsol views. The profile is interpreted inside the old band envelope.
export const TELEGRAPH_CORDON=Object.freeze([
  Object.freeze({y:2.642,height:.053,out:.043,tint:.86}),
  Object.freeze({y:2.700,height:.064,out:.105,tint:.98}),
  Object.freeze({y:2.757,height:.056,out:.061,tint:1.04}),
]);
export function appendTelegraphCordon({batch,brick,p,base,half}){
  const inner=half-.020;
  for(const {y,height,out,tint} of TELEGRAPH_CORDON){
    const outside=half+out,center=(inner+outside)/2,depth=outside-inner;
    for(const sign of [-1,1]){
      batch.box(brick,p.x,base+y,p.z+sign*center,outside*2,height,depth,0,tint);
      batch.box(brick,p.x+sign*center,base+y,p.z,depth,height,inner*2,0,tint);
    }
  }
}


// Interpreted stonework at the raised southern entrance (L2_32).
// Every face stays on the former plane and is clipped to its sloping foot.
export function appendTelegraphSouthPlinth({batch,key,a,b,loA,loB,top}){
 const bottom=Math.min(loA,loB),span=Math.hypot(b.x-a.x,b.z-a.z);
 const mix=(x,y,t)=>x+(y-x)*t;
 const noise=(r,c,k)=>{const s=Math.sin((r+1)*127.1+(c+1)*311.7+(k+1)*74.7)*43758.5453;return s-Math.floor(s);};
 const at=([u,y])=>[mix(a.x,b.x,u),y,mix(a.z,b.z,u)];
 const positions=[],colors=[];
 const distance=([u,y])=>y-mix(loA,loB,u);
 const palettes=[[1.03,1.005,.947],[1.11,1.063,.98],[.98,.951,.890],[1.18,1.135,1.067],[1.04,.986,.914],[1.13,1.093,1.018]];
 function emit(poly,shade,rgb=0){
  const out=[];
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],mp=distance(p),mq=distance(q);
   if(mp>=0)out.push(p);
   if((mp<0)!==(mq<0)){const t=mp/(mp-mq);out.push([mix(p[0],q[0],t),mix(p[1],q[1],t)]);}
  }
  const p=[];
  for(let i=1;i+1<out.length;i++){
   const a=out[0],b=out[i],c=out[i+1];
   const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   if(area< -1e-10)p.push(...at(a),...at(b),...at(c));
  }
  positions.push(...p);
  for(let i=0;i<p.length;i+=3)colors.push(shade*rgb[0],shade*rgb[1],shade*rgb[2]);
 }
 const counts=[13,9,10,8,11,9], heights=[.15,.29,.26,.34,.23,.31,.26,.30];
 let high=top;
 for(let row=0;high>bottom+1e-9;row++){
  const h=heights[row%heights.length],low=high-h,n=counts[row%counts.length];
  const cuts=Array.from({length:n+1},(_,i)=>i===0?0:i===n?1:(i+(noise(row,i,0)-.5)*.51)/n);
  const lower=cuts.map((u,i)=>i===0||i===n?u:u+(noise(row,i,1)-.5)*.16/n);
  for(let col=0;col<n;col++){
   const outer=[[lower[col+1],low],[lower[col],low],[cuts[col],high],[cuts[col+1],high]];
   const gap=(.009+.009*noise(row,col,2))/span,gy=.006+.005*noise(row,col,3);
   const inner=[[outer[0][0]-gap,low+gy],[outer[1][0]+gap,low+gy],[outer[2][0]+gap,high-gy],[outer[3][0]-gap,high-gy]];
   const density=noise(row,col,4);
   for(let i=0;i<4;i++){const j=(i+1)%4;emit([outer[i],outer[j],inner[j],inner[i]],.81+noise(row,col,6)*.06,[1,.986,.956]);}
   emit(inner,.92+density*.12,palettes[Math.floor(noise(row,col,5)*palettes.length)]);
  }
  high=low;
 }
 if(positions.length){
  batch.raw(key,positions,1);
  const c=batch.parts?.get(key)?.c;
  if(c)for(let i=0,start=c.length-colors.length;i<colors.length;i++)c[start+i]=colors[i];
 }
}

// The east face stands back over an exposed stone foot in NE and SE photos.
// Photo-derived envelope only. Do not assign a surveyed width, change the
// terrain or extend this inference past the two east corners.
export function appendTelegraphEastSkirt({batch,key,a,b,ground,top}){
 const row=[0,.075,.27,.49,.70,.92,1],shift=[0,.132,.155,.145,.160,.120,0];
 const face=[],edge=[];
 const strip=(target,q,p,r,s)=>target.push(...q,...p,...r,...q,...r,...s);
 const stations=row.map((u,i)=>{
  const z=a.z+(b.z-a.z)*u,x=a.x+(b.x-a.x)*u;
  const footX=x+shift[i],bottom=Math.min(ground(footX,z)-.23,top-.17);
  return {top:[x,top,z],shoulder:[footX,top-.101,z],foot:[footX,bottom,z]};
 });
 for(let i=1;i<stations.length;i++){
  const p=stations[i-1],q=stations[i];
  strip(edge,q.shoulder,p.shoulder,p.top,q.top);
  strip(face,q.foot,p.foot,p.shoulder,q.shoulder);
 }
 batch.raw(key,face,.93);batch.raw(key,edge,.96);
}
