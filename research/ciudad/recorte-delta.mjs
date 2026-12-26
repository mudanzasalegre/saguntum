// Compare the near 4 m terrain and the registered vegetation of the
// Palancia. No GL context. This exports geometry into the same local metres
// used by barrio.py, with the very same landscape factory as the Simulator.
import assert from 'node:assert/strict';
import {openSync,closeSync,writeSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {out,h,heightGrids} from './inventario.mjs';
import {app,js} from './comun.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {readDocument} from '../site-pack/read.mjs';
registerThreeTestLoader();
const [
 {createPalanciaLandscape},{registerFrame,atlasProject:project},
 {project:world,terrainSampler},{prepareLonja,deltaGrids},{preparePalancia},T
]=await Promise.all([
 js('landscape-palancia'),js('territory-heritage-catalog'),js('territory-coordinates'),
 js('ciudad-litoral'),js('ciudad-palancia'),import('three')
]);
const data=name=>readDocument(new URL('assets/data/'+name+'.json',app));
const source=data('landscape-palancia').sites[0],records={[source.id]:source};
const [lon,lat]=source.coordinate,frame=registerFrame({lon,lat,...world(lon,lat)},world);
const map=data('palancia-cartography'),assets=new URL('assets/territory/ciudad/',app);
globalThis.fetch=async input=>{
  assert.ok(String(input).startsWith(assets.href));
  return new Response(readFileSync(input));
};

export async function exportScene({name,title,cx,cz,radius,y0=0,views,compare=false,leafNormals=false,detail}){
  const tx=Math.floor(cx/512),tz=Math.floor(cz/512);
  const photo='assets/territory/surface-photo/'+tx+'_'+tz+'.webp';
  const folder=new URL('escenas/'+name+'/',out);mkdirSync(folder,{recursive:true});
  const file=openSync(new URL('ciudad.bin',folder),'w');
  const info={schema:1,name,title,cx,cz,y0,radius,photo,tx,tz,units:'metres',crs:'EPSG:25830',
    origin:[730000+cx,4395000-cz,y0],objects:[],terrain:[],streets:[],surveyedLandscape:true,
    views};
  let start=0;
  function store(array){
    const block=array instanceof Float32Array?array:new Float32Array(array);
    if(!block.every(Number.isFinite))throw Error('Datos no finitos');
    writeSync(file,new Uint8Array(block.buffer,block.byteOffset,block.byteLength));
    const result={start,count:block.length};start+=block.length;
    return result;
  }
  function terrain(label,sample){
    const step=4,rows=2*radius/step+1;
    const values=[];
    for(let j=0;j<rows;j++)for(let i=0;i<rows;i++){
      const x=cx-radius+i*step,z=cz-radius+j*step;
      values.push(sample(x,z)-y0);
    }
    info.terrain.push({label,rows,step,triangles:true,...store(values)});
  }
  const include=(x,z)=>Math.max(Math.abs(x-cx),Math.abs(z-cz))<radius-1;
  function instances(root,kind){
    const conversion=new T.Matrix4().set(frame.a,0,frame.b,frame.tx,0,1,0,0,frame.c,0,frame.d,frame.tz,0,0,0,1);
    root.updateMatrixWorld(true);
    const local=new T.Matrix4(),orientation=new T.Matrix4(),v=new T.Vector3(),c=new T.Color(),group=new T.Matrix4();
    root.traverseVisible(mesh=>{
      if(!mesh.isInstancedMesh||!mesh.count)return;
      const g=mesh.geometry,position=g.attributes.position,color=g.attributes.color;
      const foliage=mesh.material.map?.isDataTexture&&mesh.material.alphaTest>.3;
      const uvs=foliage&&g.attributes.uv;
      const source=foliage&&leafNormals&&g.attributes.normal,normals=[];
      const direction=new T.Vector3(),normalMatrix=new T.Matrix3();
      const both=g.index?.array||Array.from({length:position.count},(_,i)=>i);
      // Cycles shades either side of one leaf. The source repeats exactly
      // the same four vertices with opposite winding to reuse its normals.
      const triangles=foliage?both.filter((v,i)=>i%12<6):both;
      if(foliage&&!info.leaf){
        const {width,height,data}=mesh.material.map.image;
        info.leaf={width,height,alpha:mesh.material.alphaTest,leafNormals,...store(Float32Array.from(data,v=>v/255))};
      }
      const values=[];let count=0;
      group.multiplyMatrices(conversion,mesh.matrixWorld);
      for(let j=0;j<mesh.count;j++){
        mesh.getMatrixAt(j,local);orientation.multiplyMatrices(group,local);
        if(!include(orientation.elements[12],orientation.elements[14]))continue;
        count++;
        if(source)normalMatrix.getNormalMatrix(orientation);
        if(mesh.instanceColor){mesh.getColorAt(j,c);c.multiply(mesh.material.color);}
        else c.copy(mesh.material.color);
        for(const i of triangles){
          v.fromBufferAttribute(position,i).applyMatrix4(orientation);
          if(source){
            direction.fromBufferAttribute(source,i).applyNormalMatrix(normalMatrix);
            normals.push(direction.x,-direction.z,direction.y);
          }
          values.push(v.x-cx,cz-v.z,v.y-y0,c.r*(color?color.getX(i):1),c.g*(color?color.getY(i):1),
            c.b*(color?color.getZ(i):1),uvs?uvs.getX(i):0,uvs?uvs.getY(i):0,uvs?5:4);
        }
      }
      if(count)info.objects.push({name:mesh.name,kind,instances:count,...store(values),
        normals:normals.length?store(normals):undefined});
    });
  }
  function scene(label,sample){
    terrain(label,sample);
    const heightAt=(x,z)=>{const p=frame.world(x,z);return sample(p.x,p.z);};
    const site=createPalanciaLandscape({heightAt,project,records,data:map,networkBridges:true,deltaFrame:frame}).sites[source.id];
    if(label==='LiDAR')assert.ok(site.stats.deltaSurvey?.installed?.length);
    instances(site.vegetation,label);
    return site;
  }
  if(compare)scene('anterior',h);
  assert(await prepareLonja());assert(await preparePalancia());
  const adjusted=terrainSampler(deltaGrids(heightGrids));
  const site=scene('LiDAR',adjusted);
  if(detail)await detail({store,include,info,adjusted,cx,cz,y0,js,app,site,frame,instances});
  closeSync(file);
  info.bytes=start*4;
  writeFileSync(new URL('ciudad.json',folder),JSON.stringify(info));
  console.log(info.title,info.objects.map(o=>[o.kind,o.name,o.instances]),Math.round(info.bytes/1e6)+' MB');
}
