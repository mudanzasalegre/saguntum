// Exercise the real modular worker, terrain sampling, newest finishes,
// municipal masks and the Near instanced-mesh builder without a browser.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {T,assert,js,at,grids,local,far,draw,extract,report,localFields,farFields,normals} from './world.mjs';
const plans=JSON.parse(file(new URL('../report/lecturas-guardadas.json',import.meta.url))).rows;
const ids=zone=>plans.filter(p=>p.district===zone&&p.route==='Street').map(p=>p.id);
const schemas={local:{...localFields,vertexNormals:3},far:farFields};
const stats={checks:[],accessories:[],negative:[],selection:[]};
let message;
globalThis.self={postMessage(q,t){
  assert(!message);
  message=structuredClone(q,{transfer:t||[]});
}};
await js('territory-building-worker');
await self.onmessage({data:{grids}});
async function worker(key,url,selected){
  message=null;
  await self.onmessage({data:{key,url:url?at('assets/territory/'+url).href:undefined,selected}});
  assert.equal(message?.key,key);
  assert(!message.error,message.error);
  return message.result;
}
const current=[];
for(const [module,method] of [
  ['palancia11-worker-finish','applyPalancia11Finish'],
  ['llorente126-worker-finish','applyLlorente126Finish'],
  ['arenal45-worker-plaster','applyArenal45Plaster'],
  ['arenal47-worker-plaster','applyArenal47Plaster'],
  ['cendoya49-worker-tower-finish','applyCendoya49TowerFinish']
])current.push((await js('puerto-'+module))[method]);
function baseline(src,fine){
  let g=normals(draw(src,fine));
  for(const fn of current)g=fn(g,src.buildings,src.profiles,{fine});
  return g;
}
function digest(x){
  const floats=Float32Array.from(x.vertices.flat(),v=>v===0?0:v);
  return createHash('sha256').update(floats).update(new Int16Array(x.order)).digest('hex');
}
function checkBatch(g,isFar){
  const n=g.position.length/3,fields=isFar?schemas.far:schemas.local;
  for(const [name,w] of Object.entries(fields)){
    assert.equal(g[name].length,n*w,name);
    assert(g[name].every(Number.isFinite),name);
    const Type=name==='archData'?Int16Array:name==='normal'?Int8Array:isFar&&name==='color'?Uint8Array:Float32Array;
    assert(g[name] instanceof Type);
  }
  assert(g.index instanceof Uint32Array||isFar&&n<65536&&g.index instanceof Uint16Array);
  assert(g.index.every(j=>j<n));
  let last=0;
  for(const row of g.rows){
    assert.equal(row.start,last,row.id);
    assert(row.end>=row.start&&row.end%3===0,row.id);
    last=row.end;
  }
  assert.equal(last,g.index.length);
  if(!isFar){
    assert(g.sphere.every(Number.isFinite));
    const [x,y,z,r]=g.sphere;
    for(let i=0;i<g.position.length;i+=3){
      const d=(g.position[i]-x)**2+(g.position[i+1]-y)**2+(g.position[i+2]-z)**2;
      if(d>(r+.001)**2)throw Error('Vertex outside sphere '+i);
    }
  }
}

function area(vertices){
  const [a,b,c]=vertices.map(v=>new T.Vector3(...v.slice(0,3)));
  return new T.Triangle(a,b,c).getArea();
}

function checkShape(r,raw,next,after,night){
  const {start,end,...meta}=r;
  assert.deepEqual(after.meta,{...meta,...next.updates},r.id+' row change');
  assert.equal(digest(raw),next.verifiedBefore,r.id+' initial shape');
  assert.equal(digest(after),next.expectedAfter,r.id+' replacement attributes and topology');
  assert.notEqual(digest(raw),digest(after));
  assert.equal(after.order.length,3*next.after.n);
  let measure=0,zeros=0;
  const seen=new Set();
  for(let i=0;i<after.order.length;i+=3){
    const tri=after.order.slice(i,i+3).map(k=>after.vertices[k]);
    const sorted=tri.map(v=>v.slice(0,3).join()).sort().join('/');
    assert(!seen.has(sorted),r.id+' coincident skin');seen.add(sorted);
    const d=area(tri);
    if(!d)zeros++;
    else assert(d>1e-8,r.id+' sliver');
    measure+=d;
  }
  assert.equal(zeros,next.before.flat,r.id);
  if(zeros)assert.equal(next.origin,'37');
  if(next.type!=='cubierta'){
    assert(Math.abs(measure-next.before.area)<.0001,r.id+' facade surface area');
    const before=new Set(raw.vertices.map(v=>v.slice(10,13).join()));
    for(const v of after.vertices)assert(before.has(v.slice(10,13).join()),r.id+' unexpected role');
  }
  if(next.district==='16_2'){
    // Re-check the colour transfer independently with the vendored renderer.
    const expected=next.detail.bands.map(([lo,hi,rgb,material])=>[lo,hi,
      rgb?new T.Color('#'+rgb).toArray().map(Math.fround):next.detail.stockRGB,material]);
    const hits=Array(expected.length).fill(0);
    for(let i=0;i<after.order.length;i+=3){
      const v=after.order.slice(i,i+3).map(k=>after.vertices[k]);
      const centroid=v.reduce((n,q)=>n+q[1]/3,0);
      for(let j=0;j<expected.length;j++){
        const [lo,hi,tint,surface]=expected[j];
        if(!(lo===null||centroid>=lo)||!(hi===null||centroid<=hi))continue;
        if(!v.every(q=>q.slice(13,16).every((x,k)=>x===tint[k])&&(surface===null||q[9]===surface)))continue;
        if(!next.detail.edges.some(([e,c,s,roles,h])=>v.every(q=>q[11]===c&&q[12]===h&&roles.includes(q[10]))))continue;
        for(const q of v){
          assert((lo===null||q[1]>=lo-.00001)&&(hi===null||q[1]<=hi+.00001));
          assert(Math.abs(Math.hypot(...q.slice(-3))-1)<.0001,r.id+' cut normal');
        }
        hits[j]++;
      }
    }
    assert(hits.every(x=>x>0),r.id+' colour and finish');
  }
}

function compare(groups,stock,zone,route){
  const isFar=route==='Aerial',index=new Map(plans.filter(p=>p.route===route&&p.district===zone).map(p=>[p.id,p]));
  const shape=isFar?farFields:zone==='16_2'?schemas.local:localFields;
  let changed=0,kept=0,a=0,b=0;
  assert.equal(groups.length,stock.length);
  for(let k=0;k<groups.length;k++){
    const g=groups[k],ref=stock[k];
    checkBatch(g,isFar);
    assert.equal(g.rows.length,ref.rows.length);
    assert.deepEqual(g.openings,ref.openings);
    a+=ref.index.length/3;b+=g.index.length/3;
    for(let i=0;i<g.rows.length;i++){
      const row=g.rows[i],old=ref.rows[i];
      assert.equal(row.id,old.id);
      if(index.has(row.id)){
        const before=extract(ref,old,shape),after=extract(g,row,shape);
        checkShape(old,before,index.get(row.id),after);
        index.delete(row.id);changed++;
      }else{
        const {start,end,...meta}=old,{start:s,end:e,...next}=row;
        assert.deepEqual(meta,next);
        assert.equal(end-start,e-s);
        for(let j=0;j<e-s;j++){
          const v=ref.index[start+j];
          assert.equal(v,g.index[s+j],old.id+' changed neighbour index');
          for(const [name,n] of Object.entries(isFar?farFields:schemas.local)){
            for(let c=0;c<n;c++)assert.equal(g[name][n*v+c],ref[name][n*v+c],row.id+' '+name);
          }
        }
        kept++;
      }
    }
  }
  assert.equal(index.size,0);
  stats.checks.push({zone,route,changed,kept,before:a,after:b});
}

async function accessories(g){
  globalThis.matchMedia=()=>({matches:false});
  const {nearFacades}=await js('territory-facades');
  const expected={5:[1,'55534e'],42:[2,'a46855'],46:[2,'969fa3'],48:[1,'a58f73'],67:[2,'beb4a4'],68:[2,'c9b18f']};
  const host=new T.Group(),update=nearFacades(host),c=new T.Color();
  let version=0;
  function instances(row){
    update(row.x,row.z,45,2,new Map([['test',{rows:[row]}]]),()=>true,++version);
    const p=host.children[0];
    return Array.from({length:p.count},(_,i)=>{
      p.getColorAt(i,c);
      const m=new T.Matrix4();p.getMatrixAt(i,m);
      return {color:c.getHexString(),matrix:m.elements.slice(),finish:p.geometry.attributes.facadeFinish.getX(i)};
    });
  }
  for(const r of g.rows.filter(row=>row.surveySkirt)){
    const old=instances({...r,surveySkirt:null}),actual=instances(r);
    const [n,tint]=expected[r.surveySkirt];
    assert.equal(actual.length,old.length);
    let count=0;
    for(let i=0;i<actual.length;i++){
      assert.deepEqual(actual[i].matrix,old[i].matrix);
      assert.equal(actual[i].finish,old[i].finish);
      if(actual[i].color!==old[i].color){
        assert.equal(old[i].color,'e7dec9');
        assert.equal(actual[i].color,tint);assert.equal(actual[i].finish,0);count++;
      }
    }
    assert.equal(count,n);
    assert.deepEqual(instances({...r,surveySkirt:999}),old);
    stats.accessories.push({id:r.id,instances:actual.length,changed:count,tint});
  }
  assert.equal(stats.accessories.length,6);
}
for(const zone of ['6_-2','16_2']){
  const src=local(zone);
  const served=await worker(zone,'b/'+zone+'.json');
  compare([served],[baseline(src,false)],zone,'Street');
  if(zone==='16_2')await accessories(served);
  const selected=src.buildings.map(b=>b.id);
  const fine=await worker('close-elevations',null,[[zone,selected]]);
  compare([fine],[baseline(src,true)],zone,'Fine');
  console.log(zone,'verified',served.rows.length,'rows in Street and Fine');
}
compare(await worker('aerial-sagunto','aerial-buildings/sagunto.bin'),far(),'6_-2','Aerial');

// Selection can contain both sectors, in arbitrary order, and any subset.
for(const list of [
  [['6_-2',ids('6_-2').slice(0,4).reverse()],['16_2',ids('16_2').slice(-5)]],
  [['16_2',ids('16_2').slice(10,11)]],
  [['6_-2',ids('6_-2').slice(-1)]]
]){
  const expected=list.flatMap(([sector,p])=>p);
  const result=await worker('close-elevations',null,list);
  assert.deepEqual(result.rows.map(r=>r.id),expected);
  for(const row of result.rows){
    const next=plans.find(p=>p.route==='Fine'&&p.id===row.id);
    const got=extract(result,row,next.district==='16_2'?schemas.local:localFields);
    assert.equal(digest(got),next.expectedAfter,row.id);
  }
  stats.selection.push(expected.length);
}

const {buildingSurveys,localSurvey,aerialSurvey}=await js('territory-building-surveys');
for(const key of ['overview','16_3','aerial-puerto','aerial-municipio','close-elevations']){
  assert.deepEqual(await buildingSurveys(key),{});
}
for(const zone of ['6_-2','16_2']){
  const tables=await buildingSurveys(zone),table=tables.shape||tables.finish;
  for(const id of ids(zone)){
    const src=local(zone,[id]);
    const g=zone==='6_-2'?draw(src):normals(draw(src));
    const apply=(batch=g,buildings=src.buildings,profiles=src.profiles)=>localSurvey(batch,table,buildings,profiles);
    const row=g.rows[0];
    const changed=apply();assert.notEqual(changed,g);
    assert.equal(apply(changed),changed);
    assert.equal(apply(g,[{...src.buildings[0],height:999}]),g);
    assert.equal(apply(g,src.buildings,[null]),g);
    assert.equal(apply(g,src.buildings.concat(src.buildings),src.profiles.concat(src.profiles)),g);
    function unchanged(q){assert.equal(apply(q),q,id);}
    unchanged({...g,rows:[{...row,roof:123}]});
    unchanged({...g,rows:[row,{...row,start:row.end,end:row.end}]});
    unchanged({...g,rows:[{...row,end:row.end-1}]});
    unchanged({...g,rows:[{...row,sector:'unrelated'}]});
    const position=g.position.slice();
    position[g.index[0]*3]+=.005;unchanged({...g,position});
    const index=g.index.slice();index[0]=index[1];unchanged({...g,index});
    const shared=new Uint32Array(g.index.length+3);
    shared.set(g.index);shared.set(g.index.slice(0,3),row.end);
    unchanged({...g,index:shared,rows:[row,{start:row.end,end:row.end+3,id:'another'}]});
    stats.negative.push(id);
  }
}
{
  const {aerial}=await buildingSurveys('aerial-sagunto'),all=far();
  const g=all.find(g=>g.rows.some(r=>aerial.records.has(r.id)));
  const doubled=aerialSurvey([g,g],aerial);
  assert.equal(doubled[0],g);assert.equal(doubled[1],g);
}
assert.equal(stats.negative.length,66);
assert.equal(stats.checks.reduce((sum,c)=>sum+c.changed,0),136);
report('pruebas-edificios.json',stats);
console.table(stats.checks);
console.log('Complete',stats.selection,'Mixed selection, 66 isolated negative guards and 10 shaded plinth boxes');
