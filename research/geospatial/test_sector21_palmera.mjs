import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {PALMERA_PART,PALMERA_TERRACE,palmeraRoof,palmeraTerrace,emitPalmeraTerrace} from '../../dist/js/sagunto-sector21-palmera-roof.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {utmToAtlas}=await import('../../dist/js/sagunto-urban-extension.js');
import {isSector21MeasuredContact} from '../../dist/js/sagunto-sector21-mask-contacts.js';
const atlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const atlasUtm=(x,z)=>atlas(...utmToAtlas(x,z));
const tile=key=>readDocument(new URL('../../dist/assets/territory/b/'+key+'.json',import.meta.url)).buildings;
const atlasParts=readDocument(new URL('../../dist/assets/data/cartography.json',import.meta.url)).buildings;
const poly=id=>atlasParts.find(b=>b.id===id).coordinates.slice(0,-1).map(ll=>atlas(...ll));
const mask='cat-3459228YJ3935G_part4-0',adjacent='cat-3459227YJ3935G_part1-0';
const hm=(o,fp)=>o.peak-Math.abs((fp[0]-o.x)*o.nx+(fp[1]-o.z)*o.nz-o.d)*o.slope;
function provider(points,project){const x=(Math.min(...points.map(p=>p.x))+Math.max(...points.map(p=>p.x)))*.5,z=(Math.min(...points.map(p=>p.z))+Math.max(...points.map(p=>p.z)))*.5;
 const {peak,profile:[nx,nz,d,slope]}=palmeraRoof(PALMERA_PART,x,z,52,project);return {x,z,peak,nx,nz,d,slope};}

test('la Palmera uses one historic ridge for the Atlas, near and aerial frames',()=>{
 const near=tile('6_-2').filter(b=>b.id===PALMERA_PART);assert.equal(near.length,1);
 assert.equal(tile('7_-2').filter(b=>b.id===PALMERA_PART).length,0);
 const source=JSON.parse(gunzipSync(readFileSync(new URL('../../dist/assets/territory/aerial-buildings/sagunto.bin',import.meta.url))));
 const aero=source['6_-2'].filter(row=>`cat-${row[0]}`===PALMERA_PART);assert.equal(aero.length,1);
 const nearFit=provider(near[0].rings[0].map(([x,z])=>({x,z}))),atlasFit=provider(poly(PALMERA_PART),atlasUtm);
 const ar=aero[0][4][0]; const loop=[];for(let i=0;i<ar.length;i+=2)loop.push({x:3000+ar[i]*.5,z:-1000+ar[i+1]*.5});
 const aerialFit=provider(loop);
 for(const uv of [[3324.7,-746.3],[3328.6,-745.2],[3330.7,-745.3]]){
  const a=atlasUtm(...uv),f=hm(nearFit,uv);
  assert.ok(Math.abs(hm(atlasFit,[a.x,a.z])-f)<.004);
  assert.ok(Math.abs(hm(aerialFit,uv)-f)<.001);
 }
 assert.equal(nearFit.peak,68.4);
 assert.ok(hm(nearFit,[3328.6,-745.2])-hm(nearFit,[3324.7,-746.3])>1.1);
 assert.ok(hm(nearFit,[3328.6,-745.2])-hm(nearFit,[3330.7,-745.3])>.55);
});
test('la Palmera override is not applied on other IDs or unrelated location/grade',()=>{
 for(const id of [adjacent,mask,'cat-3459230YJ3935G_part1-0'])assert.equal(palmeraRoof(id,3327.78,-745.63,52),null);
 for(const [x,z,g] of [[3330,-744,52],[3327.78,-745.63,69],[3327.78,-745.63,NaN]])assert.equal(palmeraRoof(PALMERA_PART,x,z,g),null);
});
test('la Palmera opens the selected measured mask contact only',()=>{
 const p=poly(PALMERA_PART),m=poly(mask),changed=p.map(({x,z},i)=>({x:i===1?x+.04:x,z}));
 assert.ok(isSector21MeasuredContact(PALMERA_PART,p,m,atlas));
 assert.equal(isSector21MeasuredContact(PALMERA_PART,changed,m,atlas),false);
 assert.equal(isSector21MeasuredContact(PALMERA_PART,p,poly(adjacent),atlas),false);
 assert.equal(isSector21MeasuredContact(adjacent,poly(adjacent),m,atlas),false);
 assert.equal(isSector21MeasuredContact('cat-3459230YJ3935G_part1-0',poly('cat-3459230YJ3935G_part1-0'),m,atlas),false);
});

test('la Palmera preserves the terrace footprint and joins the two levels with vertical faces',()=>{
 const s=palmeraTerrace(PALMERA_TERRACE,3334.88,-746.41,52);
 const a=[3333,-750],b=[3344,-751],c=[3344,-742],d=[3333,-742];
 const polys=[],step=[];
 const area=p=>Math.abs(p.reduce((sum,[x,z],i)=>{const [q,y]=p[(i+1)%p.length];return sum+(x-a[0])*(y-a[1])-(q-a[0])*(z-a[1]);},0))*.5;
 emitPalmeraTerrace([[a,b,c],[a,c,d]],s,(p,y,k)=>{
  if(k!=='step'){
   assert.ok(p.every(v=>k==='east'?s.crest(v)>-1e-8:s.crest(v)<1e-8));
   assert.ok(y.every((n,i)=>n===s[k](p[i])));polys.push(p);
  }else{
   assert.ok(p.every(v=>Math.abs(s.crest(v))<1e-8));
   assert.deepEqual(p[0],p[3]);assert.deepEqual(p[1],p[2]);
   assert.equal(y[0],63.8);assert.ok(y[2]-y[1]>1.35&&y[2]-y[1]<1.45);step.push(p);
  }
 });
 assert.ok(Math.abs(polys.reduce((sum,p)=>sum+area(p),0)-area([a,b,c,d]))<1e-8);
 assert.equal(step.length,2);
 const west=[3333.5,-746.3],east=[3342,-746.3];
 assert.ok(s.crest(west)<0);assert.ok(s.crest(east)>0);
 const sash=atlasUtm(3334.88,-746.41),sa=palmeraTerrace(PALMERA_TERRACE,sash.x,sash.z,52,atlasUtm);
 for(const uv of [west,east]){
  const {x,z}=atlasUtm(...uv),wp=[x,z];
  assert.ok(Math.abs(s.crest(uv)-sa.crest(wp))<.003);
  assert.ok(Math.abs(s.east(uv)-sa.east(wp))<.003);
 }
 assert.equal(palmeraTerrace(PALMERA_PART,3334.88,-746.41,52),null);
 assert.equal(palmeraTerrace(PALMERA_TERRACE,3334.88,-746.41,61),null);
});
