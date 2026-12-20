import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const repo=resolve(process.argv[2]||'.'),base='afc8d43dff7fdcabd22ae71b51f0893769b56f0c';
const raw=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{maxBuffer:12*1024*1024}).toString();
const j=p=>JSON.parse(raw('dist/assets/'+p));
const d=j('data/marjal-cartography.json'),g=j('data/marjal-visit.json');
const m=j('data/landscape-marjal.json').sites[0],w=j('data/marjal-water-pilot-style.json');
const mobile=j('mobile/marjal-moros.json').stops,t=j('territory/visit-stops.json')['marjal-moros'].stops;
const c=j('territory/visit-cameras.json')['marjal-moros'];
const coordinateFile='dist/js/territory-coordinates.js';
assert.equal(readFileSync(repo+'/'+coordinateFile,'utf8'),raw(coordinateFile),'El proyector local debe ser el del commit auditado');
const {project}=await import(pathToFileURL(repo+'/'+coordinateFile));
const same=g.stops.map(({gallery,...stop})=>stop);
assert.deepEqual(same,mobile);assert.deepEqual(same,t);
assert.deepEqual(new Set(Object.keys(c)),new Set(same.map(s=>s.id)));
assert.deepEqual(m.observationPoints.map(s=>s.id),same.map(s=>s.id));
const point=(p)=>project(...p);
const f=v=>+v.toFixed(2);
const area=coordinates=>{const p=coordinates.map(point);return f(Math.abs(p.reduce((a,b,i)=>{const c=p[(i+1)%p.length];return a+b.x*c.z-b.z*c.x;},0))/2);};
const length=coords=>f(coords.map(point).reduce((a,p,i,arr)=>i?a+Math.hypot(p.x-arr[i-1].x,p.z-arr[i-1].z):0,0));
const roads=['223352278','223352281','223352282','223352284','223352292'].map(id=>{
 const p=d.roads.find(x=>x.id===id);assert.equal(p.bridge,'yes');assert.equal(p.surface,null);assert.equal(p.width,null);
 return{id,axisLengthM:length(p.coordinates),coords:p.coordinates,bridgeTag:p.bridge,surface:p.surface,width:p.width};
});
const areas=['77898461','226441797','226441793'].map(id=>{const p=d.landcover.find(x=>x.id===id);return{id,kind:p.kind,areaM2:area(p.coordinates),name:p.name||null};});
const doc=g.stops.map(s=>({id:s.id, photos:s.gallery.photos.length, references:s.gallery.archiveLinks.length,
  uniqueReferenceCount:new Set(s.gallery.archiveLinks.map(x=>x.url)).size,
  guideSynced:true,mobile:true,cameraWidePortrait:Boolean(c[s.id].wide&&c[s.id].portrait)}));
const count=k=>doc.reduce((a,b)=>a+b[k],0);
const legal=g.stops.find(s=>s.id==='ceacv').gallery.archiveLinks.filter(s=>s.url.includes('tomasllavador.com'));
assert.equal(legal.length,1);
const notes=[
 ["architecture",35,["estany","era","senillar","fotges","mar","montcada","panoramica","ceacv","gola"],[],["fanegas"]],
 ["setting",25,["landscapeBase","supportedDryContacts"],["interiorWater","saladarEnd","linkage"],[]],
 ["interiors",20,["marReadability"],["fotges","era","ceacv"],[]],
 ["editorial",10,[...doc.map(x=>x.id),"creditsAndReuse","sourceScope"],[],[]],
 ["qa",10,["planAndStops","classicNativeWorker","targetedVisualWebGL2","localClaimsContacts"],[],["full3DAndPhysicalSafari"]],
].map(([name,weight,closed,partial,open])=>({name,weight,closed,partial,open,n:closed.length+partial.length+open.length,score:weight*(closed.length+partial.length/2)/(closed.length+partial.length+open.length)}));
console.log(JSON.stringify({base, doc, localVisuals:count('photos'),directReferences:count('references'),sourceLabels:g.sources.length,
observatories:m.survey.observatories.map(s=>s.id),dedicatedBoardwalks:m.survey.boardwalks.map(x=>x.id),nativeWaterPilot:w.id,
garden:{areas,roads,archivalBridgePhotoId:'148932104',confirmedUniqueBridgeLinksFromThatPhoto:0},notes,
totalChecks:notes.reduce((n,r)=>n+r.n,0),coverage:notes.reduce((n,r)=>n+r.score,0)},null,2));
