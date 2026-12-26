// Surveyed walls and roofs. Read only the sector and distance requested.
// The local roof and Sagunto wall data precede normal generation. The Puerto
// cuts preserve the interpolated original normals, including window returns.
import {unpackAtlasResource} from './atlas-runtime-json.js';

const local=[['position',3],['uv',2],['archMetric',4],['archData',4,Int16Array],['color',3]];
const fields={
  shape:local,
  finish:[...local,['vertexNormals',3]],
  aerial:[['position',3],['normal',3,Int8Array],['color',3,Uint8Array]]
};
const tables={
  '6_-2':['shape',()=>import('./survey-sagunto-street.js')],
  '16_2':['finish',()=>import('./survey-puerto-street.js')],
  '6_-2/fine':['shape',()=>import('./survey-sagunto-fine.js')],
  '16_2/fine':['finish',()=>import('./survey-puerto-fine.js')],
  'aerial-sagunto':['aerial',()=>import('./survey-sagunto-aerial.js')]
};

// Each gzip payload has a little-endian uint32 JSON header length, followed
// by that UTF-8 header and one packet per row. Packets hold original vertex
// attributes, original indices relative to the first, replacement attributes
// and replacement indices. Negative replacement indices address old vertices
// by order of first use. Neither data nor patches are evaluated as source.
async function decode(stage,encoded){
  const packed=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const binary=await (await unpackAtlasResource(new Response(packed))).arrayBuffer();
  const view=new DataView(binary),n=view.getUint32(0,true);
  const header=JSON.parse(new TextDecoder().decode(new Uint8Array(binary,4,n)));
  let cursor=4+n;
  const schema=fields[stage],stride=schema.reduce((acc,[,w])=>acc+w,0);
  function block(length,floats){
    const size=floats?4:2;
    if(!Number.isSafeInteger(length)||length<1||cursor+size*length>binary.byteLength)throw Error('Longitud de registro');
    const arr=floats?new Float32Array(length):new Int16Array(length);
    for(let i=0;i<length;i++,cursor+=size)arr[i]=floats?view.getFloat32(cursor,true):view.getInt16(cursor,true);
    if(floats&&!arr.every(Number.isFinite))throw Error('Coordenadas de registro');
    return arr;
  }
  const records=new Map();
  for(const entry of header){
    const [v0,n0,v1,n1]=entry.sizes,id=entry.meta.id;
    const before=block(v0*stride,true),original=block(n0,false);
    const extra=block(v1*stride,true),after=block(n1,false);
    if(records.has(id)||n0%3||n1%3||original[0]!==0||new Set(original).size!==v0||
       after.some(k=>k>=v1||k< -v0))throw Error('Índices de registro');
    const keep=new Uint8Array(v0);
    for(const k of after)if(k<0)keep[~k]=1;
    records.set(id,{...entry,before,original,extra,after,keep});
  }
  if(cursor!==binary.byteLength)throw Error('Longitud de tabla');
  return {stage,schema,records};
}

const cache=new Map();
export async function buildingSurveys(key,selected){
  const requests=selected?key==='close-elevations'?[...new Set(selected.map(([s])=>s+'/fine'))]:[]:[key];
  const result={};
  for(const id of requests){
    if(!Object.hasOwn(tables,id))continue;
    const [stage,load]=tables[id];
    if(!cache.has(id))cache.set(id,load().then(m=>decode(stage,m.default)).catch(error=>{
      cache.delete(id);
      console.warn('Se conserva la geometría original del sector',id,error);
      return null;
    }));
    result[stage]=await cache.get(id);
  }
  return result;
}

function equal(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(b);
  return Object.keys(a).filter(k=>a[k]!==undefined).length===keys.length&&keys.every(k=>Object.hasOwn(a,k)&&equal(a[k],b[k]));
}

function matchRow(g,row,record,schema,vertices){
  const {start,end,...meta}=row;
  const {original,before,keep}=record;
  if(end-start!==original.length||!equal(meta,record.meta))return null;
  const slots=[],free=[],owned=new Set(),first=g.index[start];
  let p=0;
  for(let i=0;i<original.length;i++){
    const slot=g.index[start+i];
    if(slot>=vertices||slot-first!==original[i])return null;
    if(owned.has(slot))continue;
    for(const [name,width] of schema)for(let k=0;k<width;k++){
      if(g[name][slot*width+k]!==before[p++])return null;
    }
    if(!keep[slots.length])free.push(slot);
    owned.add(slot);slots.push(slot);
  }
  return p===before.length?{record,row,slots,free}:null;
}

function unique(rows,records,map){
  for(const row of rows)if(records.has(row.id))map.set(row.id,map.has(row.id)?null:row);
  return map;
}

function replace(g,table,rows,sources){
  const {schema,records,stage}=table,vertices=g.position.length/3;
  if(!Number.isInteger(vertices)||!((stage==='aerial'&&g.index instanceof Uint16Array)||g.index instanceof Uint32Array)||
    schema.some(([name,n,Type=Float32Array])=>!(g[name] instanceof Type)||g[name].length!==vertices*n))return g;
  const matches=[];
  let cursor=0;
  for(const row of g.rows){
    const {id,start,end}=row;
    if(!Number.isInteger(start)||!Number.isInteger(end)||start<cursor||end<start||end>g.index.length||start%3||end%3)return g;
    cursor=end;
    if(rows.get(id)!==row)continue;
    const record=records.get(id),source=sources?.get(id);
    if(stage!=='aerial'&&(!source||!equal(source.body,record.body)||!equal(source.profile,record.profile)))continue;
    const plan=matchRow(g,row,record,schema,vertices);
    if(plan)matches.push(plan);
  }
  if(!matches.length)return g;
  // Validate ownership once across the whole batch. A shared vertex could
  // otherwise recolour or move an unrelated face outside the surveyed row.
  const owner=new Uint16Array(vertices);
  for(let i=0;i<matches.length;i++)for(const v of matches[i].slots){
    if(owner[v])matches[owner[v]-1].shared=matches[i].shared=true;
    owner[v]=i+1;
  }
  for(let j=0;j<g.index.length;j++){
    const who=owner[g.index[j]];
    if(who){
      const plan=matches[who-1];
      if(j<plan.row.start||j>=plan.row.end)plan.shared=true;
    }
  }
  const plans=new Map();
  let total=vertices,count=g.index.length;
  for(const plan of matches){
    if(plan.shared)continue;
    plans.set(plan.row,plan);
    const [,,n]=plan.record.sizes;
    plan.added=plan.free.slice(0,n);
    while(plan.added.length<n)plan.added.push(total++);
    count+=plan.record.after.length-plan.record.original.length;
  }
  if(!plans.size)return g;
  // Reuse released slots before growing buffers. Re-index each replacement
  // exactly once and keep the order and ranges of all surrounding owners.
  const Index=total>=65536?Uint32Array:g.index.constructor;
  const result={...g,index:new Index(count),rows:[]};
  for(const [name,width,Type=Float32Array] of schema){
    result[name]=new Type(total*width);result[name].set(g[name]);
  }
  cursor=0;
  let out=0;
  for(const row of g.rows){
    const plan=plans.get(row);
    result.index.set(g.index.subarray(cursor,row.start),out);
    out+=row.start-cursor;
    const start=out;
    if(plan){
      const {record,slots,free,added}=plan;
      let p=0;
      for(const slot of added)for(const [name,width] of schema)for(let j=0;j<width;j++){
        result[name][slot*width+j]=record.extra[p++];
      }
      for(const k of record.after)result.index[out++]=k<0?slots[~k]:added[k];
      // Removed roof extrema must not inflate the new bounding sphere.
      for(let j=added.length;j<free.length;j++)for(const [name,w] of schema){
        const src=result.index[start]*w;
        result[name].copyWithin(free[j]*w,src,src+w);
      }
    }else{
      result.index.set(g.index.subarray(row.start,row.end),out);
      out+=row.end-row.start;
    }
    result.rows.push({...row,...plan?.record.updates,start,end:out});
    cursor=row.end;
  }
  result.index.set(g.index.subarray(cursor),out);
  return result;
}

export function localSurvey(g,table,buildings,profiles){
  if(!table||table.stage==='aerial'||!Array.isArray(buildings)||!Array.isArray(profiles)||
     buildings.length!==profiles.length||!Array.isArray(g.rows)||table.stage==='shape'&&g.vertexNormals)return g;
  const sources=new Map();
  for(let i=0;i<buildings.length;i++){
    const body=buildings[i],id=body.id;
    if(table.records.has(id))sources.set(id,sources.has(id)?null:{body,profile:profiles[i]});
  }
  if(!sources.size)return g;
  return replace(g,table,unique(g.rows,table.records,new Map()),sources);
}
export function aerialSurvey(groups,table){
  if(table?.stage!=='aerial')return groups;
  const rows=new Map();
  for(const g of groups)unique(g.rows,table.records,rows);
  return groups.map(g=>replace(g,table,rows));
}
