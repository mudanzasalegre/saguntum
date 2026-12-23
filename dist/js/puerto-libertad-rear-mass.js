// Libertad, exact rear cadastral body RC8239403YJ3983G part2.
// CNIG MDS/MDT50 cm 2023 interior COG cells; ICV 2025 and SV Aug 2022.
// The .34 m rim is the existing renderer convention, not a measured parapet.
// Preserve the entire lower stock facade and add a neutral unopened upper shell.
// Never modify the lower garage / open terrace, nor the neighbouring body.
const id='cat-8239403YJ3983G_part2-0', raw=id.slice(4);
const ring=[[8141.9,1230.7],[8143.9,1227.5],[8145.3,1225.2],[8140.9,1222.2],[8139.4,1224.5],[8137.4,1227.7],[8139.5,1229.1]];
const fabricRow=[id,'s/s/s/s/s/s/s',null,null,1998,'md4emvv'];
const aerialRow=[raw,90,10590345,0,[[284,461,291,450,282,444,275,455]]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const deck=22.78,top=23.12;
export function libertadRearMass(b,rings,floor,fabric){
 if(b.id!==id||b.usage!=='residential'||b.heightSource!=='lidar'||b.height!==9||b.levels!==5||
    b.roofColor!=='#a19889'||!same(rings,[ring])||!same(fabric,fabricRow)||
    !Number.isFinite(floor)||floor<6||floor>9||deck<floor+b.height+.5)return null;
 return {deck,top};
}
export function libertadRearAerialTop(row,key,sector,ground){
 if(key!=='aerial-puerto'||sector!=='16_2'||!same(row,aerialRow)||
    !ground.every(y=>Number.isFinite(y)&&y>=6&&y<=9))return null;
 return top;
}
