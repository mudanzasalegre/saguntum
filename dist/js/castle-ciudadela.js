import {appendDitchMouthFace} from './castle-dos-mayo-huecos-foso.js';
import {ciudadelaNoseFace,ciudadelaNoseRaw} from './castle-ciudadela-nose-finish.js';
import {registerCiudadelaArchUV,applyCiudadelaArchUV} from './castle-ciudadela-arch-uv.js';
import {appendCiudadelaToeRest} from './castle-ciudadela-toe-rest.js';
import {shadeCiudadelaStoreFront,cutCiudadelaStoreScar,finishCiudadelaTransom} from './castle-ciudadela-store-front.js';
import {MAGAZINE_FRONT} from './castle-ciudadela-undercut.js';
import {buildCiudadelaCoping,appendCiudadelaVisibleRail} from './castle-ciudadela-cornisa.js';
import {buildCiudadelaVault} from './castle-ciudadela-boveda.js';

// Ciudadela of Sagunto, surviving fabric. Lines trace the PNOA orthophoto in
// ETRS89 / UTM 30N (733038,4395285–733198,4395425), with the existing OSM
// registration. The western dry ditch, masonry nose, stone band and magazines
// are visible in Ricsol photographs 77–79, 81 and 86–87. Almagro Gorbea’s
// December 1977 A-A 013/01 plan corroborates the 172.50 m terrace, 168.25 m
// court, interrupted northern divisions and eastern paired bays. The north/east rooms
// remain unroofed; their functions and the elevations below are interpretive.
const lines = {
  "eastUpperCell": [[-0.2813052,39.6762402],[-0.2813062,39.6762618],[-0.2812854,39.6762685],[-0.281241,39.6762603]],
  "northMiddleLintel": [[-0.2816281,39.6764726],[-0.2815965,39.676469]],
  "northRimWest": [[-0.2817416,39.6764781],[-0.2817027,39.6764729]],
  "northSplitFoot": [[-0.2816584,39.6765079],[-0.281663,39.6764849]],
  "platform-west-north": [[-0.2821882,39.6763646],[-0.2821601,39.6764144],[-0.2821612,39.6764332],[-0.2821832,39.6764438],[-0.2821936,39.6764628],[-0.2821856,39.676477],[-0.2821629,39.6764866],[-0.2821348,39.6764873],[-0.2820957,39.6764864],[-0.2820497,39.6765646],[-0.2820069,39.6765636],[-0.2819403,39.6765491],[-0.2818498,39.6765253]],
  "platform-south-curtain": [[-0.2819481,39.6761125],[-0.2819046,39.6761764],[-0.2817933,39.6761608],[-0.2816868,39.6761641],[-0.2816708,39.6761925],[-0.2814463,39.6761613],[-0.2814326,39.6761783],[-0.2814046,39.6761791],[-0.2812676,39.6761528],[-0.2812546,39.6761496]],
  "north-west-cell-wall": [[-0.2817242,39.6765902],[-0.2817334,39.6765457],[-0.2817417,39.6764781]],
  "north-small-remnant": [[-0.28163078, 39.6765822], [-0.28163716, 39.67656208], [-0.28164034, 39.67654062]],
  "north-centre-cell-walls": [[-0.2815567,39.6765819],[-0.2815661,39.6765302],[-0.2815759,39.6764714],[-0.2815860,39.6764721]],
  "north-east-cell-walls": [[-0.2813922,39.6765434],[-0.2814018,39.676535],[-0.2814144,39.6764503],[-0.2814277,39.6764463]],
  "north-east-short-remains": [[-0.2815039,39.6764524],[-0.2814702,39.6764545],[-0.2814407,39.676448]],
  "east-cell-north": [[-0.2813273,39.6762955],[-0.2812735,39.676287],[-0.2812252,39.676283],[-0.2811418,39.6762695]],
  "east-dividing-wall": [[-0.2812254,39.6762772],[-0.281236,39.6762443],[-0.2812512,39.6761899],[-0.2812676,39.6761514]],
  "east-cell-south": [[-0.2812547,39.6761496],[-0.2811817,39.6761537]],
  "counter": [[-0.2824441,39.6764485],[-0.2823775,39.6764368],[-0.2822796,39.6764115],[-0.2822643,39.6764212]],
  "magazineFace": MAGAZINE_FRONT,
  "coverReturn": [[-0.2818969,39.6763722],[-0.2819178,39.6763626],[-0.2821236,39.6763473],[-0.2821863,39.6763646]],
  "southWestReturn": [[-0.2819463,39.6761111],[-0.281919,39.6760456],[-0.2818898,39.6759829]],
  "northLow": [[-0.2816802,39.6764753],[-0.2816597,39.6764762]],
  "eastEnd": [[-0.2811418,39.6762695],[-0.2811546,39.6762266],[-0.2811708,39.6761938],[-0.2811817,39.6761537]],
  "eastSill": [[-0.281398,39.676251],[-0.2813369,39.6762395],[-0.2813128,39.676236],[-0.2812994,39.6762444]],
  "eastStub": [[-0.2813076,39.6761797],[-0.2812924,39.6761865],[-0.2812859,39.6762095]],
  "centreEastFoundation": [[-0.2816447,39.6763332],[-0.2816286,39.6763645],[-0.2816072,39.6763871],[-0.2816161,39.6763037],[-0.2816309,39.6762593]],
  "centreWestTrace": [[-0.2817602,39.6762898],[-0.281755,39.6763271],[-0.2817334,39.6763554],[-0.2817031,39.6763677]],
  "ditchWest": [[-0.2824533,39.676453],[-0.282376,39.6765694],[-0.2823544,39.6765963]],
  "ditchEast": [[-0.2823442,39.6766176],[-0.2823278,39.6766562]],
};

// The complete 167-point outer wall remains on the existing perimeter. Only
// these interior wall ways are replaced, including the two open ditch returns.
export const CIUDADELA_REPLACED_WALL_IDS=new Set([
  '733219606','733222861','733222862','733224012','733224014','733224015',
  '733224016','733224017','733224019','733224020'
]);

const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d];
function directedQuad(a,b,c,d,normal) {
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const dot=(uy*vz-uz*vy)*normal[0]+(uz*vx-ux*vz)*normal[1]+(ux*vy-uy*vx)*normal[2];
  return dot>=0?quad(a,b,c,d):quad(d,c,b,a);
}
function noise(x,z){const q=Math.sin(x*9.17+z*21.41)*13214;return q-Math.floor(q);}
const v3=(p,h)=>[p.x,h,p.z];
const translate=(p,n,w)=>({x:p.x+n.x*w,z:p.z+n.z*w});

export function buildCiudadela({THREE,batch,keyFor,project,heightAt,qa,detail}){
  const traces=Object.fromEntries(Object.entries(lines).map(([id,coords])=>[id,coords.map(c=>project(...c))]));
  const grade=p=>heightAt(p.x,p.z);
  const key=(id,kind)=>keyFor('ciudadela',id,'unknown',kind);
  const buffers=new Map(),noseTones=new Map(),archUvs=new Map();
  function face(id,kind,positions) {
    const k=key(id,kind);if(!buffers.has(k))buffers.set(k,[]);
    buffers.get(k).push(...positions);
  }
  const record={plan:'PNOA / IGN, trazado de la fábrica visible; cotas de la fábrica estimadas por fotografía.',
    walls:[],magazineOpenings:[],ditch:{mapped:true,water:false},buriedCisternsModeled:false};
  function joins(points){
    const normals=points.slice(1).map((b,i)=>{
      const a=points[i],l=dist(a,b);return {x:(b.z-a.z)/l,z:(a.x-b.x)/l};
    });
    return points.map((_p,i)=>{
      if(!i)return normals[0];
      if(i===points.length-1)return normals[i-1];
      const a=normals[i-1],b=normals[i],s=1/Math.max(.50,1+a.x*b.x+a.z*b.z);
      return {x:(a.x+b.x)*s,z:(a.z+b.z)*s};
    });
  }
  // A continuous, joined strip. Face depths follow terrain under the foot
  // independently of the parapet, allowing the ditch and the ramp to descend.
  function wall(points,{id,kind='east-masonry',width=.85,top,base,worn=.10,batter=.16,band=0,shadeNose=false,ditchMouths=false,spacing=null,crestShift=null,extraStations=null}){
    const ns=joins(points);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],l=dist(a,b),steps=Math.ceil(l/(spacing??(detail==='full'?1.55:2.5)));
      const station=extraStations?.(i,l),subdivision=station==null?null:
        [...new Set([...Array.from({length:steps+1},(_,j)=>j/steps),station/l])].sort((a,b)=>a-b);
      const normal=[(b.z-a.z)/l,0,(a.x-b.x)/l];
      function profile(j){
        const t=subdivision?.[j]??j/steps,p=mix(a,b,t),n=mix(ns[i-1],ns[i],t),h=top(p)+(noise(p.x,p.z)-.5)*worn;
        const outer=translate(p,n,width/2+batter),inner=translate(p,n,-width/2-batter*.25);
        let foot=(base?base(p):Math.min(grade(outer),grade(inner),grade(p)))-.32;
        // An added crest sample must not introduce a new footing elevation.
        const station=t*steps,lower=Math.floor(station),fraction=station-lower;
        if(subdivision&&fraction>1e-8&&fraction<1-1e-8){
          const footAt=k=>{
            const f=k/steps,q=mix(a,b,f),nn=mix(ns[i-1],ns[i],f);
            return (base?base(q):Math.min(grade(translate(q,nn,width/2+batter)),grade(translate(q,nn,-width/2-batter*.25)),grade(q)))-.32;
          };
          const lo=footAt(lower),hi=footAt(lower+1);
          foot=lo+fraction*(hi-lo);
        }
        const y=Math.max(h,foot+.28),q=crestShift?.(p)??p,at=(w,hh)=>v3(translate(q,n,w),hh);
        return {o:at(width/2,y),i:at(-width/2,y),bo:v3(outer,foot),bi:v3(inner,foot),
          co:at(width/2+.045,y-.04),ci:at(-width/2-.045,y-.04),
          lo:at(width/2+.065,y-band),li:at(-width/2-.065,y-band)};
      }
      if(shadeNose&&i===2)appendCiudadelaToeRest(batch,key('ciudadela-pie-bastion','worn-ashlar'),t=>profile(t*steps),normal,heightAt);
      const pieces=subdivision?subdivision.length-1:steps;
      for(let j=0;j<pieces;j++){
        const u=profile(j),v=profile(j+1),reverse=normal.map(e=>-e);
        const exterior=directedQuad(u.bo,v.bo,v.o,u.o,normal);
        if(shadeNose){
          const k=key(id,kind);
          ciudadelaNoseFace(noseTones,k,buffers.get(k)?.length??0,exterior,u.bo,v.bo,u.o,v.o,i-1+j/steps,i-1+(j+1)/steps);
        }
        face(id,kind,exterior);
        if(!(ditchMouths&&i===1&&appendDitchMouthFace((material,data)=>face(id,material,data),directedQuad,u,v,reverse,j/steps,(j+1)/steps,kind))){
          face(id,kind,directedQuad(v.bi,u.bi,u.i,v.i,reverse));
        }
        face(id,band?'worn-ashlar':kind,directedQuad(u.o,v.o,v.i,u.i,[0,1,0]));
        if(band){
          face(id,'worn-ashlar',directedQuad(u.lo,v.lo,v.co,u.co,normal));
          face(id,'worn-ashlar',directedQuad(u.li,v.li,v.ci,u.ci,reverse));
        }
        if(i===1&&j===0)face(id,kind,directedQuad(u.bo,u.bi,u.i,u.o,[a.x-b.x,0,a.z-b.z]));
        if(i===points.length-1&&j===pieces-1)face(id,kind,directedQuad(v.bo,v.bi,v.i,v.o,[b.x-a.x,0,b.z-a.z]));
      }
    }
    record.walls.push({id,plan:points.map(p=>[p.x,p.z]),width});
  }

  const front=traces.magazineFace, start=front[0],end=front[1],length=dist(start,end);
  const along={x:(end.x-start.x)/length,z:(end.z-start.z)/length},out={x:along.z,z:-along.x};
  const at=(u,v)=>({x:start.x+u*along.x+v*out.x,z:start.z+u*along.z+v*out.z});
  const doors=[length*.30,length*.70].map(u=>({u,base:grade(at(u,.95))+.06}));
  const coping=Math.max(...doors.map(g=>g.base))+4.60;
  // This roof is an earthen platform, carried by a two-bay underground store.
  // The level by the facade comes from the photographed proportions. The rear
  // returns merge with the measured ridge without levelling the whole summit.
  function roofY(p){
    const reach=Math.max(0,-((p.x-start.x)*out.x+(p.z-start.z)*out.z));
    return Math.max(grade(p)+.12,coping-.13+Math.min(reach,18)*.055);
  }
  const bastion='ciudadela-baluarte',magazine='ciudadela-almacenes',ditch='ciudadela-foso';
  const outer=traces['platform-west-north'];
  wall(outer,{id:bastion,width:1.04,batter:.68,worn:.065,top:p=>roofY(p)+.25,band:.30,shadeNose:true});
  wall(traces.coverReturn,{id:bastion,width:.72,batter:.25,worn:.23,top:p=>roofY(p)+.02});
  // The 2015 frontal view and Ricsol 86 show brick remnants above
  // a continuous stone coping, rather than a continuous brick parapet.
  // The ends are visual estimates along the existing crest, not surveyed.
  const brickLine=outer.slice(3,8),brickS=[0];
  for(let i=1;i<brickLine.length;i++)brickS.push(brickS[i-1]+dist(brickLine[i-1],brickLine[i]));
  function brickAt(t){
    const s=t*brickS.at(-1),i=Math.max(1,brickS.findIndex(k=>k>=s));
    return mix(brickLine[i-1],brickLine[i],(s-brickS[i-1])/(brickS[i]-brickS[i-1]));
  }
  for(const [from,to,heights] of [[0,.16,[.40,.53,.39]],[.48,1,[.41,.74,.58]]]){
    const ts=[from,...brickS.slice(1,-1).map(s=>s/brickS.at(-1)).filter(t=>t>from&&t<to),to];
    const part=ts.map(brickAt),hi=p=>{
      const first=dist(part[0],p),last=dist(p,part.at(-1)),t=first/Math.max(.001,first+last);
      return roofY(p)+heights[0]*(1-t)+heights[2]*t+(heights[1]-(heights[0]+heights[2])/2)*4*t*(1-t);
    };
    wall(part,{id:bastion,kind:'gate-brick',width:.49,batter:.02,worn:.045,spacing:1.04,top:hi,base:p=>roofY(p)+.30});
  }

  const roofLoop=[...outer,...front,...traces.coverReturn.slice(1,-1)];
  const triangles=THREE.ShapeUtils.triangulateShape(roofLoop.map(p=>new THREE.Vector2(p.x,p.z)),[]);
  // Midpoint subdivision integrates the source DTM through the middle of the
  // terreplein; the footprint itself is constrained by the visible crests.
  function roofTri(a,b,c,depth=0){
    if(depth<4&&Math.max(dist(a,b),dist(b,c),dist(c,a))>2.8){
      const ab=mix(a,b,.5),bc=mix(b,c,.5),ca=mix(c,a,.5);
      for(const tri of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])roofTri(...tri,depth+1);
      return;
    }
    const order=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)>0?[a,c,b]:[a,b,c];
    face(bastion,'east-earth',order.flatMap(p=>v3(p,roofY(p))));
  }
  for(const [i,j,k] of triangles)roofTri(roofLoop[i],roofLoop[j],roofLoop[k]);

  // Photograph R77: two doorways, individual brick segmental heads, a stone
  // transom spanning each opening, pale stone coping. Each opening is a real
  // void in the front wall with a recessed, barrel-vaulted reveal behind it.
  const orient=-Math.atan2(along.z,along.x);
  const baseY=(u)=>grade(at(u,.75))-.28;
  const xyz=(u,y,v=0)=>v3(at(u,v),y);
  const outside=[out.x,0,out.z],toRoof=[0,1,0];
  function panel(u,v){
    if(v<=u)return;
    const a=xyz(u,baseY(u)),b=xyz(v,baseY(v)),c=xyz(v,coping-.018),d=xyz(u,coping-.018);
    face(magazine,'east-masonry',directedQuad(a,b,c,d,outside));
  }
  const half=.67,depth=2.80;
  let last=0;
  for(const door of doors){
    const {u,base}=door,lo=u-half,hi=u+half,spring=base+3.25;
    if(last>0)shadeCiudadelaStoreFront({batch,key:key(magazine,'east-masonry'),u0:last,u1:lo,base0:baseY(last),base1:baseY(lo),top:coping-.018,xyz,outside,half,detail});
    else {
      const scar=cutCiudadelaStoreScar({emit:data=>face(magazine,'east-masonry',data),batch,key:key('ciudadela-almacenes-muesca','east-masonry'),
        u0:last,u1:lo,base0:baseY(last),base1:baseY(lo),top:coping-.018,doorBase:base,xyz,outside,along,quad:directedQuad});
      if(scar)record.magazineScar=scar;else panel(last,lo);
    }
    last=hi;
    const threshold=base+.025,slices=12;
    for(const side of [-1,1]){
      const x=u+side*half;
      const leg=at(x+side*.105,.04);
      batch.box(key(magazine,'gate-brick'),leg.x,(threshold+spring)/2,leg.z,.21,spring-threshold,.12,orient,.95);
    }
    for(let j=0;j<slices;j++){
      const a=Math.PI*j/slices,b=Math.PI*(j+1)/slices;
      const x=u+half*Math.cos(a),xx=u+half*Math.cos(b),y=spring+.25*Math.sin(a),yy=spring+.25*Math.sin(b);
      face(magazine,'east-masonry',directedQuad(xyz(x,y),xyz(xx,yy),xyz(xx,coping),xyz(x,coping),outside));
      const corners=[xyz(x,y,.05),xyz(xx,yy,.05),xyz(u+(half+.18)*Math.cos(b),spring+.45*Math.sin(b),.05),xyz(u+(half+.18)*Math.cos(a),spring+.45*Math.sin(a),.05)];
      const strip=directedQuad(...corners,outside),arcKey=key(magazine,'gate-brick');
      registerCiudadelaArchUV(archUvs,arcKey,buffers.get(arcKey)?.length??0,strip,corners,j);
      face(magazine,'gate-brick',strip);
    }
    face(magazine,'gallery-ground',directedQuad(xyz(lo,threshold,.10),xyz(hi,threshold,.10),xyz(hi,threshold,-depth),xyz(lo,threshold,-depth),toRoof));
    const c=at(u,.02);
    finishCiudadelaTransom({batch,key:key(magazine,'worn-ashlar'),x:c.x,y:base+2.13,z:c.z,width:2*half+.23,height:.26,depth:.42,yaw:orient,along,outside,left:u>length/2});
    const vault=buildCiudadelaVault({batch,key:kind=>key(magazine,kind),u,base,half,threshold,xyz,along,outside,unitWalk:depth});
    record.magazineOpenings.push({u,width:half*2,threshold,center:xyz(u,base+1.07,.08),eye:xyz(u,base+1.7,8),transom:base+2.13,spring,reveal:depth,vault});
  }
  panel(last,length);
  buildCiudadelaCoping({batch,material:key(magazine,'worn-ashlar'),length,coping,at,yaw:orient});
  appendCiudadelaVisibleRail({batch,material:keyFor('ciudadela',magazine,'modern','metal'),length,coping,at,yaw:orient});
  record.magazine={front:front.map(p=>[p.x,p.z]),width:length,roof:coping,source:'Ricsol 77–79, 81; georeferencing and chamber depth approximate'};

  // Opposite lips of the western ditch. The mapped opening remains visibly
  // open, and the inside toe follows the measured bare-earth ditch floor.
  for(const tr of ['ditchWest','ditchEast','counter']){
    const pts=traces[tr];
    const top=p=>{
      const raw=grade(p)+(tr==='counter'?.86:1.22);
      if(tr==='counter'){
        // Keep the junctions with the transverse wall and the southern
        // return. Only the exposed middle of this existing masonry strip
        // rises to the ICV surface, not the dry ditch or its walking grade.
        const a=pts[1],b=pts[2],dx=b.x-a.x,dz=b.z-a.z;
        const length=Math.hypot(dx,dz),u=((p.x-a.x)*dx+(p.z-a.z)*dz)/length;
        if(u<=4.2||u>=length)return raw;
        const t=clamp(Math.min((u-4.2)/1.05,(length-u)/1.20),0,1);
        const crest=166.97+.28*clamp((u-3.1)/3.2,0,1);
        const prior=raw+Math.max(0,crest-raw)*t*t*(3-2*t);
        // Original ICV 2015 class-6 returns retain the narrow crest up to
        // the last sliver before the bend (167.40–167.50 m). The short
        // arm after the bend remains low; this is not a continuous parapet.
        const s=clamp(Math.min((u-6.55)/1.10,(length-u)/.48),0,1);
        const cap=167.32+.14*clamp((u-6.55)/1.90,0,1);
        return prior+Math.max(0,cap-prior)*s*s*(3-2*s);
      }
      // CNIG MDS50 (2023), along the masonry crest visible in ICV 2025.
      // Keep the first corner isolated from the higher perimeter crest.
      // The short fall at the open western end is transitional, not a
      // measured step. Neither wall changes its footprint or the floor.
      const along=dist(pts[0],p),remain=dist(pts.at(-1),p);
      if(tr==='ditchEast')return 166.31+.33*clamp(along/3.5,0,1);
      const f=clamp(along/2.1,0,1),w=f*f*(3-2*f);
      const end=clamp(remain/1.30,0,1);
      return raw+w*end*(166.59-raw);
    };
    wall(pts,{id:ditch,width:.85,batter:.22,worn:.20,ditchMouths:tr==='ditchWest',top,
      extraStations:tr==='counter'?(i,l)=>i===2?l-.49:null:null});
  }
  // A few remains are only foundations; the successive cross-walls on the
  // northern terrace are distinctly unlike the high battered southern skirt.
  const rooms='ciudadela-dependencias',south='ciudadela-cortina';
  wall(traces['platform-south-curtain'],{id:south,width:1.45,batter:.32,worn:.35,top:p=>grade(p)+2.42});
  // A separate, higher curtain visible in all five orthophotos. Sample the
  // masonry, not the floor strip between it and the outer retaining wall.
  const westReturn=traces.southWestReturn,wa=westReturn[0],wb=westReturn.at(-1),wx=wb.x-wa.x,wz=wb.z-wa.z;
  const returnCrest=p=>{
    const t=clamp(((p.x-wa.x)*wx+(p.z-wa.z)*wz)/(wx*wx+wz*wz),0,1);
    const target=161.12-1.22*clamp((t-.14)/.64,0,1)-.62*clamp((t-.84)/.12,0,1);
    const f=clamp(Math.min(t/.18,(1-t)/.13),0,1),raw=grade(p)+1.95;
    const previous=raw+f*f*(3-2*f)*(target-raw);
    // The central exposed high strip is level in the dense 2023 surface.
    // Fade back into the existing endpoints, not the higher northern arm.
    const blend=clamp(Math.min((t-.18)/.16,(.93-t)/.13),0,1);
    const level=160.60-.067*clamp((t-.34)/.46,0,1);
    return previous+blend*blend*(3-2*blend)*(level-previous);
  };
  // Register only the upper ribbon, following the slanted masonry band
  // visible in ICV 2021/25 and CNIG MDS. The lower toes and both junctions
  // keep their previous positions; there is no new navigable strip.
  const returnShift=p=>{
    const t=clamp(((p.x-wa.x)*wx+(p.z-wa.z)*wz)/(wx*wx+wz*wz),0,1);
    const smooth=u=>{const x=clamp(u,0,1);return x*x*(3-2*x);};
    const m=(1.87-.22*t)*smooth(t/.11)*smooth((1-t)/.10);
    return {x:p.x+m,z:p.z};
  };
  wall(westReturn,{id:south,width:1.17,batter:.22,worn:.24,top:returnCrest,crestShift:returnShift});
  const wallHeights=[
    ['north-west-cell-wall',1.40],['north-small-remnant',.64],['north-centre-cell-walls',1.34],
    ['north-east-cell-walls',1.46],['north-east-short-remains',.55],['northLow',.32],
    ['northSplitFoot',.68],['northRimWest',.39],['northMiddleLintel',.35],['eastUpperCell',1.07],
    ['east-cell-north',2.18],['east-dividing-wall',2.72],['east-cell-south',1.91],['eastEnd',2.16],
    ['eastSill',1.22],['eastStub',1.72],['centreEastFoundation',.26],['centreWestTrace',.22]];
  for(const [tr,h] of wallHeights){
    const pts=traces[tr],total=dist(pts[0],pts.at(-1));
    const height=p=>{
      const t=clamp(dist(pts[0],p)/total,0,1),lost=h>.7?.72*Math.exp(-((t-.71)**2)/.022):.15;
      return grade(p)+h*(1-lost);
    };
    if(tr==='north-west-cell-wall'){
      // The visible north-west partition rises from a low southern return,
      // stays nearly level across the middle, then drops at the north rim.
      // Keep the plan and connections fixed; only calibrate the measured crest.
      const knots=[[0,165.48],[.061,166.78],[.100,167.42],[.250,167.51],
        [.420,167.48],[.620,167.30],[.790,167.19],[.872,166.64],[.934,166.33],[1,166.10]];
      const crest=p=>{
        const t=clamp(dist(pts[0],p)/total,0,1);
        const j=knots.findIndex(([u])=>u>=t);
        if(j<=0)return knots[j===0?0:knots.length-1][1];
        const [u,h]=knots[j-1],[v,k]=knots[j];return h+(k-h)*(t-u)/(v-u);
      };
      wall(pts,{id:rooms,kind:'east-masonry',width:.86,batter:.15,worn:.11,top:crest,spacing:.56});
      continue;
    }
    if(tr==='north-centre-cell-walls'){
      // In the orthophotos the adjacent long partition is lower than the
      // west one. The paired CNIG surfaces show a level crest on the straight
      // run, dropping to the north. Do not extrapolate onto its short return.
      const lead=dist(pts[0],pts[2]);
      const crest=p=>{
        const run=dist(pts[0],p);
        const flat=166.10-.055*Math.exp(-((run-6.15)**2)/3.2);
        const north=flat-1.10*(1-clamp(run/.75,0,1));
        const south=clamp((lead-run)/.95,0,1);
        return height(p)+(north-height(p))*south*south*(3-2*south);
      };
      wall(pts,{id:rooms,kind:'east-masonry',width:.86,batter:.15,worn:.10,top:crest,spacing:.48});
      continue;
    }
    if(tr==='north-small-remnant'){
      // Three ICV orthophotos and the paired 2023 CNIG surfaces show a raised
      // stub, then a real break before northSplitFoot. Calibrate only this stub.
      const crest=p=>{
        const t=clamp(dist(pts[0],p)/total,0,1);
        return 165.57+.56*clamp(t/.23,0,1)-.91*clamp((t-.85)/.15,0,1);
      };
      wall(pts,{id:rooms,kind:'rubble',width:1.10,batter:.12,worn:.10,top:crest});
      continue;
    }
    wall(pts,{id:rooms,kind:h>.8?'east-masonry':'rubble',width:h>.8?.86:.49,batter:h>.8?.15:.08,worn:h>.8?.29:.14,top:height});
  }
  for(const [k,pos] of buffers){
    const offset=batch.parts.get(k)?.uv.length??0;
    ciudadelaNoseRaw(batch,k,pos,noseTones.get(k));applyCiudadelaArchUV(batch,k,offset,archUvs.get(k));
  }
  record.bastion={westNose:outer.slice(2,9).map(p=>[p.x,p.z]),roofFootprint:roofLoop.map(p=>[p.x,p.z])};
  qa.ciudadela=record;
  return record;
}
