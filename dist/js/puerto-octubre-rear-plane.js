// Avenida Nueve de Octubre, rear body RC8239412YJ3983G part2 only.
// CNIG MDS/MDT 50 cm 2023 robust measured exterior plane, checked against
// ICV 2025 orthophoto and two August 2022 street observations.
// Preserve the lower stock facade. No ridge, parapet, additional openings,
// or changes to the adjacent front body with its open terrace structure.
const id='cat-8239412YJ3983G_part2-0',raw=id.slice(4);
const ring=[[8163.6,1244.9],[8157.8,1241.1],[8156.8,1240.5],[8153.2,1246.7],[8159.8,1251.1]];
const fabricRow=[id,'s/s/s/s/s',null,null,1970,'cbmdv'];
const aerialRow=[raw,64,10786695,0,[[327,490,314,481,306,493,320,502]]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
// Orthometric plane; full-precision fit retained for consistent LODs, not an
// assertion of centimetre accuracy. x,z are the shared territorial metres.
const at=([x,z])=>{
 const dx=x-8156.8,dz=z-1240.5;
 const s=-.5021355173865036*dx+.8647889466100895*dz;
 const u=.8647889466100895*dx+.5021355173865036*dz;
 return 17.26975333633821-.06144651105556776*(s-4)-.0004022811364148963*(u-4);
};
const planeAt=points=>({at,peak:Math.max(...points.map(at))});
export function octubreRearPlane(b,rings,floor,fabric){
 if(b.id!==id||b.usage!=='residential'||b.heightSource!=='lidar'||b.height!==6.4||
    b.levels!==3||b.roofColor!=='#a49787'||!same(rings,[ring])||!same(fabric,fabricRow)||
    !Number.isFinite(floor)||floor<6||floor>9||Math.min(...ring.map(at))<floor+b.height+.5)return null;
 return planeAt(ring);
}
export function octubreRearAerialPlane(row,key,sector,ground,outer){
 if(key!=='aerial-puerto'||sector!=='16_2'||!same(row,aerialRow)||
    !ground.every(y=>Number.isFinite(y)&&y>=6&&y<=9))return null;
 return planeAt(outer.map(p=>[p.x,p.y]));
}
