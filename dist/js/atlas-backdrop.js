import * as T from 'three';
import {decodeAtlasPayload} from './atlas-runtime-json.js';
import {contextAerial} from './territory-adjoining.js';
import {aerialBatches} from './territory-building-aerial.js';
import {gridSampler,utmToAtlas} from './territory-coordinates.js';
import {atlasToUtm} from './sagunto-urban-extension.js';
import {fetchTerritoryHeightBytes} from './territory-height-transport.js';
import {createLandscapeWaterGeometry,createLandscapeWaterMask} from './landscape-environment.js';

// A backdrop for low views only. Reuse the Simulator's relief, ortho and
// distant buildings outside the exact rim of each model. Nothing here
// becomes a walkable surface or changes a visit's bounds or picking.
const path=new URL('../assets/territory/',import.meta.url);
const metres=(x,z)=>({x,z});
async function open(name){
 const r=await fetch(new URL(name,path));
 if(!r.ok)throw Error('Fondo del territorio '+r.status+' '+name);
 return r;
}
let pending;
async function load(){
 const world=await (await open('world.json')).json();
 const grid=world.terrain;
 const [bytes,horizons]=await Promise.all([
   fetchTerritoryHeightBytes(grid,async f=>(await open(f)).arrayBuffer()),
   open('coastal-horizons.bin').then(decodeAtlasPayload)
 ]);
 const grade=gridSampler(grid,new Int16Array(bytes));
 const sea=createLandscapeWaterMask({surfaces:world.water.map(s=>({...s,levelM:.08}))},metres);
 return {grade,isWater:sea.isWater,horizons,bounds:grid.bounds};
}
export function outerWater(contours){
 const ring=coords=>coords.map(([x,z])=>({x,z}));
 return createLandscapeWaterGeometry(contours.map(([outer,...holes])=>({outer:ring(outer),holes:holes.map(ring)})));
}

export function outerLand({terrain,source,compact}){
 const {bounds:[l,t,r,d],grade,isWater}=source,{shape:s,border}=terrain;
 const n=border.length;
 const radii=compact?[0,14,39,76,125,198,291,420,590,810,1100,1500,2020,2790,3810,5620]:
   [0,8,21,39,65,98,141,197,269,356,468,594,759,968,1239,1611,2110,2800,3660,4520,5790];
 const pos=[],uv=[],ix=[];
 let previous=[];
 for(const dist of radii){
   const current=[];
   // Start with every exact vertex of the rim. Thin the outer rings by
   // physical separation, bridging each skipped spoke to the next ring.
   const spacing=(compact?17:9)+dist*(compact?.086:.045);
   let last=null;
   for(let j=0;j<n;j++){
     const a=border[j],u=a.x-s.cx,v=a.z-s.cz,k=1+dist/Math.hypot(u,v);
     const x=s.cx+u*k,z=s.cz+v*k;
     if(dist&&last&&Math.hypot(x-last.x,z-last.z)<spacing)continue;
     last={x,z};
     const p=atlasToUtm(x,z);
     const h=dist===0?a.y:isWater(p.x,p.z)?-3.5:Math.max(.09,grade(p.x,p.z));
     current.push([j,pos.length/3]);
     pos.push(x,h,z);uv.push((p.x-l)/(r-l),1-(p.z-t)/(d-t));
   }
   if(previous.length){
     const n0=previous.length,n1=current.length;
     let i=0,j=0;
     while(i<n0||j<n1){
       const a=previous[i%n0][1],b=current[j%n1][1];
       if(i<n0&&(j===n1||(previous[i+1]?.[0]??n)<=(current[j+1]?.[0]??n))){
         ix.push(a,previous[++i%n0][1],b);
       }else{
         ix.push(a,current[++j%n1][1],b);
       }
     }
   }
   previous=current;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

// The parcels in the skyline and supplemental packages are disjoint.
// The entire local monument catalogue and its cadastral masks keep priority.
function crop(records,area,shape,project,occupied,compact){
 const result={};
 const unit=area==='adjoining'?.1:.5;
 for(const [key,all]of Object.entries(records)){
   const [sx,sz]=key.split('_').map(Number);
   const o=project(...utmToAtlas(sx*500,sz*500));
   const dx=Math.abs(o.x+250-shape.cx),dz=Math.abs(o.z+250-shape.cz);
   if(Math.hypot((dx+278)/shape.rx,(dz+278)/shape.rz)<.998||
     dx>shape.rx+2480||dz>shape.rz+2480)continue;
   const u=project(...utmToAtlas(sx*500+1,sz*500)),v=project(...utmToAtlas(sx*500,sz*500+1));
   const rows=[];
   for(const row of all){
     const [raw,h,,,rings]=row;
     if(h<(compact?53:28)||occupied.has(raw[0]===':'?raw.slice(1).replace(/^osm-/,'').replace(/-0$/,''):'cat-'+raw))continue;
     const x=rings[0][0]*unit,z=rings[0][1]*unit;
     const X=o.x+(u.x-o.x)*x+(v.x-o.x)*z-shape.cx,Z=o.z+(u.z-o.z)*x+(v.z-o.z)*z-shape.cz;
     const outer=Math.hypot(X/shape.rx,Z/shape.rz);
     if(outer<1.001)continue;
     const gap=Math.hypot(X,Z)*(1-1/outer);
     if(gap>(compact?1550:2110)||gap>780&&h<(compact?113:76))continue;
     let clear=true;
     for(let j=2;j<rings[0].length&&clear;j+=2){
       const x=rings[0][j]*unit,z=rings[0][j+1]*unit;
       const X=o.x+(u.x-o.x)*x+(v.x-o.x)*z-shape.cx,Z=o.z+(u.z-o.z)*x+(v.z-o.z)*z-shape.cz;
       clear=Math.hypot(X/shape.rx,Z/shape.rz)>=1.001;
     }
     if(clear)rows.push(row);
   }
   if(rows.length)result[key]=rows;
 }
 return result;
}
const blockMat=night=>{
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 material.onBeforeCompile=shader=>{
   shader.uniforms.uDusk=night;
   shader.vertexShader='varying vec3 vHouse;varying vec3 vWall;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\nvHouse=position;vWall=normal;');
   shader.fragmentShader='varying vec3 vHouse;varying vec3 vWall;uniform float uDusk;\n'+shader.fragmentShader.replace(
     '#include <color_fragment>',`#include <color_fragment>
     if(abs(vWall.y)<.2){
       vec2 q=vec2(dot(vHouse.xz,vec2(vWall.z,-vWall.x))*.30,vHouse.y*.312);
       vec2 p=abs(fract(q)-.5);
       vec2 width=clamp(fwidth(q)*.65,.018,.5);
       vec2 stripe=1.-smoothstep(vec2(.235,.238)-width,vec2(.235,.238)+width,p);
       float glass=stripe.x*stripe.y;
       float seed=fract(sin(dot(mod(floor(q),547.),vec2(12.81,31.72)))*6351.71);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.19,.236),glass*.84);
       totalEmissiveRadiance+=vec3(.93,.594,.291)*step(.769,seed)*glass*uDusk;
     }`);
 };
 material.customProgramCacheKey=()=> 'horizon-windows-1';
 return material;
};

export function distantBlocks({records,area,project,shape,source,occupied,compact,night}){
 const shell=crop(records,area,shape,project,occupied,compact);
 if(!Object.keys(shell).length)return [];
 const material=blockMat(night),meshes=[];
 for(const batch of aerialBatches(shell,source.grade,area==='adjoining'?.1:.5)){
   if(!batch.rows.length||!batch.index.length)continue;
   const g=new T.BufferGeometry(),points=batch.position,norm=batch.normal;
   const grid=new Map();
   for(let j=0;j<points.length;j+=3){
     const x=points[j],z=points[j+2],i=Math.floor(x/200),k=Math.floor(z/200),key=i*1000+k;
     if(!grid.has(key)){
       const a=project(...utmToAtlas(i*200,k*200));
       const e=project(...utmToAtlas(i*200+1,k*200)),s=project(...utmToAtlas(i*200,k*200+1));
       grid.set(key,[a.x,a.z,e.x-a.x,e.z-a.z,s.x-a.x,s.z-a.z]);
     }
     const [a,b,c,d,e,f]=grid.get(key);
     points[j]=a+(x-i*200)*c+(z-k*200)*e;points[j+2]=b+(x-i*200)*d+(z-k*200)*f;
     const nx=norm[j],nz=norm[j+2];
     norm[j]=Math.max(-127,Math.min(127,Math.round(c*nx+e*nz)));
     norm[j+2]=Math.max(-127,Math.min(127,Math.round(d*nx+f*nz)));
   }
   g.setAttribute('position',new T.BufferAttribute(points,3));
   g.setAttribute('normal',new T.BufferAttribute(norm,3,true));
   g.setAttribute('color',new T.BufferAttribute(batch.color,3,true));
   g.setIndex(new T.BufferAttribute(batch.index,1));
   const mesh=new T.Mesh(g,material);
   mesh.name='Perfil exterior · '+area;mesh.userData.partCount=batch.rows.length;
   meshes.push(mesh);
 }
 return meshes;
}

export function regionalBackdrop({region,project,terrain,city,environment,data,compact}){
 const sea=environment?.water??environment?.waters?.find(w=>w.isWater&&w.userData.surfaceIds?.some(k=>k.startsWith('puerto-mar')||k.startsWith('ocean')));
 const local=sea?.geometry,land=new T.Group(),blocks=new T.Group(),night={value:0};
 let wide=null,disposed=false,loading=false,show=false;
 const stats={ready:false,wide:false,parts:0,triangles:0,errors:[]};
 land.name='Continuidad del territorio';blocks.name='Perfil de las poblaciones próximas';
 land.visible=blocks.visible=false;
 terrain.group.add(land);city.buildings.add(blocks);
 const update=(range,mode)=>{
   if(disposed)return;
   night.value=mode==='night'?1:0;
   const want=range<575;
   if(!loading&&range<780){
     loading=true;
     pending??=load().catch(error=>{pending=null;throw error;});
     pending.then(assemble).catch(e=>{if(!disposed)stats.errors.push(String(e));});
   }
   if(!stats.ready||show===want)return;
   show=want;land.visible=blocks.visible=want;stats.wide=want;
   if(sea&&wide){sea.geometry=want?wide:local;environment.invalidate();}
 };
 async function assemble(source){
   if(disposed)return;
   const geometry=outerLand({terrain,source,compact});
   const material=new T.MeshLambertMaterial({side:T.DoubleSide,color:0xb8b397});
   const ground=new T.Mesh(geometry,material);
   ground.name='Relieve continuo · MDT25';
   land.add(ground);
   if(sea&&source.horizons[region])wide=outerWater(source.horizons[region]);
   stats.ready=true;stats.triangles=geometry.index.count/3;
   new T.TextureLoader().loadAsync(new URL('landscape/territory'+(compact?'-mobile':'')+'.jpg',path).href).then(photo=>{
     if(disposed){photo.dispose();return;}
     photo.colorSpace=T.SRGBColorSpace;photo.anisotropy=2;
     material.map=photo;material.color.set(0xfff9ec);material.needsUpdate=true;
     stats.ortho=true;
   }).catch(error=>{if(!disposed)stats.errors.push(String(error));});
   const areas={
     sagunto:['sagunto','municipio'],puerto:['puerto','municipio','adjoining'],
     coast:['puerto','municipio'],almarda:['adjoining','municipio','puerto'],
     palancia:['puerto','sagunto','adjoining','municipio'],marjal:['municipio']
   }[region]||[];
   // A regional source file covers its rectangular crop. Only parts with
   // every vertex on the local ellipse own architecture in the foreground.
   const occupied=new Set(),s=terrain.shape;
   for(const b of data.buildings){
     if(b.coordinates.every(ll=>{
       const p=project(...ll);
       return ((p.x-s.cx)/s.rx)**2+((p.z-s.cz)/s.rz)**2<1;
     }))occupied.add(b.id);
   }
   for(const area of ['skyline',...areas]){
     const records=area==='adjoining'?await contextAerial():await decodeAtlasPayload(await open('aerial-buildings/'+area+'.bin'));
     if(disposed)return;
     const far=distantBlocks({records,area,project,shape:terrain.shape,source,occupied,compact,night});
     for(const block of far){
       stats.parts+=block.userData.partCount;stats.triangles+=block.geometry.index.count/3;blocks.add(block);
     }
   }
 }
 const dispose=()=>{
   if(disposed)return;
   disposed=true;
   if(sea&&wide){sea.geometry=local;wide.dispose();}
 };
 return {update,dispose,stats};
}
