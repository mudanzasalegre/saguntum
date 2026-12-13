// The suspension is visible in both directions along the epigraphic hall.
// Cable section is a visual approximation. The fourteen lamp bodies, their
// lighting treatment and the layout are intentionally kept unchanged.
export function appendAntiquariumPendantLamps({cylinder,length,depth,roofY}) {
  for(let i=0;i<7;i++)for(const t of [.30,.73]){
    const u=(i+.55)*length/7,v=depth(u)*t,roof=roofY(v),y=roof-.50;
    const cableBottom=y+.039,cableTop=roof+.007;
    cylinder('iron',u,(cableBottom+cableTop)/2,v,.007,.007,cableTop-cableBottom,.88,6);
    cylinder('iron',u,y-.015,v,.10,.20,.12,.92);
    cylinder('iron',u,y-.081,v,.197,.191,.021,.84,20);
    cylinder('lamp-glaze',u,y-.102,v,.183,.182,.021,.99,20);
  }
}
