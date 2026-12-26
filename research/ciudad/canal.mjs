// Geometric tests against the distribution. Supply --referencia to compare
// to the independent class-2 returns from lonja.py in the private QA cache.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {h,out,read} from './inventario.mjs';
import {js,app,record} from './comun.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {readDocument} from '../site-pack/read.mjs';
registerThreeTestLoader();
const [{prepareLonja,lonjaGrade,lonjaDetail,lonjaPockets,refineLonja},{beachSlope},
       {createHeightSampler,buildTerrainGeometry},{atlasToUtm},{utmToAtlas},{createUrbanSurface},T]=await Promise.all([
  js('ciudad-litoral'),js('puerto-orilla'),js('terrain'),js('sagunto-urban-extension'),
  js('territory-coordinates'),js('urban-surface'),import('three')
]);
const source=new URL('assets/territory/ciudad/lonja.bin',app);
const pack=read(source);
const {pose:[X,Z,angle]}=pack;
const A=Math.cos(angle),B=Math.sin(angle);
const world=(s,t)=>[X+s*A-t*B,Z+s*B+t*A];
const project=(lon,lat)=>({x:(lon+.278)*(111320*Math.cos(39.679*Math.PI/180)),z:(39.679-lat)*111320});
const classic=(x,z)=>project(...utmToAtlas(x,z));
const flat=(x,z)=>({x,z});
let downloads=0;
globalThis.fetch=async input=>{
  assert.equal(String(input),source.href);downloads++;
  return new Response(readFileSync(source));
};
assert.equal(lonjaGrade(h),h);assert.deepEqual(lonjaDetail(project),[]);
const load=prepareLonja();assert.equal(load,prepareLonja());assert(await load);assert.equal(downloads,1);
const terrain=lonjaGrade(h),slope=beachSlope(terrain),original=beachSlope(h);
const samples=[];
for(let i=3;i<101;i+=2)for(let t=-8;t<7;t+=.67){
  const [x,z]=world(i,t),y=terrain(x,z);
  assert(Number.isFinite(y)&&y>.1&&y<5.5);
  if(Math.abs(y-h(x,z))<1e-5)continue;
  samples.push([x,z,y]);
}
for(const [x,z] of [[9011,1091],[9340,1300],[9499,1493],[9450,1408],[9240,1420],[9400,1600],
  ...[-1,0,104,108].flatMap(s=>[-14,0,14].map(t=>world(s,t)))]){
  assert.equal(h(x,z),terrain(x,z),'fuera de la franja');
}
assert.ok(samples.length>450);
const external=process.argv.includes('--referencia');
const control=external?read(new URL('lonja-test.json',out)):samples;
function metric(fn){
  let mae=0,rms=0,max=0;
  for(const [x,z,y] of control){
    const err=Math.abs(fn(x,z)-y);
    assert.ok(Number.isFinite(err));
    mae+=err;rms+=err*err;max=Math.max(max,err);
  }
  return {n:control.length,mae:mae/control.length,rmse:Math.sqrt(rms/control.length),max};
}
const stats={original:metric(original),ajuste:metric(slope)};
if(external)assert.ok(stats.ajuste.mae<.065&&stats.ajuste.mae<stats.original.mae);
const tile=[8900,1100,600,600];
function geometry(div,sample){
  const [x,z,w,d]=tile;
  const g=new T.PlaneGeometry(w,d,div,div).rotateX(-Math.PI*.5).translate(x+w*.5,0,z+d*.5);
  const pos=g.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,sample(pos.getX(i),pos.getZ(i)));
  return g;
}
function triangles(g){
  const pos=g.attributes.position.array,index=g.index.array;
  const bins=new Map();
  let sum=0;
  for(let i=0;i<index.length;i+=3){
    const p=index[i]*3,q=index[i+1]*3,r=index[i+2]*3;
    const px=pos[p],pz=pos[p+2],qx=pos[q],qz=pos[q+2],rx=pos[r],rz=pos[r+2];
    const det=(qz-rz)*(px-rx)+(rx-qx)*(pz-rz);
    assert(det<0,'orientación o degeneración');
    sum-=det*.5;
    for(let m=Math.floor(Math.min(px,qx,rx)*.5);m<=Math.floor(Math.max(px,qx,rx)*.5);m++)
      for(let n=Math.floor(Math.min(pz,qz,rz)*.5);n<=Math.floor(Math.max(pz,qz,rz)*.5);n++){
        const key=m*1e4+n;
        if(!bins.has(key))bins.set(key,[]);
        bins.get(key).push(i);
      }
  }
  assert.ok(Math.abs(sum-600*600)<.1,'malla incompleta');
  return (x,z)=>{
    const key=Math.floor(x*.5)*1e4+Math.floor(z*.5);
    for(const i of bins.get(key)||[]){
      const p=index[i]*3,q=index[i+1]*3,r=index[i+2]*3;
      const px=pos[p],pz=pos[p+2],qx=pos[q],qz=pos[q+2],rx=pos[r],rz=pos[r+2];
      const det=(qz-rz)*(px-rx)+(rx-qx)*(pz-rz);
      const u=((qz-rz)*(x-rx)+(rx-qx)*(z-rz))/det;
      const v=((rz-pz)*(x-rx)+(px-rx)*(z-rz))/det;
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return u*pos[p+1]+v*pos[q+1]+(1-u-v)*pos[r+1];
    }
    throw Error('Hueco '+[x,z]);
  };
}
function roots(fn,proj){
  const keep=[proj(9555,712),1.2,.9,.4,0];
  const plants=[[proj(...world(23,0)),2,.8,.5,.5],keep];
  lonjaPockets(plants,proj);
  assert.equal(plants[1],keep);
  assert.equal(plants.length,1+pack.tufts.length);
  const dz=plants.filter(p=>p!==keep).map(([p,y])=>y-fn(p.x,p.z));
  return Math.max(...dz);
}
for(const div of [6,24,60,150]){
  const g=geometry(div,slope);
  const count=g.index.count,backup=g.attributes.position.array.slice();
  refineLonja(g,...tile,div,slope);
  assert.ok(g.attributes.uv.array.every(Number.isFinite));
  assert.deepEqual(g.attributes.position.array.slice(0,backup.length),backup);
  if(div===6){assert.equal(count,g.index.count);g.dispose();continue;}
  assert(g.index.count>count);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  const tracer=triangles(g);
  const row=stats['malla'+div]={...metric(tracer),...g.userData.lonja,rootGap:roots(tracer,flat)};
  assert.ok(row.mae<.1&&row.rootGap<.01,JSON.stringify(row));
  g.dispose();
}
const document=name=>readDocument(new URL('assets/data/port-'+name+'.json',app));
const map=document('cartography'),elevation=document('elevation');
const urban=createUrbanSurface({data:map,project,heightAt:createHeightSampler(elevation)});
const grade=lonjaGrade(urban.groundHeight,project,atlasToUtm);
const options={shape:map.terrainShape,core:{minX:4100,maxX:5500,minZ:1450,maxZ:2900},coreStep:5,outerStep:12.5};
assert.equal(lonjaDetail(project).length,1);
const wrap=fn=>(x,z)=>{const a=classic(x,z);return fn(a.x,a.z);};
for(const phone of [false,true]){
  const before=beachSlope(urban.groundHeight,project,atlasToUtm,true);
  const sample=beachSlope(grade,project,atlasToUtm,true);
  const tag=phone?'telefono':'atlas',config=phone?{...options,coreStep:9,outerStep:24}:options;
  const stock=buildTerrainGeometry(elevation,before,[],{...config,queryOnly:true});
  const result=buildTerrainGeometry(elevation,sample,[],{...config,localDetail:lonjaDetail(project),queryOnly:true});
  stats[tag+'Antes']=metric(wrap(stock.meshHeightAt));
  const v=stats[tag]={...metric(wrap(result.meshHeightAt)),rootGap:roots(result.meshHeightAt,classic)};
  assert.ok(v.mae<.1&&v.rootGap<.055&&v.mae<stats[tag+'Antes'].mae);
}
console.table(stats);
record('canal-geometria'+(external?'-lidar':'')+'.json',stats);
