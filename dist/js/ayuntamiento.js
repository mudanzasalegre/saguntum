import * as T from 'three';
import {createAyuntamientoExterior} from './ayuntamiento-exterior.js';
import {createAyuntamientoInterior, createAyuntamientoZaguan} from './ayuntamiento-interior.js';
import {buildAyuntamientoEntorno} from './ayuntamiento-entorno.js';

export function createAyuntamiento({project,heightAt,guide}){
 const group=new T.Group();
 group.name='Ayuntamiento de Sagunto · palacio y entorno';
 const {group:exterior,frame}=createAyuntamientoExterior({project,heightAt});
 const chamber=createAyuntamientoInterior(),entrance=createAyuntamientoZaguan();
 const surroundings=buildAyuntamientoEntorno({project,heightAt,frame});
 chamber.group.position.copy(frame.point(0,frame.floorHeight,-5.0));
 chamber.group.rotation.y=frame.yaw-Math.PI/2;
 entrance.group.position.copy(frame.point(0,.18,-4));
 entrance.group.rotation.y=frame.yaw;
 group.add(exterior,chamber.group,entrance.group,surroundings);
 group.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(exterior),focuses={};
 const facade=(u,y,v)=>frame.point(u,y,v);
 function street(lon,lat,rise){
  const p=project(lon,lat);
  return new T.Vector3(p.x,heightAt(p.x,p.z)+rise,p.z);
 }
 function focus(id,eye,target,near,fov){
  focuses[id]={target,offset:eye.clone().sub(target).toArray(),closeOffset:near.clone().sub(target).toArray(),fitBounds:false,closeScale:false,fov};
 }
 focus('conjunto',facade(38,28,40),facade(1,5.8,-5),facade(28,16,24),48);
 focus('fachada',facade(11,5.5,17),facade(0,5.9,0),facade(5,3.8,11),58);
 focus('reloj',facade(4,13.2,15),facade(0,15.23,.18),facade(1.2,15,7),38);
 focus('autonomia',street(-.278268,39.680164,3.8),street(-.278389,39.680107,1.3),street(-.278322,39.680147,2.4),56);
 focus('glorieta',street(-.27828986,39.6802456,3.5),facade(13,5,-6),street(-.278345,39.680211,2.6),57);
 for(const room of [chamber,entrance]){
  for(const [id,pose] of Object.entries(room.viewpoints)){
   const world=p=>room.group.localToWorld(new T.Vector3(...p));
   const eye=world(pose.eye),target=world(pose.target);
   focus(id,eye,target,eye.clone().lerp(target,.12),pose.fov);
   Object.assign(focuses[id],{requiresSection:true,interiorView:true});
  }
 }
 const roles=new Map(guide.stops.map(stop=>[stop.id,stop.mobileInterior]));
 let selected=null,section=false;
 function visibility(){
  const room=roles.get(selected);
  exterior.visible=!section&&!room;
  chamber.group.visible=room==='salon'||(section&&!room);
  entrance.group.visible=room==='zaguan'||(section&&!room);
 }
 function selectFocus(id){selected=id;visibility();}
 function setSection(open){section=!!open;visibility();}
 const highlights=new Map();
 for(const object of [exterior,chamber.group,entrance.group,surroundings]){
  const hue=object===exterior?0xc99c67:object===surroundings?0x9cae98:0xac99a3;
  object.traverse(mesh=>{
   for(const material of [mesh.material].flat()){
    if(material?.color&&!highlights.has(material))highlights.set(material,{original:material.color.clone(),hue});
   }
  });
 }
 let reading=false;
 function setReadingMode(mode){
  const next=mode==='periods';if(next===reading)return;reading=next;
  for(const [material,{original,hue}] of highlights){
   material.color.copy(original);if(reading)material.color.lerp(new T.Color(hue),.42);
  }
 }
 visibility();
 const visit={focuses,bounds,selectFocus,setSection,setReadingMode};
 return {group,exterior,interior:chamber.group,zaguan:entrance.group,visit,focuses,selectFocus,setSection,setReadingMode};
}
