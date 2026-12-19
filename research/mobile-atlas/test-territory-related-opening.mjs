#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const D=pathToFileURL(resolve(process.argv[2]||'dist')+'/');
const moduleURL=new URL('js/territory.js',D),fixtureURL=moduleURL.href+'?related-cpu';
const reader=(path)=>readFileSync(new URL(path,D));
const src=reader('js/territory.js').toString('utf8');
const start=src.indexOf('const TERRITORY_RELATED_SHA256='),end=src.indexOf('\nfunction imageAt(',start);
assert(start>=0&&end>start,'missing resolver anchors');
registerHooks({load(url,c,next){return url===fixtureURL?{format:'module',source:src.slice(start,end)+'\nexport {requestTerritoryRelated,territoryRelatedByStop,TERRITORY_RELATED_SHA256};',shortCircuit:true}:next(url,c);}});
const live=await import(fixtureURL);
globalThis.fetch=async input=>{
 const url=new URL(String(input),D);assert(url.href.startsWith(D.href));
 return new Response(readFileSync(url));
};
const companions=['juderia','berenguer','sangre','salvador','museo','portic','domus','circo','forum-plaza','necropolis','calvario'];
const readGuide=name=>JSON.parse(reader('assets/data/'+name+'.json'));
const legacy=new Map(companions.flatMap(id=>readGuide(id+'-visit').stops.filter(s=>Array.isArray(s.relatedPlaces)).map(s=>[s.id,s])));
const docs=JSON.parse(reader('assets/territory/visit-stops.json'));
const bytes=reader('assets/territory/visit-related-v1.json');
const sha=a=>createHash('sha256').update(a).digest('hex');
assert.equal(sha(bytes),live.TERRITORY_RELATED_SHA256);
const [{loadHeritageCatalog},{renderStopRelatedPlaces}]=await Promise.all(
 ['territory-heritage-catalog','visit-related-places'].map(x=>import(new URL('js/'+x+'.js',D))));
const {places,issues}=await loadHeritageCatalog((x,z)=>({x,z}));assert.deepEqual(issues,[]);
const stops=(p)=>p.guide?.stops??docs[p.id]?.stops??[];
const isKnown=(pid,sid)=>places.some(p=>p.id===pid&&stops(p).some(s=>s.id===sid));
const requested=[],loaded=[];
const resolveCase=async(response,{key=live.TERRITORY_RELATED_SHA256,subtle=globalThis.crypto.subtle,active=places,skip=null}={})=>{
 requested.length=0;loaded.length=0;
 const index=await live.requestTerritoryRelated(key,{subtle,fetcher:async url=>{
  assert.equal(url.pathname.split('/').at(-1),'visit-related-v1.json');assert.equal(url.searchParams.get('rev'),key);
  requested.push(url.pathname);return response;
 }});
 const map=await live.territoryRelatedByStop(index,active,docs,async name=>{
  loaded.push(name);if(name===skip)throw Error('guide unavailable');return readGuide(name);
 });
 return {index,map};
};
const linkRows=map=>[...map].map(([key,v])=>[key,v.relatedPlaces]);
const normal=await resolveCase(new Response(bytes));assert(normal.index);assert.equal(requested.length,1);assert.deepEqual(loaded,[]);
let renders=0;
for(const p of places)for(const s of stops(p))for(const mode of ['atlas','simulator']){
 const k={mode,isKnown};
 assert.equal(renderStopRelatedPlaces(normal.map.get(s.id)||s,k),renderStopRelatedPlaces(legacy.get(s.id)||s,k),p.id+'/'+s.id+' '+mode);
 renders++;
}
for(const [stop,href] of [['diana-conjunto','#forum-plaza/forum-plaza-ciudad-baja'],['diana-interpretaciones','#necropolis/necro-conjunto']]){
 assert(isKnown('diana',stop));assert(renderStopRelatedPlaces(normal.map.get(stop),{isKnown}).includes(href));
}
const older=JSON.parse(bytes);delete older.related.juderia[Object.keys(older.related.juderia)[0]];
assert.equal(older.version,1);assert(Object.keys(older.related.juderia).length>0);
const oldBytes=Buffer.from(JSON.stringify(older)+'\n');
const passesOwnPin=await resolveCase(new Response(oldBytes),{key:sha(oldBytes)});assert(passesOwnPin.index);assert.deepEqual(loaded,[]);
const restricted=places.map(p=>p.id==='berenguer'?{...p,guide:{stops:stops(p).filter(s=>s.id!=='berenguer-patio-arcos')}}:p);
const regressions=[
 ['old schema-valid missing edge',()=>resolveCase(new Response(oldBytes)),false],
 ['pin from another release',()=>resolveCase(new Response(bytes),{key:'a'.repeat(64)}),false],
 ['404',()=>resolveCase(new Response('',{status:404})),false],
 ['503',()=>resolveCase(new Response('',{status:503})),false],
 ['HTML 200',()=>resolveCase(new Response('<!doctype html>')),false],
 ['without SubtleCrypto',()=>resolveCase(new Response(bytes),{subtle:null}),false],
 ['active catalogue target missing',()=>resolveCase(new Response(bytes),{active:restricted}),true]];
for(const [name,run,indexOK] of regressions){
 const {index,map}=await run();assert.equal(!!index,indexOK,name);assert.equal(loaded.length,11,name);
 assert.deepEqual(linkRows(map),linkRows(legacy),name);
}
const partial=await resolveCase(new Response('',{status:404}),{skip:'juderia-visit'});assert.equal(partial.map.size,legacy.size-readGuide('juderia-visit').stops.filter(s=>Array.isArray(s.relatedPlaces)).length);
assert(partial.map.has('diana-conjunto')&&partial.map.has('diana-interpretaciones'));
console.log(JSON.stringify({renders,legacyLinks:legacy.size,bytes:bytes.length,recoveryCases:regressions.length+1},null,2));
