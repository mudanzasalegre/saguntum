// A 3.8 m periodic aggregate for the existing pavement material. Its brightness
// distribution and short-range correlation were checked against the CC0
// asphalt_04 sample documented in assets/materials/streets/credits.json.
// No street-level images, downloads, extra samplers or separate decal draws.
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from '../assets/vendor/three.core.js';

const cache=new Map();
const byte=v=>Math.min(255,Math.max(0,(v+.5)|0));
function surface(side){
  let state=216121;
  const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  const seed=()=>(next()+next()+next()+next()-2)*1.7320508;
  const count=side*side;
  const mix=new Float32Array(count);
  const rgba=new Uint8Array(count*4);
  // Random fields at mineral, binder and weathering scales. Lattice edges
  // wrap before interpolation, including the four corner texels.
  function band(span,gain){
    const w=span+1,row=new Float32Array(w*w),ix=new Uint16Array(side),t=new Float32Array(side);
    for(let y=0;y<span;y++){
      for(let x=0;x<span;x++)row[y*w+x]=gain*seed();
      row[y*w+span]=row[y*w];
    }
    row.set(row.subarray(0,w),span*w);
    for(let i=0;i<side;i++){const u=i*span/side;ix[i]=Math.floor(u);t[i]=u-ix[i];}
    for(let z=0,k=0;z<side;z++){
      const r=ix[z]*w,v=t[z];
      for(let x=0;x<side;x++,k++){
        const a=r+ix[x],b=a+w,u=t[x];
        const e=row[a]+(row[a+1]-row[a])*u;
        mix[k]+=e+(row[b]+(row[b+1]-row[b])*u-e)*v;
      }
    }
  }
  band(5,11.4);band(16,12.7);band(51,11.2);
  const jitter=new Float32Array(count);
  for(let i=0;i<count;i++)jitter[i]=seed();
  const wide=side>=320;
  for(let z=0,k=0;z<side;z++){
    const previous=z? -side:count-side;
    for(let x=0;x<side;x++,k++){
      const adjacent=x?k-1:k+side-1;
      const grain=jitter[k],around=jitter[adjacent]+jitter[k+previous]+jitter[adjacent+previous];
      const chip=next(),pore=chip<.022?-49:chip>.975?29:0;
      const mineral=wide?grain*18.6+around*6.6:grain*18.3+around*4.9;
      const shade=203+mix[k]+mineral+pore;
      const tint=1.6+2.6*grain+.13*mix[k]+(chip-.5)*8;
      rgba[4*k]=byte(shade+tint);
      rgba[4*k+1]=byte(shade+.14*tint);
      rgba[4*k+2]=byte(shade-.85*tint);
      rgba[4*k+3]=255;
    }
  }
  return rgba;
}
export function cityAsphalt(compact=false){
  const n=compact?256:384;
  if(!cache.has(n))cache.set(n,surface(n));
  const map=new DataTexture(cache.get(n),n,n);
  map.name='Calzada · árido y ligante';
  map.wrapS=map.wrapT=RepeatWrapping;
  map.generateMipmaps=true;map.anisotropy=4;map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
}
