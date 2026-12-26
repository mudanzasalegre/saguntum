import * as T from 'three';
import {FAMILIES,contextFamily,eligibleMaterial,metricUV,fallbackPixels} from './heritage-context-policy.js';

// Same CC0 architecture scan cells already shipped for the territorial renderer.
// The fallback stays available without waiting for image downloads.
import {architectureImage} from './architecture-delivery.js';
let scans,neutral;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
async function loadBitmap(name){
  const compact=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;
  for(const small of [compact,!compact]){
    try{
      return await architectureImage(name,small,async url=>{
        const response=await fetch(url);
        if(!response.ok)throw Error(response.status);
        return createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
      });
    }catch(error){if(small!==compact)throw error;}
  }
}
function canvas(size){
  if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(size,size);
  const c=document.createElement('canvas');c.width=c.height=size;return c;
}
function scanLayer(name,convert){
  return (async()=>{
    const image=await loadBitmap(name);
    try{
      const size=256,c=canvas(size),ctx=c.getContext('2d',{willReadFrequently:true});
      if(!ctx||image.width/4!==image.height/2)throw Error('Invalid architecture scan grid');
      const n=image.width/4,g=Math.round(n*4/512);
      return Object.fromEntries(Object.entries(FAMILIES).map(([role,record])=>{
        ctx.clearRect(0,0,size,size);
        ctx.drawImage(image,(record.cell%4)*n+g,(1-Math.floor(record.cell/4))*n+g,n-2*g,n-2*g,0,0,size,size);
        return [role,convert(ctx.getImageData(0,0,size,size).data,record)];
      }));
    }finally{image.close();}
  })().catch(error=>{console.warn('Contexto arquitectónico · '+name+' · se conserva el acabado local',error);return null;});
}
function scanCells(){
  if(!scans)scans=[
    scanLayer('surfaces',(src,record)=>{
      const color=new Uint8Array(src.length);
      for(let i=0;i<src.length;i+=4){
        // Keep authored vertex-colour tint. A standard map cannot encode gain >1.
        for(let k=0;k<3;k++)color[i+k]=Math.round(255*srgb(clamp(1+(clamp(linear(src[i+k]/255)*2.32,.25,1.95)-1)*record.weight,.25,1)));
        color[i+3]=255;
      }
      return {map:color};
    }),
    scanLayer('microrelief',src=>{
      const normal=new Uint8Array(src.length),rough=new Uint8Array(src.length);
      for(let i=0;i<src.length;i+=4){
        let x=src[i]/127.5-1,y=src[i+1]/127.5-1,l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;
        normal.set([Math.round((x*.5+.5)*255),Math.round((y*.5+.5)*255),Math.round((Math.sqrt(Math.max(0,1-x*x-y*y))*.5+.5)*255),255],i);
        const r=Math.round((.88*.26+src[i+2]/255*.74)*255);rough.set([r,r,r,255],i);
      }
      return {normalMap:normal,roughnessMap:rough};
    })
  ];
  return scans;
}
function texture(data,size,srgb,name){
  const t=new T.DataTexture(data,size,size,T.RGBAFormat);
  t.name=name;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t;
}
function getPack(cache,role,owned){
  if(cache.has(role))return cache.get(role);
  // The neutral starting pixels are identical. These arrays are written
  // independently as the real scan cells arrive, so never alias them.
  const size=256,p=neutral??=fallbackPixels(size);
  const pack={map:texture(p.color.slice(),size,true,role+'-color'),normalMap:texture(p.relief.slice(),size,false,role+'-normal'),roughnessMap:texture(p.rough.slice(),size,false,role+'-rough')};
  cache.set(role,pack);owned?.push(...Object.values(pack));
  let disposed=false;for(const t of Object.values(pack))t.addEventListener('dispose',()=>{disposed=true;});
  for(const layer of scanCells())layer.then(cells=>{
    if(disposed||!cells?.[role])return;
    for(const [key,data] of Object.entries(cells[role])){
      const t=pack[key];t.image.data.set(data);t.needsUpdate=true;
    }
  });
  return pack;
}
export function applyContextFinish(mesh,cache,owned,clone=false,cloneGeometry=false,authoredRole=null){
  const role=Object.hasOwn(FAMILIES,authoredRole)?authoredRole:contextFamily(mesh.name,mesh.userData?.materialKind),m=mesh.material;
  if(!role||!m?.isMeshStandardMaterial||!eligibleMaterial(m)||!mesh.geometry?.attributes.position)return false;
  if(cloneGeometry)mesh.geometry=mesh.geometry.clone();
  const g=mesh.geometry,p=g.attributes.position;
  if(!g.attributes.normal)g.computeVertexNormals();
  if(!(mesh.userData.roofCourse&&g.attributes.uv)){
    const n=g.attributes.normal,uv=new Float32Array(p.count*2),repeat=FAMILIES[role].metres;
    for(let i=0;i<p.count;i++)uv.set(metricUV(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),repeat),2*i);
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
  }
  if(g.attributes.tangent)g.deleteAttribute('tangent');
  const material=clone?m.clone():m,pack=getPack(cache,role,owned);
  Object.assign(material,pack);material.needsUpdate=true;mesh.material=material;
  Object.assign(mesh.userData,{baseMap:pack.map,baseNormalMap:pack.normalMap,baseRoughnessMap:pack.roughnessMap,contextFinish:role});
  return true;
}
export function setContextFinishReading(mesh,periods){
  if(!mesh.userData?.contextFinish)return;
  const m=mesh.material,d=mesh.userData;
  for(const [key,base] of [['map','baseMap'],['normalMap','baseNormalMap'],['roughnessMap','baseRoughnessMap']]){
    const target=periods?null:d[base];if(m[key]!==target){m[key]=target;m.needsUpdate=true;}
  }
}
