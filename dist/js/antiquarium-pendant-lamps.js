// The suspension is visible in both directions along the epigraphic hall.
// Cable section is a visual approximation. The fourteen lamp bodies, their
// lighting treatment and the layout are intentionally kept unchanged.
export function appendAntiquariumPendantLamps({cylinder,box,length,depth,roofY}) {
  // A pale line is visible between dark mountings above the window wall
  // (2021 photo). Model the photographed run only, not a second row
  // of ceiling pendants, photometric lighting or a surveyed wiring plan.
  const v=.424,y=roofY(v)-.218,run=Math.min(length*.108,3.8);
  for(const at of [.60,.717,.834]){
    const u=at*length;
    box('iron',u,y+.018,v,run+.055,.057,.091,.88);
    box('lamp-glaze',u,y-.012,v,run,.020,.057,.95);
    for(const s of [-1,1])box('iron',u+s*(run/2+.011),y+.019,v,.058,.068,.107,.89);
  }

  for(let i=0;i<7;i++)for(const t of [.30,.73]){
    const u=(i+.55)*length/7,v=depth(u)*t,roof=roofY(v),y=roof-.50;
    const cableBottom=y+.039,cableTop=roof+.007;
    cylinder('iron',u,(cableBottom+cableTop)/2,v,.007,.007,cableTop-cableBottom,.88,6);
    cylinder('iron',u,y-.015,v,.10,.20,.12,.92);
    cylinder('iron',u,y-.081,v,.197,.191,.021,.84,20);
    cylinder('lamp-glaze',u,y-.102,v,.183,.182,.021,.99,20);
  }
}
