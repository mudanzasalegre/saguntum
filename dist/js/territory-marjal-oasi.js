// Pérgola de «Un oasi de tranquil·litat». 2024 PNOA / ICV 2025 confirm
// the mapped footprint; independent 2017, 2021/22 and Oct 2026 pictures
// show the open frame. Member sections and the low height are interpretations.
// This can replace the drawing of this exact row, never its physical envelope.
const outline=[[4076.7,5490.7],[4079.3,5489.4],[4077.2,5485.3],[4074.6,5486.6]];
const ID='osm-1134646166';
export const MARJAL_OASI_RENDER='marjal-oasi-pavilion';
// A marker from the guarded worker only affects the secondary near-facade
// drawing. Never suppress the building mesh, detail owner or footprint.
export function hasMarjalOasiRender(row){
 return row.id===ID&&row.usage==='roof'&&row.visualFacadeVariant===MARJAL_OASI_RENDER;
}
export function isMarjalOasi(b,rings,profile){
 const baseline=!profile||profile.length===4&&profile[0]===b.id&&profile[1]==='c/c/f/f'&&
   Array.isArray(profile[2])&&profile[2].length===2&&profile[2][0]===3&&
   profile[2][1]===.5&&profile[3]===null;
 return baseline&&b.id===ID&&b.usage==='roof'&&b.heightSource==='visual'&&b.height===3.6&&
   rings.length===1&&rings[0].length===4&&
   rings[0].every(([x,z],i)=>x===outline[i][0]&&z===outline[i][1]);
}

export function emitMarjalOasi([a,b,,d],heightAt,face){
 const at=(u,v)=>[a[0]+(b[0]-a[0])*u+(d[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v];
 const [cx,cz]=at(.5,.5),top=heightAt(cx,cz)+2.24;
 const point=(u,y,v)=>{const [x,z]=at(u,v);return [x,y,z];};
 function prism(a,b){
  const c=[0,1,2].map(j=>(a.reduce((s,p)=>s+p[j],0)+b.reduce((s,p)=>s+p[j],0))/8);
  function polygon(p,surface,tone){
   const [h,i,j]=p,ux=i[0]-h[0],uy=i[1]-h[1],uz=i[2]-h[2],vx=j[0]-h[0],vy=j[1]-h[1],vz=j[2]-h[2];
   const sign=(uy*vz-uz*vy)*(h[0]-c[0])+(uz*vx-ux*vz)*(h[1]-c[1])+(ux*vy-uy*vx)*(h[2]-c[2]);
   // Worker face uses the reverse fan.
   face(sign>0?p.slice().reverse():p,surface,tone);
  }
  polygon(a,4,'#423c2c');polygon(b,4,'#4c4837');
  for(let i=0;i<4;i++){const j=(i+1)%4;polygon([a[i],a[j],b[j],b[i]],4,i%2?'#4b4032':'#544839');}
 }
 const square=(u,v,y,du,dv)=>[
  point(u-du,y,v-dv),point(u+du,y,v-dv),point(u+du,y,v+dv),point(u-du,y,v+dv)];
 const slab=(u,v,y0,y1,du,dv)=>prism(square(u,v,y0,du,dv),square(u,v,y1,du,dv));
 slab(.5,.5,top-.10,top,.5,.5);
 for(const u of [.11,.89])for(const v of [.09,.91]){
  const [x,z]=at(u,v);
  slab(u,v,heightAt(x,z)-.06,top-.09,.019,.016);
 }
 for(const u of [.11,.89])slab(u,.5,top-.25,top-.094,.020,.49);
 // Three visible, short wooden knee braces, not fencing or a continuous wall.
 for(const [u,v] of [[.11,.09],[.11,.91],[.89,.09]]){
  const sign=v<.5?1:-1;
  prism(square(u,v,top-.66,.014,.013),square(u,v+.126*sign,top-.23,.014,.013));
 }
}
