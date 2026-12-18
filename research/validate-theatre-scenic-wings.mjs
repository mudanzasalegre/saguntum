import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';

import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
const root=resolve(process.argv[2]||'.');
const m=path=>pathToFileURL(resolve(root,path)).href;
const file=name=>readFileSync(resolve(root,'dist/assets',name));
const json=name=>JSON.parse(file(name));
const T=await import(m('dist/assets/vendor/three.core.js'));
registerHooks({resolve(s,c,next){return s==='three'
 ?{url:m('dist/assets/vendor/three.module.js'),shortCircuit:true}
 :next(s,c);}});
const canvasContext=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>canvasContext})};
const {project:simulator,terrainSampler}=await import(m('dist/js/territory-coordinates.js'));
const {createHeightSampler}=await import(m('dist/js/terrain.js'));
const {createTheatre}=await import(m('dist/js/theatre.js'));
const grid=(g,b)=>({...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)});
const readGrid=g=>grid(g,file('territory/'+g.heights));
const world=json('territory/world.json'),sagunto=json('territory/atlas-relief/index.json').find(g=>g.region==='sagunto');
const regional=grid(sagunto,gunzipSync(file('territory/'+sagunto.file)));
for(let y=0;y<regional.height;y++)for(let i=y*regional.width+1,end=(y+1)*regional.width;i<end;i++) regional.data[i]+=regional.data[i-1];
const simHeight=terrainSampler({base:readGrid(world.terrain),detail:readGrid(world.terrain.detail),regional:[regional]});
const atlasHeight=createHeightSampler(json('data/elevation.json'));
const atlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const data=json('data/cartography.json'),visitData=json('data/theatre-visit.json');
const base=resolve(process.argv[3]||'../saguntum-root-check');
const {writeFileSync}=await import('node:fs');
const {createTheatre:oldTheatre}=await import(pathToFileURL(resolve(base,'dist/js/theatre.js')).href);
const {createPreReformTheatre}=await import(m('dist/js/theatre-pre-reform-assembly.js'));
const {createPreReformTheatre:oldHistory}=await import(pathToFileURL(resolve(base,'dist/js/theatre-pre-reform-assembly.js')).href);
const {sampleHeritageBarriers,createHeritageCollision}=await import(m('dist/js/territory-collision-heritage.js'));
const {theatreEnvironsSourceData}=await import(m('dist/js/theatre-environs.js'));
const {STAGE_SIDE_STAIR:S}=await import(m('dist/js/theatre-stage-stair-cheeks.js'));
const {STAGE_WINGS}=await import(m('dist/js/theatre-scenic-wings.js'));
const rows=readFileSync(resolve(base,'docs/sagunto-miniatura/visita15-caja-lateral-retornos.csv'),'utf8').trim().split('\n').slice(1).map(l=>{
 const [flight,window,x,z,h]=l.split(',');return {flight:+flight,window,x:+x,z:+z,h:+h};
});
const ray=new T.Raycaster();
const all=m=>m.children.filter(o=>o.isMesh),wing=m=>all(m).filter(o=>o.userData.component==='basilicas');
const modelY=(m,parts,x,z,y=40)=>{
 ray.far=54;ray.set(m.localToWorld(new T.Vector3(x,y,z)),new T.Vector3(0,-1,0));
 const h=ray.intersectObjects(parts)[0];
 return h?m.worldToLocal(h.point).y:null;
};
function groundTriangle(q,terrain,x,z,step,dx,dz){
 const i=Math.floor((x-dx)/step),j=Math.floor((z-dz)/step),a=i*step+dx,b=j*step+dz;
 const u=(x-a)/step,v=(z-b)/step;
 const f=(xx,zz)=>terrain(q,xx,zz),p=f(a,b),r=f(a+step,b),s=f(a,b+step),t=f(a+step,b+step);
 return u+v<=1?p+(r-p)*u+(s-p)*v:t+(s-t)*(1-u)+(r-t)*(1-v);
}
function digest(model,filter=()=>true){
 const h=createHash('sha256');model.traverse(o=>{
  if(!o.isMesh||!filter(o))return; h.update(o.name);
  for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const i=o.geometry.index?.array;if(i)h.update(Buffer.from(i.buffer,i.byteOffset,i.byteLength));
 }); return h.digest('hex');
}
for(const [viewer,project,heightAt] of [['Atlas',atlas,atlasHeight],['Simulador',simulator,simHeight]]){
 const args={project,heightAt,data,visitData},q=createTheatre(args),old=oldTheatre(args);
 q.updateMatrixWorld(true);old.updateMatrixWorld(true);
 assert.equal(digest(q,o=>o.userData.component!=='basilicas'),digest(old,o=>o.userData.component!=='basilicas'),'non-wing surfaces moved');
 assert.equal(digest(createPreReformTheatre(args).sheet),digest(oldHistory(args).sheet),'history moved');
 assert.deepEqual(q.userData.visit.qa.openings,old.userData.visit.qa.openings);
 const stopStatus=h=>Object.values(h.userData.visit.focuses).map(({id,requiresSection,offset,closeOffset,coordinates})=>({id,requiresSection,offset,closeOffset,coordinates}));
 assert.deepEqual(stopStatus(q),stopStatus(old));
 assert.equal(q.userData.visit.stats.stops,16);
 for(const stop of visitData.stops)assert.equal(q.userData.visit.selectFocus(stop.id)?.id,stop.id);
 q.userData.visit.selectFocus(null);
 const exterior=rows.filter(r=>r.window.startsWith('cubierta ladera'));
 const screens=rows.filter(r=>r.window.startsWith('pantalla transversal')&&r.h>105);
 assert.equal(exterior.filter(r=>modelY(old,wing(old),r.x,r.z)>=19.9).length,205);
 assert.equal(exterior.filter(r=>modelY(q,wing(q),r.x,r.z)>=19.9).length,0);
 assert.equal(screens.filter(r=>modelY(old,wing(old),r.x,r.z)>=19.9).length,0);
 const registered=screens.filter(r=>modelY(q,wing(q),r.x,r.z)>=19.9).length;
 assert(registered>=29,`misses crown at ${30-registered} returns`);
 const terrain=(group,x,z)=>group.userData.surfaceHeight(x,z,heightAt(x,z));
 const collision=group=>createHeritageCollision({walkBarriers:[sampleHeritageBarriers(group,(x,z)=>terrain(group,x,z),mesh=>wing(group).includes(mesh))]});
 const aa=collision(old),bb=collision(q);
 const blockers=[];
 let pathSamples=0,treads=0,gradeN=0,topN=0,landingN=0,westTransitions=0,joinN=0,gridN=0,gridMissing=0,gridMinimumOffset=0;
 for(const {points,width} of [...theatreEnvironsSourceData.paths,...theatreEnvironsSourceData.adjacentRoads]){
  for(let i=1;i<points.length;i++){
   const [x0,z0]=points[i-1],[x1,z1]=points[i],L=Math.hypot(x1-x0,z1-z0),m0=-(z1-z0)/L,m1=(x1-x0)/L,n=Math.ceil(L/.35);
   for(let j=0;j<n;j++)for(const side of [-.5,0,.5]){
    const t=(j+.5)/n,x=x0+(x1-x0)*t+m0*width*side,z=z0+(z1-z0)*t+m1*width*side,p=q.localToWorld(new T.Vector3(x,0,z));
    const a=terrain(old,p.x,p.z),b=terrain(q,p.x,p.z);
    assert.equal(a,b);
    const safeA=aa.safeToWalk(p.x,p.z,.32,a),safeB=bb.safeToWalk(p.x,p.z,.32,b);
    if(safeA!==safeB)blockers.push({x,z,safeA,safeB});
    pathSamples++;
   }
  }
 }
 // The east-side taper used to reveal a false ditch alongside the screen.
 // The LiDAR contrast confirms a real drop to the west, so don't flatten it.
 for(let i=1;i<=13;i++)for(let j=1;j<=12;j++){
  const x=30.25+i*.39,z=-9.15+j*.38;
  const e=q.localToWorld(new T.Vector3(x,0,z)),w=q.localToWorld(new T.Vector3(-x,0,z));
  const eh=terrain(q,e.x,e.z),wh=terrain(q,w.x,w.z);
  assert(eh>=86.74&&eh<=87.21,`East apron artificial dip: ${viewer} ${x} ${z} ${eh}`);
  landingN++;
  if(z< -8.1){assert.equal(wh,terrain(old,w.x,w.z));westTransitions++;}
 }
 for(const s of [-1,1])for(let i=0;i<S.count;i++)for(const dz of[-.47,0,.47]){
  const y=S.firstY+i*S.rise+S.treadHeight/2,x=s*(S.firstX+i*S.run),z=S.z+dz;
  assert.ok(Math.abs((modelY(q,wing(q),x,z,y+.19)??100)-y)<1e-5,`lost stair ${s} ${i} ${dz}`);
  treads++;
 }
 for(const w of Object.values(STAGE_WINGS)){
  const [a,b,z0,z1]=w.screen;
  const [j0,j1,k0,k1]=w.join;
  for(let i=1;i<=7;i++)for(let j=1;j<=4;j++){
   const x=j0+(j1-j0)*i/8,z=k0+(k1-k0)*j/5;
   assert.ok(Math.abs((modelY(q,wing(q),x,z)??100)-20.20)<1e-4);
   joinN++;
  }
  for(let i=0;i<18;i++)for(const [z,direction] of [[z0,1],[z1,-1]]){
   const x=a+(b-a)*((i+.5)/18),p=q.localToWorld(new T.Vector3(x,0,z));
   const g=terrain(q,p.x,p.z)-q.position.y;
   ray.set(q.localToWorld(new T.Vector3(x,g+.13,z-direction*.4)),new T.Vector3(0,0,direction).transformDirection(q.matrixWorld));
   ray.far=.8;

   if(ray.intersectObjects(wing(q))[0])gradeN++;
   for(const [a,b] of [[0,0],[.8,1.3],[1.3,.8]]){
    const y=groundTriangle(q,terrain,p.x,p.z,viewer==='Atlas'?2.5:1.25,a,b)-q.position.y;
    gridMinimumOffset=Math.min(gridMinimumOffset,y-g);
    ray.set(q.localToWorld(new T.Vector3(x,y+.13,z-direction*.4)),new T.Vector3(0,0,direction).transformDirection(q.matrixWorld));
    if(ray.intersectObjects(wing(q))[0])gridN++;else{gridMissing++;console.error({missingGridContact:{x,z,a,b,y,g}});}
   }
  }
  for(const [a,b,y] of [[w.slotFront+.54,w.front-.68,w.frontFloor],[w.back+.68,w.slotBack-.54,w.rearFloor]]){
   const outer=w.outer-w.sign*1.1,inw=w.inner+w.sign*1.1;
   for(let i=1;i<=5;i++)for(let j=1;j<=6;j++){
    const x=inw+(outer-inw)*i/6,z=a+(b-a)*j/7;
    // The thin front frame and scene flank may cap the edges of floor cells.
    assert.ok(Math.abs((modelY(q,wing(q),x,z)??100)-y)<1e-4,`Top floor hidden ${viewer} ${x} ${z} ${y}`);
    topN++;
   }
  }
 }
 if(viewer==='Atlas'){
  const name='data/theatre-plan.json',rootFile=resolve(root,'dist/assets',name),fallback=json(name);
  const oldPlan=JSON.parse(readFileSync(resolve(base,'dist/assets',name),'utf8'));
  const isWing=c=>['basilicas','basilicas-pantalla'].includes(c.id);
  const next=q.userData.visit.plan.components.filter(isWing);
  if(process.argv.includes('--write-plan')){
   let first=true;
   const components=oldPlan.components.flatMap(c=>{if(!isWing(c))return[c];if(!first)return[];first=false;return next;});
   writeFileSync(rootFile,JSON.stringify({...oldPlan,components}));
  }else{
   assert.deepEqual(fallback.components.filter(isWing),next);
   assert.deepEqual(fallback.components.filter(c=>!isWing(c)),oldPlan.components.filter(c=>!isWing(c)));
  }
 }
 if(viewer==='Atlas'&&process.env.DRAW_WINGS){
  const draw=m=>all(m).map(o=>{
   const geo=o.geometry,c=o.material.color,a=geo.attributes.position.array,k=geo.attributes.color?.array;
   return{mesh:o.name,color:[c.r,c.g,c.b],triangles:Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'),colors:k?Buffer.from(k.buffer,k.byteOffset,k.byteLength).toString('base64'):null};
  });
  for(const [n,g]of[['antes',old],['despues',q]])writeFileSync(resolve(process.env.DRAW_WINGS,n+'.json'),JSON.stringify(draw(g)));
 }
 console.log(JSON.stringify({viewer,registered,exterior:exterior.length,screenGradeContacts:gradeN,gridN,gridMissing,gridMinimumOffset,landingN,westTransitions,joinN,topWindows:topN,treads,pathSamples,blockers,stopCount:q.userData.visit.stats.stops}));
 assert.equal(blockers.length,0);
 assert.equal(gradeN,72);assert.equal(gridMissing,0);
}
