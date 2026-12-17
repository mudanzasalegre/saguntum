import {appendDosMayoLining,DOS_MAYO_LININGS} from './castle-dos-mayo-lining.js';
// West storehouse front in Dos de Mayo (not the two vaults in Ciudadela).
// The ICV 2025 orthophoto gives the outline of the face crest; Ricsol 91 and
// Mike1979 Russia 03 show five divided rectangular openings. Heights and the
// shallow reveal are interpretive until supported by a surveyed section.
export const DOS_MAYO_STORE_LINE=[
  [-.28355331,39.67689359],[-.28339601,39.67709368]
];
export const DOS_MAYO_WINDOW_RATIOS=[.076,.289,.509,.724,.943];
const mix=(a,b,t)=>a+(b-a)*t;
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
function quad(a,b,c,d,normal){
  const u=delta(b,a),v=delta(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  return n.reduce((s,x,i)=>s+x*normal[i],0)>=0?[...a,...b,...c,...a,...c,...d]:[...d,...c,...b,...d,...b,...a];
}
export function buildDosMayoStores({batch,keyFor,project,heightAt,qa={},detail='full'}){
  const [a,b]=DOS_MAYO_STORE_LINE.map(c=>project(...c));
  const ux=b.x-a.x,uz=b.z-a.z,length=Math.hypot(ux,uz);
  if(!Number.isFinite(length)||length<22||length>31)return;
  const ax=ux/length,az=uz/length,nx=-az,nz=ax;
  const front=[nx,0,nz],side=[ax,0,az],rear=[-nx,0,-nz];
  const up=[0,1,0],down=[0,-1,0];
  const at=(u,y,v)=>[a.x+u*ax+v*nx,y,a.z+u*az+v*nz];
  const g=(u,v)=>{const [x,_,z]=at(u,0,v);return heightAt(x,z);};
  const key=k=>keyFor('dos-mayo','dos-mayo-almacenes','modern',k);
  // Field targets from apron samples; shallow openings display only the
  // masonry and a hint of depth, never a traversable subterranean corridor.
  function floor(u){return g(u,1.3)+.025;}
  const sample=DOS_MAYO_WINDOW_RATIOS.map(t=>floor(length*t));
  if(sample.some(x=>!Number.isFinite(x)))return;
  // The archival photographs show one continuous horizontal band of lintels.
  // Terrain must not lift any individual lintel when it slopes across the apron.
  const baseline=[...sample].sort((a,b)=>a-b)[2]-.035;
  const soffit=baseline+1.95,upper=baseline+2.24,high=baseline+3.45,top=baseline+5.23;
  const w=Math.min(1.48,length*.055),wallNear=.02,reveal=-.63;
  const cells=DOS_MAYO_WINDOW_RATIOS.map((t,i)=>{
    const u=t*length,base=Math.min(sample[i],baseline+.07);
    return {u,lo:u-w*.5,hi:u+w*.5,base,soffit,upper,high};
  });
  const put=(mat,tint,normal,a,b,c,d)=>batch.raw(key(mat),quad(a,b,c,d,normal),tint);
  const xwall=(u0,u1,y0,y1,mat='east-masonry',tint=.88,depth=wallNear)=>{
    put(mat,tint,front,at(u0,y0(u0),depth),at(u1,y0(u1),depth),at(u1,y1(u1),depth),at(u0,y1(u0),depth));
  };
  const datum=u=>Math.min(g(u,.16),floor(u))-.24;
  const constY=y=>()=>y;
  // The refreshed oblique view shows a lighter rim above the ordinary
  // masonry, not a raised wall. Split the same face without adding height.
  const crestY=top-.23;
  const cappedFace=(lo,hi,base,tint=.88)=>{
    xwall(lo,hi,base,constY(crestY),'east-masonry',tint);
    xwall(lo,hi,constY(crestY),constY(top),'worn-ashlar',.92);
  };
  const flank=(a,b)=>{
    const count=Math.ceil((b-a)/(detail==='full'?1.45:3));
    for(let i=0;i<count;i++){
      const lo=mix(a,b,i/count),hi=mix(a,b,(i+1)/count);
      cappedFace(lo,hi,datum,.88+.02*Math.sin(lo*.29));
    }
  };
  let u0=0;
  for(const win of cells){
    const {lo,hi,base,soffit,upper,high}=win;
    flank(u0,lo);u0=hi;
    cappedFace(lo,hi,constY(high));
    // The 2014 frontal view and Ricsol 91 show pale crosspieces with a
    // short ledge beyond the face. Keep the two opening elevations intact.
    const toe=wallNear+.12,heel=.005,wing=.14;
    const lintel=key('worn-ashlar'),stoneTint=1.02;
    xwall(lo,hi,constY(soffit),constY(upper),'worn-ashlar',.88,heel);
    const l=lo-wing,h=hi+wing,t=y=>at(l,y,toe),s=y=>at(h,y,toe);
    batch.raw(lintel,quad(t(soffit),s(soffit),s(upper),t(upper),front),stoneTint);
    for(const [u,normal] of [[l,side.map(x=>-x)],[h,side]])
      put('worn-ashlar',stoneTint,normal,at(u,soffit,heel),at(u,soffit,toe),at(u,upper,toe),at(u,upper,heel));
    for(const [y,normal] of [[soffit,down],[upper,up]])
      put('worn-ashlar',stoneTint,normal,at(l,y,heel),at(h,y,heel),at(h,y,toe),at(l,y,toe));
    if(Math.max(datum(lo),datum(hi))<base+.08)xwall(lo,hi,datum,constY(base),'east-masonry',.85);
    for(const [low,high] of [[base,soffit],[upper,win.high]]){
      put('east-masonry',.78,side,at(lo,low,wallNear),at(lo,low,reveal),at(lo,high,reveal),at(lo,high,wallNear));
      put('east-masonry',.78,side.map(x=>-x),at(hi,low,wallNear),at(hi,low,reveal),at(hi,high,reveal),at(hi,high,wallNear));
      put('worn-ashlar',.72,down,at(lo,high,wallNear),at(hi,high,wallNear),at(hi,high,reveal),at(lo,high,reveal));
      put('east-earth',.72,up,at(lo,low,wallNear),at(hi,low,wallNear),at(hi,low,reveal),at(lo,low,reveal));
    }
    appendDosMayoLining({ at,put,cell:win,w,detail });
  }
  flank(u0,length);
  // Earthen cover runs back toward the platform; only the outline of the face
  // is fixed by the orthophoto. The slope/roof remains a QA candidate.
  const ends=[0,length];
  for(const u of ends){
    const sign=u===0?-1:1,normal=side.map(x=>x*sign);
    put('east-masonry',.79,normal,at(u,datum(u),wallNear),at(u,g(u,-6.8)-.12,-6.8),at(u,g(u,-6.8)+.06,-6.8),at(u,top,wallNear));
  }
  const cover=(u,v)=>v===0?top+.055:g(u,v)+.035;
  // ICV 2025, five cross-sections over the exposed top: a paler strip is
  // continuous at 1.5–3 m behind the façade. It is not a new walkable path.
  // Partition the original triangles in-plane, so the existing profile
  // and all contacts with the masonry and ground stay exactly as they are.
  const breaks=[0,1.00,1.12,1.24,1.36,1.48,1.60,3.00,3.12,3.24,3.36,3.48,3.60,3.72,3.84,6.8];
  const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
  function clip(poly,z,keepAbove){
    const out=[];
    const inBand=k=>keepAbove?k.d>=z:k.d<=z;
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],one=inBand(a),two=inBand(b);
      if(one)out.push(a);
      if(one!==two){const w=(z-a.d)/(b.d-a.d);out.push({d:z,p:a.p.map((p,i)=>mix(p,b.p[i],w))});}
    }
    return out;
  }
  function finish(triangle){
    for(let j=1;j<breaks.length;j++){
      const lo=breaks[j-1],hi=breaks[j],poly=clip(clip(triangle,lo,true),hi,false);
      if(poly.length<3)continue;
      const d=(lo+hi)*.5,tint=.96+.27*smooth((d-1.0)/.60)*smooth((3.84-d)/.84);
      const positions=[];
      for(let k=1;k+1<poly.length;k++)positions.push(...poly[0].p,...poly[k].p,...poly[k+1].p);
      batch.raw(key('east-earth'),positions,tint);
    }
  }
  const coverPoint=(u,d)=>({d,p:at(u,cover(u,-d),-d)});
  for(let i=0;i<Math.ceil(length/1.6);i++){
    const c=Math.ceil(length/1.6),u=length*i/c,v=length*(i+1)/c;
    const a=coverPoint(u,0),b=coverPoint(v,0),c0=coverPoint(v,6.8),d=coverPoint(u,6.8);
    finish([a,b,c0]);finish([a,c0,d]);
  }
  qa.dosMayoStores={length,top,openingCount:cells.length,lintels:{count:cells.length,projectionM:.12,bearingM:.14,interpretive:true},relativeFloor:cells.map(c=>c.base),baseline,soffit,upper,high,interpretiveReveals:true,lining:DOS_MAYO_LININGS,walkingSurface:false};
  return qa.dosMayoStores;
}
