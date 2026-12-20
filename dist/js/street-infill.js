import * as T from 'three';
import {touchesFootprint} from './territory-collision.js';
import {assali,assaliHouses,rodanaRoof,approach} from './rodana.js';
import {streetHouse} from './street-house.js';
import {infill} from './street-infill-data.js';
import {galianoLots,buildGaliano,nogueraParts} from './puerto-galiano.js';
import {corintLot,buildCorintHouse} from './corint-seafront.js';

const names={puccini:'Giacomo Puccini',aljubet:'Carrer de l’Aljubet',almarda:'Almardà · Ponent',rodana:'Carrer la Rodana'};
const sites=[...galianoLots,corintLot,assali,...Object.entries(infill).map(([id,d])=>({...d,id,
  name:names[id],bearing:0,bounds:null}))];

function boundary(site){
  if(!site.bounds)return site.levels[0][0][0];
  const [a,k,r,f]=site.bounds;
  return [[a,k],[r,k],[r,f],[a,f]];
}
function perimeter(site){
  const c=Math.cos(site.bearing),s=Math.sin(site.bearing);
  return (site.path||boundary(site)).map(([u,v])=>[site.origin[0]+c*u-s*v,site.origin[1]+s*u+c*v]);
}

const plots=sites.map(site=>{
  const ring=perimeter(site);
  const reach=Math.max(...ring.map(([x,z])=>Math.hypot(x-site.origin[0],z-site.origin[1])))+.2;
  return {rings:[ring],site,reach};
});

export function occupiedLot(x,z,r){
  if(x>4200&&x<7930)return false;
  for(const {site,rings,reach} of plots){
    if(Math.abs(x-site.origin[0])>reach+r||Math.abs(z-site.origin[1])>reach+r)continue;
    if(touchesFootprint(x,z,r,rings))return true;
  }
  return false;
}
export {nogueraParts};

function lowHouse(options,site){
  const b=streetHouse(options,site);
  const {compact,face,wall,roof,section}=b;
  const row=site.id==='rodana';
  const coast=site.id==='almarda',end=site.levels.length-1;
  const tint=site.id==='rodana'?0xd7bca2:coast?0xe1d7bc:0xeee7d9;
  for(const [floor,parts] of site.levels.entries()){
    const bottom=floor*3.153,top=bottom+3.153;
    for(const [path,mask] of parts){
      roof(path,top,0xbeb3a4);
      for(let i=0;i<path.length;i++){
        const [x,z]=path[i],[u,v]=path[(i+1)%path.length];
        const e=wall((x+u)/2,(z+v)/2,x-u,z-v),base=floor?bottom:-1.55;
        face(tint,[u,base,v],[x,base,z],[x,top,z],[u,top,v]);
        if(e.L<.25)continue;
        e.bar(0,top-.074,.058,e.L+.14,.158,.17,0xe6e1d3);
        if(floor===end)e.bar(0,top+.184,-.065,e.L+.13,.395,.15,0xd1c9bb);
        if(!mask[i])continue;
        if(!floor)e.bar(0,.15,.035,e.L,.453,.11,0x9b9686);
        if(row&&!floor&&mask[i]===2){
          for(let j=0;j<4;j++){
            const mid=e.L*(j-1.5)/4;
            e.pane(mid-.92,1.17,.113,2.553,2.367,30);
            e.pane(mid+1.303,1.215,.127,1.224,2.46,23+(j%3));
            e.bar(mid,2.753,.207,5.45,.17,.731,0xe6d6c4);
            e.bar(mid+2.606,1.44,.116,.184,3.257,.283,0xceb398);
            approach(b,e,mid,3.471,5.044);
          }
          continue;
        }
        const n=Math.max(1,Math.floor(e.L/2.61));
        for(let j=0;j<n;j++){
          const a=((j+.5)/n-.5)*e.L,entry=mask[i]===2&&j===Math.floor(n/2);
          const w=Math.min(e.L/n-.49,entry?1.49:coast?1.74:1.324);
          if(w<.62)continue;
          if(entry){
            const reach=site.id==='puccini'?1.318:site.id==='aljubet'?5.432:8.51;
            approach(b,e,a,reach);
            if(site.id!=='puccini')for(const s of [-1,1]){
              const w=Math.min(e.L*.5-Math.abs(a)-1.12,3.15);
              if(w>.2)e.bar(a+s*(1.09+w*.5),.136,.953,w,.51,1.85,0x7d8b48);
            }
          }
          e.pane(a,bottom+(entry?1.217:1.673),.131,w,entry?2.459:1.543,entry?26:9+((i*3+j+floor*7)%8));
          e.bar(a,bottom+(entry?.025:.883),.155,w+.24,.099,.31,0xb6b0a2);
          if(!compact||entry)e.bar(a,bottom+2.55,entry?.39:.147,w+.382,.146,entry?.87:.314,0xe9e0ca);
          if(floor&&e.L>5.7&&j===0){
            e.bar(a,bottom+.033,.489,w+.714,.156,1.02,0xcac1b2);
            e.rail(a,bottom+.093,.931,w+.645,.995);
            for(const s of [-1,1])e.bar(a+s*(w+.7)/2,bottom+.531,.491,.074,.99,.973,0xdedacc);
          }
        }
      }
    }
    section('planta-'+floor);
  }
  return b.finish();
}

// Generate a replacement only after its complete footprint falls inside the
// crop. This also covers the overlap of the Puerto and Palancia views.
export function streetInfill(options){
  const {inside,projectUtm,heightAt}=options;
  const group=new T.Group(),reserved=[],replace=new Set();
  group.name='Entornos · edificación reciente';
  for(const {site,rings} of plots){
    const p=projectUtm(...site.origin);
    if(inside&&!inside(p.x,p.z))continue;
    const ring=rings[0].map(pt=>projectUtm(...pt));
    if(inside&&ring.some(q=>!inside(q.x,q.z)))continue;
    const values=ring.map(q=>heightAt(q.x,q.z));
    if(!values.every(Number.isFinite))continue;
    // Do not bury an entrance if the low resolution terrain slopes across
    // the site. Fit the attached walkways and boundary walls together.
    const level=Math.max(...values,heightAt(p.x,p.z))+.183;
    const cfg={...options,level};
    const node=site.levels?lowHouse(cfg,site):site===corintLot?buildCorintHouse(cfg,site):
      site===assali?assaliHouses(cfg):buildGaliano(cfg,site);
    if(site.id==='rodana'){
      const cap=rodanaRoof(cfg,site);
      node.add(...cap.children.slice());
    }
    node.userData.lot=site.id;
    group.add(node);reserved.push(ring);
    if(site.id==='primera')for(const id of nogueraParts)replace.add(id);
  }
  return {group,replace,reserved};
}
