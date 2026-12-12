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
// Both interiors photographed by Ricsol retain a light curved lining above
// weathered lower walls. The horizon is varied and illustrative: not a map of
// the plaster losses of either room. This function only subdivides side faces.
function liningLimit(d, side, door) {
  return .49 + .105*Math.sin(d*1.93+side*.8+door*.32) + .038*Math.sin(d*5.7+side);
}
function wallAppearance(d, band, side, door) {
  const damp=.026*Math.sin(d*4.4+side+band*.83+door);
  const patches=.017*Math.cos(d*8.7-side*1.37+band*.91);
  const tone=[.72,.75,.79,.84,.89,.94,.97][band];
  return tone+damp+patches;
}

function quad(a,b,c,d,n){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  return k.reduce((s,x,i)=>s+x*n[i],0)>=0?[...a,...b,...c,...a,...c,...d]:[...d,...c,...b,...d,...b,...a];
}

export function buildCiudadelaVault({batch,key,u,base,half,threshold,xyz,along,outside,unitWalk=2.8}){
  const profile=(s,theta)=>xyz(u+half*s.factor*Math.cos(theta),base+s.spring+s.rise*Math.sin(theta),-s.d);
  const floor=(s,f,y=threshold+.008)=>xyz(u+half*s.factor*f,y,-s.d);
  const warm=(kind,tint,positions)=>batch.raw(key(kind),positions,tint);
  const wallTintBuckets=new Map();
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],tint=(a.shade+b.shade)/2;
    for(const f of [-1,1]){
      const angle=f===1?0:Math.PI;
      const inward=[-along.x*f,0,-along.z*f];
      const pieces=Math.ceil((b.d-a.d)/.22);
      function vertical(t){
        const lo=floor(a,f),hi=floor(b,f),aTop=profile(a,angle),bTop=profile(b,angle);
        const p=lo.map((x,j)=>x+(hi[j]-x)*t),y=aTop[1]+(bTop[1]-aTop[1])*t;
        const d=a.d+(b.d-a.d)*t,limit=liningLimit(d,f,u);
        return [0,limit*.24,limit*.49,limit*.77,limit,limit+(1-limit)*.27,limit+(1-limit)*.62,1]
          .map(k=>[p[0],p[1]+(y-p[1])*k,p[2]]);
      }
      for(let piece=0;piece<pieces;piece++){
        const l=vertical(piece/pieces),r=vertical((piece+1)/pieces);
        const d=a.d+(b.d-a.d)*(piece+.5)/pieces;
        for(let band=0;band<7;band++){
          const shade=Math.round(tint*wallAppearance(d,band,f,u)*250)/250;
          if(!wallTintBuckets.has(shade))wallTintBuckets.set(shade,[]);
          wallTintBuckets.get(shade).push(...quad(l[band],r[band],r[band+1],l[band+1],inward));
        }
      }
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
  for(const [tint,positions] of wallTintBuckets)warm('vault-plaster',tint,positions);
  const last=sections.at(-1);
  // A low-contrast rear stop masks unsurveyed space, not a modelled rear wall.
  for(let j=0;j<QUADS;j++){
    const a=j*Math.PI/QUADS,b=(j+1)*Math.PI/QUADS;
    warm('vault-plaster',.155,quad(floor(last,Math.cos(a)),floor(last,Math.cos(b)),profile(last,b),profile(last,a),outside));
  }
  return {visibleDepth:last.d,legacyWalkingDepth:unitWalk,maxWidth:2*half*last.factor,interpretive:true};
}
