import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL('../dist/'+p,import.meta.url), 'utf8'));
const guide = read('assets/data/santa-maria-visit.json');
const territorial = read('assets/territory/visit-stops.json')['santa-maria'];
const cameras = read('assets/territory/visit-cameras.json')['santa-maria'];
const order = guide.stops.map(s=>s.id);
const source = new Set(guide.sources.map(s=>s.id));
const assets = new Set(), archive = new Set(), counts = {documentary:0,archive:0,diagram:0};
const https = v => { const url=new URL(v); assert.equal(url.protocol,'https:'); return url.href; };
assert.equal(source.size, guide.sources.length);
assert.equal(order.length,16);
assert.equal(new Set(order).size,16);
assert.deepEqual(order,territorial.stops.map(s=>s.id));
assert.deepEqual(order,Object.keys(cameras));

function webpDimensions(bytes){
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  for(let offset=12;offset+8<=bytes.length;){
    const type=bytes.toString('ascii',offset,offset+4),size=bytes.readUInt32LE(offset+4), i=offset+8;
    assert(i+size<=bytes.length,type);
    if(type==='VP8X')return [bytes.readUIntLE(i+4,3)+1,bytes.readUIntLE(i+7,3)+1];
    if(type==='VP8L'){
      assert.equal(bytes[i],0x2f);
      const n=bytes.readUInt32LE(i+1);return [(n&0x3fff)+1,((n>>>14)&0x3fff)+1];
    }
    if(type==='VP8 '){
      assert.deepEqual([...bytes.subarray(i+3,i+6)],[0x9d,1,0x2a]);
      return [bytes.readUInt16LE(i+6)&0x3fff,bytes.readUInt16LE(i+8)&0x3fff];
    }
    offset=i+size+(size&1);
  }
  assert.fail('No header with WebP dimensions was found');
}
const triplet=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const isURL=u=>/^\.\/assets\/visitas\/santa-maria\/fotos\/[a-z0-9-]+\.webp$/.test(u);
for(const [i,s] of guide.stops.entries()){
  assert.equal(s.order,i+1);
  assert.deepEqual(s.coordinate,territorial.stops[i].coordinate,s.id);
  assert.equal(territorial.stops[i].title,s.title,s.id);
  const c=cameras[s.id];
  assert(triplet(c.target)&&triplet(c.wide?.eye)&&triplet(c.portrait?.eye),s.id);
  assert(Number.isFinite(c.wide.fov)&&Number.isFinite(c.portrait.fov),s.id);
  if(s.interiorView){
   assert.equal(c.presentation?.interiorView,true,s.id);
   assert.equal(c.presentation?.requiresSection,false,s.id);
  }
  assert(s.gallery&&s.gallery.variant==='phototheque-v1');
  assert(s.gallery.photos.length>0);
  for(const p of s.gallery.photos){
    assert(isURL(p.src), p.src);
    assets.add(p.src);
    assert.deepEqual(webpDimensions(readFileSync(new URL('../dist/'+p.src,import.meta.url))),[p.width,p.height],p.src);
    assert(p.alt.trim()&&p.caption.trim()&&p.author.trim()&&p.dateLabel.trim(),p.src);
    https(p.url);
    assert(Object.hasOwn(counts,p.kind),p.kind);
    counts[p.kind]++;
    if(p.kind==='diagram')continue;
    assert(p.license?.trim(),p.src);
    https(p.licenseUrl);
  }
  for(const p of s.gallery.archiveLinks){
   https(p.url);
   assert(p.label.trim(),s.id);
   archive.add(p.url);
  }
  for(const row of [s,...s.facts]){
    for(const id of row.sourceIds)assert(source.has(id),s.id+': '+id);
  }
  for(const id of s.coordinateSourceIds??[])assert(source.has(id),s.id+': '+id);
}
const staticFrames=['frontal','nicho','fronton'];
for(const name of staticFrames){
 const component=readFileSync(new URL('../dist/assets/visitas/santa-maria/fotos/sants-de-la-pedra-'+name+'.webp',import.meta.url));
 assert.deepEqual(webpDimensions(component),[1000,name==='frontal'?1170:820]);
}
assert.equal(guide.stops.find(s=>s.id==='santa-maria-capillas').gallery.constructiveStudy,
 './assets/visitas/santa-maria/modelos/sants-de-la-pedra.html');
console.log(JSON.stringify({stops:order.length,desktopAndPortraitPoses:2*order.length,naturalInteriorCameras:guide.stops.filter(s=>s.interiorView).length,
  galleryCards:{...counts,total:Object.values(counts).reduce((a,b)=>a+b,0)},distinctPhotoAssets:assets.size,
  archiveOccurrences:guide.stops.reduce((a,s)=>a+s.gallery.archiveLinks.length,0),distinctArchiveLinks:archive.size,
  sourceEntries:source.size,retableStaticFrames:staticFrames.length,licenseMetadataValidated:true},null,2));
