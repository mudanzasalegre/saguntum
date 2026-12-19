#!/usr/bin/env node
// Research fixture: reads dist, writes only when --out is chosen, never mutates runtime.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {gzipSync,gunzipSync} from 'node:zlib';
import {parseArgs} from 'node:util';
const {values:args}=parseArgs({options:{dist:{type:'string',default:'dist'},out:{type:'string'},'check-related':{type:'boolean'},'check-plan-registry':{type:'boolean'}}});
const root=resolve(args.dist);
const raw=new Map();
const source=(family,name)=>{
  const path='assets/'+family+'/'+name+'.json';
  if(!raw.has(path)){
    const file=join(root,path);
    raw.set(path,existsSync(file)?readFileSync(file):gunzipSync(readFileSync(file+'.gz')));
  }
  return JSON.parse(raw.get(path));
};
const data=name=>source('data',name),territory=name=>source('territory',name);
const current=territory('visit-stops');
const cameras=territory('visit-cameras');
const frames=territory('atlas-frames');
const manifest=data('atlas-visits');
data('historic-context'); // Known non-editorial ground/model prerequisites remain eager.
const inventories=Object.values(manifest.inventories).flat();
const currentPlaces=new Map();
const guideSources=new Map();
for(const name of inventories){
  for(const record of data(name).sites){
    assert.ok(!currentPlaces.has(record.id),record.id);
    currentPlaces.set(record.id,record);
  }
}
for(const name of manifest.visits){
  const record=data(name);
  assert.ok(!currentPlaces.has(record.id));
  currentPlaces.set(record.id,record);
  guideSources.set(record.guide,data(record.guide));
}
const validSlug=/^[a-z][a-z0-9-]*$/;
const assertCoordinates=(ll,context)=>assert.ok(Array.isArray(ll)&&ll.length===2&&ll.every(Number.isFinite)&&ll[0]>-1&&ll[0]<0&&ll[1]>39&&ll[1]<40,context);
const recordFields=['id','title','coordinate','regionId','period','mode','recommendedMode','requiresSection','mobileInterior','interiorView'];
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(o,k)).map(k=>[k,o[k]]));
const strictStops={};
const copyDifferences=[];
const heavyPaths=['castle-visit','theatre-visit','theatre-plan'].map(x=>'assets/data/'+x+'.json');
const heavyGuides={castle:data('castle-visit'),theatre:data('theatre-visit')};
const anchorCoordinates={castle:heavyGuides.castle.stops.find(s=>s.id==='conjunto')?.coordinate,theatre:data('theatre-plan').center};
const anchors={};
for(const [id,guide] of Object.entries(heavyGuides)){
  const reduced=current[id];assert.ok(reduced&&cameras[id]&&frames[id],id);
  assertCoordinates(anchorCoordinates[id],id+' anchor');
  assert.deepEqual(reduced.regions,guide.regions.map(r=>({id:r.id,name:r.name})),id+' region labels/order');
  assert.equal(new Set(guide.stops.map(x=>x.id)).size,guide.stops.length,'duplicate stop in '+id);
  assert.deepEqual(reduced.stops.map(s=>s.id),guide.stops.map(s=>s.id),id+' stop order');
  strictStops[id]=guide.stops.map((stop,i)=>{
    const earlier=reduced.stops[i];
    assert.ok(validSlug.test(stop.id));
    assertCoordinates(earlier.coordinate,id+'/'+stop.id);
    // Routing must agree; don't silently replace the existing territorial reading
    // text where it deliberately summarizes (or lags) the detailed editorial card.
    const semanticKeys=recordFields.filter(k=>Object.hasOwn(earlier,k));
    assert.deepEqual(pick(earlier,semanticKeys),pick(stop,semanticKeys),id+'/'+stop.id+' stale routing field');
    if(earlier.intro!==stop.intro)copyDifferences.push(id+'/'+stop.id);
    assert.ok(cameras[id][stop.id],id+'/'+stop.id+' missing camera');
    return pick(earlier,recordFields);
  });
  assert.equal(guide.stops.some(s=>s.id===frames[id].exterior?.stop),!!frames[id].exterior?.stop,id+' close overview id');
  anchors[id]={id,name:id==='castle'?'Castillo de Sagunto':'Teatro Romano',coordinate:anchorCoordinates[id],editorial:id+'-visit'};
}
assert.deepEqual(anchors.castle.coordinate,current.castle.stops.find(s=>s.id==='conjunto').coordinate);
currentPlaces.set('castle',anchors.castle);
currentPlaces.set('theatre',anchors.theatre);
const companions=['juderia','berenguer','sangre','salvador','museo','portic','domus','circo','forum-plaza','necropolis','calvario'];
const companionPaths=companions.map(x=>'assets/data/'+x+'-visit.json');
const related={};
const allRelatedIds=new Set();
let relatedCount=0;
function known(place,id){
  const record=currentPlaces.get(place);
  if(!record)return false;
  const guide=typeof record.guide==='string'?guideSources.get(record.guide):record.guide;
  return (guide??current[place])?.stops.some(s=>s.id===id)??false;
}
for(const id of companions){
  const guide=data(id+'-visit');
  const links={};
  for(const stop of guide.stops){
    if(!Array.isArray(stop.relatedPlaces))continue;
    assert.ok(known(id,stop.id),id+'/'+stop.id+' invalid origin');
    assert.ok(!allRelatedIds.has(stop.id),'existing flat-map duplicate id '+stop.id);
    allRelatedIds.add(stop.id);
    const visited=new Set();
    links[stop.id]=stop.relatedPlaces.map(link=>{
      assert.ok(validSlug.test(link.place)&&validSlug.test(link.stop)&&link.label?.trim(),JSON.stringify(link));
      assert.ok(known(link.place,link.stop),id+'/'+stop.id+' invalid related route '+link.place+'/'+link.stop);
      const path=link.place+'/'+link.stop;
      assert.ok(!visited.has(path),id+'/'+stop.id+' duplicate target '+path);
      visited.add(path);
      relatedCount++;
      return pick(link,['place','stop','label','note']);
    });
  }
  if(Object.keys(links).length)related[id]=links;
}
const index={version:1,anchors,stops:strictStops};
const links={version:1,related};
if(args['check-related']){
  const expected=Buffer.from(JSON.stringify(links)+'\n');
  const version=createHash('sha256').update(expected).digest('hex');
  assert.deepEqual(readFileSync(join(root,'assets/territory/visit-related-v1.json')),expected,'Regenerate the related index');
  const source=readFileSync(join(root,'js/territory.js'),'utf8');
  const contract=[...source.matchAll(/const TERRITORY_RELATED_SHA256='([0-9a-f]{64})';/g)];
  assert.equal(contract.length,1,'Missing or ambiguous related-index revision');
  assert.equal(contract[0][1],version,'Update territory.js to the exact generated revision');
}
if(args['check-plan-registry']){
  const source=readFileSync(join(root,'js/territory-heritage-catalog.js'),'utf8');
  const keys=[...source.matchAll(/^const TERRITORIAL_PLAN_GUIDES_V1=(\[[^\n]+\]);$/gm)];
  const revision=[...source.matchAll(/^const TERRITORIAL_PLAN_REVISION='(v1:[0-9a-f]{64})';$/gm)];
  assert.equal(keys.length,1,'Missing territorial plan descriptors');
  assert.equal(revision.length,1,'Missing territorial plan revision');
  const descriptors=JSON.parse(keys[0][1]),ids=descriptors.map(([id])=>id);
  assert.equal(ids.length,4,'The prototype is limited to four registered guides');
  assert.equal(new Set(ids).size,ids.length);
  const fields=['id','title','coordinate','regionId','intro','period','mode','recommendedMode','requiresSection','interiorView','relatedPlaces','mapScope'];
  const rows=descriptors.map(([id,name])=>{
    assert.equal(currentPlaces.get(id)?.guide,name,id+' descriptor moved');
    const full=guideSources.get(name),compact=current[id];
    assert.ok(full&&compact&&cameras[id],id+' missing guide/plan/camera');
    assert.deepEqual(compact.regions,full.regions.map(r=>({id:r.id,name:r.name})),id+' region labels/order');
    assert.equal(new Set(full.stops.map(s=>s.id)).size,full.stops.length,id+' duplicate stop');
    assert.deepEqual(compact.stops,full.stops.map(s=>pick(s,fields)),id+' compact guide drift');
    for(const stop of compact.stops){
      assertCoordinates(stop.coordinate,id+'/'+stop.id);
      assert.ok(cameras[id][stop.id],id+'/'+stop.id+' missing camera');
    }
    return [id,name,compact];
  });
  const payload=JSON.stringify(rows);
  assert.ok(payload.length<=32768);
  const digest=createHash('sha256').update('v1:'+payload).digest('hex');
  assert.equal(revision[0][1],'v1:'+digest,'Update the plan revision after reconciling all source guides');
}
const listing=[...raw].map(([path,buffer])=>{
  const hash=createHash('sha256').update(buffer).digest('hex');
  return {path,bytes:buffer.length,gzipBytes:gzipSync(buffer,{level:9}).length,sha256:hash};
});
const references=listing.filter(({path})=>path.startsWith('assets/data/'));
const candidates=[['opening-index-fixture.json',index],['opening-related-fixture.json',links]];
if(args.out)mkdirSync(resolve(args.out),{recursive:true});
const metrics=candidates.map(([name,object])=>{
  const bytes=Buffer.from(JSON.stringify(object)+'\n');
  if(args.out)writeFileSync(join(resolve(args.out),name),bytes);
  return {name,bytes:bytes.length,gzipBytes:gzipSync(bytes,{level:9}).length,sha256:createHash('sha256').update(bytes).digest('hex')};
});
const sums=xs=>Object.fromEntries(['bytes','gzipBytes'].map(k=>[k,xs.reduce((sum,row)=>sum+row[k],0)]));
console.log(JSON.stringify({version:1,sourceFiles:listing,places:currentPlaces.size,compactStops:Object.fromEntries(Object.entries(strictStops).map(([k,v])=>[k,v.length])),
 linkedStops:allRelatedIds.size,relatedCount,copyDifferences,metrics,
 baseline:{all:{requests:references.length,...sums(references)},heavy:{requests:heavyPaths.length,...sums(references.filter(x=>heavyPaths.includes(x.path)))},companion:{requests:companionPaths.length,...sums(references.filter(x=>companionPaths.includes(x.path)))}}
},null,2));
