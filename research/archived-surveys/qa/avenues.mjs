// Check selection, both projected coordinate systems and the CPU fallback
// that draws complete street tiles. No network, viewer or image requests.
import {T,assert,js,territory,bytes,height,local,draw,report} from './world.mjs';
globalThis.matchMedia=()=>({matches:false});
T.TextureLoader.prototype.load=()=>new T.Texture();
const {surveyFixtures,surveyLights}=await js('survey-avenues');
const {lightField,receivers}=await js('night-field');
const {avenues}=await js('avenue-stream');
const {atlasToUtm,utmToAtlas}=await js('sagunto-urban-extension');
const {insideRing}=await js('territory-coordinates');
const summary={plans:[],palms:[],arm:[],night:{},recovered:[]};
const plain=(x,z)=>({x,z});
const classic=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const project=(x,z)=>classic(...utmToAtlas(x,z));
const d=(a,x,z)=>Math.hypot(a.x-x,a.z-z);
const palms=[[3439.17,-781.56,14.93],[3445.78,-779.34,16.61]];
const absent=[
  ['51_8','palm',8251.14,1335.05],
  ['52_7','light-arm',8339.34,1197.61],
  ['50_7','bench',8116.4,1245.78],
  ['50_7','basket',8114.9,1244.73],
  ['52_8','light-arm',8457.42,1420.41],
  ['52_8','light-arm',8414.31,1392.11]
];
const world=territory('night.bin');
const lost=[[833880,1073,119850,13.16,19.46,0,89,1,0],[845799,878,141954,13.16,19.46,0,89,1,0]];
const moved=[841487,890,139123,13.16,19.46,0,89,1,0],head=[841572,800,138728,13.16,19.46,0,89,1,0];
const guard=(r,a)=>a.length===r.length&&a.every((v,k)=>v===r[k]);
const after=surveyLights(world);
assert.equal(after.rows.length,7121);assert.equal(after.counts['avenue-puerto'],784);
assert.deepEqual(after.rows,world.rows.filter(row=>!lost.some(q=>guard(row,q))).map(q=>guard(q,moved)?head:q));
assert.equal(after.rows.filter(q=>q[0]===845799).length,1);
assert.deepEqual(after.counts,{...world.counts,'avenue-puerto':784});
assert.equal(surveyLights(after),after);
assert.equal(world.rows.length,7123);assert.equal(world.counts['avenue-puerto'],786);
for(const data of [{...world,version:3},{...world,rows:world.rows.slice(1)},{...world,counts:{}}])assert.equal(surveyLights(data),data);
const duplicate={...world,rows:world.rows.slice()};
duplicate.rows[0]=lost[0];
assert.equal(surveyLights(duplicate).rows.filter(r=>guard(r,lost[0])).length,2);
const scene=new T.Scene(),stats={},native={materials:{lightField(){}}};
const lights=await lightField({scene,stats,native});
assert.equal(stats.counts['avenue-puerto'],784);
assert.equal(scene.children.length,1);
lights.dispose();assert.equal(scene.children.length,0);
const cancelled=new AbortController();cancelled.abort();
await assert.rejects(lightField({scene,stats,native,signal:cancelled.signal}),{name:'AbortError'});
summary.night={initial:7123,final:7121,regionalBefore:786,regionalAfter:784,preservedAbscissa:845799,receiver:head};

for(const region of ['puerto','sagunto']){
  const plan=territory('streets/'+region+'.bin');
  const snapshot=JSON.stringify(plan);
  for(const [key,[,rows]] of Object.entries(plan.tiles)){
    const [i,j]=key.split('_').map(Number);
    const sub=(data=plan,inside)=>surveyFixtures(data,region,key,i,j,plain,inside);
    const active=sub();
    const removed=absent.filter(q=>q[0]===key&&region==='puerto');
    const plus=key==='21_-5'&&region==='sagunto'?2:key==='52_8'&&region==='puerto'?1:0;
    assert.equal(active.length,rows.length-removed.length+plus,key);
    for(const [,type,x,z] of removed){
      assert(!active.some(q=>q.kind===type&&d(q,x,z)<.001));
      assert.equal(rows.filter(([t,u,v])=>plan.items[t]===type&&Math.hypot(i*160+u/100-x,j*160+v/100-z)<.001).length,1);
    }
    for(const [t,u,v,a] of rows){
      const x=i*160+u/100,z=j*160+v/100;
      if(removed.some(([,type,ax,az])=>type===plan.items[t]&&Math.hypot(ax-x,az-z)<.001))continue;
      assert(active.some(q=>q.kind===plan.items[t]&&q.x===x&&q.z===z&&q.a===a*.001),key);
    }
    if(removed.length||plus){
      summary.plans.push({region,key,before:rows.length,after:active.length});
      assert.equal(sub(plan,()=>false).length,0);
      assert.equal(sub({...plan,schema:0}).length,rows.length);
      const copy=structuredClone(plan);
      copy.tiles[key][1].push(rows[0]);
      assert.equal(sub(copy).length,rows.length+1);
      if(region==='sagunto'){
        const filtered=sub(plan,(x,z)=>x<3440);
        assert.equal(filtered.filter(r=>r.heightM).length,1);
        const duplicate=structuredClone(plan);
        duplicate.tiles[key][1][0]=[17,7917,1844,286];
        assert(!sub(duplicate).some(q=>q.heightM));
        const source=sub({...plan,schema:0});
        for(const [x,z] of palms){
          assert(Math.min(...source.map(q=>d(q,x,z)))>1);
          assert(!local('6_-2').buildings.some(b=>insideRing(x,z,b.rings[0])));
        }
      }
    }
  }
  assert.equal(snapshot,JSON.stringify(plan));
}

const canopy=bytes('territory/canopy/crowns.bin'),clearance=bytes('territory/canopy/clearance.bin');
let v=0;
for(const [i,j,n] of territory('canopy/index.json').tiles)for(let k=0;k<n;k++,v++){
  if(!clearance[v])continue;
  const x=i*500+canopy.readUInt16LE(7*v)*.25,z=j*500+canopy.readUInt16LE(7*v+2)*.25;
  for(const [a,b] of palms)assert(Math.hypot(a-x,b-z)>clearance[v]*.1+3);
}

const row=draw(local('16_2',['cat-8538216YJ3983H_part3-0']),true).rows[0];
const pos=(g,i)=>{
  const m=new T.Matrix4();g.getMatrixAt(i,m);
  const [x,y,z]=m.elements.slice(12);
  return {x,y,z,m};
};
const positions=g=>g?Array.from({length:g.count},(_,i)=>pos(g,i)):[];
const max=(mesh,m)=>{
  const a=mesh.geometry.attributes.position,p=new T.Vector3();
  let top=-Infinity;
  for(let i=0;i<a.count;i++)top=Math.max(top,p.fromBufferAttribute(a,i).applyMatrix4(m).y);
  return top;
};

for(const atlas of [false,true])for(const compact of [false,true]){
  const frame=atlas?project:plain,utm=atlas?atlasToUtm:plain;
  const ground=(x,z)=>{const q=utm(x,z);return height(q.x,q.z);};
  const parent=new T.Group();
  const projection={mask:{value:null},axisX:{value:new T.Vector3()},axisZ:{value:new T.Vector3()}};
  const api=avenues({parent,projection,compact,heightAt:ground,atlas,projectUtm:frame,toUtm:utm});
  async function visit(x,z){
    const p=frame(x,z);
    for(let i=0;i<180;i++){
      api.update(p.x,p.z,35,0);
      if(api.stats.ready)break;
      await new Promise(f=>setTimeout(f,8));
    }
    assert(api.stats.ready);assert.equal(api.stats.errors,0);
    parent.updateMatrixWorld(true);
    return parent.children[0].children[1];
  }
  let f=await visit(...palms[0]);
  const crown=f.getObjectByName('Copas · palm'),body=f.getObjectByName('Arbolado · palm');
  for(const [x,z,h] of palms){
    const p=frame(x,z);
    const j=positions(crown).findIndex(q=>d(q,p.x,p.z)<.001);
    assert(j>=0);
    const q=pos(crown,j);
    assert.deepEqual(q.m.elements,pos(body,j).m.elements);
    const measured=max(crown,q.m)-q.y;assert(Math.abs(measured-h)<.00001);
    const ray=new T.Raycaster(new T.Vector3(q.x,q.y+10,q.z),new T.Vector3(0,-1,0));
    const hits=ray.intersectObject(parent.children[0].children[0],true);
    assert(hits.length&&hits[0].object.name.endsWith('paving'));
    const gap=q.y-hits[0].point.y;
    assert(Math.abs(gap)<.01,JSON.stringify({atlas,compact,x,gap}));
    assert.equal(api.covers(x,z),196);
    if(!atlas){
      assert(api.collides(x,z,.1,ground(x,z)));
      const free=Array.from({length:16},(_,i)=>Math.PI*i/8).filter(a=>!api.collides(x+Math.cos(a),z+Math.sin(a),.24,ground(x,z)));
      assert(free.length>=12);
    }
    summary.palms.push({atlas,compact,x,z,height:measured,gap});
  }
  f=await visit(8416.28,1386.40);
  const anchor=frame(8416.28,1386.4);
  const lamp=api.lamps.find(q=>Math.hypot(q.baseX-anchor.x,q.baseZ-anchor.z)<.001);
  assert(lamp);
  const receiver=receivers([head],atlas?classic:null)[0],distance=d(lamp,receiver.x,receiver.z);
  const drop=lamp.y-receiver.y;
  assert(distance<.01);assert(drop>.10&&drop<.2);
  const model=f.getObjectByName('Alumbrado · arm');
  const fix=positions(model).find(q=>d(q,anchor.x,anchor.z)<.001);
  const eave=row.eaves-max(model,fix.m);
  assert(eave>.03);
  summary.arm.push({atlas,compact,distance,drop,eave});
  for(const [,kind,x,z] of absent){
    f=await visit(x,z);
    const p=frame(x,z);
    const drawn=f.children.flatMap(m=>positions(m)).filter(q=>d(q,p.x,p.z)<.001);
    assert.equal(drawn.length,0,kind);
    if(kind==='light-arm')assert(!api.lamps.some(q=>Math.hypot(q.baseX-p.x,q.baseZ-p.z)<.01));
    if(!atlas)assert(!api.collides(p.x,p.z,.12,ground(p.x,p.z)));
    summary.recovered.push({atlas,compact,kind,x,z});
  }
  api.setNight(1);api.update(0,0,300,1);assert.equal(api.stats.tiles,0);assert.equal(api.lamps.length,0);
  api.dispose();assert(!parent.children.length);
}
report('pruebas-avenidas.json',summary);
console.log('Projected pavement contacts, clearances, daylight fixtures and night inventory passed');
