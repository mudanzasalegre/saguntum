import * as T from 'three';
import {createPavingTessellator} from './conforming-paving.js';
import {dormidaPlan} from './puerto-dormida-plan.js';
import {streetPlans} from './sector-streets-plan.js';
import {pavingTexture} from './street-materials.js';

// Ground treatment: the ICV image fixes the general aisles and garden beds,
// not individual slabs, pavement colour, traffic paint or curb height.
const layers={
  paving:['#b5aea2',.208,3.2],asphalt:['#747575',.157,3.2],
  limestone:['#bfb4a3',.208,3.2],grass:['#73804b',.177,4],path:['#bcaa8f',.199,3.2],
  curbs:['#cec6b6',.245,2],paint:['#e1ddc8',.181,1.8]
};

export function dormidaPoint(u,v){
  const k=1/(.964**2+.267**2);
  return [8020+(.964*u-.267*v)*k,890+(.267*u+.964*v)*k];
}

export {pavingTexture} from './street-materials.js';

// Orient joints with each actual street, independently of the cartographic
// origin and the triangle order. The courtyard coordinates already do this.
function course(plan,[x,z]){
  if(plan===dormidaPlan)return 0;
  if(plan===streetPlans.puerto)return x>9000?.46:.576;
  if(plan===streetPlans.coast)return -.876;
  if(plan===streetPlans.almarda)return z< -4400?-1.281:.29;
  if(x>3500)return .137;
  if(x>3000)return .052;
  return z< -745?.19:-.223;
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
  const stats={triangles:0,polygons:0,kerbFaces:0};
  for(const [kind,polygons] of Object.entries(plan)){
    const [tint,rise,period]=layers[kind],pos=[],uv=[],colors=[];
    const road=kind==='asphalt';
    for(const [outer,...holes] of polygons){
      const direction=course(plan,outer[0]);
      const cs=Math.cos(direction),sn=Math.sin(direction);
      const tx=vx*cs-vz*sn,tz=vz*cs+vx*sn;
      const outline=outer.map(world),voids=holes.map(r=>r.map(world));
      sample.triangulate(outline,voids,(...points)=>{
        for(const [x,y,z] of points){
          pos.push(x,y+rise,z);
          const a=(x-source.x)*tx+(z-source.z)*tz,b=(z-source.z)*tx-(x-source.x)*tz;
          uv.push(a/period,b/period);
          const stain=Math.sin(a*.43+b*.16)*Math.cos(b*.33-.24*a)+.63*Math.sin(b*.87+a*.037);
          const shade=.97+stain*(road?.079:.031);
          colors.push(shade,shade,shade);
        }
      });
      if(kind==='curbs'){
        for(const loop of [outline,...voids])for(const [i,p] of loop.entries()){
          sample.edge(p,loop[(i+1)%loop.length],(a,b)=>{
            const length=Math.hypot(a[0]-b[0],a[2]-b[2]);
            if(length<.0005)return;
            const face=(p,up,t)=>{
              pos.push(p[0],p[1]+(up?rise:.109),p[2]);
              const shade=up?.87:.42;
              colors.push(shade,shade,shade);uv.push(t/period,up?.069:0);
            };
            face(a,true,0);face(a,false,0);face(b,true,length);
            face(b,true,length);face(a,false,0);face(b,false,length);
            stats.kerbFaces++;
          });
        }
      }
      stats.polygons++;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const map=pavingTexture(kind);
    const material=new T.MeshStandardMaterial({color:tint,roughness:road?.9:.957,side:T.DoubleSide,
      vertexColors:true,map,bumpMap:map,bumpScale:road?.002:kind==='limestone'?.012:.006,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const mesh=new T.Mesh(g,material);mesh.receiveShadow=true;mesh.name=kind;
    stats.triangles+=pos.length/9;group.add(mesh);
  }
  group.userData=stats;
  return group;
}
