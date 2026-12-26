import * as T from 'three';
import {conqueridor,terol,quartell,classic,major} from './sagunto-crossing-survey-data.js';
import {conqueridorOwner} from './sagunto-conqueridor-owner.js';
import {crossingFrame,paintStrips} from './sagunto-crossing-paint.js';

const local=(x,z)=>({x,z});
const terolMark={
  object:{id:13656764191,kind:'crossing',x:3294.08,z:-828.19,heading:1.312,width:5.5},
  label:'Terol · Capità Pallarés',mode:8,way:terol.roads[0].id,
  // Local centre, near and far edge, width and relative opacity. Rounded
  // 2022 and 2024–25 readings of worn paint, with no change to walking grade.
  bands:[[-1.25,-.90,1.50,.45,.67],[-.15,-1.10,1.25,.40,.61],[.75,-1,1.20,.40,.16]]
};
const quartellMark={
  object:{id:13656764178,kind:'crossing',x:3302.94,z:-981.2,heading:3.0874,width:5.5},
  label:'Quartell · Doctor Palos',mode:9,way:'162952047:0',exclusive:true,counts:[8,6,10,8,6],
  // Preserve all five original OSM proxy footprints and the current yaw.
  bands:[-1.8,-.9,0,.9,1.8].map(x=>[x,-1.225,1.225,.45,1])
};

function equal(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
}
function sole(rows,expected){
  const found=rows.filter(q=>q.id===expected.id);
  return found.length===1&&equal(expected,found[0])?found[0]:null;
}
function withinTen(o,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],x=o.x-a[0],z=o.z-a[1];
  const t=Math.max(0,Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-t*dx,z-t*dz)<10;
}
function exactFronts(fronts,o,expected){
  if(!equal(fronts?.origin,[3000,-1000])||fronts?.bands?.length!==3)return false;
  const nearby=poly=>{
    const v=Array.isArray(poly[0])?poly.flat():poly;
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(let i=0;i<v.length;i+=2){
      const x=3000+v[i]*.1,z=-1000+v[i+1]*.1;
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(z,top);bottom=Math.max(z,bottom);
    }
    return right>=o.x-10&&left<=o.x+10&&bottom>=o.z-10&&top<=o.z+10;
  };
  return equal(fronts.bands.map(b=>b.filter(nearby)),expected);
}
function localSource(data,plan,fronts,spec){
  const o=sole(data.objects,spec.object);
  if(!o||!plan.roads.every(r=>sole(data.roads,r))||!exactFronts(fronts,o,plan.fronts))return null;
  if(spec===terolMark){
    const nearby=data.roads.filter(r=>r.points?.some((p,i,q)=>i>0&&withinTen(o,q[i-1],p)));
    if(nearby.length!==plan.roads.length)return null;
  }
  return o;
}

function markers(rows,spec,atlas,avenues){
  const group=new T.Group(),materials=new Map();
  group.name=spec.label+' · paso sobre el firme';
  group.userData={replaces:[spec.object.id],sourceWay:spec.way,bands:rows.length,classic:atlas};
  for(const [i,row] of rows.entries()){
    if(!materials.has(row.opacity)){
      const opaque=row.opacity===1;
      const mat=new T.MeshStandardMaterial({color:'#dcdcd2',roughness:.96,metalness:0,
        opacity:row.opacity,transparent:!opaque,depthWrite:opaque,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      if(atlas)avenues?.maskRoad(mat);
      materials.set(row.opacity,mat);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(row.positions,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,materials.get(row.opacity));
    mesh.name=spec.label+' · banda '+(i+1);
    mesh.castShadow=false;mesh.receiveShadow=true;
    mesh.userData={surfaceMode:spec.mode,s:row.s,lo:row.lo,hi:row.hi,sourceMissingArea:row.sourceMissingArea};
    group.add(mesh);
  }
  return {group,dispose(){for(const mat of materials.values())mat.dispose();materials.clear();}};
}

// The generic renderer still owns every non-target object. In a partially
// masked tile it also supplies the Terol fallback, with its normal masks.
export function createCrossingSurvey({data,sectorId,fronts,road,streets,heritage,avenues,parent,buildFallback}){
  if(sectorId!=='3_-1'||!Array.isArray(data?.roads)||!Array.isArray(data.objects)||!buildFallback)return null;
  const owns=new Set(),marks=[],reserves=[];
  function reserve(o,name,visible){
    const holder=new T.Group();holder.name=name+' · reserva';
    reserves.push({holder,refresh:buildFallback(holder,[o]),visible});
    holder.visible=false;parent.add(holder);owns.add(o);
  }
  const proxy=sole(data.objects,conqueridor.object);
  if(proxy&&conqueridor.roads.every(r=>sole(data.roads,r))){
    const supported=conqueridorOwner(streets,equal);
    if(supported)reserve(proxy,'Conqueridor',()=>!supported());
  }
  if(road)for(const [plan,spec] of [[terol,terolMark],[quartell,quartellMark]]){
    const object=localSource(data,plan,fronts,spec);
    if(!object)continue;
    const frame=crossingFrame(object,local),rows=paintStrips(road.geometry,frame,spec);
    if(!rows)continue;
    const rendered=markers(rows,spec,false);
    parent.add(rendered.group);
    owns.add(object);
    marks.push({...rendered,rows,object});
    if(spec===terolMark)reserve(object,spec.label,()=>!rendered.group.visible);
  }
  if(!owns.size)return null;
  const masked=([x,z])=>avenues?.covers?.(x,z)||heritage?.isReplaced?.('',x,z)||heritage?.ownsFurniture?.(x,z);
  let location,last;
  function refresh(x,z,budget,key){
    if(key!==undefined)location=[x,z,budget,key];
    const revision=[location?.[3],avenues?.stats?.revision,streets.visible,road?.visible];
    if(!last||revision.some((v,i)=>v!==last[i])||key===undefined){
      last=revision;
      for(const {object,group,rows} of marks){
        const covered=!streets.visible||!road.visible||!!avenues?.covers?.(object.x,object.z);
        if(object.id===terolMark.object.id)group.visible=!covered&&!rows.some(r=>r.samples.some(masked));
        else group.children.forEach((m,i)=>m.visible=!covered&&!rows[i].samples.some(masked));
      }
    }
    for(const r of reserves){
      r.holder.visible=r.visible();
      if(location&&r.holder.visible)r.refresh?.(...location);
    }
  }
  refresh();
  return {owns,refresh,dispose(){for(const m of marks)m.dispose();}};
}

export function classicCrossingPlan(data){
  if(data?.title||!Array.isArray(data?.roads))return null;
  const selected=classic.roads.map(road=>sole(data.roads,road));
  return selected.every(Boolean)?{roads:new Set(selected),runs:[]}:null;
}
export function classicCrossing(geometry,plan,projectUtm,inside,avenues){
  if(!plan?.runs.length)return null;
  const frame=crossingFrame(terolMark.object,projectUtm);
  if(!frame)return null;
  // A pre-existing submillimetre joint at the Classic node remains open.
  // Accept that small deficit only with the verified 17-face XY support.
  const spec={...terolMark,support:classic.support,deficits:[0,8.507493114258339e-7,.0002455403243697495]};
  const rows=paintStrips(geometry,frame,spec,plan.runs);
  if(!rows||!rows.every(r=>r.samples.every(([x,z])=>inside(x,z))))return null;
  return markers(rows,spec,true,avenues).group;
}

// Carrer Major has a continuous single-level surface. The two shorter ways
// may be absent only with the complete Plaça Major exclusion already applied.
const plaza=new Set(['1365045248','1365045249','1365045250','1365045251','1365045255',
  '163609168','22922647','441656289','733042234','733042235']);
export function majorLevelWays(data){
  if(data?.title||!Array.isArray(data?.roads))return null;
  const found=major.map(way=>data.roads.filter(r=>String(r.osmId||r.id)===way.id));
  const size=found[2].length||found[3].length?4:2;
  if(size===2&&data.roads.some(r=>plaza.has(String(r.osmId||r.id))))return null;
  for(let i=0;i<size;i++)if(found[i].length!==1||!equal(major[i],found[i][0]))return null;
  return new Set(found.flat());
}
