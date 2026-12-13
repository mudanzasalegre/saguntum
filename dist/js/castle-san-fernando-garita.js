// The San Fernando gate sentry box above the bastion. Photograph-informed,
// local architectural reading: the 2014 views show two slit faces and a
// taller door toward the wall walk; the silhouette is still seen in 2025.
export function buildSanFernandoSentryBox({u,v,base,point,pier,raw}){
 const w=.59,d=.54,wall=.163,body=1.46;
 const brick='gate-brick',trim='worn-ashlar';
 const slit={lo:-.071,hi:.071,foot:.69,head:1.04};
 const door={lo:-.278,hi:.278,foot:.075,head:1.29};
 const cell=(x0,x1,z0,z1,a,b,k=brick,t=.89)=>pier(u+x0,u+x1,v+z0,v+z1,base+a,base+b,k,t);
 function cutAlongU(a,b,z0,z1,hole,phase){
   const stops=[0,hole.foot,hole.head,body,.21,.42,.63,.84,1.05,1.26].sort((a,b)=>a-b);
   for(let j=1;j<stops.length;j++){
    const y0=stops[j-1],y1=stops[j];if(y1-y0<1e-8)continue;
    const intervals=(y0+y1)/2>hole.foot&&(y0+y1)/2<hole.head?[[a,hole.lo],[hole.hi,b]]:[[a,b]];
    const tint=.865+.037*Math.sin(1.71*j+phase);
    for(const [x0,x1] of intervals)cell(x0,x1,z0,z1,y0,y1,brick,tint);
   }
 }
 cutAlongU(-w,w,-d,-d+wall,slit,0);
 cutAlongU(-w,w,d-wall,d,slit,1);
 cell(-w,-w+wall,-d+wall,d-wall,0,body,brick,.875);
 const e=-d+wall,n=d-wall;
 cell(w-wall,w,e,door.lo,0,body,brick,.91);
 cell(w-wall,w,door.hi,n,0,body,brick,.89);
 cell(w-wall,w,door.lo,door.hi,door.head,body,brick,.87);
 cell(w-wall,w,door.lo,door.hi,0,door.foot,trim,.91);
 for(const sign of [-1,1]){
  const o=sign*.004,sz=sign*d;
  cell(slit.lo-.076,slit.hi+.076,Math.min(sz,sz+o),Math.max(sz,sz+o),slit.foot-.052,slit.foot+.002,trim,.86);
 }
 // Small front jamb surfaces seat directly on brick; they do not shrink the opening.
 for(const j of [door.lo-.043,door.hi])cell(w,w+.011,j,j+.043,door.foot,door.head,trim,.81);
 // Three small projecting brick courses carry the pale hood.
 cell(-.607,.607,-.557,.557,body,1.477,brick,.91);
 cell(-.627,.627,-.575,.575,1.477,1.499,brick,.92);
 cell(-.650,.650,-.590,.590,1.499,1.52,brick,.93);
 // An octagonal-to-round hood with shoulders, rather than a truncated pyramid.
 const rings=[
  [1.52,.645,.582],[1.566,.605,.535],[1.614,.527,.471],
  [1.663,.431,.385],[1.718,.302,.275],[1.753,.188,.169],[1.779,.058,.054],[1.789,0,0]
 ],panels=[],sides=20;
 const p=(r,j)=>{
  const t=2*Math.PI*j/sides,x=Math.cos(t),z=Math.sin(t),n=2/(r===rings[0]?4.2:2.6);
  return point(u+r[1]*Math.sign(x)*Math.abs(x)**n,base+r[0],v+r[2]*Math.sign(z)*Math.abs(z)**n);
 };
 // Clockwise in (u,v) looks outward in both gate frames; point() flips v
 // relative to the transverse axis. Triangles keep the roof normals up.
 for(let k=1;k<rings.length;k++)for(let j=0;j<sides;j++){
  const a=p(rings[k-1],j),b=p(rings[k-1],j+1),c=p(rings[k],j+1),d=p(rings[k],j);
  panels.push(...a,...b,...d);if(k<rings.length-1)panels.push(...b,...c,...d);
 }
 raw('east-masonry',panels,.92);
 // The dark tip is visible in both photos; its material is not identified.
 cell(-.030,.030,-.030,.030,1.777,1.81,'iron',.88);
 return {bodyHeight:body,totalHeight:1.81,slits:2,entrance:'adarve',roundedHood:true,brickCorniceCourses:3,tipMaterialUnverified:true,approximate:true,addsRoute:false};
}
