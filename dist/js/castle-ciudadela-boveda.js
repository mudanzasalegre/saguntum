// The first readable passage from each door, not a reconstruction of the
// complete substructure. Ricsol photos 78–79 show the widening and the
// rounded section. No surveyed depth or link between the two rooms is assumed.
const sections=[
  {d:0, factor:1, spring:3.25, rise:.25, shade:.59},
  {d:.44, factor:1.04, spring:3.20, rise:.27, shade:.43},
  {d:1.15,factor:1.95,spring:1.72, rise:1.60,shade:.34},
  {d:2.08,factor:2.03,spring:1.69, rise:1.63,shade:.25},
  {d:3.64,factor:2.03,spring:1.69, rise:1.63,shade:.20}
];
const QUADS=14;
function quad(a,b,c,d,n){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  return k.reduce((s,x,i)=>s+x*n[i],0)>=0?[...a,...b,...c,...a,...c,...d]:[...d,...c,...b,...d,...b,...a];
}

export function buildCiudadelaVault({batch,key,u,base,half,threshold,xyz,along,outside,unitWalk=2.8}){
  const profile=(s,theta)=>xyz(u+half*s.factor*Math.cos(theta),base+s.spring+s.rise*Math.sin(theta),-s.d);
  const floor=(s,f,y=threshold+.008)=>xyz(u+half*s.factor*f,y,-s.d);
  const warm=(kind,tint,positions)=>batch.raw(key(kind),positions,tint);
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],tint=(a.shade+b.shade)/2;
    for(const f of [-1,1]){
      const angle=f===1?0:Math.PI;
      const inward=[-along.x*f,0,-along.z*f];
      warm('vault-plaster',tint*.94,quad(floor(a,f),floor(b,f),profile(b,angle),profile(a,angle),inward));
    }
    for(let j=0;j<QUADS;j++){
      const lo=j*Math.PI/QUADS,hi=(j+1)*Math.PI/QUADS,theta=(lo+hi)/2;
      const inward=[-along.x*Math.cos(theta),-Math.sin(theta),-along.z*Math.cos(theta)];
      warm('vault-plaster',tint*(.98+.05*Math.sin(1+j*.74)),quad(
        profile(a,lo),profile(a,hi),profile(b,hi),profile(b,lo),inward));
    }
    // Overlay only the view material. The former narrow walking surface stays
    // accessible as before; no new public floor is claimed beyond its end.
    warm('vault-floor',tint*.83,quad(floor(a,-1),floor(a,1),floor(b,1),floor(b,-1),[0,1,0]));
  }
  const last=sections.at(-1);
  // A low-contrast rear stop masks unsurveyed space, not a modelled rear wall.
  for(let j=0;j<QUADS;j++){
    const a=j*Math.PI/QUADS,b=(j+1)*Math.PI/QUADS;
    warm('vault-plaster',.155,quad(floor(last,Math.cos(a)),floor(last,Math.cos(b)),profile(last,b),profile(last,a),outside));
  }
  return {visibleDepth:last.d,legacyWalkingDepth:unitWalk,maxWidth:2*half*last.factor,interpretive:true};
}
