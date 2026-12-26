import * as T from 'three';
import {cellSize,lightGrid,rowSize} from './night-grid.js';
import {nightLenses} from './night-lenses.js';
import {linkNightGL} from './night-webgl.js';
import {utmToAtlas} from './territory-coordinates.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';
import {surveyLights} from './survey-avenues.js';

export function receivers(rows,project){
 function point(x,y,z){
   if(!project)return [x/100,y/100,z/100];
   const p=project(...utmToAtlas(x/100,z/100));
   return [p.x,y/100,p.z];
 }
 const rad=Math.PI/180;
 return rows.map(([a,b,c,range,power,colour,angle,head,layer,u,v,w])=>{
   const [x,y,z]=point(a,b,c);
   let dx=0,dy=-1,dz=0;
   if(u!==undefined){
     const [xt,yt,zt]=point(u,v,w);
     const d=Math.hypot(xt-x,yt-y,zt-z);
     dx=(xt-x)/d;dy=(yt-y)/d;dz=(zt-z)/d;
   }
   return {x,y,z,range,power,colour,dx,dy,dz,edge:Math.cos(rad*angle),core:Math.cos(rad*angle*.55),head,layer};
 });
}
export async function lightField({renderer,scene,project,native,stats,signal}){
 const response=await fetch(new URL('../assets/territory/night.bin',import.meta.url),{signal});
 if(!response.ok)throw Error('Alumbrado HTTP '+response.status);
 const data=await decodeAtlasPayload(response);
 if(signal?.aborted)throw new DOMException('Vista cerrada','AbortError');
 const {rows,version,counts,places}=surveyLights(data);
 if(version!==2||!rows?.length)throw Error('Datos de alumbrado incompletos');
 const lights=receivers(rows,project),grid=lightGrid(lights);
 const blocks=new T.DataTexture(grid.data,rowSize,grid.rows,T.RGBAFormat,T.FloatType);
 blocks.name='Calles y monumentos · focos por celdas';
 blocks.magFilter=blocks.minFilter=T.NearestFilter;blocks.generateMipmaps=false;blocks.needsUpdate=true;
 const field={blocks:{value:blocks},frame:{value:new T.Vector4(...grid.frame)},amount:{value:0},layers:{value:new T.Vector4(1,1,1,1)},stats};
 Object.assign(stats,grid.stats,{counts,places,cellSize,receivers:0});
 let unlink;
 if(native){
   native.materials.lightField(field);
 }else unlink=linkNightGL(renderer,field);
 const heads=nightLenses(scene,field,lights,native?.materials.nativeLens);
 return {
   update(amount,clip,mask){
     field.amount.value=amount;
     field.layers.value.set(mask&1,(mask>>1)&1,(mask>>2)&1,(mask>>3)&1);
     heads.update(amount,clip,mask);
   },
   dispose(){unlink?.();heads.dispose();blocks.dispose();}
 };
}
