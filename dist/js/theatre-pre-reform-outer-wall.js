// Antonio Almagro (1979), Sección C. Both halves share the plotted A axis
// and 0–30 m scale. x is projected on the section, not measured along the arc.
// y is relative to the orchestra. The inside-wall profile uses the existing
// plan envelope; the depth of the five reveals is deliberately interpretive.
export const LEGACY_OUTER_WALL=Object.freeze({
 reference:'Almagro, sección C (1979), PDF 24–25',
 innerRadius:37.18,outerRadius:38.40, revealDepth:.60,
 segments:Object.freeze([[29,86],[94,154]].map(Object.freeze)),
 openings:Object.freeze([
  {x:-27.60,width:.76,sill:14.81,head:17.35},
  {x:-19.27,width:1.04,sill:14.85,head:17.30},
  {x:-10.30,width:.90,sill:14.76,head:17.15},
  {x: 10.63,width:.92,sill:14.72,head:17.12},
  {x: 20.10,width:.94,sill:14.75,head:17.18}
 ].map(Object.freeze)),
 physicalAccess:false
});
// The middle and inner openings of the three-opening side have a
// clearer straight band in HJPD (1979). Heights are visual approximations.
export const LEGACY_LINTEL_FACES=Object.freeze({
 [-19.27]:.155,[-10.30]:.169
});
export function appendLegacyOuterWall(batch,warp,lintels=null) {
 const spec=LEGACY_OUTER_WALL,R=spec.innerRadius,D=spec.outerRadius,F=R+spec.revealDepth;
 const rad=a=>a*Math.PI/180;
 const bottom=14.52,top=a=>18.26+.20*Math.sin(a*4.1)+.09*Math.sin(a*19);
 const point=(r,y,a)=>[(r+warp(a,r))*Math.cos(a),y,(r+warp(a,r))*Math.sin(a)];
 function angleAtX(x) {
  let a=0,b=Math.PI;
  for(let i=0;i<32;i++) {
   let m=(a+b)*.5;
   if(point(R,0,m)[0]>x)a=m;else b=m;
  }
  return (a+b)*.5;
 }
 const openings=spec.openings.map(o=>({...o,a:angleAtX(o.x+o.width/2),b:angleAtX(o.x-o.width/2)})).sort((a,b)=>a.a-b.a);
 function quad(A,B,C,E,tone,face) {
  for(const p of [A,B,C,A,C,E]){
   batch.p.push(...p);
   // The pre-reform elevated views distinguish a pale wall crown from
   // the rough vertical face. This is a relative finish, not new coping.
   if(face==='crown'){
    const a=Math.atan2(p[2],p[0]),mix=1.27+.045*Math.sin(a*19)+.025*Math.cos(a*34.7);
    batch.c.push(tone*mix,tone*mix*.984,tone*mix*.952);
   }else batch.c.push(tone,tone,tone);
   const texU=Math.atan2(p[2],p[0])*R/2.75;
   // Atlas stone texture: the top half is aggregate, the bottom is coursed.
   const frac=v=>v-Math.floor(v);
   batch.u.push(texU,(face==='top'||face==='crown')?.53+.43*frac(Math.hypot(p[0],p[2])/.92):.023+.447*frac((p[1]-bottom)/4.3));
  }
 }
 for(const [a0,b0] of spec.segments) {
  const a=rad(a0),b=rad(b0);
  const cuts=[a,b,...openings.flatMap(o=>[o.a,o.b]).filter(t=>t>a&&t<b)].sort((u,v)=>u-v);
  for(let i=1;i<cuts.length;i++){
   const u=cuts[i-1],v=cuts[i],hole=openings.find(o=>(u+v)*.5>o.a&&(u+v)*.5<o.b);
   const n=Math.ceil((v-u)/.039);
   for(let j=0;j<n;j++){
    const a=u+(v-u)*j/n,b=u+(v-u)*(j+1)/n,ha=top(a),hb=top(b);
    const face=(r,y0,y1,y2,y3,t)=>quad(point(r,y0,a),point(r,y1,b),point(r,y2,b),point(r,y3,a),t);
    face(D,bottom,bottom,hb,ha,.92);
    quad(point(R,ha,a),point(R,hb,b),point(D,hb,b),point(D,ha,a),1,'crown');
    if(!hole)face(R,bottom,bottom,hb,ha,.96);
    else {
     const {sill,head}=hole;
     face(R,bottom,bottom,sill,sill,.96);
     const cap=lintels?LEGACY_LINTEL_FACES[hole.x]:0;
     if(cap&&head+cap<Math.min(ha,hb)){
      const y=head+cap,P=point(R,head,a),Q=point(R,head,b),U=point(R,y,b),V=point(R,y,a);
      lintels.p.push(...P,...Q,...U,...P,...U,...V);
      const t=hole.x===-10.30?.98:.93;
      for(let k=0;k<6;k++)lintels.c.push(t,t,t*.982);
      face(R,y,y,hb,ha,.96);
     }else face(R,head,head,hb,ha,.96);
     face(F,sill,sill,head,head,.43);
     quad(point(R,sill,a),point(R,sill,b),point(F,sill,b),point(F,sill,a),.80,'top');
     quad(point(R,head,a),point(R,head,b),point(F,head,b),point(F,head,a),.70,'top');
    }
   }
  }
  for(const c of [a,b])quad(point(R,bottom,c),point(D,bottom,c),point(D,top(c),c),point(R,top(c),c),.91);
 }
 for(const {a,b,sill,head} of openings)for(const c of [a,b]){
  quad(point(R,sill,c),point(F,sill,c),point(F,head,c),point(R,head,c),.71);
 }
}

// A separate finish for the vertical masonry, not stone seating stretched
// up the wall. Almagro (pl. IV) and HJPD (May 1979) show relatively small,
// loosely bedded rubble and occasional pale stones. The map is procedural:
// no measured stone schedule, no colour matching, no photographic pixels.
// The original cap/floor band (top half of the source canvas) is untouched.
export function refineLegacyOuterWallMap(texture){
 if(!texture?.image)return texture;
 const {width:w,height:h}=texture.image,half=h/2;
 const ctx=texture.image.getContext('2d'),image=ctx.getImageData(0,half,w,half),pixels=image.data;
 const fract=x=>x-Math.floor(x),clamp=x=>Math.max(0,Math.min(1,x)),tau=2*Math.PI;
 const hash=(a,b,c)=>fract(Math.sin(a*128.317+b*71.43+c*47.19)*46291.63);
 const weights=Array.from({length:21},(_,r)=>.75+.50*hash(r,7,3));
 const total=weights.reduce((a,b)=>a+b,0);let height=0;
 const levels=[0,...weights.map(w=>height+=w/total)];levels[21]=1;
 const beds=weights.map((_,r)=>{
  const n=9+Math.floor(hash(r,21,5)*5);
  const widths=Array.from({length:n},(_,i)=>.51+1.10*hash(i,r,9));
  const sum=widths.reduce((a,b)=>a+b,0);let s=0;
  const cuts=[0,...widths.map(v=>s+=v/sum)];cuts[n]=1;
  return {cuts,offset:hash(r,19,8)};
 });
 const joints=Array.from({length:w},(_,x)=>{
  const u=(x+.5)/w;
  return levels.map((y,r)=>r===0||r===21?y:y+.0038*Math.sin(tau*(u*(3+r%4)+hash(r,7,12)))+.0019*Math.sin(tau*(u*(8+r%6)+hash(r,3,7))));
 });
 for(let y=0;y<half;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/half;
  const z=v,edges=joints[x];
  let row=0;while(z>edges[row+1])row++;
  const {cuts,offset}=beds[row],p=fract(u+offset+.013*Math.sin(tau*(v*7+u*4)));
  let i=0;while(p>cuts[i+1])i++;
  const hLocal=(z-edges[row])/(edges[row+1]-edges[row]),uLocal=(p-cuts[i])/(cuts[i+1]-cuts[i]);
  const inset=Math.min((z-edges[row])*half,(edges[row+1]-z)*half,(p-cuts[i])*w,(cuts[i+1]-p)*w);
  const chip=hash(x>>1,y>>1,12),border=clamp((inset+(chip-.5)*1.7-.14)/2.20);
  const smooth=border*border*(3-2*border);
  const base=hash(i,row,4),pale=base>.86?16*(base-.86)/.14:0;
  const coarse=6*Math.sin(tau*(u*4+v*3))+4.5*Math.cos(tau*(u*9-v*2));
  const noise=9*(hash(x,y,7)-.5)+7*(chip-.5);
  const wear=7*Math.sin(tau*(uLocal*.43-hLocal*.77+base));
  const value=174+coarse*.43+noise*.65+smooth*(15+35*base+pale+wear+coarse*.62)-(chip>.95?7:0);
  const tint=hash(i,row,19);
  const j=(y*w+x)*4;
  pixels[j]=value;pixels[j+1]=value-4+3*tint;pixels[j+2]=value-12+7*tint;pixels[j+3]=255;
 }
 ctx.putImageData(image,0,half);
 texture.name='Pre-1990 · small rubble, upper cavea curtain';
 texture.needsUpdate=true;
 return texture;
}
