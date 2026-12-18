// Four continuity lines are visible in Mariela Apollonio's photo of the covered visitor ramp.
// Use open joints, not painted lines or translucent strips. Panel geometry, including joint
// width, is interpretive; only the number and orientation of the visible lines are observed.
export function hornoRampRoofPanels(point, rampY, headroom, width, bays) {
  if (!Number.isFinite(width) || width <= 0 || !Number.isInteger(bays) || bays < 1) return [];
  const lanes = 5, joint = Math.min(.025, width * .005);
  const position=(t,u)=>{
    const p=point(t,u);
    return [p.x,rampY(t)+headroom+.015,p.z];
  };
  const panels=[];
  for(let i=0;i<bays;i++){
    const t0=i/bays,t1=(i+.96)/bays;
    for(let n=0;n<lanes;n++){
      const left=-width/2+width*n/lanes+(n?joint/2:0);
      const right=-width/2+width*(n+1)/lanes-(n+1<lanes?joint/2:0);
      panels.push([position(t0,left),position(t0,right),position(t1,right),position(t1,left)]);
    }
  }
  return panels;
}
