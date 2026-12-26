import * as T from 'three';
import {insideRing} from './territory-coordinates.js';
import {conqueridor3161206UpperHead} from './sagunto-sector21-conqueridor-3161206-roof.js';
import {localScore,viewBucket} from './territory-local-detail.js';
import {baysOn,balconyBay,edgeSeed,joineryTone,openingBounds} from './territory-building-style.js';
import {architectureScans} from './territory-building-material.js';
import {naMarcena13LowerDetail} from './sagunto-sector21-na-marcena13-lower.js';
import {registerUrbanMaterial} from './territory-urban-material-record.js';
import {realismUniforms} from './territory-realism.js';
import {locateStreet} from './frontage-street.js';
import {smallFittings} from './frontage-hardware.js';
import {balconyFittings,groundLevel,upperFittings,riverFront} from './frontage-details.js';
import {detailPalette,regionalFittings} from './territory-regional-detail.js';

function detailMaterial(){
  const mat=new T.MeshStandardMaterial({roughness:.78});
  mat.customProgramCacheKey=()=>'territorial-facade-detail-realism-45';
  mat.onBeforeCompile=shader=>{
    const scans=architectureScans();
    Object.assign(shader.uniforms,{uSamples:scans.uArchSurface,uPores:scans.uArchRelief,uLoaded:scans.uArchReady,uDetailWetness:realismUniforms.wetness});
    const vars='varying vec2 vPartMetres; varying float vFinish,vPartUp;\n';
    shader.vertexShader=vars+'attribute float facadeFinish;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 at=(instanceMatrix*vec4(position,1.)).xyz;
        vec3 dir=normalize(mat3(instanceMatrix)*normal);
        // Horizontal surfaces use the cadastral grid. Vertical trim follows its wall.
        vPartMetres=abs(dir.y)>.5?at.xz:vec2(dot(at.xz,vec2(dir.z,-dir.x)),at.y);
        vFinish=facadeFinish;vPartUp=clamp(dir.y,0.,1.);`);
    shader.fragmentShader=vars+'uniform sampler2D uSamples,uPores; uniform float uLoaded,uDetailWetness;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float scanRough=.78, metal=0.,partRelief=0.;vec2 partNormal=vec2(0.);
        if(uLoaded>.5){
          float slot=vFinish<.5?3.:vFinish<1.5?4.:2.;
          float metres=vFinish<.5?3.:vFinish<1.5?2.:2.7;
          vec2 tile=vPartMetres/metres,grid=vec2(4.,2.);
          vec2 stepUV=vec2(504./512.)/grid;
          vec2 uv=(vec2(mod(slot,4.),floor(slot/4.))+.0078125)/grid+fract(tile)*stepUV;
          vec2 dx=dFdx(tile)*stepUV,dy=dFdy(tile)*stepUV;
          vec3 albedo=textureGrad(uSamples,uv,dx,dy).rgb;
          vec3 pores=textureGrad(uPores,uv,dx,dy).rgb;
          float grain=clamp(dot(albedo,vec3(.2126,.7152,.0722))*2.6,.37,1.6);
          if(vFinish<1.5){
            diffuseColor.rgb*=mix(1.,grain,vFinish<.5?.27:.32);
            scanRough=mix(.88,pores.b,.6);
          }else if(vFinish<3.5){
            // Painted railings and exposed zinc respond differently to the sky.
            metal=vFinish<2.5?.14:.62;scanRough=mix(vFinish<2.5?.59:.40,pores.b,.26);
            diffuseColor.rgb*=mix(1.,grain,.15);
          }else{
            float slats=vPartMetres.y*32.;
            float resolved=1.-smoothstep(.08,.45,fwidth(slats));
            diffuseColor.rgb*=1.-resolved*(.04+.08*(.5+.5*cos(6.283185*slats)));
            scanRough=.94;
          }
          if(vFinish<3.5){
            float wet=clamp(uDetailWetness,0.,1.)*(.32+.68*vPartUp);
            diffuseColor.rgb*=1.-wet*(vFinish<1.5?.14:.04);
            scanRough=mix(scanRough,vFinish<1.5?.48:.26,wet*.65);
            partNormal=pores.rg*2.-1.;
            partRelief=(vFinish<1.5?.21:.065)*(1.-.38*wet);
          }
        }`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=scanRough;')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=metal;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(partRelief>.001){
          vec3 dp=dFdx(-vViewPosition),dq=dFdy(-vViewPosition);
          vec2 du=dFdx(vPartMetres),dv=dFdy(vPartMetres);
          vec3 tangent=cross(dq,normal)*du.x+cross(normal,dp)*dv.x;
          vec3 bitangent=cross(dq,normal)*du.y+cross(normal,dp)*dv.y;
          float inv=inversesqrt(max(1.e-8,max(dot(tangent,tangent),dot(bitangent,bitangent))));
          normal=normalize(normal+(tangent*partNormal.x+bitangent*partNormal.y)*inv*partRelief);
        }`);
  };
  return registerUrbanMaterial(mat,'facade-details');
}

// Cast real balcony shadows only near the viewer. The return to the flat joinery
// uses the same bay, floor and sill dimensions as the shader.
export function nearFacades(group,project,atlas=false){
  const compact=matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory||8)<=4;
  const max=compact?(atlas?6500:4500):11520,frame=new T.Object3D();
  const extra=compact?1130:2180,capacity=max+extra;
  const parts=new T.InstancedMesh(new T.BoxGeometry(),detailMaterial(),capacity);
  // A single unpadded byte is not a WebGPU vertex format. Keep the live buffer
  // shared with the tile updater on both backends.
  const finishes=new T.InstancedBufferAttribute(new Float32Array(capacity),1);
  finishes.setUsage(T.DynamicDrawUsage);parts.geometry.setAttribute('facadeFinish',finishes);
  parts.setColorAt(0,new T.Color(0xffffff));
  parts.instanceColor.setUsage(T.DynamicDrawUsage);
  parts.count=0;parts.visible=false;parts.frustumCulled=false;parts.receiveShadow=true;parts.castShadow=true;
  parts.name='Fachadas · relieve de proximidad';
  parts.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(parts);
  const lime=new T.Color('#cfc3ac'),concrete=new T.Color('#b9b8ac'),iron=new T.Color('#4a5550'),
    zinc=new T.Color('#707b79'),awning=new T.Color('#b9b394'),edge=new T.Color('#d8d1bd'),
    shutter=new T.Color('#526456'),louvre=new T.Color('#738170'),
    bamboo=new T.Color('#b18c5e'),blindIvory=new T.Color('#d4cdb8'),blindSlate=new T.Color('#8b9996'),
    buff=new T.Color('#d7b88c'),peach=new T.Color('#f0b18b'),blindHem=new T.Color('#72746a'),apron=new T.Color('#bc896e'),casalBlue=new T.Color('#526b99');
  let lastKey='',count=0,limit=max;
  const finishCode=new Map([[lime,0],[buff,0],[peach,0],[edge,0],[concrete,1],[apron,1],[casalBlue,0],[iron,2],[shutter,2],[louvre,2],
    [zinc,3],[blindHem,3],[awning,4],[bamboo,4],[blindIvory,4],[blindSlate,4]]);
  const palette=detailPalette(finishCode),hardware=smallFittings(group,compact);
  // The checked worker rows carry this mark only if their wall finish was
  // accepted. Tint the existing plinth box, without adding a second skin.
  const skirts=new Map([
    [5,['cat-8341126YJ3984A_part1-0','#55534e',7,10.4,[[3,2,0]]]],
    [42,['cat-8341921YJ3984A_part1-0','#a46855',7,16,[[3,3,0,2]]]],
    [46,['cat-8341916YJ3984A_part1-0','#969fa3',7,13,[[1,3,0,2]]]],
    [48,['cat-8341914YJ3984A_part1-0','#a58f73',7,14,[[8,2,0]]]],
    [67,['cat-8341903YJ3984A_part1-0','#beb4a4',8,15,[[4,3,0,2]]]],
    [68,['cat-8341904YJ3984A_part1-0','#c9b18f',8,15,[[13,1,0],[14,2,0]]]]
  ]);
  for(const entry of skirts.values()){
    entry[1]=new T.Color(entry[1]);finishCode.set(entry[1],0);
  }
  function surveyedPlinth(row,edge,bays,bay,kind,base,cap,width,u,y,v,w,h,d,c,tilt){
    if(atlas||row.classic||kind!=='f'||c!==palette.render||u!==0||y!==base+.19||v!==.032||
       w!==width||h!==.405||d!==.085||tilt!==undefined&&tilt!==0)return c;
    const data=skirts.get(row.surveySkirt);
    if(!data||row.id!==data[0]||base!==data[2]||cap!==data[3])return c;
    return data[4].some(([i,n,...at])=>i===edge&&bays===n&&at.includes(bay))?data[1]:c;
  }
  let tail=capacity;
  function piece(x,y,z,yaw,w,h,d,color,tilt=0){
    if(count>=limit)return;
    assign(count++,x,y,z,yaw,w,h,d,color,tilt);
  }
  function assign(index,x,y,z,yaw,w,h,d,color,tilt=0){
    frame.position.set(x,y,z);frame.rotation.set(0,yaw,0,'YXZ');frame.rotation.x=tilt;
    frame.scale.set(w,h,d);frame.updateMatrix();
    finishes.setX(index,finishCode.get(color));parts.setMatrixAt(index,frame.matrix);parts.setColorAt(index,color);
  }
  return function update(x,z,range,budget,live,visible,version,view=null,octubre60Fine=false,catorce59Fine=false,segorbe90Fine=false,arenal74Fine=false,segorbe96Fine=false,cendoya160Fine=false,gomez73Fine=false){
    const changed=parts.visible!==(range<200);
    hardware.root.visible=parts.visible=range<200;
    if(!parts.visible)return changed&&parts.count>0;
    const key=[Math.floor(x/9),Math.floor(z/9),budget,range<70,viewBucket(view),[...live.keys()].join('/'),version,octubre60Fine,catorce59Fine,segorbe90Fine,arenal74Fine,segorbe96Fine,cendoya160Fine,gomez73Fine].join('|');
    let cavallers20Extra=null;
    if(key===lastKey)return changed&&parts.count>0;
    const locate=locateStreet(x,z,project);
    hardware.reset();tail=capacity;
    lastKey=key;count=0;limit=Math.min(max,[2500,6500,11520][budget]);
    const centre=project?project(x,z):{x,z};
    const river=Math.abs(centre.x-3915)<338&&Math.abs(centre.z+940)<206;
    const reach=river?[48,98,148][budget]:[38,72,116][budget],yardReach=[55,128,165][budget],rows=[];
    const intersects=([l,t,k,b])=>k>=x-yardReach-8&&l<=x+yardReach+8&&b>=z-yardReach-8&&t<=z+yardReach+8;
    for(const v of live.values()){
      if(v.facadeBounds&&!intersects(v.facadeBounds))continue;
      for(const r of v.rows)if(intersects(r.bounds))rows.push(r);
    }
    const cells=new Map(),cell=16;
    for(const r of rows){const [l,t,k,b]=r.bounds;
      for(let iz=Math.floor(t/cell);iz<=Math.floor(b/cell);iz++)for(let ix=Math.floor(l/cell);ix<=Math.floor(k/cell);ix++){
        const key=ix+','+iz;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(r);
      }
    }
    function occupied(x,z){
      return (cells.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]).some(r=>{
        const [l,t,k,b]=r.bounds;
        return l<=x&&x<=k&&t<=z&&z<=b&&insideRing(x,z,r.rings[0])&&!r.rings.slice(1).some(h=>insideRing(x,z,h));
      });
    }
    const dist=r=>Math.hypot(Math.max(r.bounds[0]-x,0,x-r.bounds[2]),Math.max(r.bounds[1]-z,0,z-r.bounds[3]));
    rows.sort((a,b)=>localScore(a.bounds,x,z,view)-localScore(b.bounds,x,z,view)||dist(a)-dist(b));
    for(const r of rows){
      if(!visible(r)||count>=limit)continue;
      const loop=r.rings[0],sign=Math.sign(loop.reduce((s,a,i)=>{const b=loop[(i+1)%loop.length];return s+a[0]*b[1]-b[0]*a[1];},0));
      const radius=r.type==='shed'||r.type==='store'?yardReach:reach;
      if(dist(r)>radius)continue;
      const floors=Math.round((r.eaves-r.floor)/r.storey),historic=r.style===0||r.style===4;
      const stone=historic?lime:concrete;
      for(let i=0;i<loop.length&&count<limit;i++){
        if(!r.outerEdges[i])continue;
        const a=loop[i],b=loop[(i+1)%loop.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
        const tx=dx/length,tz=dz/length,nx=tz*sign,nz=-tx*sign,yaw=-Math.atan2(dz,dx),seed=edgeSeed(r.seed,i);
        const along=Math.min(length,Math.max(0,(x-a[0])*tx+(z-a[1])*tz));
        if(Math.hypot(a[0]+tx*along-x,a[1]+tz*along-z)>radius)continue;
        const bays=r.classic?r.edgeKinds[i].length:baysOn(length,r.spacing),bayWidth=length/bays;
        // Segorbe 86, public side only. The middle bay above the entrance is
        // the sole projecting balcony; window relief and stock cadastre stay.
        const segorbe86Balcony=!r.classic&&i===5&&bays===3&&
          r.id==='cat-8441822YJ3984A_part1-0'&&loop.length===7&&r.edgeKinds?.[i]==='fpf'&&
          a[0]===8334.6&&a[1]===1114.8&&b[0]===8341.5&&b[1]===1119.0;
        // Cavallers 20: one first-floor span over the two documented lower bays.
        // Keep the old ledge/projection template, and all joinery and upper bays.
        const cavallers20Balcony=!r.classic&&i===14&&bays===2&&r.style===0&&
          r.id==='cat-3359808YJ3935G_part4-0'&&loop.length===15&&r.edgeKinds?.[i]==='ff'&&
          a[0]===3260.1&&a[1]===-705.9&&b[0]===3266&&b[1]===-706.1;
        // Only the colour of the existing first-floor slab on na Marcena 3.
        const casal3Slab=!r.classic&&i===4&&bays===5&&r.style===0&&r.storey===4&&r.year===1900&&
          r.id==='cat-3359403YJ3935G_part1-0'&&loop.length===7&&r.edgeKinds?.[i]==='ffpff'&&r.noPortalFrame?.[i]===2&&
          a[0]===3198.8&&a[1]===-761.3&&b[0]===3193.3&&b[1]===-749.8;
        const at=(cx,cy,cz,u,v,w,h,d,color,tilt)=>piece(cx+tx*u+nx*v,cy,cz+tz*u+nz*v,yaw,w,h,d,color,tilt);
        for(let j=0;j<bays&&count<limit;j++){
          const px=a[0]+dx*(j+.5)/bays,pz=a[1]+dz*(j+.5)/bays;
          const distance=Math.hypot(px-x,pz-z);
          const kind=r.edgeKinds?.[i]?.[j];
          if((kind&&kind!=='f'&&kind!=='p'&&kind!=='c')||distance>radius||occupied(px+nx*.75,pz+nz*.75))continue;
          const width=bayWidth*(historic?.48:.62);
          // Modular eaves can stop exactly at shared cadastral parts and courtyard walls.
          // The roof skin supplies the physical rim; a band at a nominal eave
          // would cut across sloping roofs and party-wall steps.
          const topAtBay=Math.min(r.outerHeights?Math.min(r.outerHeights[i],r.outerHeights[(i+1)%loop.length]):r.eaves,
            r.facadeVisualCeiling??Infinity);
          const localGround=r.outerGround?T.MathUtils.lerp(r.outerGround[i],r.outerGround[(i+1)%loop.length],(j+.5)/bays):r.floor;
          const flatEave=!r.outerHeights||Math.abs(r.outerHeights[i]-r.outerHeights[(i+1)%loop.length])<.18;
          // Street rows feed Near. Keep the old frame until the replacement Fine
          // row is actually published, and restore it as the Street mesh returns.
          const octoberShop=octubre60Fine&&!r.classic&&i===3&&j===1&&bays===3&&
            r.id==='cat-8339814YJ3983G_part1-0'&&loop.length===5&&r.edgeKinds?.[i]==='fpf'&&
            a[0]===8203.9&&a[1]===1284.8&&b[0]===8211.4&&b[1]===1289.7;
          const catorce59Door=catorce59Fine&&!r.classic&&i===3&&j===1&&bays===2&&
            r.id==='cat-8541306YJ3984B_part2-0'&&loop.length===8&&r.edgeKinds?.[i]==='fp'&&
            a[0]===8403.4&&a[1]===1006.2&&b[0]===8396.2&&b[1]===1001.8;
          const segorbe90Door=segorbe90Fine&&!r.classic&&i===1&&j===1&&bays===2&&
            r.id==='cat-8441824YJ3984A_part1-0'&&loop.length===4&&r.edgeKinds?.[i]==='fp'&&
            a[0]===8321.7&&a[1]===1107.5&&b[0]===8327.4&&b[1]===1110.9;
          const arenal74Door=arenal74Fine&&!r.classic&&i===4&&j===1&&bays===2&&
            r.id==='cat-8440427YJ3984A_part2-0'&&loop.length===6&&r.edgeKinds?.[i]==='fp'&&
            a[0]===8288.6&&a[1]===1126.9&&b[0]===8293.8&&b[1]===1130;
          const segorbe96Door=segorbe96Fine&&!r.classic&&i===2&&j===1&&bays===2&&
            r.id==='cat-8441827YJ3984A_part1-0'&&loop.length===4&&r.edgeKinds?.[i]==='fp'&&
            a[0]===8307.3&&a[1]===1098.3&&b[0]===8312.1&&b[1]===1101.2;
          const cendoya160Door=cendoya160Fine&&!r.classic&&i===4&&j===1&&bays===2&&
            r.id==='cat-8340726YJ3984A_part1-0'&&loop.length===6&&r.edgeKinds?.[i]==='fp'&&
            a[0]===8245.4&&a[1]===1188.9&&b[0]===8252.3&&b[1]===1193.5;
          const gomez73Door=gomez73Fine&&!r.classic&&i===8&&j===1&&bays===2&&
            r.id==='cat-8441810YJ3984A_part1-0'&&loop.length===14&&r.edgeKinds?.[i]==='fp'&&
            a[0]===8363&&a[1]===1100.3&&b[0]===8358.4&&b[1]===1097.5;
          const customEntry=r.noPortalFrame?.[i]===j||octoberShop||catorce59Door||segorbe90Door||arenal74Door||segorbe96Door||cendoya160Door||gomez73Door;
          const free=(span,depth)=>![-.5,0,.5].some(t=>occupied(px+tx*t*span+nx*depth,pz+tz*t*span+nz*depth));
          if(!customEntry&&r.type&&r.type!=='urban')regionalFittings({
            row:r,kind,j,seed,width:bayWidth,base:localGround,top:topAtBay,flat:flatEave,distance,sign,palette,free,
            box:(u,y,v,w,h,d,c,tilt)=>at(px,y,pz,u,v,w,h,d,
              r.surveySkirt?surveyedPlinth(r,i,bays,j,kind,localGround,topAtBay,bayWidth,u,y,v,w,h,d,c,tilt):c,tilt)
          });
          if(kind==='c')continue;
          // Keep the entire old rail and reveal budget. Optional detail uses the
          // upper end of the buffer, so it can never displace a balcony or portal.
          let decor;
          const detailed=r.style!==3&&r.type!=='ciudadDormida'&&(kind==='f'||kind==='p');
          const axis=detailed&&(river||distance<39)?locate(px,pz,nx,nz):'';
          const front=river&&!historic&&floors>=3?riverFront(r.id,axis):0;
          const rail=historic||front===1?iron:front?palette.chalk:zinc;
          if(distance<39&&detailed){
            const box=(u,y,v,w,h,d,c,tilt=0)=>{
              if(tail<=max)return;
              assign(--tail,px+tx*u+nx*v,y,pz+tz*u+nz*v,yaw,w,h,d,c,tilt);
            };
            const put=(id,u,y,v,w,h,d)=>hardware.place(id,px+tx*u+nx*v,y,pz+tz*u+nz*v,yaw+(sign>0?Math.PI:0),w,h,d);
            decor={row:r,kind,j,seed,width:bayWidth,base:localGround,top:topAtBay,distance,sign,p:palette,free,box,put,axis};
            if(!customEntry)groundLevel(decor);
          }
          if(kind==='p'&&distance<30&&r.style!==3&&!customEntry){
            const [l,u,s,b]=openingBounds(r.style,2),span=r.floor+r.storey-localGround,groundSill=localGround+s*span;
            const width=(u-l)*bayWidth,top=localGround+b*span;
            if(span>1.55&&top<topAtBay-.1){
              const mid=(groundSill+top)*.5,thick=historic?.125:.073;
              for(const side of [-1,1])at(px,mid,pz,side*(width*.5+thick*.68),.055,thick,top-groundSill+.10,.13,stone);
              at(px,top+.07,pz,0,.065,width+thick*2.4,.14,.16,stone);
              at(px,groundSill-.035,pz,0,.06,width+.10,.07,.15,concrete);
            }
          }
          if(flatEave&&historic&&r.storey>1.9&&(!r.type||r.type==='urban')){
            at(px,topAtBay-.24,pz,0,.065,bayWidth,.12,.14,stone);
            at(px,topAtBay-.13,pz,0,.12,bayWidth,.10,.25,lime);
          }
          if(floors>=2&&!historic&&r.style!==3&&distance<44&&(r.seed%3===0||r.style===5)){
            at(px,r.floor+r.storey-.07,pz,0,.085,bayWidth,.18,.18,concrete);
            if(r.style===5)at(px,r.floor+r.storey-.20,pz,0,.07,bayWidth,.055,.17,zinc);
          }
          if(distance<31&&j===0&&r.style!==3&&floors>=2){
            const shift=-bayWidth*.5+.16;
            at(px,r.floor+(topAtBay-r.floor)*.46,pz,shift,.07,.065,(topAtBay-r.floor)*.90,.08,zinc);
          }
          if(r.style===3){
            if((j+seed)%5===0&&distance<45&&r.type!=='shed'&&r.type!=='store'){
              at(px,r.floor+r.storey*.83,pz,0,.44,bayWidth*.77,.11,.94,zinc);
            }
            continue;
          }
          for(let level=1;level<(r.facadeFloors?.[i]??floors)&&count<limit&&r.blindUpperBay?.[i]!==j;level++){
            if(level===1&&naMarcena13LowerDetail(r,i,bays,a,b))continue;
            const levelHead=conqueridor3161206UpperHead(r,i,level)??r.floor+(level+.87)*r.storey;
            if(levelHead>topAtBay-.05)continue;
            const balcony=balconyBay(j,level,seed);
            const y=r.floor+(level+(balcony?.112:.286))*r.storey;
            const shadeTone=joineryTone(j,level,seed);
            if(front&&tail>max){
              const strip=front===1&&!balcony,thickness=strip?.203*r.storey:front===4?.126:.186;
              const tint=strip?buff:front===2?peach:palette.render;
              const datum=r.floor+level*r.storey;
              assign(--tail,px+nx*.036,strip?datum+.147*r.storey:datum-.011,pz+nz*.036,yaw,bayWidth,thickness,.098,tint);
            }
            if(distance<32&&shadeTone>.44&&shadeTone<.79){
              // Partly lowered esparto and roller blinds sit ahead of the
              // recessed glass. Each opening keeps its actual lintel and sill.
              const [l,u,s,b]=openingBounds(r.style,balcony?0:1),span=(u-l)*bayWidth;
              const head=r.floor+(level+b)*r.storey,length=(b-s)*r.storey*(.18+(shadeTone-.44)*1.55);
              const textile=historic?bamboo:r.year>=1990&&r.seed%3===1?blindSlate:blindIvory;
              at(px,head-length*.5,pz,0,.025,span,length,.044,textile);
              at(px,head-length+.012,pz,0,.059,span+.015,.039,.035,blindHem);
              if(distance<18)for(let sy=.11;sy<length-.05;sy+=.13)
                at(px,head-sy,pz,0,.052,span,.015,.022,historic?awning:edge);
            }
            if(distance<29&&historic){
              const mid=r.floor+(level+.58)*r.storey,head=r.floor+(level+.845)*r.storey;
              for(const side of [-1,1])at(px,mid,pz,side*(bayWidth*.213+.045),.036,.09,r.storey*.54,.092,stone);
              at(px,head,pz,0,.058,bayWidth*.46+.16,.13,.14,lime);
              if(r.seed%3===0)at(px,head+.085,pz,0,.10,bayWidth*.46+.25,.06,.21,stone);
            }
            if(!balcony){
              if(decor)upperFittings({...decor,level,y,shadeTone});
              if(distance<42)at(px,y,pz,0,.07,width,.083,.16,stone);
              if(historic&&distance<22&&shadeTone>.64){
                const shutterWidth=bayWidth*.195,sy=r.floor+(level+.565)*r.storey,sh=r.storey*.536;
                for(const side of [-1,1]){
                  const sx=side*bayWidth*.339;
                  at(px,sy,pz,sx,.045,shutterWidth,sh,.083,shutter);
                  if(distance<16)for(let slat=1;slat<=8;slat++)
                    at(px,sy-sh*.5+sh*slat/9,pz,sx,.092,shutterWidth*.84,.035,.032,louvre);
                }
              }
              continue;
            }
            const promenade=r.type==='promenade';
            const stockWidth=promenade||front>1?bayWidth*.955:Math.min(bayWidth*.83,width+.30),depth=promenade||front===3?1.12:historic?.58:front===1?.39:.83,h=historic?.83:.96;
            if(y-.065-localGround<2.35)continue;
            // Verify both outer corners as well as the bay centre on angled blocks.
            if(!free(stockWidth,depth))continue;
            if(segorbe86Balcony&&(j!==1||level!==1))continue;
            // Arenal 85, narrow street-side stair tower: flat tall openings
            // are documented, not projecting balconies. The main facade stays.
            if(!r.classic&&i===0&&j===0&&bays===1&&loop.length===4&&floors===4&&kind==='f'&&
              r.id==='cat-8440207YJ3984A_part3-0'&&a[0]===8313.8&&a[1]===1150.4&&b[0]===8312.1&&b[1]===1149.4)continue;
            // Only replace the east stock projection on the first floor. If
            // the larger span is occupied or won't fit the detail budget, keep
            // the stock balcony instead of showing an unfinished special.
            const centerX=(a[0]+b[0])*.5,centerZ=(a[1]+b[1])*.5,span=length*.84;
            const railBars=distance<34?(historic?9:7):4;
            const joined=cavallers20Balcony&&j===1&&level===1&&count+5+railBars<=limit&&
              [-.5,-.25,0,.25,.5].every(u=>[.12,depth*.5,depth].every(v=>
                !occupied(centerX+tx*u*span+nx*v,centerZ+tz*u*span+nz*v)));
            const cx=joined?centerX:px,cz=joined?centerZ:pz,w=joined?span:stockWidth;
            at(cx,y,cz,0,depth*.50,w,.13,depth,casal3Slab&&j===2&&level===1?casalBlue:front?palette.render:stone);
            const rim=depth-.045;
            const solid=!historic&&!front&&r.seed%3===1;
            if(solid){
              const panel=r.style===2&&r.year>=1940&&r.year<1990?apron:concrete;
              at(cx,y+.33,cz,0,rim,w-.04,.57,.11,panel);
              if(distance<25)at(cx,y+.62,cz,0,rim,w+.01,.045,.15,stone);
            }
            at(cx,y+.12,cz,0,rim,w-.09,.04,.045,rail);
            at(cx,y+h,cz,0,rim,w-.05,.055,.052,rail);
            for(const side of [-1,1]){
              at(cx,y+h,cz,side*(w*.5-.06),depth*.49,.04,.052,depth-.06,rail);
            }
            const n=railBars;
            for(let bar=0;bar<n;bar++){
              const offset=(w-.14)*(bar/(n-1)-.5);
              const baseRail=solid?.6:0;
              at(cx,y+(h+baseRail)*.51,cz,offset,rim,.027,h-baseRail-.05,.036,rail);
            }
            // Keep the original instance count before other facades are processed.
            // Interleave finer bars only after every ordinary part has had its slot.
            if(joined)cavallers20Extra={count:n-1,emit:()=>{
              for(let k=0;k<n-1;k++){
                const u=(w-.14)*((k+.5)/(n-1)-.5);
                at(cx,y+h*.51,cz,u,rim,.027,h-.05,.036,rail);
              }
            }};
            if(!joined&&decor&&count<limit)balconyFittings({...decor,level,w,depth,h,y,rail,historic,solid});
            if(!historic&&!promenade&&distance<36&&(seed+j*7+level)%11===0){
              const top=r.floor+(level+.83)*r.storey,projection=.86;
              // The canopy pitches away from the wall, with a shallow hanging valance.
              at(px,top-.14,pz,0,projection*.5,w+.12,.055,projection,awning,-sign*.28);
              at(px,top-.28,pz,0,projection,w+.12,.12,.045,edge);
            }
          }
        }
      }
    }
    if(cavallers20Extra&&count+cavallers20Extra.count<=limit)cavallers20Extra.emit();
    hardware.flush();
    const previous=parts.count;
    parts.count=count+capacity-tail;
    for(const attribute of [parts.instanceMatrix,parts.instanceColor,finishes]){
      if(!attribute||!parts.count)continue;
      if(tail<capacity)attribute.array.copyWithin(count*attribute.itemSize,tail*attribute.itemSize);
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0,parts.count*attribute.itemSize);
      attribute.needsUpdate=true;
    }
    return previous>0||parts.count>0;
  };
}
