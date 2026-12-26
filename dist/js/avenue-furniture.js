import * as T from 'three';
import {fixturePool,vehicleContact} from './territory-props.js';
import {leafPrint} from './context-trees.js';
import {profiles,planting,lamps as luminaires} from './avenue-models.js';

import {corintRow,island} from './corint-boat.js';
import {borders} from './coastal-borders.js';
Object.assign(profiles,island,borders);
const vehicle=k=>k==='park'||k==='bay'||k==='estate';
const fencing=new Set(['lattice','bars','reedFence']);
const grasses=new Set(['strand','cane','sedge','bankGrass']);
const sand=['#c4c6a9','#dee1bd','#e7d0ac','#fbfbce','#ffffed'];

const palette=['#d9d9cf','#3a4b5c','#d7d0bc','#913d36','#626f76','#a6abae','#ece9df','#404345','#6c8688','#c0bdb4','#436488','#e1e2dd'];
const greens=['#faf2ce','#e2f2ca','#f5e6bf','#e3ebe1','#ffffff'];
const opening=new Set(['drain','cover','separator']);
const miniatures=new Set(['drain','cover','bollard','basket','pit','separator']);
const wrapped=(x,z)=>(((Math.round(x*100)*43169^Math.imul(Math.round(z*100),851201))>>>0)%17911);
const placement=new T.Object3D(),colour=new T.Color();
export function avenueFurniture({parent,heightAt,projectUtm,compact,atlas,gradeAt}){
  const objects=new T.Group(),pools=new Map(),solids=[],lamps=[];
  objects.name='Viario · arbolado, alumbrado y mobiliario';parent.add(objects);
  let canopy,night=0,contact;
  function pool(kind){
    if(pools.has(kind))return pools.get(kind);
    const [label,prototype]=profiles[kind==='estate'?'park':kind],tree=planting[kind];
    const capacity=island[kind]?10:vehicle(kind)?(compact?65:134):tree?(compact?68:128):kind.startsWith('light-')?96:138;
    const batch={};
    const leaves=geo=>{
      if(!canopy)canopy=new T.MeshStandardMaterial({map:leafPrint(),vertexColors:true,roughness:.957,alphaTest:.39,alphaToCoverage:true});
      const mesh=new T.InstancedMesh(geo,canopy,capacity);
      mesh.name='Copas · '+kind;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.receiveShadow=true;mesh.castShadow=!compact;objects.add(mesh);batch.crown=mesh;
    };
    batch.body=fixturePool(label,prototype?m=>prototype(m,leaves):null,capacity,kind==='estate');
    if(vehicle(kind)&&!contact){
      contact=vehicleContact(2*capacity);contact.count=0;
      contact.instanceMatrix.setUsage(T.DynamicDrawUsage);objects.add(contact);
    }
    batch.body.material.userData.night.value=night;
    if(miniatures.has(kind)||grasses.has(kind))batch.body.castShadow=false;
    objects.add(batch.body);
    pools.set(kind,batch);
    return batch;
  }
  function put(kind,x,y,z,yaw,scale,tint,tilt=0,sy=1,sz=1){
    const {body,crown}=pool(kind);
    if(body.count>=body.instanceMatrix.count)return false;
    placement.position.set(x,y,z);placement.rotation.set(tilt,yaw,0,'YXZ');
    placement.scale.set(scale,scale*sy,scale*sz);
    placement.updateMatrix();colour.set(tint);
    body.setMatrixAt(body.count,placement.matrix);body.setColorAt(body.count++,colour);
    if(vehicle(kind)&&contact.count<contact.instanceMatrix.count){
      placement.matrix.elements[13]+=.023;
      contact.setMatrixAt(contact.count++,placement.matrix);
    }
    if(crown){
      crown.setMatrixAt(crown.count,placement.matrix);
      crown.setColorAt(crown.count++,colour);
    }
    return true;
  }
  function clear(){
    for(const mesh of objects.children){mesh.count=0;mesh.visible=false;}
    solids.length=lamps.length=0;
  }
  function setNight(value){
    night=value;
    for(const batch of pools.values())batch.body.material.userData.night.value=value;
  }
  function rebuild(live,cx,cz,value,parking=true){
    clear();setNight(value);
    const list=[];
    for(const tile of live.values())for(const item of tile.items){
      const k=item.kind;
      if(!atlas&&(k==='park'||!parking&&k==='bay'))continue;
      const d=(item.x-cx)**2+(item.z-cz)**2;
      const limit=miniatures.has(k)?(compact?49:78):k==='park'||k==='bay'?(compact?90:137):compact?119:177;
      if(d<limit*limit)list.push({d,item});
    }
    if(live.has('62_-29')){
      for(const [kind,x,z,a] of corintRow){
        const p=projectUtm(x,z);
        list.push({d:0,item:{kind,x,z,a,px:p.x,pz:p.z}});
      }
    }
    list.sort((a,b)=>a.d-b.d);
    const grade=atlas?.166:.206;
    let count=0;
    for(const {item} of list){
      const {x,z,px,pz,kind,a}=item;
      if(!profiles[kind])continue;
      const q=projectUtm(x+Math.cos(a),z+Math.sin(a));
      const yaw=Math.atan2(pz-q.z,q.x-px),seed=wrapped(x,z),rand=(seed%279)/279;
      const street=gradeAt(x,z,px,pz)+grade;
      if(!Number.isFinite(street))continue;
      let y=gradeAt(x,z,px,pz,.097)+grade,scale=1,tint='#ffffff',az=yaw,tilt=0,sy=1,sz=1;
      if(kind==='light-arm'&&item.mountDrop===.76&&x===8416.28&&z===1386.4&&a===2.139)y-=item.mountDrop;
      if(island[kind]){
        y=street+.061;
        if(kind==='pollard'||kind==='fan'||kind==='dwarf'){
          scale=.847+.266*rand;tint=greens[seed%greens.length];
        }else if(kind==='mast-light'){
          lamps.push({key:'corint-central',baseX:px,baseZ:pz,x:px,z:pz,y:y+11.01,ground:street,type:'tower'});
        }
      }else if(borders[kind]){
        const wall=fencing.has(kind);
        y=kind==='roundBush'||kind==='phoenix'||kind==='myrtle'?street+.061:heightAt(px,pz)+(wall?.096:.016);
        if(!Number.isFinite(y))continue;
        if(!wall){
          tint=(grasses.has(kind)?sand:greens)[seed%greens.length];
          az+=kind==='cane'||kind==='bankGrass'?.3*rand:seed;scale=.83+.36*rand;sy=.76+(seed%37)*.0123;
          if(kind==='myrtle'){scale=1.56+.21*rand;sy=.853;}
          if(kind==='phoenix'){scale=.97+.104*rand;sy=1;}
          if(kind==='bankGrass'){y=street+.011;tint='#e2edca';}
        }else{
          tint=palette[[0,2,6,9,11][seed%5]];
          for(const t of [-.84,0,.84])if(!atlas)solids.push({x:px+t*Math.cos(yaw),y,z:pz-t*Math.sin(yaw),radius:.33,height:1.75});
        }
      }else if(kind==='islandTree'||kind==='parasolTree'){
        scale=kind==='parasolTree'?.94+rand*.13:.78+rand*.432;az+=seed;
        if(kind==='islandTree')y=street+.059;
        else put('pit',px,y,pz,yaw,1,'#ffffff');
      }else if(planting[kind]){
        tint=greens[seed%greens.length];scale=.87+.24*rand;
        sy=.91+(seed%37)*.0071;az+=seed;
        // Measure the actual crown mesh. Change only the vertical extent of
        // these two palms, keeping trunk and foliage on the same transform.
        if(kind==='palm'&&((x===3439.17&&z===-781.56&&item.heightM===14.93)||
           (x===3445.78&&z===-779.34&&item.heightM===16.61))){
          const crown=pool(kind).crown?.geometry;
          if(crown&&!crown.boundingBox)crown.computeBoundingBox();
          const top=crown?.boundingBox?.max.y;
          if(top>5&&top<12)sy=item.heightM/(scale*top);
        }
        put('pit',px,y,pz,yaw,1,'#ffffff');
      }else if(kind==='hedge'||kind==='low'){
        tint=greens[seed%greens.length];y=street+.053;sy=.85+.27*rand;
      }else if(kind==='rail'){
        for(const t of [-.86,0,.86])if(!atlas)solids.push({x:px+t*Math.cos(yaw),y,z:pz-t*Math.sin(yaw),radius:.33,height:1.13});
      }else if(kind.startsWith('bin'))y=street+.004;
      else if(opening.has(kind))y=street;
      else if(kind==='park'||kind==='bay'){
        az+=Math.PI/2;y=street+.006;tint=palette[seed%palette.length];
        const rise=gradeAt(x+Math.cos(a),z+Math.sin(a),q.x,q.z)-street+grade;
        tilt=-Math.atan(rise);sy=.975+.105*rand;sz=.93+(seed%19)*.0063;
      }
      const draw=vehicle(kind)?(seed%5===1||seed%5===3?'estate':'park'):kind;
      if(!put(draw,px,y,pz,az,scale,tint,tilt,sy,sz))continue;
      count++;
      if(kind.startsWith('light-')){
        const type=kind.slice(6),[reach,bulb]=luminaires[type];
        for(const s of type==='double'||type==='beachpair'?[1,-1]:[1]){
          lamps.push({key:'via'+x+'/'+z+'/'+s,baseX:px,baseZ:pz,x:px+s*reach*Math.cos(yaw),
            z:pz-s*reach*Math.sin(yaw),y:y+bulb-.057,ground:street,type});
        }
      }
      if(kind==='bay'&&!atlas){
        for(const t of [-1.23,0,1.23])
          solids.push({x:px+t*sz*Math.cos(yaw),y,z:pz-t*sz*Math.sin(yaw),radius:.826,height:1.43*sy});
      }
      const radius=profiles[kind][2];
      if(radius&&!atlas)solids.push({x:px,y,z:pz,radius:radius*scale,
        height:kind==='bench'?1:kind==='low'?.36:kind==='hedge'||kind==='bollard'||kind==='basket'?.94:4});
    }
    for(const m of objects.children){
      if(!m.count)continue;
      m.visible=true;m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
      m.computeBoundingSphere();
    }
    return count;
  }
  function collides(x,z,radius,feetY){
    if(!parent.visible)return false;
    for(const s of solids){
      if(s.y+s.height<feetY||s.y>feetY+1.7)continue;
      if((x-s.x)**2+(z-s.z)**2<(s.radius+radius)**2)return true;
    }
    return false;
  }
  function dispose(){
    clear();
    for(const m of objects.children){
      m.dispose();m.geometry.dispose();
      if(m.material!==canopy)m.material.dispose();
    }
    contact?.material.map.dispose();
    canopy?.map.dispose();canopy?.dispose();objects.removeFromParent();pools.clear();
  }
  return {lamps,clear,rebuild,setNight,dispose,collides};
}
