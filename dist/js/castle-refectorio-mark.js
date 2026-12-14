// North side door of the Refectorio, not the main San Fernando arch.
// Carruana & Civera, Arse, pp. 18–21: disposition on the reused ashlar.
// The widths/wear of strokes and their registration into the opening are interpretive.
export function buildRefectorioMark({batch,key,wall,edge,floor,qa}){
 const y0=floor+1.535,z0=.04,points=[],highlights=[],checks=[];
 // Looking into the inward face of the right jamb from the opening: +x in
 // the drawing is right on screen (-v). The facing normal into the opening is +u.
 const at=(x,y,n=.0013)=>{const p=wall.point(edge+n,z0-x);return[p.x,y0+y,p.z];};
 function ribbon(out,a,b,width,n){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<1e-6)return;
  const x=-dy*width/(2*d),y=dx*width/(2*d);
  const A=at(a[0]-x,a[1]-y,n),B=at(b[0]-x,b[1]-y,n);
  const C=at(b[0]+x,b[1]+y,n),D=at(a[0]+x,a[1]+y,n);
  out.push(...A,...B,...C,...A,...C,...D);
 }
 function stroke(xs,w=.0034){
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1],b=xs[i];ribbon(points,a,b,w,.0013);
   checks.push(at((a[0]+b[0])/2,(a[1]+b[1])/2));
  }
 }
 function arc(cx,cy,r,start,end,num,w){
  const ps=Array.from({length:num+1},(_,i)=>{
   const a=start+(end-start)*i/num,variation=r>.1?.00058*Math.sin(a*17):0;
   return[cx+(r+variation)*Math.cos(a),cy+(r+variation)*Math.sin(a)];
  });
  stroke(ps,w);
  if(r>.1)for(let i=1;i<ps.length;i++){
   const move=([x,y])=>[x,y-.0028];ribbon(highlights,move(ps[i-1]),move(ps[i]),.0015,.0011);
  }
 }
 const tau=2*Math.PI;
 // Leave short losses in the worn outer groove rather than a perfect ring.
 for(const [a,b,n] of [[.06,1.23,13],[1.29,2.77,16],[2.84,4.27,16],[4.32,tau-.035,21]])arc(0,0,.127,a,b,n,.0036);
 stroke([[.002,-.081],[.001,-.017],[-.001,.098]],.0043);
 // First two forked/curved marks; then the shorter straight crossbars.
 stroke([[-.036,-.052],[-.024,-.067],[-.009,-.071],[.001,-.062],[.016,-.053],[.035,-.054]],.003);
 stroke([[-.036,-.035],[-.015,-.028],[.001,-.041],[.016,-.045],[.031,-.032],[.033,-.022],[.012,-.024],[-.005,-.033]],.0033);
 stroke([[-.036,-.003],[.034,-.001]]);
 stroke([[-.055,.024],[-.020,.025],[.048,.024]],.0038);
 stroke([[-.023,.057],[.022,.056]]);
 for(const x of [-.023,.022])stroke([[x,.049],[x,.064]],.003);
 // The broken base and two smaller devices are intentionally not interpreted.
 stroke([[-.020,-.102],[-.019,-.092],[-.010,-.089],[.002,-.098],[.013,-.089],[.021,-.095],[.016,-.107],[.004,-.120]],.0032);
 const smallY=-.081;
 for(let a=0;a<Math.PI;a+=Math.PI/4)stroke([[-.060-.0225*Math.cos(a),smallY-.0225*Math.sin(a)],[-.060+.0225*Math.cos(a),smallY+.0225*Math.sin(a)]],.0026);
 arc(.060,smallY,.0225,0,tau,22,.0027);
 stroke([[.060,smallY-.0225],[.060,smallY+.0225]],.0026);
 batch.raw(key('refectorio-gliptograma','worn-ashlar'),points,.73);
 batch.raw(key('refectorio-gliptograma','worn-ashlar'),highlights,1.045);
 const along=wall.point(edge+1,z0),origin=wall.point(edge,z0);
 qa.refectorioSideDoor.mark={center:at(0,0),inward:[along.x-origin.x,0,along.z-origin.z],
  diameter:.255,axisHeight:.18,minorDiameter:.045,minorSpacing:.12,checkPoints:checks,
  documentation:'Arse, pp. 18–21 (as recorded on the reused ashlar)'}; 
}

// Arse 34, p. 18 describes one lintel with a crack near its middle.
// The outline, width and darkness of this north-face mark are interpretive.
// Do not cut the straight opening or infer a through fracture.
export function buildRefectorioLintel({batch,key,wall,block,left,right,center,y}){
 const k=key('worn-ashlar');
 block(wall,left-.43,right+.43,-.94,.98,y,y+.43,k,.94);
 const trace=[[.009,0,.005],[-.008,.065,.016],[.012,.12,.021],[-.017,.196,.012],[-.023,.242,.018],[.006,.308,.011],[-.012,.364,.014],[.003,.43,.005]];
 const point=(u,h)=>{const p=wall.point(center+u,.9811);return [p.x,y+h,p.z];};
 const tris=[];
 for(let i=1;i<trace.length;i++){
  const [a,b,c]=trace[i-1],[u,v,d]=trace[i];
  const A=point(a-c*.5,b),B=point(a+c*.5,b),C=point(u+d*.5,v),D=point(u-d*.5,v);
  tris.push(...A,...B,...C,...A,...C,...D);
 }
 batch.raw(key('east-recess'),tris,.81);
}
