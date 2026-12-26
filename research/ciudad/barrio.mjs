// Public, local export of the city's geometric support for Blender / Cycles.
// Keep each cadastral part independently selectable. The two collections use
// exactly the same worker, terrain, street masks and colour data.
import assert from 'node:assert/strict';
import {openSync,closeSync,writeSync,mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {out,world,sectorData,h} from './inventario.mjs';
import {app,js,data,protect} from './comun.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
globalThis.matchMedia=()=>({matches:false});
globalThis.fetch=async input=>{
  const u=new URL(String(input),app);
  assert(u.href.startsWith(app.href),'Solo recursos ya incluidos en la distribución');
  try{return new Response(readFileSync(u));}catch(e){
    if(e.code!=='ENOENT')throw e;
    return new Response('',{status:404});
  }
};
const [{buildBuildingBatch},{nearFacades},{prepareCiudad},{prepareLonja,lonjaGrade,lonjaPockets},
  {tuft},T]=await Promise.all([js('territory-building-geometry'),js('territory-facades'),js('ciudad-cubiertas'),
                              js('ciudad-litoral'),js('coastal-dunes'),import('three')]);
const areas={
  laminacion:['Puerto de Sagunto · cubiertas industriales',7424,2304,251],
  muelles:['Sagunto · parque logístico',4864,768,246],
  casco:['Sagunto · poniente',3236,-756,135],
  arbones:["Puerto de Sagunto · Carrer Vent d'Arbonés",8556,171,139],
  azzati:['Puerto de Sagunto · Carrer del Periodista Azzati',7908,711,165],
  puerto:['Puerto de Sagunto · caserío',7960,1285,155],
  levante:['Puerto de Sagunto · frente oriental',8960,1280,169],
  lonja:['Canal de la Lonja · playa del Puerto',9293,1454,73],
  norte:['Sagunto · ribera',3856,-790,151]
};
const name=process.argv[2]||'puerto';
assert(areas[name],'Zonas disponibles '+Object.keys(areas));
const [title,cx,cz,radius]=areas[name];
const lonja=name==='lonja',y0=lonja?0:Math.floor(h(cx,cz));
const tx=Math.floor(cx/512),tz=Math.floor(cz/512);
const photo='assets/territory/surface-photo/'+tx+'_'+tz+'.webp';
assert(existsSync(new URL(photo,app)),photo);
const folder=new URL('escenas/'+name+'/',out);mkdirSync(folder,{recursive:true});
const file=openSync(new URL('ciudad.bin',folder),'w');
const info={schema:1,name,title,cx,cz,y0,radius,photo,tx,tz,units:'metres',crs:'EPSG:25830',
  origin:[730000+cx,4395000-cz,y0],objects:[],terrain:[],streets:[]};
let start=0;
function store(array){
  const block=array instanceof Float32Array?array:new Float32Array(array);
  if(!block.every(Number.isFinite))throw Error('Datos no finitos');
  writeSync(file,new Uint8Array(block.buffer,block.byteOffset,block.byteLength));
  const result={start,count:block.length};start+=block.length;
  return result;
}
const include=(x,z,margin=0)=>Math.max(Math.abs(x-cx),Math.abs(z-cz))<radius+margin;
function describe(name,kind,values,meta={}){
  if(!values.length)return;
  assert.equal(values.length%27,0,name);
  info.objects.push({name,kind,...meta,...store(values)});
}
function terrain(label,sample){
  const step=lonja?.5:1.5,rows=Math.ceil(2*radius/step)+1;
  const values=[];
  for(let j=0;j<rows;j++)for(let i=0;i<rows;i++){
    const x=cx-radius+i*step,z=cz-radius+j*step;
    values.push(sample(x,z)-y0);
  }
  info.terrain.push({label,rows,step,...store(values)});
}
function mix(a,b,t){return a.map((v,k)=>v+(b[k]-v)*t);}
function clip(poly,key,limit,sign){
  const result=[];
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[j],b=poly[i],da=sign*(a[key]-limit),db=sign*(b[key]-limit);
    if((da<0)!==(db<0))result.push(mix(a,b,da/(da-db)));
    if(db>=0)result.push(b);
  }
  return result;
}
function emit(values,poly,mat,uv){
  for(let j=1;j+1<poly.length;j++){
    const a=poly[0],b=poly[j],c=poly[j+1];
    const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2];
    const bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];
    if(Math.hypot(ax*by-ay*bx,ay*bz-az*by,az*bx-ax*bz)<1e-6)continue;
    for(const p of [a,b,c]){
      const [u,v]=uv?uv(p):[p[0]/512-tx,1-(p[2]/512-tz)];
      values.push(p[0]-cx,cz-p[2],p[1]-y0,p[3],p[4],p[5],u,v,mat);
    }
  }
}

function facade(values,poly,kind,seed){
  const U=poly.map(p=>p[6]),V=poly.map(p=>p[7]);
  const family=kind%6,style=seed%1024,yard=kind>=12&&kind<18;
  // Cut at real bay and storey boundaries before remapping the joinery
  // sheet. Keeping a single UV triangle would draw windows across floors.
  for(let i=Math.floor(Math.min(...U));i<Math.max(...U)-1e-6;i++){
    const line=clip(clip(poly,6,i,1),6,i+1,-1);
    if(line.length<3)continue;
    const min=Math.floor(Math.min(...V)),max=Math.max(...V)-1e-6;
    for(let j=min;j<max;j++){
      const section=clip(clip(line,7,j,1),7,j+1,-1);
      if(section.length<3)continue;
      if(j<0){emit(values,section,1);continue;}
      const col=(i+style)%4;
      const balcony=!yard&&(col===0||style%3===0&&col<2||j===1&&style%5===0&&(i+style)%2===0);
      let variant=j<1?(kind<6?2:kind>=18?1:yard?1:3):balcony?0:1;
      const tone=((i+style*3)*17+j*37+style%7*i*5)%97/97;
      if(tone>.64)variant+=4;
      emit(values,section,2,p=>[(family+.006+.988*(p[6]-i))/6,(variant+.006+.988*(p[7]-j))/8]);
    }
  }
}
function object(mesh,row,kind){
  const values=[];
  const point=i=>[mesh.position[3*i],mesh.position[3*i+1],mesh.position[3*i+2],
                  mesh.color[3*i],mesh.color[3*i+1],mesh.color[3*i+2],mesh.uv[2*i],mesh.uv[2*i+1]];
  for(let k=row.start;k<row.end;k+=3){
    const i=mesh.index[k],j=mesh.index[k+1],q=mesh.index[k+2];
    const triangle=[point(i),point(j),point(q)];
    const surface=mesh.archData[4*i],family=mesh.archData[4*i+1],seed=mesh.archData[4*i+2];
    if(family>=0&&family<24&&triangle.some(p=>p[7]>0)){
      facade(values,triangle,family,seed);
    }else if(family===-2&&surface>=4&&surface<=6)emit(values,triangle,0);
    else emit(values,triangle,1);
  }
  describe(row.id,kind,values,{roof:row.roof,eaves:row.eaves,floor:row.floor,cover:row.cover,
    method:data.warehouses?.[row.id]?'Perfil industrial':data.parts[row.id]?({5:'horizontal',7:'un faldón',8:'dos faldones'})[data.parts[row.id].length]:null});
}
function detail(root,kind){
  root.updateMatrixWorld(true);
  let emitted=0;
  const scale=new T.Matrix4(),v=new T.Vector3(),c=new T.Color(),local=new T.Matrix4();
  root.traverseVisible(mesh=>{
    if(!mesh.isInstancedMesh||!mesh.count)return;
    const g=mesh.geometry,position=g.attributes.position,color=g.attributes.color;
    const triangles=g.index?.array||Array.from({length:position.count},(_,i)=>i);
    const values=[];
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,local);scale.multiplyMatrices(mesh.matrixWorld,local);
      if(!include(scale.elements[12],scale.elements[14],-1))continue;
      if(mesh.instanceColor)mesh.getColorAt(j,c);else c.copy(mesh.material.color);
      for(const i of triangles){
        v.fromBufferAttribute(position,i).applyMatrix4(scale);
        values.push(v.x-cx,cz-v.z,v.y-y0,c.r*(color?color.getX(i):1),c.g*(color?color.getY(i):1),
          c.b*(color?color.getZ(i):1),0,0,kind==='vegetación'?4:3);
      }
    }
    describe(mesh.name||'Relieve '+(++emitted),kind,values,{instances:mesh.count});
  });
}
function roads(){
  for(let i=Math.floor((cx-radius)/1000);i<=Math.floor((cx+radius)/1000);i++)
  for(let j=Math.floor((cz-radius)/1000);j<=Math.floor((cz+radius)/1000);j++){
    const path=new URL('assets/network/'+i+'_'+j+'.json',app);
    if(!existsSync(path))continue;
    const doc=JSON.parse(readFileSync(path));
    for(const r of doc.roads){
      if(!r.name||!r.points.some(p=>include(...p)))continue;
      const points=r.points.map(([x,z])=>[x-cx,cz-z,h(x,z)-y0+.02]);
      info.streets.push({name:r.name,id:r.id,kind:r.kind,width:r.width,points});
    }
  }
}
async function vegetation(){
  const file=path=>readFileSync(new URL('assets/territory/canopy/'+path,app));
  const index=JSON.parse(file('index.json')),rows=file('crowns.bin'),radii=file('clearance.bin');
  assert.equal(rows.length,index.count*7);assert.equal(radii.length,index.count);
  info.trees=[];
  let k=0;
  for(const [tx,tz,count] of index.tiles)for(let i=0;i<count;i++,k++){
    const r=radii[k]*.1;
    if(!r||[43481,43484,54252].includes(k))continue;
    const x=tx*500+rows.readUInt16LE(k*7)*.25,z=tz*500+rows.readUInt16LE(k*7+2)*.25;
    if(!include(x,z,-r))continue;
    const height=k===43489?6:rows[k*7+4];
    if(!height)continue;
    const angle=((Math.round(x*4)*31+Math.round(z*4)*73)%360)*Math.PI/180;
    info.trees.push([k,x-cx,cz-z,h(x,z)-y0,r,height,angle]);
  }
  const {cityCanopy}=await js('ciudad-arbolado');
  const groups=await cityCanopy();
  assert(groups.length);
  for(const [id,{x,z,radius:r,height,angle}] of groups.entries()){
    if(!include(x,z,-r))continue;
    info.trees.push([1000000+id,x-cx,cz-z,h(x,z)-y0,r,height,angle]);
  }
}
async function pavements(region){
  const {base,cityStreets,tile}=await import('./malla-calles.mjs');
  const {pavingTexture}=await js('street-materials');
  const {cityAsphalt}=await js('ciudad-calzada');
  const plan=await cityStreets(region,base(region));
  const textures=info.textures=[];
  function slot(kind){
    if(!textures.some(t=>t.kind===kind)){
      const {width:side,data}=(kind==='asphalt'?cityAsphalt(false):pavingTexture(kind)).image;
      textures.push({kind,side,...store(Float32Array.from(data,x=>x/255))});
    }
    return 5+textures.findIndex(t=>t.kind===kind);
  }
  for(let i=Math.floor((cx-radius)/160);i<=Math.floor((cx+radius)/160);i++)
  for(let j=Math.floor((cz-radius)/160);j<=Math.floor((cz+radius)/160);j++){
    const key=i+'_'+j;
    if(!plan.tiles[key])continue;
    const {buffers}=tile(plan,key,{region});
    for(const [kind,batch] of Object.entries(buffers)){
      const values=[],mat=slot(kind);
      const {positions:p,uv,rgb}=batch;
      for(let k=0;k<p.length;k+=9){
        if(!include(p[k],p[k+2],4))continue;
        const xyz=[];
        for(let l=k;l<k+9;l+=3)xyz.push([p[l],p[l+1],p[l+2],rgb[l]/255,rgb[l+1]/255,rgb[l+2]/255,uv[l/3*2],uv[l/3*2+1]]);
        let tri=xyz;
        if(!xyz.every(a=>include(a[0],a[2])))tri=clip(clip(clip(clip(xyz,0,cx-radius,1),0,cx+radius,-1),2,cz-radius,1),2,cz+radius,-1);
        if(tri.length>=3)emit(values,tri,mat,p=>[p[6],p[7]]);
      }
      describe('Calle '+key+' · '+kind,'pavimento',values);
    }
  }
  const street=({arbones:[8582.74,108.65,-.393,.919],azzati:[7899.5,732.7,.355,-.935]})[name];
  if(street){
    const [x,z,dx,dz]=street;
    const point=(d,dip)=>[x+dx*d-cx,cz-z-dz*d,h(x+dx*d,z+dz*d)-y0+.206+dip];
    info.streetCamera=[point(0,1.63),point(26,2.4)];
    info.crossingCamera=[point(-13.5,1.63),point(8,1.8)];
  }
}

if(lonja){
  terrain('anterior',h);
  assert(await prepareLonja());
  terrain('LiDAR',lonjaGrade(h));
  const pockets=[];
  lonjaPockets(pockets,(x,z)=>({x,z}));
  let s=30147;const rnd=()=>{s=s*16807%2147483647;return s/2147483647;};
  const grass=tuft(0,rnd),layer=new T.InstancedMesh(grass,new T.MeshStandardMaterial(),pockets.length);
  const object=new T.Object3D();
  layer.name='Manchas bajas · clase 3';
  for(const [i,[p,y,r,height,yaw]] of pockets.entries()){
    object.position.set(p.x,y,p.z);object.rotation.y=yaw;object.scale.set(r,height,r);object.updateMatrix();
    layer.setMatrixAt(i,object.matrix);
  }
  detail(layer,'vegetación');
}else{
  terrain('base',h);roads();
  await vegetation();
  const batches=[];
  for(const sector of world.sectors){
    const [l,t,r,b]=sector.geometryBounds??sector.bounds;
    if(l>=cx+radius||r<=cx-radius||t>=cz+radius||b<=cz-radius)continue;
    const {fabric,buildings}=sectorData(sector.id);
    const list=[],rows=[];
    for(const [k,b] of buildings.entries()){
      if(!b.rings[0].some(o=>include(...o)))continue;
      if(b.id==='osm-180732338'||b.id==='osm-733198264'||/3556901YJ3935N/.test(b.id))continue;
      list.push(b);rows.push(fabric?.[k]);
    }
    for(let i=0;i<list.length;i+=160)batches.push([list.slice(i,i+160),rows.slice(i,i+160)]);
  }
  const changed=id=>data.parts[id]||data.foot.includes(id)||data.warehouses?.[id];
  for(const [a,b] of batches){
    const mesh=buildBuildingBatch(a,b,h,{fine:true});
    for(const row of mesh.rows)if(changed(row.id))object(mesh,row,'anterior');
  }
  assert(await prepareCiudad());
  const live=new Map();
  for(const [a,b] of batches){
    const mesh=buildBuildingBatch(a,b,h,{fine:true});
    live.set(String(live.size),{rows:mesh.rows});
    for(const row of mesh.rows)object(mesh,row,changed(row.id)?'LiDAR':'entorno');
  }
  const root=new T.Group();
  nearFacades(root)(cx,cz,42,2,live,()=>true,1);
  detail(root,'relieve');
  await pavements(cx>5500?'puerto':'sagunto');
}
closeSync(file);
info.bytes=start*4;
writeFileSync(new URL('ciudad.json',folder),JSON.stringify(info));
const tally={};
for(const item of info.objects)tally[item.kind]=(tally[item.kind]||0)+1;
console.log(info.title,tally,info.streets.length+' tramos',Math.round(info.bytes/1e6)+' MB');
