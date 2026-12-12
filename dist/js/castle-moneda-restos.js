// Exposed, broken low runs west of the Torre de la Moneda. Preserve the plan
// and nominal envelope; the individual stones are not a measured inventory.
const unit = seed => {
 const v=Math.sin(seed*41.731+.817)*38923.58;
 return v-Math.floor(v);
};

export function buildMonedaWestTrace({line, lo, hi, block, key, cutBottom, ground, crown, tint, seed}) {
 // The backing remains continuous, but sits behind the exposed small stones.
 block(line,lo,hi,-.288,.288,cutBottom,p=>crown(p)-.038,key,tint*.92,.09);
 for(const side of [-1,1]) for(let row=0; row<2; row++){
  for(let u=lo,index=0;u<hi-.05;index++){
   const k=seed*97+side*7+row*23+index*11;
   const end=Math.min(hi,u+(.23+.32*unit(k))*(index===0&&row?.67:1));
   const a=u+.009,b=end-.01;
   if(b-a>.025){
    const lower=p=>ground(p)-.035+row*.085+.026*(unit(k+6)-.5);
    const upper=p=>Math.max(lower(p)+.02,Math.min(
     crown(p)-.013,lower(p)+.08+.035*unit(k+4)));
    const outer=side*(.317+.042*unit(k+5)),inner=side*.271;
    const crooked={point:(x,z)=>line.point(x,z+(x===a?1:-1)*.008*(unit(k+8)-.5))};
    block(crooked,a,b,Math.min(outer,inner),Math.max(outer,inner),lower,upper,key,tint*(.87+.20*unit(k+2)));
   }
   u=end;
  }
 }
 for(let u=lo,index=0;u<hi-.05;index++){
  const k=seed*119+41+index*19;
  const end=Math.min(hi,u+.26+.29*unit(k));
  if(end-u>.053){
   const a=u+.009,b=end-.012;
   const v0=-.22-.10*unit(k+1),v1=.22+.10*unit(k+2);
   const upper=(p,x,z)=>crown(p)-.035*(x===a?unit(k+3):unit(k+4))-.015*(z===v0?unit(k+5):0);
   block(line,a,b,v0,v1,p=>crown(p)-.067,upper,key,tint*(.92+.19*unit(k+7)));
  }
  u=end;
 }
}
