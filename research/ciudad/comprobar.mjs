// Real packed data, workers' building paths and shipped triangulator. No browser needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atlas,read,h,world,sectorData,roofFaces} from './inventario.mjs';
import {app,js,pack,data,protect,record} from './comun.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {readDocument} from '../site-pack/read.mjs';
registerThreeTestLoader();
const {buildBuildingBatch}=await js('territory-building-geometry');
const {aerialBatches}=await js('territory-building-aerial');
const {prepareCiudad,ciudadRoof,ciudadFoot}=await js('ciudad-cubiertas');
const {project}=await js('territory-coordinates');
const {drawSaguntoRoof,saguntoPart}=await js('sagunto-fachadas');
const {Color}=await js('../assets/vendor/three.core');
const {createHeightSampler}=await js('terrain');
const coordinates=(x,z)=>project(x/(111320*Math.cos(39.679*Math.PI/180))-.278,39.679-z/111320);
const classic=([lon,lat])=>[(lon+.278)*(111320*Math.cos(39.679*Math.PI/180)),(39.679-lat)*111320];
const industrial=process.argv.includes('--naves');
const parts=industrial?data.warehouses:data.parts;
let downloads=0;
globalThis.fetch=async url=>{
  assert.equal(String(url),pack.href);downloads++;
  return new Response(readFileSync(url));
};
assert.equal(ciudadRoof('bad',[],0,0,0,0),null);
const A=prepareCiudad(),B=prepareCiudad();
assert.equal(A,B);
assert.equal(await A,true);assert.equal(downloads,1);
assert.equal(ciudadRoof('bad',[],0,0,0,0),null);
for(const [kind,ids] of Object.entries(protect))
  for(const id of ids)assert.equal(parts[id],undefined,kind+' '+id);
const warehouse=(row,x,z,vertex=null)=>{
  const [u,v,w,d,stock,theta,rate,path,decks]=row;
  const dx=x-u*.01,dz=z-v*.01,a=theta*.00001;
  const along=100*(dx*Math.cos(a)+dz*Math.sin(a));
  const cross=-dx*Math.sin(a)+dz*Math.cos(a);
  let k=2;
  for(let j=2;j<path.length-2;j+=2)if(along>path[j])k+=2;
  const fraction=(along-path[k-2])/(path[k]-path[k-2]);
  const top=.01*(path[k-1]+fraction*(path[k+1]-path[k-1]))+rate*.00001*cross;
  const values=[];
  for(const [angle,level,base,sx,sz] of decks){
    const t=dx*Math.cos(angle*.00001)+dz*Math.sin(angle*.00001)-level*.01;
    const h=base*.01+(sx*dx+sz*dz)*.0001;
    if(t>.003){
      if(vertex===null)return h;
      return values.reduce((a,b)=>Math.abs(a-vertex)<Math.abs(b-vertex)?a:b,h);
    }
    if(t>=-.003)values.push(h);
  }
  if(vertex===null)return top;
  return values.reduce((a,b)=>Math.abs(a-vertex)<Math.abs(b-vertex)?a:b,top);
};

const ordinary=(row,x,z)=>{
  const [u,v,y,w,d,angle,k,crest]=row;
  const along=row.length>5?(x-u*.01)*Math.cos(angle*.0001)+(z-v*.01)*Math.sin(angle*.0001):0;
  return y*.01+(row.length===8?-Math.abs(along-crest*.01):along)*(k||0)*.0001;
};
const expected=industrial?warehouse:ordinary;
const area=ring=>Math.abs(ring.reduce((s,p,i)=>s+p[0]*ring[(i+1)%ring.length][1]-p[1]*ring[(i+1)%ring.length][0],0))*.5;
const progress={};
const list={};
const error=(type,id,amount)=>{
  (list[type]??=[]).push([id,amount]);
};
function init(key){
  return progress[key]??={checked:0,matched:0,triangles:0,area:0,holes:0,maxPlaneErrM:0,maxAreaErrM2:0,
    wallSamples:0,maxGapM:0,lowestEaveM:Infinity,unmatched:0};
}
function verify(key,id,triangles,rings,asClassic){
  const res=init(key);
  res.matched++;
  const raw=parts[id];
  let sum=0;
  for(const tri of triangles){
    for(const [x,z,y] of tri){
      const o=asClassic?coordinates(x,z):{x,z};
      const diff=Math.abs(y-expected(raw,o.x,o.z,y));
      assert.ok(Number.isFinite(diff),id);
      res.maxPlaneErrM=Math.max(res.maxPlaneErrM,diff);
      if(diff>.009)error(key+'Height',id,diff);
    }
    const a=area(tri);
    if(a>.000001){
      sum+=a;res.triangles++;
    }
  }
  if(rings){
    const target=area(rings[0])-rings.slice(1).reduce((s,r)=>s+area(r),0);
    const deviation=Math.abs(sum-target);
    res.area+=target;res.holes+=rings.length-1;
    res.maxAreaErrM2=Math.max(res.maxAreaErrM2,deviation);
    if(deviation>Math.max(.055,.003*target))error(key+'Area',id,deviation);
  }
}
function support(key,id,rings,ground,asClassic=false,depth=1.2){
  const res=init(key);
  const raw=parts[id];
  let min=Infinity,gap=0;
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    const a=ground(x,z),b=ground(u,v);
    const drop=ciudadFoot(id,x,z,a-depth,u,v,b-depth,ground);
    const n=Math.max(2,Math.ceil(Math.hypot(u-x,v-z)/.45));
    for(let j=0;j<=n;j++){
      const t=j/n,X=x+t*(u-x),Z=z+t*(v-z),y=ground(X,Z);
      const q=asClassic?coordinates(X,Z):{x:X,z:Z};
      min=Math.min(min,expected(raw,q.x,q.z)-y);
      gap=Math.max(gap,a+t*(b-a)-depth-drop-y);
      res.wallSamples++;
    }
  }
  res.maxGapM=Math.max(res.maxGapM,gap);
  res.lowestEaveM=Math.min(res.lowestEaveM,min);
  if(gap>.001)error(key+'Gap',id,gap);
  if(min<=.5)error(key+'Under',id,min);
}
const active=new Set();
for(const {id:sector} of world.sectors){
  const {buildings,fabric}=sectorData(sector);
  const q=[],f=[];
  for(const [i,b] of buildings.entries())if(parts[b.id]){
    q.push(b);f.push(fabric?.[i]);active.add(b.id);
  }
  if(!q.length)continue;
  for(const fine of [false,true]){
    const tag=fine?'fine':'near',state=init(tag);
    const batch=buildBuildingBatch(q,f,h,{fine});
    for(const k of ['position','uv','color','archMetric'])assert.ok(batch[k].every(Number.isFinite),sector+' '+k);
    assert.equal(batch.rows.length,q.length);
    for(const row of batch.rows){
      state.checked++;
      const top=roofFaces(batch,row);
      if(row.cover!=='measured'){error(tag+'Missing',row.id,row.cover);state.unmatched++;continue;}
      verify(tag,row.id,top,row.rings,false);
      if(!fine)support(tag,row.id,row.rings,h);
      if(fine){
        const {id,rings,x,z}=row;
        // A stale crop or a DTM now higher than this roof must keep its old volume.
        assert(!ciudadRoof(id,rings,x+4,z,0,row.roof));
        assert(!ciudadRoof(id,rings,x,z,1e3,row.roof));
      }
    }
  }
}
assert.equal(active.size,Object.keys(parts).length);
for(const areaKey of ['sagunto','puerto','skyline','municipio']){
  const pack=atlas('aerial-buildings/'+areaKey+'.bin');
  const tag='aerial',stats=init(tag);
  const meshes=aerialBatches(pack,h,.5,'aerial-'+areaKey);
  for(const mesh of meshes)for(const row of mesh.rows){
    const id=row.id;if(!parts[id])continue;
    stats.checked++;
    const triangles=[];
    for(let i=row.start;i<row.end;i+=3){
      const k=mesh.index[i]*3;
      if(mesh.normal[k+1]<64)continue;
      triangles.push([0,1,2].map(j=>{
        const i0=mesh.index[i+j]*3;
        return [mesh.position[i0],mesh.position[i0+2],mesh.position[i0+1]];
      }));
    }
    const same=triangles.length&&triangles.some(tr=>tr.some(([x,z,y])=>Math.abs(y-expected(parts[id],x,z))<.003));
    if(!same){stats.unmatched++;error(tag+'Missing',id,triangles.length);continue;}
    verify(tag,id,triangles,null,false);
  }
}

for(const region of ['sagunto','puerto','coast','almarda','marjal','palancia']){
  const stem=region==='sagunto'?'':region==='puerto'?'port-':region+'-';
  const doc=name=>readDocument(new URL('assets/data/'+stem+name+'.json',app));
  const map=doc('cartography'),ground=createHeightSampler(doc('elevation'));
  const fabric=read(new URL('assets/data/'+region+'-fachadas.bin',app));
  const stats=init(region),pending=[];
  for(const b of map.buildings){
    const id=b.id;
    if(!parts[id]||!fabric.parts[id])continue;
    stats.checked++;
    const rings=[b.coordinates,...(b.holes||[])].map(raw=>{
      const r=raw.map(classic);
      if(r.at(-1)[0]===r[0][0]&&r.at(-1)[1]===r[0][1])r.pop();
      return r;
    });
    const X=rings[0].map(v=>v[0]),Z=rings[0].map(v=>v[1]);
    const x=(Math.min(...X)+Math.max(...X))*.5,z=(Math.min(...Z)+Math.max(...Z))*.5;
    const g=rings[0].map(([x,z])=>ground(x,z)).sort((a,b)=>a-b);
    const base=g[Math.floor(g.length*.6)],groundHigh=g.at(-1);
    const height=Math.min(region==='sagunto'?42:75,Math.max(2.5,
      parseFloat(b.height)||parseFloat(b.surfaceHeightEstimate)||parseFloat(b.levels)*3||6));
    if(region==='sagunto'){
      const part=saguntoPart(fabric,b,height);
      const corrected=ciudadRoof(id,rings,x,z,groundHigh,Math.max(groundHigh+.45,base+height),true);
      if(part.profile||!corrected){stats.unmatched++;error(region+'Missing',id,part?.profile);continue;}
      const obj=rings.map(r=>r.map(([x,z])=>({x,z})));
      const top=[];
      drawSaguntoRoof({part:{...part,profile:corrected.profile},p:obj[0],holes:obj.slice(1),area:area(rings[0]),
        roofY:corrected.peak,groundHigh,h:height,tile:true,roof:new Color(b.roofColor||'#e3dfd2'),
        tri:(buf,a,b,c)=>{top.push([a,b,c].map(([x,y,z])=>[x,z,y]));},buffer:{repeat:2}});
      verify(region,id,top,rings,true);support(region,id,rings,ground,true,1.3);
    }else{
      const [sectorId,year,use,mask,portal,profile,sky]=fabric.parts[id];
      const sector=fabric.sectors[sectorId];
      if(!sector||mask.split('/').length!==rings[0].length){stats.unmatched++;error(region+'Ring',id,mask);continue;}
      pending.push([{id,rings,height,base,utm:coordinates(x,z),sector,
        top:Math.max(base+height,groundHigh+.6),roofColor:b.roofColor,levels:b.levels,
        roofShape:b.roofShape,usage:fabric.usage[use]},[id,mask,portal,profile,year,sky]]);
    }
  }
  for(let i=0;i<pending.length;i+=200){
    const items=pending.slice(i,i+200);
    const mesh=buildBuildingBatch(items.map(v=>v[0]),items.map(v=>v[1]),ground,{atlas:true});
    for(const row of mesh.rows){
      const id=row.id;
      if(row.cover!=='measured'){stats.unmatched++;error(region+'Missing',id,row.cover);continue;}
      verify(region,id,roofFaces(mesh,row),row.rings,true);
      support(region,id,row.rings,ground,true);
    }
  }
}
record(industrial?'prueba-naves.json':'prueba.json',{progress,list});
console.table(progress);
console.log(Object.fromEntries(Object.entries(list).map(([k,v])=>[k,v.length])));
for(const [tag,w] of Object.entries(progress)){
  if(!w.checked)continue;
  const crisp=industrial||tag==='near'||tag==='fine';
  assert.ok(w.matched>=(crisp?1:.99)*w.checked,tag+' · pérdida de registro');
  assert.ok(w.triangles>=w.matched,tag+' · faltan triángulos');
  assert.ok(w.maxPlaneErrM<.009,tag+' · cota de vértice');
  assert.ok(!list[tag+'Area'],tag+' · área de patios o huella');
  assert.equal(w.maxGapM,0,tag+' · separación bajo fachada');
  assert.ok(w.lowestEaveM>.5,tag+' · alero bajo el terreno');
}
assert.ok(progress.near.checked>=(industrial?122:6567),'Regresión de cobertura medida');
