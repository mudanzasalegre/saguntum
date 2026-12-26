// Plan triangles of the surfaces bordering Santa María. Emits plain JSON
// for cruce-01.py. Do not retain source photographs or external model files.
import {T,atlasProject,model,doc} from './cpu.mjs';
const centre=atlasProject(-.27910948,39.67903398),s=Math.sin(1.173),co=Math.cos(1.173);
function to(x,z){return [(x-centre.x)*co-(z-centre.z)*s,(x-centre.x)*s+(z-centre.z)*co];}
const church=doc('data/santa-maria-plan.json').outline.map(ll=>{const p=atlasProject(...ll);return to(p.x,p.z);});
const layers={};
for(const id of ['plaza-mayor','berenguer','juderia','sangre']){
 const {m,all,dispose}=await model(id);
 const host=m.group.matrixWorld.clone().invert();
 for(const o of all){
  const street=o.name==='Pavimento y bordes · sagrario · sett';
  if(!street&&!['asphalt','paving','ground','terrace','streetSetts','streetKerb'].includes(o.userData.materialKind))continue;
  const g=o.geometry,p=g.attributes.position,index=g.index;
  const transform=host.clone().multiply(o.matrixWorld);
  for(let i=0;i<(index||p).count;i+=3){
   const tri=[];
   for(let k=i;k<i+3;k++){
    const v=new T.Vector3().fromBufferAttribute(p,index?index.getX(k):k).applyMatrix4(transform);
    tri.push(to(v.x,v.z));
   }
   if(!street&&!tri.some(([x,z])=>x<9&&x>-35&&z>-11&&z<28))continue;
   const key=street?(i<8709*3?'preexistente':'ampliacion'):id;
   (layers[key]??=[]).push(tri);
  }
 }
 dispose();
}
process.stdout.write(JSON.stringify({layers,church}));
