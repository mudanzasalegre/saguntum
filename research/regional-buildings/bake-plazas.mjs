// Extract only the existing public ground outlines. No duplicate context buildings.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const read=id=>JSON.parse(readFileSync('dist/assets/data/'+id+'-context.json'));
const fields={};
for(const id of ['santa-maria','plaza-mayor']){
 const doc=read(id);
 fields[id]=[...doc.surfaces,...doc.corridorSurfaces||[]].map(s=>[s.coordinates,...s.holes||[]]);
}
const {vertices,groups}=read('calvario').pavementMesh;
fields.calvario={vertices,indices:groups.flatMap(g=>g.indices)};
writeFileSync('dist/assets/territory/atlas-relief/plazas.bin',gzipSync(JSON.stringify(fields),{level:9}));
