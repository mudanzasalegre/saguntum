// Three cadastral components, two of them under more than one wing.
// Hide the drawing only while the matching detailed walls are visible.
// The axis-aligned sector and the parcel still own all walk collisions.
const parts=[
  ['cat-002000100YJ39A_part1-0',10,['testero suroeste','se']],
  ['cat-002000100YJ39A_part2-0',6,['ne']],
  ['cat-002000100YJ39A_part3-0',5,['ne','so']]
];
export function fraresReserveHeight(id){
  return parts.find(([key])=>key===id)?.[1];
}
function visibleWing(group,name){
  const wall=group?.getObjectByName('Alqueria dels Frares · '+name);
  if(!wall?.isMesh||!(wall.geometry.attributes.position?.count>=3))return false;
  // The worker retains mesh names but flattens the assembly.
  for(let node=wall;node;node=node.parent){
    if(!node.visible)return false;
    if(node===group)return true;
  }
  return false;
}
export function ceacvVisualClaims(group){
  if(!group)return [];
  return parts.filter(([,,names])=>names.every(name=>visibleWing(group,name))).map(([id])=>id);
}
export function ceacvVisualClaim(group){
  const [id,,names]=parts[0];
  return names.every(name=>visibleWing(group,name))?id:null;
}
