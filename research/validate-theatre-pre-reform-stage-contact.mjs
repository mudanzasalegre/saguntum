// Historic stage support: preserve the entire authored surface except the
// limited historical rear contact. Test Atlas 2.5-m and Simulador grids.
// With --baseline compare unchanged model, road/museum and ground meshes.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/assets/vendor/three.core.js';
import {project as simulator,terrainSampler} from '../dist/js/territory-coordinates.js';
registerHooks({resolve(s,c,next){return s==='three'
 ?{url:new URL('../dist/assets/vendor/three.module.js',import.meta.url).href,shortCircuit:true}
 :next(s,c);}});
const canvasContext=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>canvasContext})};
const {createHeightSampler}=await import('../dist/js/terrain.js');
const {createTheatre}=await import('../dist/js/theatre.js');
const {createPreReformTheatre}=await import('../dist/js/theatre-pre-reform-assembly.js');
const basename=process.argv.indexOf('--baseline');
const importBase=name=>import(pathToFileURL(resolve(process.argv[basename+1],`dist/js/${name}`)).href);
const old=basename<0?null:(await importBase('theatre.js')).createTheatre;
const oldHistoric=basename<0?null:(await importBase('theatre-pre-reform-assembly.js')).createPreReformTheatre;
const file=name=>readFileSync(new URL('../dist/assets/'+name,import.meta.url));
const json=name=>JSON.parse(file(name));
const grid=(g,b)=>({...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)});
const readGrid=g=>grid(g,file('territory/'+g.heights));
const world=json('territory/world.json'),sagunto=json('territory/atlas-relief/index.json').find(g=>g.region==='sagunto');
const regional=grid(sagunto,gunzipSync(file('territory/'+sagunto.file)));
for(let y=0;y<regional.height;y++)for(let i=y*regional.width+1,end=(y+1)*regional.width;i<end;i++) regional.data[i]+=regional.data[i-1];
const simHeight=terrainSampler({base:readGrid(world.terrain),detail:readGrid(world.terrain.detail),regional:[regional]});
const atlasHeight=createHeightSampler(json('data/elevation.json'));
const atlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const visitData=json('data/theatre-visit.json'),data=json('data/cartography.json');
const {PRE_REFORM_STAGE}=await import('../dist/js/theatre-pre-reform.js');
const {LEGACY_STAGE_CONTACT:F}=await import('../dist/js/theatre-pre-reform-stage-contact.js');
const {preReformAtlasGround}=await import('../dist/js/theatre-pre-reform-atlas-ground.js');
const {preReformTerritoryGround}=await import('../dist/js/theatre-pre-reform-sim-ground.js');
function digest(g,exclude=()=>false){
 const h=createHash('sha256');g.traverse(o=>{
  if(!o.isMesh||exclude(o))return;h.update(o.name);
  for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const i=o.geometry.index?.array;if(i)h.update(Buffer.from(i.buffer,i.byteOffset,i.byteLength));
  h.update(JSON.stringify([o.position.toArray(),o.rotation.toArray(),o.scale.toArray()]));
 });return h.digest('hex');
}
function atlasFixture(historic,heightAt,project,phase=[0,0]){
 const g=new T.BufferGeometry(),pts=[],vertices=[],c=historic.root.position,step=2.5,n=72,h=36*step;
 const nearX=Math.floor((c.x-h)/step)*step+phase[0],nearZ=Math.floor((c.z-h)/step)*step+phase[1];
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const x=nearX+i*step,z=nearZ+j*step;vertices.push(x,heightAt(x,z),z);
  if(i<n&&j<n){const a=j*(n+1)+i,k=a+n+1;pts.push(a,k,a+1,a+1,k,k+1);}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(pts);g.computeBoundingBox();g.computeBoundingSphere();
 const m=new T.Mesh(g);
 return preReformAtlasGround(m,historic,{sampleRaw:heightAt,project});
}
const target='legacy-stage-ground-contact';
const defineR=(x)=>T.MathUtils.lerp(PRE_REFORM_STAGE.outline[3][1],PRE_REFORM_STAGE.outline[2][1],(x-PRE_REFORM_STAGE.outline[3][0])/(PRE_REFORM_STAGE.outline[2][0]-PRE_REFORM_STAGE.outline[3][0]));
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const [viewer,project,heightAt,atlasMode] of [['Atlas',atlas,atlasHeight,true],['Simulador',simulator,simHeight,false]]){
 const args={project,heightAt}, m=createPreReformTheatre(args),old=oldHistoric?.(args);
 m.root.updateMatrixWorld(true);old?.root.updateMatrixWorld(true);
 const newParts=[],oldBack=[],baselineBack=[];
 m.sheet.traverse(g=>{
  if(g.isMesh&&g.userData.component===target)newParts.push(g);
  else if(g.isMesh&&g.name.includes('trasera del podio'))oldBack.push(g);
 });
 old?.sheet.traverse(g=>{if(g.isMesh&&g.name.includes('trasera del podio'))baselineBack.push(g);});
 assert.equal(newParts.length,1);assert.equal(oldBack.length,1);
 if(old){assert.equal(baselineBack.length,1);assert.equal(digest(m.sheet,o=>o.userData.component===target),digest(old.sheet));}
 let centralHeight,footSamples=0,gapBefore=0,gapAfter=0,maximumGap=0,depthPreserved=0;
 const build=(h,phase)=>atlasMode?atlasFixture(h,heightAt,project,phase):preReformTerritoryGround(h,heightAt,{map:phase?new T.Texture():null});
 for(const phase of atlasMode?[[0,0],[.8,1.3],[1.3,.8]]:[null,true]){
  const ground=build(m,phase),older=old&&build(old,phase),visible=atlasMode?ground.patch:ground.mesh;
  if(atlasMode){ground.setEnabled(true);older?.setEnabled(true);}
  if(older)assert.equal(digest(visible),digest(atlasMode?older.patch:older.mesh));
  for(let i=0;i<148;i++){
   const x=-18.46+i*.25,z=defineR(x)-.006,p=m.sheet.localToWorld(new T.Vector3(x,10,z));
   ray.set(p,down);ray.far=28;
   const hit=ray.intersectObject(visible)[0];assert(hit,`no terrain at ${x} ${z}`);
   const h=m.sheet.worldToLocal(hit.point.clone()).y;
   const priorGap=Math.max(0,F.oldFoot-h);maximumGap=Math.max(maximumGap,priorGap);
   if(priorGap>.035)gapBefore++;
   if(Math.abs(x)<.14)centralHeight=h;
   if(priorGap>.035){
    // A town-side eye just above reconstructed grade must meet the back
    // of the stage, without rays under the cap becoming an invented room.
    const dir=new T.Vector3(0,0,1).transformDirection(m.sheet.matrixWorld);
    for(const level of [h+.035,h+priorGap*.49,h+priorGap*.92]){
     const eye=m.sheet.localToWorld(new T.Vector3(x,level,z-.35));
     ray.set(eye,dir);ray.far=.46;
     const ok=ray.intersectObjects([...newParts,...oldBack])[0];
     if(!ok)gapAfter++;
     if(ok)assert(Math.abs(m.sheet.worldToLocal(ok.point).z-z)<.014);
     if(old){
      const o=ray.intersectObjects(baselineBack)[0];
      assert(!o || level>F.oldFoot-.005,`static back face unexpectedly covers the gap at ${x} ${level}`);
     }
    }
    footSamples++;
   }
   const side=m.sheet.localToWorld(new T.Vector3(x,5,z-.20));
   ray.set(side,down);ray.far=15;assert.equal(ray.intersectObjects(newParts).length,0);
   depthPreserved++;
  }
  ground.dispose();older?.dispose();
 }
 assert.equal(gapAfter,0,`residual visible gap in ${viewer}`);
 assert(footSamples>=150);
 const positions=newParts[0].geometry.attributes.position;
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
  assert(y>=F.minimumFoot-1e-5&&y<=F.upper+1e-5);
  assert(Math.abs(z-defineR(x)+.006)<1e-5);
 }
 if(viewer==='Atlas'&&process.env.DUMP_LEGACY_STAGE){
  assert(old);const dir=process.env.DUMP_LEGACY_STAGE;
  function geometry(hist){
   const inv=hist.sheet.matrixWorld.clone().invert(),items=[];
   hist.sheet.traverse(o=>{
    if(!o.isMesh)return;
    const c=Array.isArray(o.material)?o.material[0].color:o.material.color;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    const transform=inv.clone().multiply(o.matrixWorld);
    g.applyMatrix4(transform);
    const a=g.attributes.position.array,k=g.attributes.color?.array;
    items.push({mesh:o.name,color:[c.r,c.g,c.b],triangles:Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'),
      colors:k?Buffer.from(k.buffer,k.byteOffset,k.byteLength).toString('base64'):null});
    g.dispose();
   });
   const positions=[],point=(x,z)=>{
    const p=hist.sheet.localToWorld(new T.Vector3(x,0,z));
    return[x,hist.surfaceHeight(p.x,p.z)-hist.root.position.y,z];
   };
   for(let x=-46;x<43;x+=1.2)for(let z=-49;z<42;z+=1.2){
    const a=point(x,z),b=point(x,z+1.2),c=point(x+1.2,z+1.2),d=point(x+1.2,z);
    positions.push(...a,...b,...c,...a,...c,...d);
   }
   items.push({mesh:'Terreno de la vista histórica · muestreo local',color:[.20,.183,.126],
     triangles:Buffer.from(new Float32Array(positions).buffer).toString('base64'),colors:null});
   return items;
  }
  writeFileSync(resolve(dir,'antes.json'),JSON.stringify(geometry(old)));
  writeFileSync(resolve(dir,'despues.json'),JSON.stringify(geometry(m)));
 }
 console.log(JSON.stringify({viewer,profiles:atlasMode?3:2,centralHeight:+centralHeight.toFixed(3),
  maximumGap:+maximumGap.toFixed(3),footSamples,gapBefore,gapAfter,depthPreserved,triangles:positions.count/3,
  unchangedHistoricGeometry:digest(m.sheet,o=>o.userData.component===target)}));
}
