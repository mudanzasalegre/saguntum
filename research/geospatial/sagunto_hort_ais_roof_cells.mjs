import fs from 'node:fs';
import {insideRing} from '../../dist/js/territory-coordinates.js';
const source=JSON.parse(fs.readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const wanted=['cat-3160210YJ3936A_part25-0','cat-3160210YJ3936A_part22-0'];
function dist(a,b,x,z){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
console.log('parte\tmargen_m\te\tn\taltura_modelo\tcuatro_esquinas_dentro');
for(const b of source.buildings.filter(b=>wanted.includes(b.id))) {
 for(let j=0;j<108;j++)for(let i=0;i<208;i++){
  const e=732480+i*5+2.5,n=4396020-j*5-2.5,x=e-730000,z=4395000-n;
  const [ring,...holes]=b.rings;
  if(!insideRing(x,z,ring)||holes.some(r=>insideRing(x,z,r)))continue;
  const full=[[-2.5,-2.5],[2.5,-2.5],[2.5,2.5],[-2.5,2.5]].every(([dx,dz])=>insideRing(x+dx,z+dz,ring)&&!holes.some(r=>insideRing(x+dx,z+dz,r)));
  const margin=Math.min(...b.rings.flatMap(r=>r.map((a,i)=>dist(a,r[(i+1)%r.length],x,z))));
  console.log([b.id,margin.toFixed(2),e,n,b.height,full].join('\t'));
 }
}
