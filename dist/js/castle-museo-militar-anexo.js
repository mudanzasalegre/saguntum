// The side rooms behind the former Museo Militar, not the portico itself.
// Photo 02 and 03 (Mike1979 Russia, July 2014); plan position from Catastro
// and 2025 ICV orthophoto. The photo does not supply surveyed dimensions.
const ID='cat-3555856YJ3935N_part1-0';
const WALLS=Object.freeze([
 {id:'retorno-norte-a',p:[-0.2769009,39.6757284],q:[-0.2768657,39.6757323],kind:'door',t:[.56]},
 {id:'retorno-norte-b',p:[-0.2768691,39.6757422],q:[-0.2768126,39.6757485],kind:'door',t:[.52]},
 {id:'frente-este',p:[-0.2768126,39.6757485],q:[-0.2767861,39.6756471],kind:'window',t:[.56,.81]}
]);
export function matchMuseumAnnexWall(id,a,b,project){
  if(String(id)!==ID)return null;
  const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.10;
  for(const spec of WALLS){
    const p=project(...spec.p),q=project(...spec.q);
    if(near(a,p)&&near(b,q))return spec;
    if(near(a,q)&&near(b,p))return {...spec,t:spec.t.map(x=>1-x)};
  }
  return null;
}
export function buildMuseumAnnexWall({batch,keyFor,regionId,component,period,a,b,base,top,clockwise,heightAt,spec}){
  const k=kind=>keyFor(regionId,component,period,kind);
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),sign=clockwise?-1:1;
  const tx=dx/L,tz=dz/L,nx=-tz*sign,nz=tx*sign;
  const at=(u,y,v=0)=>[a.x+tx*u+nx*v,y,a.z+tz*u+nz*v];
  const quad=(key,lo,hi,y0,y1,y2,y3,v,tint)=>{
    const p=[at(lo,y0,v),at(hi,y1,v),at(hi,y2,v),at(lo,y3,v)];
    const order=clockwise?[1,0,3,1,3,2]:[0,1,2,0,2,3];
    batch.raw(key,order.flatMap(i=>p[i]),tint);
  };
  const rect=(kind,lo,hi,y0,y1,v=0,tint=.94)=>quad(k(kind),lo,hi,y0,y0,y1,y1,v,tint);
  const sides=(kind,pts,tint)=>batch.raw(k(kind),pts.flat(),tint);
  const both=(kind,p,tint)=>sides(kind,[p[0],p[1],p[2],p[0],p[2],p[3],p[2],p[1],p[0],p[3],p[2],p[0]],tint);
  const wallBase=u=>Math.min(base,heightAt(a.x+tx*u,a.z+tz*u)-.20);
  const wallBand=(lo,hi)=>quad(k('stone'),lo,hi,wallBase(lo),wallBase(hi),top,top,0,.94);
  const isDoor=spec.kind==='door';
  const holes=spec.t.map(f=>{
    const c=f*L,half=isDoor?.50:.335;
    return {lo:c-half,hi:c+half,y:base+(isDoor?.115:1.04),h:isDoor?1.98:.91};
  }).sort((a,b)=>a.lo-b.lo);
  let from=0;
  for(const H of holes) {
    const {lo,hi,y,h}=H,upper=y+h,d=-.137;
    if(hi>L-.14||lo<from+.14||upper>top-.35)throw new RangeError('Annex wall trim would exceed the reference face');
    wallBand(from,lo);
    quad(k('stone'),lo,hi,wallBase(lo),wallBase(hi),y,y,0,.93);
    rect('stone',lo,hi,upper,top,0,.95);
    rect(isDoor&&spec.id.endsWith('-b')?'wood':'glass',lo,hi,y,upper,d,.78);
    both('stone',[at(lo,y),at(lo,y,d),at(lo,upper,d),at(lo,upper)],.82);
    both('stone',[at(hi,y,d),at(hi,y),at(hi,upper),at(hi,upper,d)],.83);
    both('ashlar',[at(lo,y,d),at(hi,y,d),at(hi,y),at(lo,y)],.91);
    both('stone',[at(lo,upper),at(hi,upper),at(hi,upper,d),at(lo,upper,d)],.86);
    const box=(kind,u,yy,span,dy,v,depth,tint)=>batch.box(k(kind),...at(u,yy,v),span,dy,depth,-Math.atan2(tz,tx),tint);
    const c=(lo+hi)/2,span=hi-lo;
    if(isDoor){
      for(const s of[-1,1]){
        box('ashlar',c+s*(span/2+.065),y+h/2,.13,h,.050,.13,.92);
        box('ashlar',c+s*(span/2+.127),y+h/2,.035,h,.048,.095,.85);
      }
      box('ashlar',c,upper+.073,span+.34,.15,.080,.17,.91);
      box('mortar',c,upper+.155,span+.42,.052,.082,.18,.79);
      const left=at(c-(span+.36)/2,upper+.186,.118),right=at(c+(span+.36)/2,upper+.186,.118),tip=at(c,upper+.405,.118);
      sides('ashlar',clockwise?[right,left,tip]:[left,right,tip],.94);
      for(const part of [[left,tip],[tip,right]]){
        const A=part[0],B=part[1],p=[A[0]+nx*.045,A[1]+.045,A[2]+nz*.045],q=[B[0]+nx*.045,B[1]+.045,B[2]+nz*.045];
        both('mortar',[A,B,q,p],.83);
      }
      if(spec.id.endsWith('-a'))for(let j=1;j<=6;j++)box('metal',lo+j*span/7,y+h/2,.014,h-.055,-.083,.017,.82);
    }else{
      box('ashlar',c,y-.025,span+.13,.080,.035,.23,.90);
      for(let j=1;j<=5;j++)box('metal',lo+j*span/6,y+h/2,.017,h-.05,-.076,.019,.80);
      for(let j=1;j<=3;j++)box('metal',c,y+j*h/4,span-.038,.015,-.07,.018,.82);
    }
    from=hi;
  }
  wallBand(from,L);
  return {facade:spec.id,form:spec.kind,count:holes.length,recessDepth:.137,interpretive:true,openAccess:false};
}
