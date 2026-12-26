import {makeDosMayoNetworkCut} from './castle-dos-mayo-recorrido.js';
import {isSantJordiRimPath,santJordiRimPathMasks,santJordiNearMasks,clipSantJordiRimPath} from './castle-sant-jordi-brocles.js';
import {castellPavingAxes,isCastellPavingRoad,coversCastellPavingCell,castellPavingUV} from './theatre-castell-paving.js';
import {deltaTrack} from './ciudad-sendas.js';
import {marshWidth,traceMarshTrail} from './marjal-paths.js';
import {palePalanciaRamp} from './sagunto-palancia-ramp.js';
import * as T from 'three';
import {isMarjalPanoramaApron} from './territory-marjal-panoramica-ground.js';
import {isPalmeraSimRoad} from './sagunto-sector21-palmera-pavement.js';
import {appendStreetFronts} from './territory-street-fronts.js';
import {urbanLighting} from './territory-urban-sky.js';
import {addStreetPhotography} from './territory-surface-photo.js';
import {registerUrbanMaterial} from './territory-urban-material-record.js';
import {realismUniforms} from './territory-realism.js';
import {streetWeatherGLSL} from './territory-street-weather.js';
import {project} from './territory-coordinates.js';
import {createTheatreRigola} from './theatre-road-rigola.js';
import {EAST_CONTEXT_PATH_ANCHOR,eastContextPathWeight,drapeEastContextTriangle} from './castle-east-paths.js';

const dosMayoNetworkCut=makeDosMayoNetworkCut(project);
// Same lower San Fernando footpath already built by the detailed Castle.
// Match the exact current network fragment, not another part of its OSM way.
const SAN_FERNANDO_LOWER_POINTS=[[3177.8,-309],[3193.6,-307.4],[3217.6,-299.8],[3248.5,-288.9],[3265.6,-293.6],[3270.9,-295.2],[3280.4,-299.4]];
export function isSanFernandoLowerReserve(f){
 return f?.osm===733408113&&f.id==='733408113:0'&&f.kind==='path'&&f.width===1.35&&
   f.surface==='unpaved'&&f.foot===true&&!f.car&&!f.deck&&!f.offset&&!f.bridge&&!f.tunnel&&
   f.points?.length===SAN_FERNANDO_LOWER_POINTS.length&&
   f.points.every(([x,z],i)=>x===SAN_FERNANDO_LOWER_POINTS[i][0]&&z===SAN_FERNANDO_LOWER_POINTS[i][1]);
}

const folder=new URL('../assets/materials/streets/',import.meta.url);
const metres=[4.04,2.24,2,1.8,2.5,2.25,2,2.48];
// Metres from the road-facing edge, then height above the ground. The
// existing mapped widths and 12 cm kerb rise stay fixed; only its lip is shaped.
const kerbSection=[[0,.20],[0,.30],[.006,.314],[.020,.32],[.15,.32]];
const surfaces={asphalt:0,paved:0,paving_stones:3,concrete:3,'concrete:plates':1,sett:4,
  unhewn_cobblestone:4,cobblestone:4,dirt:2,earth:2,ground:2,unpaved:2,compacted:2,
  gravel:5,fine_gravel:5,pebblestone:5,rock:5,wood:6,sand:7};

// Local finish reference: Abril between Palmera and the widening by No. 14.
const abrilSettPoints=[[3333.1,-783.6],[3326.0,-788.6],[3295.2,-794.7]];
export function usesAbrilSett(f){
  return f?.id==='163568660:1'&&f.kind==='living_street'&&f.width===4&&
    f.surface==null&&!f.offset&&!f.deck&&!f.bridge&&!f.tunnel&&
    f.points?.length===abrilSettPoints.length&&
    f.points.every(([x,z],i)=>x===abrilSettPoints[i][0]&&z===abrilSettPoints[i][1]);
}
// Keep the short return into Hospital unchanged: August 2022
// street-level evidence resolves only the two straighter Abril links.
const abrilHospitalPoints=[[3295.2,-794.7],[3287.6,-796.2],[3263.3,-800],[3259.8,-794.9]];
function usesAbrilHospitalSett(f){
  return f?.id==='163568660:2'&&f.osm===163568660&&f.kind==='living_street'&&f.width===4&&
    f.surface==null&&!f.offset&&!f.deck&&!f.bridge&&!f.tunnel&&
    f.points?.length===abrilHospitalPoints.length&&
    f.points.every(([x,z],i)=>x===abrilHospitalPoints[i][0]&&z===abrilHospitalPoints[i][1]);
}
// Keep the Terol side of the existing crosswalk unchanged. The two
// directions from Banys No. 2 resolve the setts north from Abril.
const banysSettPoints=[[3297.7,-827.2],[3298,-824],[3295.2,-794.7]];
function usesBanysSett(f){
  return f?.id==='163568651:0'&&f.osm===163568651&&f.kind==='residential'&&f.width===5.5&&
    f.surface==null&&!f.offset&&!f.deck&&!f.bridge&&!f.tunnel&&
    f.points?.length===banysSettPoints.length&&
    f.points.every(([x,z],i)=>x===banysSettPoints[i][0]&&z===banysSettPoints[i][1]);
}
function profile(f){
  if(f.kind==='rail')return [5,2];
  if(f.kind==='riverbed')return [7,0];
  if(f.offset)return [3,3];
  if(f.kind==='steps')return [surfaces[f.surface]??3,4];
  if(palePalanciaRamp(f))return [2,10];
  if(f.kind==='track'&&!f.offset&&!f.deck&&!f.bridge&&(f.osm===1504176715||f.osm===1504176720))return [2,10];
  const alternative=['footway','pedestrian','square'].includes(f.kind)?3:['path','track'].includes(f.kind)?2:0;
  const marking=f.car&&!f.oneway&&f.width>=6&&['primary','secondary','tertiary','trunk'].includes(f.kind);
  return [usesAbrilSett(f)?4:surfaces[f.surface]??alternative,marking?1:f.car?(f.oneway?8:9):0];
}

export function streetMaterial(){
  const loader=new T.TextureLoader();
  const diffuse=loader.load(new URL('pavements.webp',folder).href);
  diffuse.colorSpace=T.SRGBColorSpace;
  const detail=loader.load(new URL('pavements-detail.webp',folder).href);
  const compact=matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory||8)<=4;
  diffuse.anisotropy=detail.anisotropy=compact?4:8;
  const mat=new T.MeshStandardMaterial({roughness:.93,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  mat.onBeforeCompile=s=>{
    s.uniforms.streetPhoto={value:diffuse};s.uniforms.streetDetail={value:detail};s.uniforms.streetWetness=realismUniforms.wetness;
    s.vertexShader='attribute vec4 streetProfile; flat varying vec4 vProfile; varying vec4 vStreetUV; varying float vStreetUp;\n'+
      s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvProfile=streetProfile;vStreetUV=vec4(uv,position.xz);vStreetUp=normalize(mat3(modelMatrix)*normal).y;');
    s.fragmentShader=`flat varying vec4 vProfile; varying vec4 vStreetUV; varying float vStreetUp;
      uniform sampler2D streetPhoto; uniform sampler2D streetDetail; uniform float streetWetness;
      ${streetWeatherGLSL}
      float streetBand(float d,float halfWidth,float aa){return 1.-smoothstep(halfWidth-aa,halfWidth+aa,d);}
      `+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float kind=vProfile.x, mode=vProfile.w, halfWidth=vProfile.z;
        bool paving=kind==1.||kind==3.||kind==4.||kind==6.;
        // World coordinates keep asphalt and dirt continuous through shared junctions.
        vec2 metresUV=paving||mode==2.?vStreetUV.xy:vStreetUV.zw;
        vec2 metric=metresUV/vProfile.y;
        vec2 atlas=vec2(mod(kind,4.),1.-floor(kind/4.));
        vec2 grid=vec2(.25,.5), span=grid*(496./512.);
        vec2 uvStreet=(atlas+vec2(8./512.))*grid+fract(metric)*span;
        vec2 dxStreet=dFdx(metric),dyStreet=dFdy(metric);
        float footprint=496.*max(length(dxStreet),length(dyStreet));
        float detailWeight=1.-smoothstep(44.,140.,footprint);
        // At grazing angles enlarge the protected tile edge to the mip footprint.
        // Preserve the stone joint pattern until it truly falls below a pixel.
        vec2 guarded=grid*(clamp(footprint*.42,8.,48.)/512.);
        uvStreet=(atlas*grid)+guarded+fract(metric)*(grid-2.*guarded);
        vec3 broad=textureLod(streetPhoto,(atlas+.5)*grid,8.).rgb;
        vec3 grain=textureGrad(streetPhoto,uvStreet,dxStreet*span,dyStreet*span).rgb;
        vec3 micro=textureGrad(streetDetail,uvStreet,dxStreet*span,dyStreet*span).rgb;
        vec3 bed=mix(broad,grain,detailWeight);
        float lateral=vStreetUV.x,along=vStreetUV.y,ax=abs(lateral);
        float acrossPixel=fwidth(lateral);
        float aa=max(.012,acrossPixel*.58);
        float longitudinalAA=max(.015,fwidth(along)*.58);
        float paint=0.,steel=0.,trafficPolish=0.;
        // Low-frequency mineral and wear variation in world metres, not a
        // repeated image seam. Fade it as the camera leaves street scale.
        vec4 finish=streetWeather(vStreetUV.zw,kind,mode,vStreetUp,streetWetness,length(vViewPosition),halfWidth,lateral);
        bed*=mix(1.,finish.x,detailWeight);
        if(kind==0.&&(mode==1.||mode==8.||mode==9.)){
          // Carriageway finish at driving scale. A narrow wheel path has
          // finer exposed aggregate than the unused margins of the asphalt.
          float lane=mode==8.||halfWidth<2.35?0.:halfWidth*.50;
          float tracks=abs(abs(ax-lane)-.76);
          trafficPolish=(1.-smoothstep(.15,.52,tracks))*(1.-smoothstep(.15,.76,aa));
          float gutter=smoothstep(halfWidth-.49,halfWidth-.16,ax);
          float marginWear=.5+.5*sin(along*.19+sin(along*.071));
          bed*=1.-.12*trafficPolish-(.065+.055*marginWear)*gutter;
        }
        if(mode==1.){
          float dash=streetBand(abs(mod(along,8.)-2.),1.9,longitudinalAA);
          paint=streetBand(ax,.062,aa)*dash*(1.-smoothstep(.1,.63,aa));
          bed=mix(bed,vec3(.59,.57,.49),paint*clamp(.69+grain.g*1.3,0.,.94));
        }else if(mode==2.){
          // Gauge varies by line. This visual section represents conventional track.
          float sleeper=streetBand(abs(fract(along/.60)-.5)*.60,.105,longitudinalAA)*
                        streetBand(ax,1.23,aa)*(1.-smoothstep(.15,.42,longitudinalAA));
          bed=mix(mix(vec3(dot(bed,vec3(.3,.57,.13))),bed,.38)*.75,vec3(.145,.13,.103),sleeper*.9);
          steel=streetBand(abs(ax-.78),.038,aa)*(1.-smoothstep(.07,.32,aa));
          bed=mix(bed,vec3(.36,.38,.38),steel);
        }else if(mode==3.){
          // Kerb is only on the carriageway-facing side of mapped sidewalks.
          float edging=streetBand(abs(lateral+halfWidth),.15,aa);
          bed=mix(bed,mix(vec3(.34,.32,.28),grain,.26),edging);
          float joint=streetBand(abs(fract(along/.84)-.5)*.84,.008,longitudinalAA);
          bed*=1.-joint*edging*.26*(1.-smoothstep(.025,.1,longitudinalAA));
          // Bedding joint between the separate edging stones and sidewalk.
          float bedding=streetBand(abs(lateral+halfWidth-.15),.005,max(.002,acrossPixel*.55));
          bed*=1.-.31*bedding*(1.-smoothstep(.015,.06,aa));
        }else if(mode==5.){
          // Pale precast slabs at the cadastral plot line. Keep a little
          // warm aggregate response in shade rather than the blue aerial cast.
          bed=mix(bed,vec3(dot(bed,vec3(.22,.70,.08)))*vec3(1.10,1.035,.92),.63);
        }else if(mode==6.){
          bed*=vec3(1.03,.99,.93)*.83;
        }else if(mode==7.){
          float joint=streetBand(abs(fract(lateral/.96)-.5)*.96,.009,aa);
          bed=mix(vec3(.32,.30,.263),grain,.20)*(1.-joint*.37);
        }else if(mode==11.){
          float wear=.78+.91*dot(bed,vec3(.22,.70,.08));
          bed=vec3(.507,.409,.312)*clamp(wear,.68,1.42)*along;
        }else if(mode==10.){
          float variation=.88+.35*dot(bed,vec3(.22,.70,.08));
          bed=mix(bed,vec3(.32,.30,.275)*variation,.82);
        }else if(mode==4.){
          float nosing=streetBand(abs(fract(along/.33)-.5)*.33,.018,longitudinalAA);
          bed*=1.-.23*nosing*(1.-smoothstep(.06,.16,longitudinalAA));
        }
        // Water fills the aggregate relief. Its Fresnel/environment response
        // comes from the same PBR lights as the scene, without an extra pass.
        bed*=1.-finish.y*(kind==0.?.29:.19)-finish.z*.055;
        diffuseColor.rgb*=bed;
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=mix(mix(.93,clamp(micro.b,.48,1.),detailWeight)-trafficPolish*.09,.35,steel);
        roughnessFactor=mix(roughnessFactor,finish.w,finish.y*.72);
        roughnessFactor=mix(roughnessFactor,.105+.025*micro.b,finish.z);
        roughnessFactor=clamp(roughnessFactor,.105,1.);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec3 pdx=dFdx(-vViewPosition),pdy=dFdy(-vViewPosition);
        vec3 tx=cross(pdy,normal)*dxStreet.x+cross(normal,pdx)*dyStreet.x;
        vec3 ty=cross(pdy,normal)*dxStreet.y+cross(normal,pdx)*dyStreet.y;
        float invT=inversesqrt(max(max(dot(tx,tx),dot(ty,ty)),1.e-10));
        vec2 xy=(micro.rg*2.-1.)*.56*detailWeight*(1.-steel)*(1.-finish.z*.94)*(1.-finish.y*.18);
        normal=normalize(normal*sqrt(max(1.-dot(xy,xy),.05))+(tx*xy.x+ty*xy.y)*invT);`);
    urbanLighting(s);
    addStreetPhotography(s);
  };
  mat.customProgramCacheKey=()=> 'territory-pavement-weather-v2';
  return registerUrbanMaterial(mat,'street',{diffuse,detail});
}

function geometry(pos,uv,profiles,idx){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('streetProfile',new T.Float32BufferAttribute(profiles,4));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

// The three internal rings and radial stair traces are reference lines in
// the territorial network. The Atlas already excludes them in favour of
// the actual Theatre mesh. Here they must not be extruded on the raw MDT
// across the seats. Keep the network records, entrances and perimeter ways.
const THEATRE_INTERIOR_FROM=733418146,THEATRE_INTERIOR_TO=733418164;
const caveaStreetOrigin=project(-.27795671425,39.67686986465);
export function isTheatreInteriorReference(road){
 const id=Number(road.osm);
 return Number.isInteger(id)&&id>=THEATRE_INTERIOR_FROM&&id<=THEATRE_INTERIOR_TO&&
   /^\d+:\d+$/.test(road.id)&&Number(road.id.split(':')[0])===id&&
   (road.kind==='path'||road.kind==='steps')&&road.foot===false&&!road.car&&!road.deck&&
   road.points?.length>=2&&road.points.every(([x,z])=>Math.hypot(x-caveaStreetOrigin.x,z-caveaStreetOrigin.z)<36);
}

// Only the audited Llorente/Dolors crossroads. The automatically extended
// Llorente sidewalk ribbons cross existing Dolors asphalt here. Cut only
// those four derived strips; keep the road, parcel verges and routing data.
const llorenteDolorsJunction={
  '157373153:10':[[8147.1,1085.9],[8249.7,1150.8],[8251.1,1151.6]],
  '157373153:11':[[8251.1,1151.6],[8344.3,1210.2]],
  '157375211:3':[[8229,1185.5],[8251.1,1151.6]],
  '157375211:4':[[8251.1,1151.6],[8270.8,1121.2]],
};
function llorenteAsphaltMasks(roads){
  for(const [id,points] of Object.entries(llorenteDolorsJunction)){
    const rows=roads.filter(f=>f.id===id);
    if(rows.length!==1)return null;
    const f=rows[0],alongLlorente=id.startsWith('157373153:');
    if(f.osm!==Number(id.split(':')[0])||f.kind!=='residential'||f.width!==5.5||
      f.bridge||f.deck||f.offset||f.tunnel||
      (alongLlorente?f.sidewalk!=='both':!f.car||f.sidewalk)||
      f.points?.length!==points.length||!f.points.every(([x,z],i)=>x===points[i][0]&&z===points[i][1]))return null;
  }
  return ['157375211:3','157375211:4'].map(id=>{
    const [a,b]=llorenteDolorsJunction[id],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
    // The full ribbons use the same end normals; keep only the endpoint
    // rectangle at the shared corner. The six-metre limit is outside the cut.
    const [p,q]=id.endsWith(':3')?[[b[0]-dx*6/len,b[1]-dz*6/len],b]:[a,[a[0]+dx*6/len,a[1]+dz*6/len]];
    const s=(v,m)=>[v[0]+nx*m,v[1]+nz*m];
    return [s(p,-2.75),s(q,-2.75),s(q,2.75),s(p,2.75)];
  });
}
function clipLlorenteSidewalk(start,masks,pos,uv,profiles,idx){
  const original=idx.splice(start);
  const point=i=>({i,x:pos[i*3],y:pos[i*3+1],z:pos[i*3+2],u:uv[i*2],v:uv[i*2+1]});
  const cross=(a,b,p)=>(b[0]-a[0])*(p.z-a[1])-(b[1]-a[1])*(p.x-a[0]);
  const mix=(p,q,t)=>{
    if(t<1e-10)return p;if(t>1-1e-10)return q;
    const v={i:null};for(const k of ['x','y','z','u','v'])v[k]=p[k]+(q[k]-p[k])*t;
    return v;
  };
  const area=(a,b,c)=>{
    const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,X=c.x-a.x,Y=c.y-a.y,Z=c.z-a.z;
    return Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X);
  };
  const extent=11;
  for(let i=0;i<original.length;i+=3){
    const src=original.slice(i,i+3),triangle=src.map(point);
    if(triangle.every(p=>p.x<8251.1-extent)||triangle.every(p=>p.x>8251.1+extent)||
       triangle.every(p=>p.z<1151.6-extent)||triangle.every(p=>p.z>1151.6+extent)){
      idx.push(...src);continue;
    }
    let remaining=[triangle];
    for(const clip of masks){
      const kept=[];
      for(const polygon of remaining){
        let inside=polygon;
        const outside=[];
        for(let e=0;e<clip.length&&inside.length>=3;e++){
          const a=clip[e],b=clip[(e+1)%clip.length],left=[],right=[];
          for(let k=0;k<inside.length;k++){
            const p=inside[k],q=inside[(k+1)%inside.length],d=cross(a,b,p),f=cross(a,b,q);
            (d>=0?left:right).push(p);
            if((d>=0)!==(f>=0)){const cut=mix(p,q,d/(d-f));left.push(cut);right.push(cut);}
          }
          if(right.length>=3)outside.push(right);
          inside=left;
        }
        let removedArea=0;
        for(let k=1;k+1<inside.length;k++){
          const [a,b,c]=[inside[0],inside[k],inside[k+1]];
          removedArea+=area(a,b,c);
        }
        if(removedArea>1e-8)kept.push(...outside);
        else kept.push(polygon);
      }
      remaining=kept;
    }
    if(remaining.length===1&&remaining[0]===triangle){idx.push(...src);continue;}
    const emit=p=>{
      if(p.i!==null)return p.i;
      p.i=pos.length/3;pos.push(p.x,p.y,p.z);uv.push(p.u,p.v);
      profiles.push(...profiles.slice(src[0]*4,src[0]*4+4));return p.i;
    };
    for(const polygon of remaining)for(let k=1;k+1<polygon.length;k++){
      const a=polygon[0],b=polygon[k],c=polygon[k+1];
      if(area(a,b,c)<1e-8)continue;
      idx.push(emit(a),emit(b),emit(c));
    }
  }
}

export function streetGeometry(data,heightAt,fronts,palmeraTriangles=null,rigolaTriangles=null,castellPaving=null,pathContact=null,westGravel=null,estanyReserve=null){
  const rigola=rigolaTriangles?createTheatreRigola(project):null;
  const pos=[],uv=[],profiles=[],idx=[],castellIndices=new Set();
  const llorenteMasks=llorenteAsphaltMasks(data.roads);
  const castellAxes=castellPaving?castellPavingAxes(project):null;
  const easternPathAnchor=project(...EAST_CONTEXT_PATH_ANCHOR),santJordiMasks=santJordiRimPathMasks(project);
  function ribbon(f){
    const points=f.points;if(!points||points.length<2)return;
    const sanFernandoReserve=westGravel&&isSanFernandoLowerReserve(f);
    const line=[],westRows=westGravel&&(f.osm===180732348||sanFernandoReserve)?new Set():null,width=f.width||4,[slot,style]=profile(f),sidewalk=Boolean(f.offset);
    const abrilHospital=usesAbrilHospitalSett(f),banysSett=usesBanysSett(f);
    let abrilLastSettRow=-1,banysCrossingRow=Infinity;
    for(let i=0;i+1<points.length;i++){
      const [x,z]=points[i],dx=points[i+1][0]-x,dz=points[i+1][1]-z;
      if(Math.abs(dx)+Math.abs(dz)<.01)continue;
      // Keep urban road and kerb segments on the terrain at pedestrian scale.
      // Rural/rail surfaces retain a coarser mesh; no new routes are invented.
      const fine=f.offset||['footway','pedestrian','residential','living_street','service','steps'].includes(f.kind);
      const length=Math.hypot(dx,dz);
      const aY=f.deck?.[i]??heightAt(x,z),bY=f.deck?.[i+1]??heightAt(x+dx,z+dz);
      const midY=f.deck?(aY+bY)*.5:heightAt(x+dx*.5,z+dz*.5);
      const slope=length>0?Math.abs(bY-aY)/length:0,bend=Math.abs(midY-(aY+bY)*.5);
      // Only this existing Senda dels Lladres segment cuts through the close
      // terrain near the west tile seam. Keep its exact endpoints and width;
      // sample more rows along it, without lifting the whole path.
      const sendaContact=f.kind==='path'&&f.id==='523551304:0'&&!f.deck&&!f.offset&&
        x===3012.8&&z===-495.2&&points[i+1][0]===3000&&points[i+1][1]===-500.8;
      const step=fine&&(slope>.09||bend>.18)?2:fine||sendaContact?4:8;
      const n=Math.max(1,Math.ceil(length/step));
      const westDuplicate=westRows&&(sanFernandoReserve||dosMayoNetworkCut(f,points[i],points[i+1]));
      for(let j=0;j<n;j++){
        if(westDuplicate)westRows.add(line.length);
        line.push([x+dx*j/n,z+dz*j/n,f.deck?T.MathUtils.lerp(f.deck[i],f.deck[i+1],j/n):null]);
      }
      if(abrilHospital&&i===1)abrilLastSettRow=line.length;
      if(banysSett&&i===0)banysCrossingRow=line.length+1;
    }
    line.push([...points.at(-1),f.deck?.at(-1)]);if(line.length<2)return;
    let length=0;
    const first=pos.length/3;
    // Wide carriageways need a centre sample: a single plane between two
    // edges can cut into crowned or irregular DEM surfaces.
    const columns=sidewalk?kerbSection.length+1:width>=5?3:2;
    const escolaBend=columns===2&&f.id==='163560134:0'&&f.kind==='pedestrian'&&!f.deck&&!sidewalk&&
      points.length===5&&points[2][0]===3352.9&&points[2][1]===-532.4;
    const centers=escolaBend?new Map():null,firstTriangle=idx.length;
    for(let i=0;i<line.length;i++){
      const [x,z,deck]=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
      const lenA=Math.hypot(x-a[0],z-a[1]),lenB=Math.hypot(b[0]-x,b[1]-z);
      const ax=(x-a[0])/(lenA||1),az=(z-a[1])/(lenA||1),bx=(b[0]-x)/(lenB||1),bz=(b[1]-z)/(lenB||1);
      const nx=-az-bz,nz=ax+bx,safe=Math.max(.55*Math.hypot(nx,nz),nx*(-(lenA?az:bz))+nz*(lenA?ax:bx),1e-5);
      length+=lenA;
      for(let k=0;k<columns;k++){
        const sign=sidewalk?Math.sign(f.offset):1;
        const profilePoint=sidewalk&&kerbSection[k];
        const lateral=sidewalk?(profilePoint?profilePoint[0]:width)-width*.5:(k/(columns-1)-.5)*width;
        const offset=(f.offset||0)+sign*lateral,vx=x+nx/safe*offset,vz=z+nz/safe*offset;
        const rise=profilePoint?profilePoint[1]:sidewalk?.32:.20;
        pos.push(vx,(deck??heightAt(vx,vz))+rise,vz);
        // Both existing triangles of a quad use the later row for flat
        // shading. Keep the Abril bend and the Banys crosswalk buffer.
        const finish=i<=abrilLastSettRow||i>banysCrossingRow?4:slot;
        uv.push(lateral,length);profiles.push(finish,metres[finish],width/2,style);
      }
      if(rigola&&i&&columns===2&&!sidewalk&&f.id==='163560117:3'){
        const s=first+(i-1)*columns,t=s+columns,at=k=>pos.slice(k*3,k*3+3);
        const a=at(s),b=at(s+1),c=at(t+1),d=at(t);
        rigola(rigolaTriangles,f,[a,b,c,d],[[a,b,d],[d,b,c]]);
      }
      if(i)for(let k=0;k+1<columns;k++){
        const a=first+(i-1)*columns+k,b=a+columns;
        if(westRows?.has(i-1))for(let j=0;j<6;j++)westGravel.indices.add(idx.length+j);
        if(sidewalk&&f.offset<0)idx.push(a,b,a+1,b,b+1,a+1);else idx.push(a,a+1,b,b,a+1,b+1);
      }
    }
    if(isSantJordiRimPath(f)){
      const vertex=k=>[...pos.slice(k*3,k*3+3),...uv.slice(k*2,k*2+2)];
      const masks=santJordiNearMasks(line.map(([x,z])=>[x,0,z]),santJordiMasks);
      if(masks.length){
        const original=idx.splice(firstTriangle);
        for(let i=0;i<original.length;i+=3){
          const ids=original.slice(i,i+3),p=ids.map(vertex),local=santJordiNearMasks(p,masks);
          if(!local.length){idx.push(...ids);continue;}
          clipSantJordiRimPath(p,local,(...points)=>{
            for(const [x,y,z,u,v] of points){
              idx.push(pos.length/3);pos.push(x,y,z);uv.push(u,v);profiles.push(slot,metres[slot],width/2,style);
            }
          });
        }
      }
    }
    if(centers){
      // Probe the ridge only at the bend. Preserve the two old edge rows
      // and the triangles outside this short section, including both ends.
      for(let i=0;i<line.length;i++){
        const [x,z]=line[i];
        if(x<3340||x>3357)continue;
        const left=first+i*2;
        centers.set(i,pos.length/3);pos.push(x,heightAt(x,z)+.20,z);
        uv.push(0,uv[left*2+1]);profiles.push(...profiles.slice(left*4,left*4+4));
      }
      idx.length=firstTriangle;
      for(let i=1;i<line.length;i++){
        const a=first+(i-1)*2,b=a+2,ca=centers.get(i-1),cb=centers.get(i);
        if(ca!==undefined&&cb!==undefined)idx.push(a,ca,b,b,ca,cb,ca,a+1,cb,cb,a+1,b+1);
        else if(ca!==undefined)idx.push(a,ca,b,ca,a+1,b,b,a+1,b+1);
        else if(cb!==undefined)idx.push(a,a+1,b,b,a+1,cb,cb,a+1,b+1);
        else idx.push(a,a+1,b,b,a+1,b+1);
      }
    }
  }
  for(const road of data.roads)if(!road.tunnel){
    if(isTheatreInteriorReference(road))continue;
    if(deltaTrack(road,heightAt,pos,idx,uv,profiles))continue;
    const trackWidth=marshWidth(road);
    if(trackWidth){
      traceMarshTrail({points:road.points,width:trackWidth,heightAt,pos,idx,uv,profiles,way:road.osm});
      continue;
    }
    // This final fragment retraces the exterior ring of the theatre
    // across the surveyed portal. The theatre owns the rebuilt passage;
    // the two other stair fragments and the continuation stay in place.
    if(road.id==='180732340:2'&&road.osm===180732340&&road.kind==='steps'&&road.foot===false&&
      road.points?.length===2&&road.points[0][0]===3422.8&&road.points[0][1]===-455.9&&
      road.points[1][0]===3418.3&&road.points[1][1]===-445.3)continue;
    const shouldDrape=!road.deck&&!road.offset&&(pathContact||road.points?.some(([x,z])=>eastContextPathWeight(road,x,z,easternPathAnchor)>0));
    const start=idx.length;
    ribbon(road);
    if(road===estanyReserve?.road){estanyReserve.start=start;estanyReserve.end=idx.length;}
    if(!shouldDrape&&castellAxes&&road.width>0&&road.width<5&&isCastellPavingRoad(road,true)){
      for(let i=start;i+5<idx.length;i+=6){
        const ids=idx.slice(i,i+6),points=ids.map(k=>pos.slice(k*3,k*3+3));
        if(!coversCastellPavingCell(points,castellAxes))continue;
        for(let j=0;j<6;j++){
          const k=ids[j],p=points[j];
          castellIndices.add(i+j);
          castellPaving.indices.push(k);
          castellPaving.uv.push(...castellPavingUV(p,uv[k*2],road.width,castellAxes));
        }
      }
    }
    if(palmeraTriangles&&isPalmeraSimRoad(road))for(let i=start;i<idx.length;i+=3){
      palmeraTriangles.push(idx.slice(i,i+3).map(k=>pos.slice(k*3,k*3+3)));
    }
    if(shouldDrape){
      const source=idx.splice(start),weight=(x,z)=>Math.max(pathContact?.weight(x,z)??0,eastContextPathWeight(road,x,z,easternPathAnchor));
      const sampledHeight=(x,z)=>{const rendered=pathContact?.sample(x,z);return rendered===null||rendered===undefined?heightAt(x,z):rendered+.085;};
      for(let k=0;k<source.length;k+=3){
        const ids=source.slice(k,k+3),points=ids.map(i=>pos.slice(i*3,i*3+3));
        if(!points.some(p=>weight(p[0],p[2])>0)&&(!pathContact||!points.some((p,i)=>{
          const q=points[(i+1)%3];return weight((p[0]+q[0])*.5,(p[2]+q[2])*.5)>0;
        }))){idx.push(...ids);continue;}
        const [a,b,c]=points,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
        drapeEastContextTriangle(points,sampledHeight,weight,(...triangle)=>{
          for(const p of triangle){
            const u=((b[2]-c[2])*(p[0]-c[0])+(c[0]-b[0])*(p[2]-c[2]))/(den||1),
              v=((c[2]-a[2])*(p[0]-c[0])+(a[0]-c[0])*(p[2]-c[2]))/(den||1),w=1-u-v;
            idx.push(pos.length/3);pos.push(...p);
            for(let j=0;j<2;j++)uv.push(uv[ids[0]*2+j]*u+uv[ids[1]*2+j]*v+uv[ids[2]*2+j]*w);
            profiles.push(...profiles.slice(ids[0]*4,ids[0]*4+4));
          }
        });
      }
    }
    for(const [tag,sign] of [['left',-1],['right',1]])if(road.sidewalk===tag||road.sidewalk==='both'){
      const sidewalkStart=idx.length;
      ribbon({...road,kind:'footway',width:1.2,offset:sign*(road.width/2+.6)});
      if(llorenteMasks&&(road.id==='157373153:10'||road.id==='157373153:11'))
        clipLlorenteSidewalk(sidewalkStart,llorenteMasks,pos,uv,profiles,idx);
    }
  }
  for(const rail of data.rail||[])ribbon({...rail,kind:'rail',width:3.1});
  appendStreetFronts(fronts,heightAt,pos,uv,profiles,idx);
  const result=geometry(pos,uv,profiles,idx);
  if(castellPaving?.indices.length){
    castellPaving.legacy=new T.BufferGeometry();
    for(const name of ['position','normal','uv','streetProfile']){
      const original=result.getAttribute(name),selected=[];
      for(const i of castellPaving.indices)for(let k=0;k<original.itemSize;k++)selected.push(original.array[i*original.itemSize+k]);
      castellPaving.legacy.setAttribute(name,new T.Float32BufferAttribute(selected,original.itemSize));
    }
    castellPaving.modern=new T.BufferGeometry();
    for(const name of ['position','normal'])castellPaving.modern.setAttribute(name,castellPaving.legacy.getAttribute(name).clone());
    castellPaving.modern.setAttribute('uv',new T.Float32BufferAttribute(castellPaving.uv,2));
  }
  if(westGravel?.indices.size){
    const duplicate=new T.BufferGeometry();
    for(const [name,attribute] of Object.entries(result.attributes))duplicate.setAttribute(name,attribute);
    duplicate.setIndex(idx.filter((_,i)=>westGravel.indices.has(i)));
    westGravel.geometry=duplicate;
  }
  if(estanyReserve?.end>estanyReserve?.start){
    const reserve=new T.BufferGeometry();
    for(const [name,attribute] of Object.entries(result.attributes))reserve.setAttribute(name,attribute);
    reserve.setIndex(idx.slice(estanyReserve.start,estanyReserve.end));
    // Bound the already existing strip; do not extend the cull volume of
    // this additional draw across the whole street tile's shared vertices.
    const box=new T.Box3(),point=new T.Vector3(),position=reserve.getAttribute('position');
    for(const i of reserve.index.array)box.expandByPoint(point.fromBufferAttribute(position,i));
    reserve.boundingBox=box;reserve.boundingSphere=box.getBoundingSphere(new T.Sphere());
    estanyReserve.geometry=reserve;
  }
  if(castellIndices.size||westGravel?.indices.size||estanyReserve?.geometry)
    result.setIndex(idx.filter((_,i)=>!castellIndices.has(i)&&!westGravel?.indices.has(i)&&
      !(i>=estanyReserve?.start&&i<estanyReserve?.end)));
  return result;
}

export function streetAreas(areas,heightAt){
  const pos=[],uv=[],profiles=[],idx=[];
  for(const area of areas){
    // The orthophoto provides the actual tree cover, planting and plot boundaries.
    if(!['parking','square'].includes(area.kind)||!area.rings?.length||isMarjalPanoramaApron(area))continue;
    const rings=area.rings.map(r=>r.map(p=>new T.Vector2(...p)));
    const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),points=rings.flat();
    const slot=area.kind==='parking'?0:3;
    const vertex=(v)=>{pos.push(v.x,heightAt(v.x,v.y)+.10,v.y);uv.push(v.x,v.y);profiles.push(slot,metres[slot],0,0);idx.push(idx.length);};
    function triangle(a,b,c,depth){
      const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a);
      if(depth>=10||Math.max(ab,bc,ca)<900){vertex(a);vertex(c);vertex(b);return;}
      if(bc>ab&&bc>=ca){triangle(b,c,a,depth);return;}
      if(ca>ab){triangle(c,a,b,depth);return;}
      const mid=a.clone().lerp(b,.5);
      triangle(a,mid,c,depth+1);triangle(mid,b,c,depth+1);
    }
    for(const [a,b,c] of faces)triangle(points[a],points[b],points[c],0);
  }
  return geometry(pos,uv,profiles,idx);
}
