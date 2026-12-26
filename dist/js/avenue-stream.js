import * as T from 'three';
import {decodeAtlasPayload} from './atlas-runtime-json.js';
import {cityAsphalt} from './ciudad-calzada.js';
import {touchesStreetEdge} from './ciudad-cierres.js';
import {cityStreets} from './ciudad-calles.js';
import {pavingTexture} from './street-materials.js';
import {avenueFurniture} from './avenue-furniture.js';
import {surveyFixtures} from './survey-avenues.js';
import {shoulderDrop} from './avenue-surface.js';
import {pavingBoundary,joinedHeight} from './avenue-joins.js';

import {basinColliders,registerBasins,rippleMap,ditchMask} from './courtyard-water.js';
import {touchesFootprint} from './territory-collision.js';

const cache=new Map();
function read(region){
  if(!cache.has(region)){
    const request=fetch(new URL('../assets/territory/streets/'+region+'.bin',import.meta.url))
      .then(async r=>{
        if(!r.ok)throw Error('HTTP '+r.status);
        const plan=await decodeAtlasPayload(r);
        if(plan.schema!==1||plan.step!==160||!plan.tiles)throw Error('Formato de calles incompatible');
        return cityStreets(region,plan);
      });
    cache.set(region,request);
    request.catch(()=>{if(cache.get(region)===request)cache.delete(region);});
  }
  return cache.get(region);
}
const origin=(x,z)=>({x,z});
const area=(x,z)=>x<4980&&x>1720&&z<880&&z>-2390?'sagunto':
  x>8930&&x<11200&&z<-1140&&z>-6180?'almarda':
  x>5500&&x<10000&&z>-250&&z<2460?'puerto':null;

// One worker handles the visible tiles of this region in order of proximity.
// Geometry is never detached from the scene while the next cell is pending.
function builder(){
  let worker,disabled=false,current;
  const local=(data,done,reject)=>import('./avenue-surface.js').then(m=>done(m.drawAvenueTile(data))).catch(reject);
  function close(){
    worker?.terminate();worker=null;current=null;
  }
  return {
    run(data,done,reject){
      if(!disabled&&!worker)try{
        worker=new Worker(new URL('./avenue-worker.js',import.meta.url),{type:'module'});
        worker.onmessage=e=>{
          const cb=current;
          current=null;cb?.done(e.data);
        };
        worker.onerror=e=>{
          e.preventDefault();
          const job=current;disabled=true;close();
          if(job)local(job.data,job.done,job.reject);
        };
      }catch{disabled=true;}
      if(disabled)return local(data,done,reject);
      current={data,done,reject};worker.postMessage(data);
    },close
  };
}

export function avenues({parent,projection,compact=false,heightAt,projectUtm=origin,toUtm=origin,inside,atlas=false}){
  const root=new T.Group();
  root.name='Calles · aceras, calzadas y medianas';
  const geometry=new T.Group();
  parent.add(root);root.add(geometry);
  const furnishing=avenueFurniture({parent:root,heightAt,projectUtm,compact,atlas,gradeAt});
  const worker=builder(),live=new Map(),finishes=new Map(),failed=new Set();
  const res=compact?320:480,size=160,span=res*3;
  const blank=projection.mask.value;
  const image=new T.DataTexture(new Uint8Array(span*span),span,span,T.RedFormat);
  image.name='Cobertura del pavimento de proximidad';
  image.minFilter=image.magFilter=T.NearestFilter;image.needsUpdate=true;
  const stats={tiles:0,triangles:0,ready:false,sector:null,errors:0,placements:0,revision:0};
  let region,plan,ix,iz,currentJob,version=0,ended=false,dirty=false,queue=[],nextTile=null,night=0;
  let lastX=Infinity,lastZ=Infinity,retryAt=0;

  function material(kind){
    if(!finishes.has(kind)){
      const pool=kind==='pool',map=pool?rippleMap():kind==='asphalt'?cityAsphalt(compact):pavingTexture(kind);
      const m=new T.MeshStandardMaterial({roughness:pool?.192:kind==='asphalt'?.914:.954,side:T.DoubleSide,
        vertexColors:true,map,bumpMap:map,bumpScale:pool?.014:kind==='asphalt'?.0028:.009});
      m.name='Calle · '+kind;
      finishes.set(kind,m);
    }
    return finishes.get(kind);
  }

  function build(x,z,key){
    const steps=compact?50:64,grid=new Float32Array((steps+5)**2);
    const o=projectUtm(x,z),dx=projectUtm(x+size,z),dz=projectUtm(x,z+size);
    const xx=(dx.x-o.x)/size,xz=(dx.z-o.z)/size,zx=(dz.x-o.x)/size,zz=(dz.z-o.z)/size;
    const frame=[o.x,o.z,xx,xz,zx,zz];
    let valid=0;
    for(let b=-2;b<=steps+2;b++)for(let a=-2;a<=steps+2;a++){
      const u=size*a/steps,v=size*b/steps;
      const ex=o.x+xx*u+zx*v,ez=o.z+xz*u+zz*v;
      const y=heightAt(ex,ez);
      if(Number.isFinite(y)){
        grid[(b+2)*(steps+5)+a+2]=y;
        if(!inside||inside(ex,ez))valid++;
      }
    }
    if(!valid)return;
    const [cells,,water]=plan.tiles[key];
    const basins=registerBasins(water,x,z,projectUtm,heightAt,inside);
    const ties=pavingBoundary(plan.seams?.[key],size,frame,heightAt,region==='sagunto'?.102:.034);
    const banks=x<4172&&x+size>2741&&z<-811&&z+size>-1244?plan.river:null;
    const batter=x<9840&&x+size>9530&&z<550&&z+size>-88?plan.batter:null;
    return {size,basins,ties,banks,batter,grid,steps,frame,cells,cityFirst:plan.cityFirst?.[key],edges:plan.cityEdges?.[key],layers:plan.layers,resolution:res,atlas,base:atlas?.166:.206,origin:[x,z]};
  }

  function install({key,i,j,basins,ties},result){
    const group=new T.Group();
    group.name='Viario · '+key;
    let triangles=0;
    for(const [kind,b] of Object.entries(result.buffers)){
      if(!b.positions.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(b.positions,3));
      g.setAttribute('uv',new T.BufferAttribute(b.uv,2));
      g.setAttribute('color',new T.BufferAttribute(b.rgb,3,true));
      g.computeVertexNormals();g.computeBoundingSphere();
      const mesh=new T.Mesh(g,material(kind));
      mesh.name='Vía · '+kind;mesh.receiveShadow=true;group.add(mesh);
      triangles+=b.positions.length/9;
    }
    const items=surveyFixtures(plan,region,key,i,j,projectUtm,inside);
    const {grid,steps,visibility,mask}=result;
    const tile={i,j,edges:plan.cityEdges?.[key],grid,steps,ties,visibility,mask,group,triangles,items,water:basinColliders(basins,i*size,j*size)};
    live.set(key,tile);geometry.add(group);
    stats.triangles+=triangles;
  }

  function cover(){
    const left=(ix-1)*size,top=(iz-1)*size;
    const o=projectUtm(left,top),east=projectUtm(left+3*size,top),south=projectUtm(left,top+3*size);
    const a=east.x-o.x,b=south.x-o.x,c=east.z-o.z,d=south.z-o.z,k=1/(a*d-b*c);
    projection.axisX.value.set(d*k,-b*k,(b*o.z-d*o.x)*k);
    projection.axisZ.value.set(-c*k,a*k,(c*o.x-a*o.z)*k);
    const pixels=image.image.data;
    pixels.fill(0);
    for(const t of live.values()){
      const x=(t.i+1-ix)*res,z=(t.j+1-iz)*res;
      for(let j=0;j<res;j++)pixels.set(t.visibility.subarray(j*res,(j+1)*res),x+(z+j)*span);
    }
    image.needsUpdate=true;projection.mask.value=image;
    stats.tiles=live.size;stats.revision++;
  }
  function gradeAt(x,z,px,pz,rise=0){
    const i=Math.floor(x/size),j=Math.floor(z/size),tile=live.get(i+'_'+j);
    if(!tile)return heightAt(px,pz);
    const {grid,steps}=tile,w=steps+1;
    const u=(x/size-i)*steps,v=(z/size-j)*steps,a=Math.floor(u),b=Math.floor(v),p=b*w+a;
    const s=u-a,t=v-b,h=grid[p],k=grid[p+w+1];
    const y=t>=s?h+(k-grid[p+w])*s+(grid[p+w]-h)*t:h+(grid[p+1]-h)*s+(k-grid[p+1])*t;
    const base=atlas?.166:.206;
    return joinedHeight(tile.ties,size,x-i*size,z-j*size,y+base+rise)-base;
  }
  function covers(x,z){
    const i=Math.floor(x/size),j=Math.floor(z/size),tile=live.get(i+'_'+j);
    if(!tile||!root.visible||!parent.visible)return 0;
    const offset=Math.floor((z-j*size)*res/size)*res+Math.floor((x-i*size)*res/size);
    return tile.mask[offset]||0;
  }
  function walkTop(x,z){
    if(!plan||!root.visible||!parent.visible)return -Infinity;
    const p=toUtm(x,z);
    const river=region==='sagunto'&&plan.river&&p.x>=3517&&p.x<=4158&&p.z>=-1063&&p.z<=-816;
    const delta=region==='puerto'&&p.x>=9530&&p.x<=9837&&p.z>=-84&&p.z<=546;
    if(!river&&!delta)return -Infinity;
    const hit=covers(p.x,p.z);
    const slope=hit===86?shoulderDrop(plan.batter,p.x,p.z):0;
    return hit?gradeAt(p.x,p.z,x,z,(hit-100)*.001)+(atlas?.166:.206)-slope:-Infinity;
  }
  function lift(x,z){
    const hit=covers(x,z);
    const step=hit?gradeAt(x,z,x,z,(hit-100)*.001)-heightAt(x,z)+.006:0;
    return hit===86?Math.max(-.206,step-shoulderDrop(plan.batter,x,z)):step;
  }
  function collides(x,z,radius,feetY){
    if(furnishing.collides(x,z,radius,feetY))return true;
    if(!root.visible||!parent.visible)return false;
    if(covers(x,z)===ditchMask&&feetY<gradeAt(x,z,x,z)+1.4)return true;
    for(const t of live.values())if(touchesStreetEdge(t.edges,x,z,t.i,t.j,radius,feetY,gradeAt))return true;
    for(const tile of live.values())for(const h of tile.water){
      if(feetY>h.y+1.24||x<h.minX-radius||x>h.maxX+radius||z<h.minZ-radius||z>h.maxZ+radius)continue;
      if(touchesFootprint(x,z,radius,h.rings))return true;
    }
    return false;
  }
  function evict(key){
    const tile=live.get(key);
    if(!tile)return;
    for(const mesh of tile.group.children)mesh.geometry.dispose();
    tile.group.removeFromParent();stats.triangles-=tile.triangles;
    live.delete(key);
  }
  function suspend(){
    if(!region)return;
    version++;queue=[];retryAt=0;failed.clear();nextTile=currentJob=plan=region=ix=iz=null;
    worker.close();
    for(const key of live.keys())evict(key);
    projection.axisX.value.set(0,0,-1);projection.axisZ.value.set(0,0,-1);
    projection.mask.value=blank;
    root.visible=false;furnishing.clear();image.dispose();
    stats.tiles=0;stats.ready=false;stats.placements=0;stats.sector=null;stats.revision++;
  }
  function fail(e){
    stats.errors++;
    console.warn('Se conserva la calle de base',e);
  }
  let parked=true;
  function update(x,z,alt,n,parking=true){
    if(ended)return false;
    const p=alt<215?toUtm(x,z):null;
    const next=p&&area(p.x,p.z);
    const result=!!region&&region!==next;
    if(result)suspend();
    if(!next)return result;
    if(!region||(retryAt&&performance.now()>=retryAt)){
      retryAt=0;
      const epoch=++version;
      region=next;stats.sector=region;
      read(next).then(data=>{if(epoch===version)plan=data;}).catch(e=>{
        if(epoch!==version)return;
        retryAt=performance.now()+8000;
        fail(e);
      });
    }
    if(!plan)return result;
    root.visible=true;
    const i=Math.floor(p.x/size),j=Math.floor(p.z/size);
    if(i!==ix||j!==iz){
      ix=i;iz=j;dirty=true;queue=[];
      for(const [k,t] of live)if(Math.abs(t.i-ix)>1||Math.abs(t.j-iz)>1)evict(k);
      for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){
        const key=a+'_'+b;
        if(!plan.tiles[key]||failed.has(key)||live.has(key)||currentJob?.key===key)continue;
        const dx=(a+.5)*size-p.x,dz=(b+.5)*size-p.z;
        const distance=Math.hypot(dx,dz);
        queue.push({key,i:a,j:b,distance});
      }
      queue.sort((a,b)=>a.distance-b.distance);
    }
    if(nextTile){
      const {job,item}=nextTile;
      if(Math.abs(job.i-i)<2&&Math.abs(job.j-j)<2&&item){
        install(job,item);dirty=true;
      }
      nextTile=null;currentJob=null;
    }
    if(!currentJob&&queue.length){
      const job=currentJob=queue.shift(),epoch=version;
      const data=build(job.i*size,job.j*size,job.key);
      job.basins=data?.basins||[];
      job.ties=data?.ties;
      const complete=item=>{if(version===epoch)nextTile={job,item};};
      if(data)worker.run(data,complete,error=>{failed.add(job.key);fail(error);complete(null);});
      else complete(null);
    }
    stats.ready=!queue.length&&!currentJob;
    if(dirty)cover();
    if(n!==night)setNight(n);
    if(dirty||parked!==parking||Math.hypot(p.x-lastX,p.z-lastZ)>11){
      parked=parking;
      lastX=p.x;lastZ=p.z;
      stats.placements=furnishing.rebuild(live,p.x,p.z,night,parking);
      dirty=false;return true;
    }
    return result;
  }
  function setNight(value){night=value;furnishing.setNight(value);}
  return {update,stats,setNight,collides,lift,covers,walkTop,suspend,
    get lamps(){return furnishing.lamps;},
    dispose(){
      ended=true;suspend();worker.close();furnishing.dispose();
      image.dispose();root.removeFromParent();
      for(const m of finishes.values()){m.map?.dispose();m.dispose();}
    }
  };
}
