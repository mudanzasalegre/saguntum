// Exposed pale coping of the barracks facade, seen in Ricsol's exterior
// photo (sagunto-77). Schematized joints, not an inventory of individual stones.
export function buildCiudadelaCoping({batch,material,length,coping,at,yaw}) {
  const count=Math.max(2,Math.round(length/.88));
  const edges=Array.from({length:count+1},(_,i)=>
    i===0 ? 0 : i===count ? length : length*i/count+.105*Math.sin(i*2.39));
  const full=at(length/2,-.032);
  // A continuous lower bed keeps a covered joint below the capstones.
  // Both layers stay within the mapped facade trace in plan.
  batch.box(material,full.x,coping-.273,full.z,length,.104,.258,yaw,.73);
  for(let i=0;i<count;i++){
    const lo=edges[i],hi=edges[i+1];
    const left=lo+(i===0?0:.013),right=hi-(i===count-1?0:.013);
    const p=at((left+right)/2,-.07);
    batch.box(material,p.x,coping-.112,p.z,right-left,.236,.405,yaw,
      .87+.049*Math.sin(i*1.713)+.030*Math.cos(i*2.237));
  }
}
