// OSM centre lines, in the order of the source ways. Approximate working
// levels on the surface, in metres. The bare-earth model falls into the
// channel at the abutments. Neither the slope nor the cross section is a
// measured elevation. The two parts of each split way share one profile.
export const crossings=[
 {id:'180732779',label:'Santiago Bru i Vidal',kind:'bru',axis:[[-.2771669,39.68249],[-.2767431,39.6835603]],
  width:12,low:-5.75,high:6.25,grade:[46.68,46.56],spans:5,tile:'3_-2'},
 {id:'87552066',label:'Emili Llueca',kind:'llueca',axis:[[-.2727553,39.6825217],[-.2731786,39.6814895]],
  width:13.9,low:-8.34,high:5.56,grade:[45.31,43.25],spans:5,tile:'3_-2'},
 {id:'39303189',label:'Canet · San José',kind:'canet',axis:[[-.2216408,39.6751497],[-.2217196,39.673861]],
  width:10.74,low:-4.13,high:6.61,grade:[10.74,11.67],spans:6,tile:'8_-1'},
 {id:'180732782',label:'Pasarela de Bru i Vidal',kind:'wood',axis:[[-.2770455,39.6824502],[-.2766244,39.683505]],
  width:3.72,low:-1.86,high:1.86,grade:[46.10,46.64],spans:5,tile:'3_-2'},
 // The cycleway is on the raised east pavement of Llueca. It enters the
 // bridge about 4.35 m after the start of the road proper.
 {id:'1124952339',label:'Carril bici de Emili Llueca',kind:'cycle',axis:[[-.2726971,39.6824662],[-.2731088,39.6814679]],
  width:2.4,low:-1.2,high:1.2,grade:[45.31+.14-2.06*4.35/120.16,43.39],spans:5,tile:'3_-2'},
 // Two west crossings. The pedestrian route reaches the roundabouts.
 // Draw the roof and abutments only on the span between the two kerbs.
 {id:'163690312',label:'Torres Torres · Agermanats',kind:'torres',axis:[[-.2830904,39.6828313],[-.2833929,39.68395]],
  width:6.42,low:-3.21,high:3.21,grade:[47.15,50.76],trim:7.78,spans:5,tile:'2_-2'},
 // The carriageways diverge by the abutments. Use their shared centre
 // on the straight part, with flared ends, and keep both traffic axes.
 {id:'1093754832',also:['87554149','1422472082'],label:'Sant Cristòfol · Barranc de l’Arquet',kind:'split',
  axis:[[-.285824521,39.682922626],[-.284777055,39.682147929]],
  width:15.10,low:-7.55,high:7.55,grade:[50.64,48.91],spans:5,tile:'2_-2'}
];
export const crossingFor=id=>byWay.get(String(id).split(':')[0]);
const byWay=new Map(crossings.flatMap(d=>[d.id,...(d.also||[])].map(id=>[id,d])));
export const crossingIds=[...byWay.keys()];
export const laneEdge=(u,L)=>4.69+Math.max(0,1-u/10)*1.99+Math.max(0,1-(L-u)/10)*1.24;
export function axisFrame(spec,project){
 const a=project(...spec.axis[0]),b=project(...spec.axis[1]),dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
 const ux=dx/length,uz=dz/length,[ya,yb]=spec.grade;
 const floor=s=>ya+(yb-ya)*s/length;
 return {a,b,length,ux,uz,floor,location:(s,v)=>[a.x+ux*s-uz*v,a.z+uz*s+ux*v],
  station:(x,z)=>(x-a.x)*ux+(z-a.z)*uz,side:(x,z)=>(z-a.z)*ux-(x-a.x)*uz};
}
export function crossingFloor(frames,x,z){
 let y=-Infinity;
 for(const {spec,frame} of frames){
  const u=frame.station(x,z),v=frame.side(x,z);
  if(u<0||u>frame.length||v<spec.low||v>spec.high)continue;
  const raised=spec.kind==='canet'?(v>=4.21?.08:0):
   spec.kind==='split'?(Math.abs(v)>laneEdge(u,frame.length)?.14:0):
   spec.kind==='wood'||spec.kind==='cycle'||spec.kind==='torres'?0:Math.abs(v)>3.52?.14:0;
  y=Math.max(y,frame.floor(u)+raised);
 }
 return y;
}

// Heights at the first connected junction beyond a short fragment. A node
// shared by three or more approaches must get the same value in every road.
const landings=new Map([
 ['7004609302',10.63],['10287373052',43.32],['3166396262',45.32],
 ['13764727776',45.76]
]);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp=t=>Math.max(0,Math.min(1,t));
// The remaining pavements around each roundabout still need their own
// visible surface. Only clip the span, never a path leading up to it.
export function sidewalkEnds(rows){
 const out=[];
 for(const r of rows){
  if(r.id!=='1422472080:5'&&r.id!=='1422472081:1')continue;
  const cut=a=>r.id==='1422472080:5'?a.slice(0,7):a.slice(-3);
  out.push({...r,points:cut(r.points),deck:cut(r.deck)});
 }
 return out;
}
export function setCrossingGrades(roads,heightAt,project){
 const joins=new Map(landings),replaced=new Set();
 for(const r of roads){
  if(!r.deck||!r.bridge)continue;
  const spec=crossingFor(r.osm);
  if(!spec)continue;
  const axis=axisFrame(spec,project);
  // Network coordinates were rounded to a decimetre. Anchor actual ends
  // exactly and project interior tile cuts to the common axis.
  const top=r.points.map(([x,z])=>{
   const s=axis.station(x,z);
   return axis.floor(s<.17?0:s>axis.length-.17?axis.length:s)+(r.osm===1422472082?.14:0);
  });
  r.deck=top.map(h=>h-.20);
  joins.set(r.a,top[0]);joins.set(r.b,top.at(-1));replaced.add(r);
 }
 if(!replaced.size)return replaced;
 for(const r of roads){
  if(r.id==='1422472080:5'||r.id==='1422472081:0'||r.id==='1422472081:1'){
   // The short bridge tag in this surveyed sidewalk covers only a
   // fraction of the actual crossing. The rest is on the raised deck.
   const ax=axisFrame(crossingFor(1422472082),project);
   r.deck=r.points.map(([x,z])=>{
    const s=ax.station(x,z);
    return s>=0&&s<=ax.length&&ax.side(x,z)<7.55?ax.floor(s)-.06:heightAt(x,z);
   });
   replaced.add(r);
   continue;
  }
  if(r.deck||(!joins.has(r.a)&&!joins.has(r.b)))continue;
  const stations=[0];
  for(let i=1;i<r.points.length;i++)stations.push(stations[i-1]+distance(r.points[i-1],r.points[i]));
  const length=stations.at(-1);
  if(length<.01)continue;
  const base=r.points.map(p=>heightAt(...p));
  const first=(joins.get(r.a)??base[0]+.20)-.20,last=(joins.get(r.b)??base.at(-1)+.20)-.20;
  // Limit changes to the first 20 m of a longer approach. Keep the three
  // ends of the adjacent roundabouts pinned to their original terrain.
  const near=stations.findIndex(s=>s>=20),far=stations.findLastIndex(s=>length-s>=20);
  r.deck=stations.map((s,i)=>{
   if(length<=26||joins.has(r.a)&&joins.has(r.b))return first+(last-first)*s/length;
   if(joins.has(r.a)&&i<=near)return first+(base[near]-first)*clamp(s/stations[near]);
   if(joins.has(r.b)&&i>=far)return last+(base[far]-last)*clamp((length-s)/(length-stations[far]));
   return base[i];
  });
 }
 return replaced;
}
