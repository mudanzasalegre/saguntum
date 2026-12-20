// Extract only the existing public ground outlines. No duplicate context buildings.
import {readDocument} from '../site-pack/read.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const read=id=>readDocument('dist/assets/data/'+id+'-context.json');
const fields={};
for(const id of ['santa-maria','plaza-mayor']){
 const doc=read(id);
 fields[id]=[...doc.surfaces,...doc.corridorSurfaces||[]].map(s=>[s.coordinates,...s.holes||[]]);
}
for(const id of ['calvario','circo','forum-plaza','berenguer','museo']){
 const doc=read(id),{vertices,groups}=doc.pavementMesh;
 // Preserve the irregular openings and the shared edges of the street.
 const paving=groups.filter(g=>!/-asfalto$|-parterres$/.test(g.component)).flatMap(g=>g.indices);
 const road=groups.filter(g=>/-asfalto$/.test(g.component)).flatMap(g=>g.indices);
 const used=[...new Set([...paving,...road])],index=new Map(used.map((v,i)=>[v,i]));
 fields[id]={vertices:used.map(i=>vertices[i]),indices:paving.map(i=>index.get(i))};
 if(road.length){
  fields[id].asphalt=road.map(i=>index.get(i));
  fields[id].streetMasks=doc.genericStreetExclusions.map(s=>s.coordinates);
 }
 if(id==='circo'){
  fields.circo.trees=doc.trees.map(({coordinate,heightM,crownRadiusM})=>[...coordinate,heightM,crownRadiusM]);
  fields.circo.square=doc.publicSpaceAreas[0].coordinates;
 }
}
writeFileSync('dist/assets/territory/atlas-relief/plazas.bin',gzipSync(JSON.stringify(fields),{level:9}));
