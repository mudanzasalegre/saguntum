// Bake the native sites without their separate context constructors.
// Serve dist/ on localhost. Uses Playwright and meshoptimizer 0.25.0.
import {chromium} from 'playwright';
import {MeshoptSimplifier as simplify} from 'meshoptimizer';
import {resolve,join} from 'node:path';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

// Allocate extra detail to the ironwork and to ensembles of many houses.
const targets={
 "theatre": 21000,
 "ayuntamiento": 9600,
 "santa-maria": 17500,
 "calvario": 13100,
 "juderia": 8000,
 "berenguer": 4500,
 "diana": 12000,
 "sangre": 5800,
 "salvador": 5500,
 "museo": 3500,
 "portic": 5300,
 "domus": 3200,
 "circo": 6200,
 "forum-plaza": 8800,
 "necropolis": 9700,
 "horno": 15400,
 "talleres": 9200,
 "museo-industrial": 5400,
 "gerencia": 11200,
 "casino": 4500,
 "begona": 9300,
 "economato": 5300,
 "barrio-obrero": 18500,
 "sanatorio": 8500,
 "puerto-antiguo": 6500,
 "plaza-mayor": 9700
};
const out=resolve(process.argv.find(arg=>arg.startsWith('--out='))?.slice(6)||'dist/assets/territory/atlas-relief');
const staging=out!==resolve('dist/assets/territory/atlas-relief');
mkdirSync(out,{recursive:true});
const subset=process.argv.find(arg=>arg.startsWith('--ids='))?.slice(6).split(',');
if(subset&&!staging)throw Error('Use an external --out to inspect an individual model.');
const base=new URL(process.argv[2]||'http://127.0.0.1:8000/');
if(!['localhost','127.0.0.1'].includes(base.hostname))throw Error('Use a local dist/ server.');
const map=readFileSync('dist/index.html','utf8').match(/<script type="importmap">.*?<\/script>/s)[0];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
await simplify.ready;
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e.message));
 await page.route('**/bake.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'+map}));
 await page.goto(new URL('bake.html',base).href);
 const index={},cuts={},archOnly=process.argv.includes('--archaeology');
 let court;
 for(const [id,desired] of Object.entries(targets)){
  if(subset&&!subset.includes(id))continue;
  if(archOnly&&!['circo','forum-plaza','necropolis','diana'].includes(id))continue;
  await page.reload();
  const stats=await page.evaluate(async id=>{
   const {atlasProject:project,documentData:get,loadHeritageCatalog}=await import('./js/territory-heritage-catalog.js');
   const {createHeightSampler}=await import('./js/terrain.js');
   const {records,places,area}=await loadHeritageCatalog(project);
   const record=records[id==='diana'?'berenguer':id],place=places.find(p=>p.id===id);
   const region=place.region;
   const elevation=await get((({puerto:'port-',coast:'coast-'})[region]||'')+'elevation');
   const heightAt=createHeightSampler(elevation);
   const file=({'barrio-obrero':'barrio','puerto-antiguo':'coast-archaeology',ayuntamiento:'ayuntamiento-exterior',diana:'berenguer'})[id]||id;
   const name='create'+file.split('-').map(t=>t[0].toUpperCase()+t.slice(1)).join('');
   const create=(await import('./js/'+file+'.js'))[name];
   const options={heightAt,project,record,site:record,records,data:area};
   if(id==='theatre')options.visitData=await get('theatre-visit');
   else if(!['puerto-antiguo','ayuntamiento'].includes(id)){
     const [visit,plan,context]=await Promise.all(['-visit','-plan','-context'].map(s=>get(file+s,false)));
     options.visitData={...visit,plan};options.contextData=context;
   }
   const source=create(options);
   const site=id==='diana'?source.dianaSite:source.isObject3D?{group:source}:source.sites?.[id]||source;
   if(id==='diana')window.court=source.patches.find(row=>row.id==='diana-plaza');
   // The compact Circus has the enclosure, but not the surrounding pavement
   // from its context constructor. Cut just the enclosed polygon in that case.
   const permanent=(site.currentMasks||[site.currentMask]).filter(m=>m?.permanent);
   window.pits=permanent.map(({center,width,depth,yaw,outline,floorY})=>{
    if(id==='circo')outline=options.contextData.coreOutline.map(ll=>project(...ll));
    if(!Number.isFinite(floorY))throw Error('Missing floor level for '+id);
    return outline?{outline:outline.map(({x,z})=>({x,z})),floorY}:{center,width,depth,yaw,floorY};
   });
   const center=project(...record.coordinate);
   window.source=site;
   window.origin=[center.x,heightAt(center.x,center.z),center.z];
   const counts={};
   site.group.updateWorldMatrix(true,true);
   site.group.traverseVisible(mesh=>{
    if(!mesh.isMesh)return;
    const key=mesh.userData.component||'main';
    counts[key]=(counts[key]||0)+(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3;
   });
   return counts;
  },id);
  if(process.argv.includes('--stats')){console.log(id,stats);continue;}
  if(id==='diana')court=await page.evaluate(()=>window.court);
  // Keep the millimetre relief of masonry and railings when the whole site
  // fits within 32 m of the anchor. This is a grid precision, not survey data.
  const scale=['diana','circo','forum-plaza'].includes(id)?1000:40;
  const manifest=await page.evaluate(async ({id,scale})=>{
   const T=await import('three');
   const {group,point}=window.source,parts=new Map(),tmp=new T.Vector3(),rgb=new T.Color();
   const anchor=point?.toArray?.()||window.origin,offset=new T.Vector3(...anchor),maps=new Map();
   // Average the local procedural texture, e.g. burnt clay on the church roof.
   function mapped(mat){
    const map=mat.map,img=map?.image;
    if(!img?.getContext||!img.width||!img.height)return mat.color;
    if(!maps.has(map)){
     const canvas=document.createElement('canvas');canvas.width=canvas.height=12;
     const c=canvas.getContext('2d');c.drawImage(img,0,0,12,12);
     const src=c.getImageData(0,0,12,12).data,tint=new T.Color(0);
     let n=0;
     for(let i=0;i<src.length;i+=4)if(src[i+3]>100){
      tint.r+=src[i];tint.g+=src[i+1];tint.b+=src[i+2];n++;
     }
     if(n)tint.multiplyScalar(1/(255*n));else tint.set(0xffffff);
     if(map.colorSpace===T.SRGBColorSpace)tint.convertSRGBToLinear();
     maps.set(map,tint);
    }
    return mat.color.clone().multiply(maps.get(map));
   }
   group.traverseVisible(m=>{
    if(!m.isMesh||!m.material.visible||!m.material.color||m.isInstancedMesh)return;
    const {component,materialKind}=m.userData;
    // The compressed exterior is opaque. Keep exterior panes in their own
    // batch, with a darker tint standing in for the unlit room behind them.
    const glazing=materialKind==='glass'&&m.material.opacity<.45;
    if(m.material.opacity<.45&&!glazing)return;
    if(id==='santa-maria'&&/interior|altar|cripta|boveda|frontal|nervios|bancos|^pilares|presbiterio|revestimiento|^arcadas$|pavimento/i.test(component))return;
    if(/interior|boveda|retablo|rejilla-plataformas|racores-refrigeracion|cartelas-2024|clave-2024|estalactitas|nervios|traceria-interior|pinturas|^andas$|biblioteca-libros|^coro-|^bancos$|barandillas-plataformas|balaustres|^refractario/.test(component))return;
    if(id==='domus'&&!['acceso','edificio'].includes(component))return;
    if(id==='portic'&&!/actual|frente-[ns]|moderno/.test(component))return;
    if(id==='talleres'&&/cerchas|carrilera|lamparas|correas|carriles-grua|pilares-acero/.test(component))return;
    if(['vidrioInterior','orlaAltar'].includes(materialKind))return;
    const key=glazing?'window-glass':component||'main';
    if(!parts.has(key))parts.set(key,{vertices:[],seen:new Map(),corners:[],palette:[]});
    const {vertices,seen,corners,palette}=parts.get(key);
    const {position,color}=m.geometry.attributes,idx=m.geometry.index?.array,tone=mapped(m.material);
    const vertex=i=>{
     tmp.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld).sub(offset);
     const [x,y,z]=tmp.toArray().map(v=>Math.round(v*scale));
     if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>32767)throw Error('Outside the Atlas frame');
     const node=x*4294967296+y*65536+z;
     if(!seen.has(node)){
      seen.set(node,vertices.length/3);vertices.push(x,y,z);
      rgb.copy(tone);
      if(glazing)rgb.multiplyScalar(.23);
      if(m.material.vertexColors&&color)rgb.multiply(new T.Color().fromBufferAttribute(color,i));
      palette.push(rgb.getHex());
     }
     return seen.get(node);
    };
    for(let i=0;i<(idx?.length||position.count);i+=3){
     const a=vertex(idx?idx[i]:i),b=vertex(idx?idx[i+1]:i+1),c=vertex(idx?idx[i+2]:i+2);
     if(a!==b&&b!==c&&c!==a)corners.push(a,b,c);
    }
   });
   window.parts=Object.fromEntries(parts);
   return {keys:[...parts.keys()],anchor,ids:[...window.source.excludedBuildingIds||[]].map(String),cuts:window.pits};
  },{id,scale});
  index[id]=manifest.ids;
  if(manifest.cuts.length)cuts[id]=manifest.cuts;
  let weight=0;
  const loads=manifest.keys.map(k=>Math.pow(stats[k]||1,.71)*(/^(tejado|cubierta)-|carpinteria|juntas|rejas|volutas/.test(k)?.36:1));
  for(const w of loads)weight+=w;
  const points=[],links=new Map(),triangles=[],raw=[];
  for(const [i,key] of manifest.keys.entries()){
   const {vertices,corners,palette}=await page.evaluate(key=>{
    const {vertices,corners,palette}=window.parts[key];return {vertices,corners,palette};
   },key);
   if(!corners.length)continue;
   if(staging&&process.argv.includes('--inspect'))raw.push({key,vertices,corners,palette});
   const target=Math.max(8,Math.round(desired*loads[i]/weight))*3;
   const positions=Float32Array.from(vertices,v=>v/scale),indices=Uint32Array.from(corners);
   // Do not collapse a concave floor across the foundations or fill a grave.
   const keep=key==='window-glass'||id==='circo'||id==='diana'||cuts[id]&&['recinto','caminos','fosas','roca','techo','entradas','umbral','puerta-moderna'].includes(key);
   const flags=cuts[id]&&['suelo','hipo-apron','cem-apron','hipo-junta','contencion'].includes(key)?['Permissive','LockBorder']:['Permissive'];
   // The simplifier threshold sets a maximum geometric error, not a fraction
   // of the geometry to keep. A relative error of 1 allowed a full-sized
   // wall to collapse through its own window openings.
   const greens=/arbolado|cipreses|sotobosque|jardin|vegetacion|flores/.test(key);
   const detail=/teja|juntas|reja|volutas|carpinteria|macetas|balaustre|barandilla|marcos|ceramicas|cerca-hierro|molduras|capiteles|vidrieras-menores|cercha|columnas-bases/.test(key);
   const ground=/camino|jardin|pavimento|explanada|barrio-jardines-suelo|suelo|entorno|muro-14|cubierta-cat|recinto|planta-inferior/.test(key);
   const terrace=/^(cubierta-[0-9]|tejado-|tejas-)/.test(key);
   const limit=id==='calvario'?(greens?.065:ground?.075:.03):
      id==='forum-plaza'?(greens?.123:.047):
      id==='horno'?(detail?.035:.018):
      id==='sangre'?(detail?.072:terrace?.071:.026):
      id==='theatre'?(greens?.165:ground?.086:.052):
      id==='barrio-obrero'?(ground?.20:detail?.19:.084):
      id==='puerto-antiguo'?.146:
      /marcos|carpinteria/.test(key)&&id==='casino'?.032:
      /marcos|carpinteria/.test(key)&&id!=='talleres'?.056:
      greens||ground||terrace?.2:detail?.152:.045;
   const options=[...flags,'ErrorAbsolute'];
   const [faces]=!keep&&target<indices.length?simplify.simplify(indices,positions,3,target,limit,options):[indices];
   for(let j=0;j<faces.length;j+=3){
    // Rounding to the grid can make narrow faces collinear after reduction.
    // Test in exact integer grid coordinates before assigning output indices.
    const a=3*faces[j],b=3*faces[j+1],c=3*faces[j+2];
    const [x,y,z]=[0,1,2].map(k=>vertices[b+k]-vertices[a+k]);
    const [u,v,w]=[0,1,2].map(k=>vertices[c+k]-vertices[a+k]);
    if(x*v===y*u&&y*w===z*v&&z*u===x*w)continue;
    const tri=Buffer.alloc(9);
    for(let n=0;n<3;n++){
     const v=faces[j+n],a=vertices[3*v],b=vertices[3*v+1],c=vertices[3*v+2];
     const k=a*4294967296+b*65536+c;
     if(!links.has(k)){links.set(k,points.length/3);points.push(a,b,c);}
     if(links.get(k)>65535)throw Error(id+' exceeds the vertex budget');
     tri.writeUInt16LE(links.get(k),2*n);
    }
    tri.writeUIntBE(palette[faces[j]],6,3);triangles.push(tri);
   }
  }
  if(raw.length)writeFileSync(join(out,id+'-source.gz'),gzipSync(JSON.stringify({scale,origin:manifest.anchor,raw}),{level:1}));
  const header=Buffer.alloc(24),xyz=Buffer.alloc(points.length*2);
  header.write(scale===1000?'SAG3':'SAG2');header.writeUInt32LE(links.size,4);header.writeUInt32LE(triangles.length,8);
  manifest.anchor.forEach((v,i)=>header.writeFloatLE(v,12+i*4));
  points.forEach((v,i)=>xyz.writeInt16LE(v,2*i));
  const packed=gzipSync(Buffer.concat([header,xyz,...triangles]),{level:9});
  console.log(id,links.size,'vertices',triangles.length,'triangles',packed.length,'bytes');
  if(triangles.length<600||packed.length>720000)throw Error('Review the simplification settings');
  writeFileSync(join(out,id+'-overview.bin'),packed);
 }
 if(!staging&&!process.argv.includes('--stats')){
  if(Object.values(cuts).flat().length!==4)throw Error('Check the permanent openings');
  if(!court?.polygon?.length)throw Error('Missing Diana forecourt');
  writeFileSync('dist/js/atlas-phone-cuts.js',
   '// Generated by research/regional-buildings/bake-town.mjs --archaeology\nexport const townCuts='+JSON.stringify(cuts,null,1)+';\n'+
   'export const dianaCourt='+JSON.stringify(court,null,1)+';\n');
 }
 if(!archOnly&&!staging&&!process.argv.includes('--stats'))writeFileSync('dist/js/atlas-phone-parcels.js',
  '// Generated by research/regional-buildings/bake-town.mjs\nexport const townParcels='+JSON.stringify(index,null,1)+';\n');
}finally{await browser.close();}
