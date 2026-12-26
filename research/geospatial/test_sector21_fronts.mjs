import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';

const read=path=>readDocument(new URL('../../dist/assets/'+path,import.meta.url));
const atlas=read('data/cartography.json').buildings,sim=read('territory/b/6_-2.json').buildings;
const positions={
 'cat-3259506YJ3935N_part4-0':[1,12],
 'cat-3259505YJ3935G_part2-0':[1,1],
 'cat-3259504YJ3935G_part2-0':[1,1],
 'cat-3259503YJ3935G_part4-0':[1,14],
 'cat-3259517YJ3935G_part2-0':[2,4],
 'cat-3259502YJ3935G_part3-0':[1,4],
 'cat-3259515YJ3935G_part2-0':[4,0],
 'cat-3259516YJ3935G_part1-0':[11,5],
 'cat-3259518YJ3935G_part3-0':[3,3],
 'cat-3259519YJ3935G_part2-0':[3,5],
 'cat-3559815YJ3935H_part2-0':[3,2],
 'cat-3360811YJ3936A_part1-0':[0,14],
 'cat-3360805YJ3936A_part15-0':[0,2]
};
const ll=([lon,lat])=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const groundAt=(x,z)=>49+(x+100)*.001+(z+100)*.006,roofAt=(x,z)=>groundAt(x,z)+8;

for(const [id,edges] of Object.entries(positions))test(id+' only replaces the registered exterior edge in each viewer',()=>{
 for(const [j,viewer] of ['atlas','territory'].entries()){
  const data=(j===0?atlas:sim).find(b=>b.id===id);
  const p=j===0?data.coordinates.slice(0,-1).map(ll):data.rings[0].map(([x,z])=>({x,z}));
  assert.deepEqual(p.flatMap((_,i)=>sector21Front(id,i,viewer)?[i]:[]),[edges[j]]);
  const signed=p.reduce((s,v,i)=>{const u=p[(i+1)%p.length];return s+v.x*u.z-u.x*v.z;},0);
  const sign=Math.sign(signed),i=edges[j],a=p[i],b=p[(i+1)%p.length],front=sector21Front(id,i,viewer);
  const out=[],emit=(vertices,tint)=>out.push({vertices,tint});
  const args={front,a,b,sign,roofAt,groundAt,emit};
  assert.ok(emitSector21Front(args)>20);
  assert.equal(emitSector21Front({...args,sign:-sign}),0);
  assert.equal(emitSector21Front({...args,groundAt:()=>NaN}),0);
  const size=(b.x-a.x)**2+(b.z-a.z)**2;
  for(const {vertices,tint} of out){
   assert.match(tint,/^#[a-f0-9]{6}$/i);
   for(const [x,y,z] of vertices){
    assert.ok([x,y,z].every(Number.isFinite));
    const u=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/size;
    assert.ok(u>0&&u<1);
    assert.ok(y>groundAt(x,z)-.2&&y<roofAt(x,z)+.02);
   }
  }
 }
 assert.equal(sector21Front(id.replace(/part\d+/,'part0'),edges[0]),null);
});

test('Na Marcena 14: persianas por delante del revoco del paño derecho',()=>{
 const front=sector21Front('cat-3259518YJ3935G_part3-0',3);
 const layers=[];
 const width=7.6;
 emitSector21Front({front,a:{x:0,z:0},b:{x:0,z:width},sign:1,
  groundAt:()=>0,roofAt:()=>10,emit:(ps,c)=>layers.push({ps,c})});
 const panel=layers.find(l=>l.c==='#c3a582');
 for(const shade of ['#b39a79','#b09a78']){
  const opening=layers.find(l=>l.c===shade);
  assert.ok(opening.ps[0][0]>panel.ps[0][0]+.01);
 }
});

test('En Jou keeps the historic upper row without inventing a second frontage',()=>{
 const id='cat-3559815YJ3935H_part2-0',front=sector21Front(id,3);
 const output=[];
 const args={front,a:{x:.7,z:-12.6},b:{x:0,z:0},sign:1,
  groundAt:()=>0,roofAt:()=>9.4,emit:(ps,c)=>output.push({ps,c})};
 assert.ok(emitSector21Front(args)>20);
 const attic=output.filter(x=>x.c==='#71675b');
 assert.equal(attic.length,4);
 assert.ok(attic.every(x=>x.ps[0][1]>.8*9.4));
 assert.ok(attic.every((p,i)=>i===0||p.ps[0][2]<attic[i-1].ps[0][2]));
 assert.equal(emitSector21Front({...args,b:{x:0,z:-2}}),0);
 for(const i of [1,3])assert.equal(sector21Front(id.replace('part2','part'+i),3),null);
});

test('Bon Succés 9 and 11 keep the photographed doors on the exposed west faces',()=>{
 const make=(key,width)=>{
  const id=key===9?'cat-3259506YJ3935N_part4-0':'cat-3259505YJ3935G_part2-0';
  const face=sector21Front(id,1);
  const out=[];
  emitSector21Front({front:face,a:{x:0,z:width},b:{x:0,z:0},sign:1,
   groundAt:()=>0,roofAt:()=>8,emit:(ps,c)=>out.push({ps,c})});
  const rect=(color)=>out.find(x=>x.c===color)?.ps;
  assert.ok(out.every(o=>o.ps.every(v=>v[0]<0)));
  return {rect,out};
 };
 const a=make(9,5.41), b=make(11,4.02);
 const center=p=>p.reduce((t,v)=>t+v[2],0)/p.length;
 // On a west-facing front, north (z small) is at the viewer's left.
 assert.ok(center(a.rect('#342b24'))<center(a.rect('#555751')));
 assert.ok(center(b.rect('#775b45'))<center(b.rect('#53473a')));
 const slabs=b.out.filter(x=>x.c==='#9b7a56');
 assert.equal(slabs.length,2);
 assert.ok(slabs[0].ps[0][1]<slabs[1].ps[0][1]);
 assert.equal(a.out.filter(x=>x.c==='#9b7a56').length,0);
 for(const [slat,glass] of [['#a1937e','#52493d'],['#a89780','#5a5043']])
  assert.ok(b.rect(slat)[0][0]<b.rect(glass)[0][0]-.01);
});

test('Plaça de l’Hospital south face reads west to east with two balcony tiers only',()=>{
 const id='cat-3360811YJ3936A_part1-0',front=sector21Front(id,0);
 const out=[];
 const args={front,a:{x:12.05,z:1.88},b:{x:0,z:0},sign:1,
  groundAt:()=>0,roofAt:()=>11,emit:(ps,c)=>out.push({ps,c})};
 assert.ok(emitSector21Front(args)>130);
 const mid=(c)=>out.find(p=>p.c===c).ps.reduce((s,p)=>s+p[0],0)/4;
 assert.ok(mid('#6d5645')<mid('#805e47'));
 assert.ok(mid('#805e47')<mid('#75533c'));
 assert.ok(mid('#75533c')<mid('#493c35'));
 assert.ok(mid('#493c35')<mid('#dcd0a7'));
 const floors=out.filter(p=>p.c==='#c4baa5');
 assert.equal(floors.length,2);
 assert.ok(floors[1].ps[0][1]>floors[0].ps[0][1]);
 assert.equal(emitSector21Front({...args,sign:-1}),0);
 assert.equal(emitSector21Front({...args,a:{x:1.9,z:12.05}}),0);
 assert.equal(sector21Front(id,15,'territory'),null);
 assert.equal(sector21Front(id.replace('part1','part2'),0),null);
});

test('Hospital 11 lower front keeps the entrance between shutters and separate higher setbacks',()=>{
 const id='cat-3360805YJ3936A_part15-0',front=sector21Front(id,0);
 const make=(a,b,sign)=>{
  const out=[];
  assert.ok(emitSector21Front({front,a,b,sign,groundAt:()=>0,roofAt:()=>13,emit:(ps,c)=>out.push({ps,c})})>130);
  return out;
 };
 const west={x:0,z:0},east={x:15.4,z:2.4};
 const out=make(west,east,-1);
 assert.deepEqual(out,make(east,west,1));
 const mid=p=>p.ps.reduce((s,v)=>s+v[0],0)/p.ps.length;
 const shutters=out.filter(p=>p.c==='#50524d').map(mid);
 const door=mid(out.find(p=>p.c==='#302e29'));
 assert.equal(shutters.length,3);
 assert.ok(shutters[0]<door&&door<shutters[1]&&shutters[1]<shutters[2]);
 const decks=out.filter(p=>p.c==='#ad9678');
 assert.equal(decks.length,12);
 assert.ok(decks.every(p=>p.ps.every(([x,y,z])=>
  y>3&&y<10&&((z-x*2.4/15.4)/Math.hypot(1,2.4/15.4))<=.912)));
 assert.ok(out.every(p=>p.ps.every(v=>v[1]<=13)));
 for(const part of [12,14])for(const viewer of ['atlas','territory'])
  for(let i=0;i<45;i++)assert.equal(sector21Front(id.replace('part15','part'+part),i,viewer),null);
});

test('CEAM custom finish is confined to the observed two plaza strips in both maps',()=>{
 const prefix='cat-3360812YJ3936A_part';
 for(const [j,viewer] of ['atlas','territory'].entries()){
  for(const [part,edges] of [[4,j?[5,6]:[0]],[5,j?[1]:[13]]]){
   const data=(j===0?atlas:sim).find(b=>b.id===prefix+part+'-0');
   const p=j===0?data.coordinates.slice(0,-1).map(ll):data.rings[0].map(([x,z])=>({x,z}));
   const id=data.id;
   assert.deepEqual(p.flatMap((_,i)=>sector21Front(id,i,viewer)?[i]:[]),edges);
   const area=p.reduce((s,v,i)=>{const u=p[(i+1)%p.length];return s+v.x*u.z-u.x*v.z;},0);
   const sign=Math.sign(area);
   let doors=0,barred=0;
   for(const i of edges){
    const polys=[];
    const a=p[i],b=p[(i+1)%p.length],front=sector21Front(id,i,viewer);
    const args={front,a,b,sign,groundAt,roofAt,emit:(ps,c)=>polys.push({ps,c})};
    assert.ok(emitSector21Front(args)>10);
    assert.equal(emitSector21Front({...args,sign:-sign}),0);
    assert.equal(emitSector21Front({...args,b:{x:b.x+.6,z:b.z+.6}}),0);
    const projection=(v)=>((v[0]-a.x)*(b.x-a.x)+(v[2]-a.z)*(b.z-a.z))/((b.x-a.x)**2+(b.z-a.z)**2);
    for(const s of polys)for(const v of s.ps){
     assert.ok(projection(v)>0&&projection(v)<1);
     assert.ok(v[1]<=roofAt(v[0],v[2])+.01);
    }
    if(part===5&&!j){
     // North fifth of the Atlas chord is a contact beyond the exposed front.
     assert.ok(polys.every(s=>s.ps.every(v=>projection(v)>1-1/1.249-.002)));
    }
    doors+=polys.filter(p=>p.c==='#725137').length;
    barred+=polys.filter(p=>p.c==='#4e4a42').length;
   }
   assert.equal(doors,part===5?1:0);
   assert.ok(barred>=12);
  }
 }
});

test('Bon Succés 7 keeps the street bend separate, with one balcony and no decorated rear',()=>{
 const id='cat-3259507YJ3935G_part3-0';
 for(const [j,viewer] of ['atlas','territory'].entries()){
  const data=(j===0?atlas:sim).find(b=>b.id===id);
  const p=j===0?data.coordinates.slice(0,-1).map(ll):data.rings[0].map(([x,z])=>({x,z}));
  assert.deepEqual(p.flatMap((_,i)=>sector21Front(id,i,viewer)?[i]:[]),j===0?[1,2]:[7,8]);
  const sign=Math.sign(p.reduce((s,v,i)=>{
   const u=p[(i+1)%p.length];return s+v.x*u.z-u.x*v.z;
  },0));
  for(const [i,isMain] of (j===0?[[1,true],[2,false]]:[[8,true],[7,false]])){
   const a=p[i],b=p[(i+1)%p.length],front=sector21Front(id,i,viewer),polys=[];
   const args={front,a,b,sign,roofAt,groundAt,emit:(v,c)=>polys.push({v,c})};
   assert.ok(emitSector21Front(args)>10);
   assert.equal(emitSector21Front({...args,sign:-sign}),0);
   assert.equal(emitSector21Front({...args,groundAt:()=>NaN}),0);
   assert.equal(polys.filter(q=>q.c==='#9b7a56').length,isMain?1:0);
   const length=Math.hypot(b.x-a.x,b.z-a.z);
   assert.ok(polys.every(({v})=>v.every(([x,y,z])=>{
    const ratio=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/length**2;
    return ratio>0&&ratio<1&&y<roofAt(x,z)+.01;
   })));
   if(isMain){
    const mid=c=>polys.find(q=>q.c===c).v.reduce((sum,v)=>sum+v[2],0)/4;
    assert.ok(mid('#342f2b')<mid('#494640'));
   }else{
    assert.ok(polys.some(q=>q.c==='#414341'));
   }
  }
  for(const p of [1,2])for(let i=0;i<20;i++)
   assert.equal(sector21Front(id.replace('part3','part'+p),i,viewer),null);
 }
});

test('Bon Succés 14: one front in Atlas and no duplicated lower apertures in Simulator',()=>{
 const mid=(p)=>p.v.reduce((s,v)=>s+v[2],0)/p.v.length;
 const fronts={
  atlas:{3:[5]},
  territory:{1:[4],3:[3,4]}
 };
 for(const viewer of ['atlas','territory']){
  const data=viewer==='atlas'?atlas:sim;
  for(const part of [1,2,3]){
   const id='cat-3259429YJ3935G_part'+part+'-0',b=data.find(b=>b.id===id);
   if(!b){assert.equal(fronts[viewer][part],undefined);continue;}
   const poly=viewer==='atlas'?b.coordinates.slice(0,-1).map(ll):b.rings[0].map(([x,z])=>({x,z}));
   const edges=fronts[viewer][part]??[];
   assert.deepEqual(poly.flatMap((_,i)=>sector21Front(id,i,viewer)?[i]:[]),edges);
   const sign=Math.sign(poly.reduce((s,v,i)=>{
    const u=poly[(i+1)%poly.length];return s+v.x*u.z-u.x*v.z;
   },0));
   for(const i of edges){
    const a=poly[i],b=poly[(i+1)%poly.length],front=sector21Front(id,i,viewer),polys=[];
    const roof=part===1?6.1:10;
    const args={front,a,b,sign,roofAt:()=>roof,groundAt:()=>0,emit:(v,c)=>polys.push({v,c})};
    assert.ok(emitSector21Front(args)>5);
    assert.equal(emitSector21Front({...args,sign:-sign}),0);
    const length=Math.hypot(b.x-a.x,b.z-a.z);
    assert.ok(polys.every(({v})=>v.every(([x,y,z])=>{
     const u=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/length**2;
     return u>0&&u<1&&y>=0&&y<=roof;
    })));
    if(viewer==='territory'&&part===3){
     assert.ok(polys.every(({v})=>v.every(p=>p[1]>=6.1)));
     assert.ok(!polys.some(q=>['#8e877d','#2c3030','#584235'].includes(q.c)));
    }else{
     assert.equal(polys.filter(q=>q.c==='#2c3030').length,1);
     assert.equal(polys.filter(q=>q.c==='#584235').length,1);
     // East-facing: the door by No. 12 is north of the window.
     assert.ok(mid(polys.find(q=>q.c==='#2c3030'))>mid(polys.find(q=>q.c==='#584235')));
     assert.equal(polys.filter(q=>q.c==='#45423e').length,2);
    }
   }
  }
 }
});
