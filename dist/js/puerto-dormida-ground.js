import * as T from 'three';
import {createPavingTessellator} from './conforming-paving.js';
import {dormidaPlan} from './puerto-dormida-plan.js';
import {streetPlans} from './sector-streets-plan.js';

// Ground treatment: the ICV image fixes the general aisles and garden beds,
// not individual slabs, pavement colour, traffic paint or curb height.
const layers={
  paving:['#b5aea2',.208,3.2],asphalt:['#747575',.157,3.2],
  grass:['#73804b',.177,4],path:['#bcaa8f',.199,3.2],curbs:['#cec6b6',.245,0],paint:['#e1ddc8',.181,0]
};

export function dormidaPoint(u,v){
  const k=1/(.964**2+.267**2);
  return [8020+(.964*u-.267*v)*k,890+(.267*u+.964*v)*k];
}

export function pavingTexture(kind){
  const n=128,rgb=new Uint8Array(n*n*4);
  let seed=9421;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const k=(y*n+x)*4,noise=(seed>>>24)/255;
    let value;
    if(kind==='paving'){
      const i=x%16,j=y%16;
      const joint=i===0||j===0;
      value=(joint?185:(i===1||j===1)?238:218)+noise*14+((x>>4)*7+(y>>4)*13)%11;
    }else if(kind==='grass'){
      value=188+noise*57+10*Math.sin(x*.49)*Math.sin(y*.34);
    }else value=197+noise*50;
    rgb[k]=rgb[k+1]=rgb[k+2]=Math.min(255,value);rgb[k+3]=255;
  }
  const map=new T.DataTexture(rgb,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.anisotropy=4;map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
}

export function createDormidaGround({projectUtm,heightAt,inside=()=>true,compact=false}){
  const group=new T.Group();
  group.name='Ciudad Dormida · patios, aceras y calzada';
  const world=([u,v])=>projectUtm(...dormidaPoint(u,v));
  const corners=[[1,0],[1,56],[199,0],[199,56]].map(world);
  if(!corners.every(({x,z})=>inside(x,z)))return group;
  return surface(group,dormidaPlan,world,heightAt,compact?3:2,[0,0]);
}

export function createSectorStreets({projectUtm,heightAt,region,compact=false}){
  const group=new T.Group();
  group.name='Calles · continuidad del pavimento hasta las fachadas';
  const world=([x,z])=>projectUtm(x,z);
  for(const [id,plan] of Object.entries(streetPlans)){
    if(region&&region!==id)continue;
    const sub=new T.Group();
    sub.name=id;group.add(sub);
    surface(sub,plan,world,heightAt,compact?2.5:1.25,plan.paving[0][0][0]);
  }
  return group;
}

function surface(group,plan,world,heightAt,step,[u,v]){
  const source=world([u,v]),end=world([u+1,v]),vx=end.x-source.x,vz=end.z-source.z;
  const sample=createPavingTessellator(heightAt,{offset:0,step});
  const stats={triangles:0,polygons:0};
  for(const [kind,polygons] of Object.entries(plan)){
    const [tint,rise,period]=layers[kind],pos=[],uv=[];
    for(const [outer,...holes] of polygons){
      sample.triangulate(outer.map(world),holes.map(r=>r.map(world)),(...points)=>{
        for(const [x,y,z] of points){
          pos.push(x,y+rise,z);
          if(period)uv.push(((x-source.x)*vx+(z-source.z)*vz)/period,((z-source.z)*vx-(x-source.x)*vz)/period);
        }
      });
      stats.polygons++;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    if(period)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();g.computeBoundingSphere();
    const material=new T.MeshStandardMaterial({color:tint,roughness:.957,side:T.DoubleSide,
      map:period?pavingTexture(kind):null,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const mesh=new T.Mesh(g,material);mesh.receiveShadow=true;mesh.name=kind;
    stats.triangles+=pos.length/9;group.add(mesh);
  }
  group.userData=stats;
  return group;
}
