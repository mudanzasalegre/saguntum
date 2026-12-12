// The shallow brick repair is interpreted from Ricsol photograph 26.
// Neither the outline nor the back material of this closed recess is a survey.
const grain=n=>{const x=Math.sin(n*91.37+51.2)*43758.5453;return x-Math.floor(x);};

export function recessBrickRepair({batch,key,quad,p,curve,half,width,crown,top,front,pieces,detail,id}){
 const patchLo=crown+.17,patchHi=Math.min(top-.22,patchLo+.74);
 const patchDepth=front+.046;
 const edge=(t,sign)=>sign*(half+.13+.25*t+.042*Math.sin(13*t+sign)+.019*Math.sin(41*t+2*sign));
 const brickRepair=patchHi>patchLo+.14;
 if(brickRepair){
  const rows=detail==='context'?5:15;
  for(let j=0;j<rows;j++){
   const t0=j/rows,t1=(j+1)/rows,y0=patchLo+(patchHi-patchLo)*t0,y1=patchLo+(patchHi-patchLo)*t1;
   const west=edge(t0,-1),east=edge(t0,1),ve=[];
   quad(ve,p(west,y0,patchDepth),p(east,y0,patchDepth),p(edge(t1,1),y1,patchDepth),p(edge(t1,-1),y1,patchDepth));
   batch.raw(key(id,'gate-brick'),ve,.88+.10*grain(j+301));
   if(detail!=='context')for(let k=-8;k<9;k++){
    const lo=k*.206+(j%2)*.103+.01,hi=lo+.179;
    const a0=Math.max(west+.012,lo),b0=Math.min(east-.012,hi);
    const a1=Math.max(edge(t1,-1)+.012,lo),b1=Math.min(edge(t1,1)-.012,hi);
    if(Math.min(b0-a0,b1-a1)<.031)continue;
    const dz=.005+.005*grain(j*21+k+53),tint=.88+.16*grain(j*91+k*7),q=[];
    quad(q,p(a0,y0+.007,patchDepth+dz),p(b0,y0+.007,patchDepth+dz),p(b1,y1-.005,patchDepth+dz),p(a1,y1-.005,patchDepth+dz));
    batch.raw(key(id,'gate-brick'),q,tint);
   }
  }
 }
 // The pale voussoirs follow the existing ring. None crosses the throat.
 for(let j=0;j<pieces;j++){
  const s0=-half+width*(j+.050)/pieces,s1=-half+width*(j+.948)/pieces;
  const h0=curve(s0),h1=curve(s1),v=front+.029+.006*grain(53+j),q=[];
  quad(q,p(s0,h0+.004,v),p(s1,h1+.004,v),p(s1*.98,h1+.175,v),p(s0*.98,h0+.175,v));
  batch.raw(key(id,'worn-ashlar'),q,.85+.12*grain(j*16+40));
 }
 return {brickRepair,voussoirs:pieces,source:'Ricsol photograph 26',exactBoundsMeasured:false};
}
