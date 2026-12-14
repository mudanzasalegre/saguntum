// Modern grates visible in Van Everdingen (2020) and photos 535 and 543
// (Recorriendo Europa, published 2026). Local positions are photo estimates.
// These are surface details, not the Roman drain or a buried network plan.
export const THEATRE_ORCHESTRA_GRATES=Object.freeze({
 parallel:Object.freeze({left:-10.04,right:10.04,z:-1.04,width:.29}),
 radial:Object.freeze({x:-4.24,near:-.895,far:6.67,width:.31}),
 floorY:.08,estimated:true
});
// Chen Hao DSC6356 and DSC6410 show a rectangular mesh made of separate
// panels. Bar spacing and panel count below are for visual representation.
export const ORCHESTRA_PANEL_FINISH=Object.freeze({pitch:.068,targetLength:.95,longitudinal:3,seam:.020,edge:.015});
export function appendTheatreOrchestraGrates(b,K){
 const {parallel:p,radial:r,floorY:y}=THEATRE_ORCHESTRA_GRATES;
 const frame=K('orchestra','contemporary','metal'),lattice=K('orchestra','contemporary','rail');
 const dark=[],edges=[],bars=[],seams=[];
 const quad=(out,x0,z0,x1,z1,y)=>out.push(x0,y,z0,x0,y,z1,x1,y,z1,x0,y,z0,x1,y,z1,x1,y,z0);
 const {pitch,targetLength,longitudinal,seam,edge}=ORCHESTRA_PANEL_FINISH;
 const top=y+.0075,barWidth=.011,longWidth=.0085,end=.016,join=.0015,topBase=y+.0035;
 function panel(a,b,c,d,fromX,meetAtStart){
  quad(dark,a,b,c,d,topBase);
  const out=(list,u,v,U,V)=>fromX?quad(list,u,v,U,V,top):quad(list,v,u,V,U,top);
  const [u,v,U,V]=fromX?[a,b,c,d]:[b,a,d,c];
  const inner0=v+edge,inner1=V-edge;
  // The border at the T belongs to the through-run. Don't stack a frame
  // on it from the radial leg, or bridge the socket with a solid cap.
  out(edges,u,v,U,v+edge);out(edges,u,V-edge,U,V);
  if(!meetAtStart)out(edges,u,inner0,u+end,inner1);
  out(edges,U-end,inner0,U,inner1);
  const start=u+(meetAtStart?join:end),finish=U-end;
  const count=Math.max(1,Math.round((finish-start)/targetLength));
  const module=(finish-start)/count;
  for(let i=0;i<count;i++){
   const L=start+i*module+(i?seam/2:0),R=start+(i+1)*module-(i<count-1?seam/2:0);
   if(i<count-1){
    const c=R+seam/2;
    out(seams,c-seam/2,inner0,c-.001,inner1);
    out(seams,c+.001,inner0,c+seam/2,inner1);
   }
   const n=Math.max(2,Math.round((R-L)/pitch));
   for(let j=1;j<=n;j++){
    const c=L+(R-L)*(j/(n+1));
    out(bars,c-barWidth/2,inner0,c+barWidth/2,inner1);
   }
   for(let k=1;k<=longitudinal;k++){
    const c=inner0+(inner1-inner0)*k/(longitudinal+1);
    // Segment the spine between rungs, so no faces share an area.
    for(let j=0;j<=n;j++){
     const a=j ? L+(R-L)*j/(n+1)+barWidth/2 : L;
     const z=j<n ? L+(R-L)*(j+1)/(n+1)-barWidth/2 : R;
     out(bars,a,c-longWidth/2,z,c+longWidth/2);
    }
   }
  }
 }
 panel(p.left,p.z-p.width/2,p.right,p.z+p.width/2,true,false);
 panel(r.x-r.width/2,r.near,r.x+r.width/2,r.far,false,true);
 b.raw(frame,dark,.68);b.raw(lattice,edges,.69);b.raw(lattice,bars,.51);b.raw(lattice,seams,.66);
 return THEATRE_ORCHESTRA_GRATES;
}

