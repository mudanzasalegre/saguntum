// Regenerate the registration anchors without reading any replacement GLB.
import {atlasProject,catalog,registerFrame,project,height,js} from './cpu.mjs';
const rec=catalog.records.calvario;
const frame=registerFrame(catalog.places.find(p=>p.id==='calvario'),project);
const heightAt=(x,z)=>{const u=frame.world(x,z);return height(u.x,u.z);};
const {createCalvario}=await js('calvario');
const {documentData}=await js('territory-heritage-catalog');
const scene=createCalvario({record:rec,project:atlasProject,heightAt,visitData:await documentData('calvario-visit')});
const qa=scene.group.userData.visit.qa;
const rows=qa.stations.map(u=>{
 const p=atlasProject(...u.coordinate);
 return [p.x,p.z,heightAt(p.x,p.z)];
});
const all=[];
scene.group.traverse(o=>{if(o.isMesh)all.push(o);});
const trees=qa.trees.map(u=>[u.x,u.z,heightAt(u.x,u.z)]);
const join=all.find(m=>m.userData.component==='acceso-enlace');
const pos=join.geometry.attributes.position;
const last=[];
for(let i=0;i<pos.count;i+=6)last.push([pos.getX(i+1),pos.getZ(i+1),pos.getY(i+1)]);
last.push([pos.getX(pos.count-2),pos.getZ(pos.count-2),pos.getY(pos.count-2)]);
process.stdout.write(JSON.stringify({rec,er:qa.ermita,landing:qa.entranceSteps[0],rows,trees,last,gate:qa.plaza.gate}));
