// Supplement the public MDSnV maxima with narrower PNOA-LiDAR 2023
// vegetation groups. Keep the existing tree geometry and instance budgets.
import {decodeAtlasPayload} from './atlas-runtime-json.js';

let pending;
export function cityCanopy(){
  if(!pending)pending=(async()=>{
    const signal=globalThis.AbortSignal?.timeout?.(4500);
    const url=new URL('../assets/territory/ciudad/arbolado.bin',import.meta.url);
    const response=await fetch(url,signal?{signal}:undefined);
    if(!response.ok)return [];
    const data=await decodeAtlasPayload(response);
    if(data?.v!==1||data.q!==10||!Array.isArray(data.rows)||data.rows.length>10000)return [];
    const rows=[];
    for(const entry of data.rows){
      if(!Array.isArray(entry)||entry.length!==5||!entry.every(Number.isInteger))return [];
      const [u,v,h,r,t]=entry;
      if(u<17000||u>112000||v< -61800||v>24600||h<28||h>310||r<10||r>55||t<0||t>255)return [];
      const x=u*.1,z=v*.1;
      rows.push({x,z,height:h*.1,radius:r*.1,red:.965,shade:.70+Math.min(1,t/150)*.34,blue:.90,
        angle:((Math.round(x*4)*31+Math.round(z*4)*73)%360)*Math.PI/180});
    }
    return rows;
  })().catch(()=>[]);
  return pending;
}
const matches=index=>index?.count===58628&&index.coverage==='mdsn_v025'&&index.source==='https://wcs-mds.idee.es/mds';

export function addCityCanopy(index,rows,groups,heightAt){
  if(!matches(index))return 0;
  let added=0;
  for(const row of rows){
    const y=heightAt(row.x,row.z);
    if(!Number.isFinite(y))continue;
    const tx=Math.floor(row.x/1000),tz=Math.floor(row.z/1000),key=tx+','+tz;
    let t=groups.get(key);
    if(!t){
      t={x:tx*1000+500,z:tz*1000+500,rows:[],max:0,low:Infinity,high:-Infinity};
      groups.set(key,t);
    }
    t.rows.push({...row,y});
    t.max=Math.max(t.max,row.height);t.low=Math.min(t.low,y);t.high=Math.max(t.high,y+row.height);
    added++;
  }
  return added;
}

export function addAtlasCanopy(index,rows,tiles,utmToAtlas){
  if(!matches(index))return 0;
  const bins=new Map(),scale=111320*Math.cos(39.679*Math.PI/180);
  for(const row of rows){
    const key=Math.floor(row.x/500)+','+Math.floor(row.z/500);
    let list=bins.get(key);
    if(!list){list=[];bins.set(key,list);}
    const [lon,lat]=utmToAtlas(row.x,row.z);
    list.push((lon+.278)*scale,(39.679-lat)*111320,row.height,row.radius,row.shade*row.red,row.shade,row.shade*row.blue);
  }
  for(const list of bins.values())tiles.push(new Float32Array(list));
  return rows.length;
}
