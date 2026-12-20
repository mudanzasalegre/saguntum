import * as T from '../assets/vendor/three.core.js';
import {utmToAtlas} from './territory-coordinates.js';
import {pavingTexture} from './street-materials.js';
import {grove} from './planted-grove.js';

// Limits of the four sandy clearings, interpreted on the 2025 ICV orthophoto.
// ETRS89 UTM 30N in the shared grid (E−730000, 4395000−N). The flat viewing
// area at the panoramic table already has its own cadastral/mapped surface.
const clearings=[
  [[4627.6,5344.2],[[4608.6,5347.2],[4621,5335.2],[4626.5,5326],[4636.5,5331.2],[4645.7,5344.6],[4636.21,5351.2],[4622.15,5363.94]],0.93],
  [[5493.28,5094.8],[[5485.1,5093.38],[5491.39,5091.48],[5493.63,5092.2],[5496.48,5094.13],[5497.62,5098.42],[5498.14,5104.63],[5496.08,5104.11],[5494.5,5098.93],[5490.55,5095.65]],0.9],
  [[5377.16,4582.42],[[5370.63,4590.74],[5372.7,4586.57],[5374.37,4582.09],[5376.65,4579.4],[5382.8,4576.69],[5386.3,4575.99],[5380.5,4580.74],[5378,4583.85],[5374.02,4588.53]],0.88],
  [[5479.37,5925.47],[[5476.14,5924.47],[5478.42,5922.97],[5483.64,5927.11],[5480.83,5929.82],[5476.86,5928.88]],0.975],
];

function apronMesh(areas,heightAt){
  const pos=[],uv=[],colors=[],indices=[];
  function vertex(x,z,t,exposure){
    const border=t>1,y=heightAt(x,z)+(border?-.082:.049);
    const k=pos.length/3,shade=(.98+.041*Math.cos(x*1.17-z*.79)+.035*Math.sin(z*1.52+x*.41))*exposure;
    const value=shade*(border?.28:t>.95?.76:1);
    pos.push(x,y,z);uv.push(x*.413,z*.413);
    colors.push(.741*value,.657*value,.521*value);
    return k;
  }
  for(const {origin,p,exposure} of areas){
    const r=Math.max(...p.map(a=>Math.hypot(a.x-origin.x,a.z-origin.z)));
    const n=Math.ceil(r/1.26),ring=[];
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],length=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/1.31);
      for(let j=0;j<length;j++){
        const f=j/length;
        ring.push([a.x+(b.x-a.x)*f-origin.x,a.z+(b.z-a.z)*f-origin.z]);
      }
    }
    const start=vertex(origin.x,origin.z,0,exposure);
    let prev=null;
    for(let j=1;j<=n+1;j++){
      const row=ring.map(([dx,dz])=>{
        const t=j<=n?j/n:1+(.54+.2*Math.sin(dx*2.7+dz*1.68))/Math.max(.63,Math.hypot(dx,dz));
        return vertex(origin.x+dx*t,origin.z+dz*t,t,exposure);
      });
      for(let i=0;i<row.length;i++){
        const next=(i+1)%row.length;
        if(!prev)indices.push(start,row[next],row[i]);
        else indices.push(prev[i],prev[next],row[i],row[i],prev[next],row[next]);
      }
      prev=row;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const map=pavingTexture('gravel');
  const material=new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:.018,
    roughness:.963,side:T.DoubleSide});
  material.name='Arenas y zahorras compactadas';
  const mesh=new T.Mesh(geo,material);
  mesh.name='Marjal · claros junto a los observatorios';
  mesh.receiveShadow=true;
  return mesh;
}

// This OSM record describes an area. Treating its closed ring as another
// pedestrian road puts a raised strip and kerbs across the panoramic table.
export function panoramaClearing(road,project,heightAt){
  const p=road.coordinates.slice(0,-1).map(ll=>project(...ll));
  const origin={x:0,z:0};
  for(const a of p){origin.x+=a.x/p.length;origin.z+=a.z/p.length;}
  const mesh=apronMesh([{origin,p,exposure:.926}],heightAt);
  mesh.name='Marjal · explanada de la mesa panorámica';
  return mesh;
}

export function marshEdges({project,heightAt,currentGroup,vegetation,s,water,clear,inside,add,points,random}){
  const at=(x,z)=>project(...utmToAtlas(x,z));
  const areas=clearings.map(([q,r,exposure])=>({origin:at(...q),p:r.map(row=>at(...row)),exposure}));
  currentGroup.add(apronMesh(areas,heightAt));
  const pano=s.panorama.polygon.map(c=>project(...c));
  const bare=[...areas.map(a=>a.p),pano];
  const rnd=random(479179);
  function put(type,x,z,scale,high){
    if(!clear(x,z)||bare.some(ring=>inside(ring,x,z)))return;
    const rows=points[type],n=rows.length;
    add(type,x,z,scale);
    if(rows.length>n){
      const v=rows[n];
      v.h*=high;
      v.tint*=.78+.22*rnd();
    }
  }
  const towers=s.observatories.filter(o=>['era','estany','fotges','senillar'].includes(o.id)).map(o=>project(...o.coordinate));
  // Discontinuous stands follow the outside of mapped lagoon contours.
  // Never project these reeds onto open water. They grow in groups of
  // variable width, leaving stretches of bare edge.
  for(const {p} of water){
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],len=Math.hypot(b.x-a.x,b.z-a.z);
      if(!len)continue;
      const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
      for(let t=rnd();t<len;t+=1.38+2.03*rnd()){
        const u=a.x+dx*t,v=a.z+dz*t;
        if(towers.every(m=>Math.hypot(u-m.x,v-m.z)>89))continue;
        if(Math.sin(u*.146+v*.189)+.55*Math.cos(u*.524-v*.212)<-.54)continue;
        for(let j=0;j<3;j++){
          const across=.83+1.63*j+rnd()*1.08,along=rnd()*3-1.5;
          for(const d of [-across,across]){
            const x=u-dz*d+dx*along,z=v+dx*d+dz*along;
            if(inside(p,x,z))continue;
            const kind=j===2?'rush':rnd()<.7?'reed':'cattail';
            put(kind,x,z,j===2?.62:.87,j===2?.72:.69+.32*rnd());
          }
        }
      }
    }
  }
  // Patch centres follow the darker margins of the 2025 image at El
  // Senillar, Les Fotges, L'Era, L'Estany and the panoramic viewpoint.
  const beds=[
    [5506,5082,19,16,'reed'],[5481,5074,12,11,'cattail'],[5483,5088,11,7,'rush'],
    [5478,5101,11,11,'salt'],[5503,5096,7,9,'rush'],[5517,5111,15,7,'rush'],
    [5388,4571,10,7,'rush'],[5397,4557,16,11,'salt'],[5366,4580,9,10,'rush'],
    [5373,4597,11,7,'rush'],[5353,4601,14,9,'salt'],[5408,4541,16,9,'rush'],
    [4604,5359,13,16,'reed'],[4611,5379,10,9,'cattail'],[4643,5334,9,8,'rush'],
    [4619,5326,12,9,'rush'],[5468,5919,11,8,'reed'],[5480,5946,9,6,'rush'],
    [5439,5918,15,8,'reed'],[5450,5926,12,9,'cattail'],[5486,5918,8,11,'rush'],
    [5038,4781,13,7,'rush'],[5054,4765,14,6,'salt'],[5068,4783,8,11,'rush'],
    [5033,4807,13,8,'salt'],[5076,4797,14,6,'rush'],[5031,4792,8,5,'salt']
  ];
  for(const [x,z,rx,rz,type] of beds){
    const m=at(x,z);
    for(let j=0;j<rx*rz*.69;j++){
      const r=Math.sqrt(rnd()),a=2*Math.PI*rnd();
      const xx=m.x+rx*Math.cos(a)*r,zz=m.z+rz*Math.sin(a)*r;
      put(rnd()<.18?'rush':type,xx,zz,.52+.42*rnd(),(.28+.62*(1-r*r))*(type==='salt'?.64:1));
    }
  }
  // The aerial view shows several crowns on the NW and NE margins of the
  // viewing platform. Relative canopy sizes are interpreted from their shadows.
  const trees=grove(),assets={geometries:[],materials:[],textures:[]};
  let i=4327;
  for(const [u,v,h,r] of [
    [5020,4794,6.52,4.16],[5019,4805,6.88,4.3],[5030,4786,6.03,4.05],[5038,4775,6.17,4.06],
    [5047,4777,3.8,2.4],[5054,4760,4.64,3.53],[5060,4770,5.25,3.58],[5066,4777,5.07,3.84],
    [5072,4781,3.48,2.7],[5082,4764,4.88,3.19],[5369,4576,2.95,2.11],[5393,4551,3.12,2.04],
    [5400,4546,3.4,2.62],[5405,4544,2.95,2.32]]){
    const p=at(u,v);
    if(!clear(p.x,p.z))continue;
    trees.tree({i:i++,p,base:heightAt(p.x,p.z)-.038,h,r,kind:'broadleaf',density:23});
  }
  trees.attach(vegetation,assets,{},'Marjal · arbolado del mirador');
  return bare;
}
