import {appendSanFernandoDividerSkin} from './castle-san-fernando-divider-skin.js';
import {splitSanFernandoRamp,appendSanFernandoRampAnchor} from './castle-san-fernando-rampa.js';
import {buildSanFernandoTalud} from './castle-san-fernando-talud.js';
import {shadeSanFernandoDoor,sanFernandoDoorBandTint} from './castle-san-fernando-door.js';

// Present west and south faces of San Fernando. OSM perimeter, IGN PNOA-MA,
// Ricsol views 49, 55–60 and 74, and the published IPCE restoration photographs.
// Widths, levels, loophole spacing and the height of the visible hatch are estimates.
const outlineStart = [-.2818659,39.6759834], outlineEnd = [-.2796268,39.6754067];
const coordsKey = ([lon,lat]) => lon.toFixed(7)+','+lat.toFixed(7);
// This predicate operates on a segment of the existing ordered castle ring.
// Checking its endpoints avoids swallowing another wall across the same bounds.
const westCurtain = [
  outlineStart,[-.2814131,39.675989],[-.2814099,39.675942],[-.281346,39.6759468],
  [-.2812969,39.675803],[-.2812809,39.6757496],[-.2813255,39.6757425],
  [-.2813139,39.6757066],[-.2812962,39.6756913],[-.2812764,39.6756912],
  [-.2812578,39.675707],[-.281199,39.6754615],[-.2809317,39.6754822],
  [-.2808424,39.675453],[-.2806288,39.6755176],[-.280476,39.6755361],
  [-.2802349,39.6755261],[-.2801827,39.6754716],[-.2800822,39.6754811],
  [-.2796442,39.6754096],outlineEnd
];
const perimeterKeys = new Set(westCurtain.slice(1).map((b,i)=>coordsKey(westCurtain[i])+'>'+coordsKey(b)));
export const isSanFernandoPerimeterSegment = (a,b)=>perimeterKeys.has(coordsKey(a)+'>'+coordsKey(b));
export const SAN_FERNANDO_REPLACED_WALL_IDS = new Set(['82898185']);

// Short rail and retaining toe on the exposed, downhill edge of the ascent.
// Offset is measured against the existing walking strip, away from its centre.
const rampEdge = [
  [-.28033733,39.67571725],[-.28055367,39.67575642],[-.2807405,39.67579257],
  [-.28090963,39.6758468],[-.28112203,39.67592362],[-.281301,39.67598237]
];
const dividingWall = [[-.280722,39.6758834],[-.2800635,39.6757655],[-.2797563,39.6757707]];
const exposedTraces = [
  [[-.28128133,39.67582571],[-.281183,39.67585132]],
  [[-.28125577,39.67578052],[-.28113383,39.67576546]],
  [[-.2794897,39.67556813],[-.2793953,39.67558771]]
];
// Exterior roof corners registered on the 2025 true orthophoto. The old
// rectangle included the end shadows and a patch of adjacent ground.
const hatch = [[-.2811387449,39.6757198422],[-.2810445633,39.6757343781],[-.2810396158,39.6757066299],[-.2811345894,39.6756902962]];
const hatchHeightAnchor=[-.28109057,39.675712735];
// Only the pale low rib visible outside the east end in Burchell 102 (2017)
// and Aparici (2025). ICV 2024/25 register this arm, not an opening or steps.
const hatchEastReturn = [[-.2810426735,39.6757108161],[-.2810230218,39.6757125177],
  [-.2810232512,39.6757155860],[-.2810430158,39.6757139771]];
const mix=(a,b,t)=>a+(b-a)*t;

// A continuous mitred ribbon in the local XZ plane; positive cross offsets
// point into the plaza on its clockwise perimeter.
function wallAxis(points) {
  const sections=[], normals=[], at=[0];
  for(let i=1;i<points.length;i++){
    const a=points[i-1], b=points[i], length=Math.hypot(b.x-a.x,b.z-a.z);
    sections.push({a,b,length});
    normals.push({x:(b.z-a.z)/length,z:(a.x-b.x)/length});
    at.push(at[i-1]+length);
  }
  const corners=points.map((_,i)=>{
    const a=normals[Math.max(0,i-1)], b=normals[Math.min(i,normals.length-1)];
    const divisor=Math.max(.60,1+a.x*b.x+a.z*b.z);
    return {x:(a.x+b.x)/divisor,z:(a.z+b.z)/divisor};
  });
  const length=at.at(-1);
  function point(u,v=0){
    u=Math.min(Math.max(0,u),length);
    let i=0;while(i<sections.length-1 && u>at[i+1])i++;
    const {a,b,length:span}=sections[i], t=(u-at[i])/span;
    return {x:mix(a.x,b.x,t)+mix(corners[i].x,corners[i+1].x,t)*v,
            z:mix(a.z,b.z,t)+mix(corners[i].z,corners[i+1].z,t)*v};
  }
  return {point,length,at};
}

function shell(batch,key,bottom,top,tint,topSkin=true,innerFinish=null){
  const corners=[...bottom,...top], vertices=[];
  const inner=[2,3,7,2,7,6];
  for(const i of [...(topSkin?[4,5,6,4,6,7]:[]), 0,3,2,0,2,1, 0,1,5,0,5,4, 1,2,6,1,6,5, ...(innerFinish?[]:inner), 3,0,4,3,4,7]) vertices.push(...corners[i]);
  batch.raw(key,vertices,tint);
  if(innerFinish)innerFinish(batch,key,inner.map(i=>corners[i]),tint);
}
function gateFinish(datum,{step=.43,thin=.026,contrast=.88,first=-Infinity,last=Infinity}={}){
 // Photographs show fine horizontal lines in the pale repaired face
 // on the plaza side. Subdivide the existing two triangles without
 // introducing relief, and leave the lintel and masonry below intact.
 return (batch,key,face,tint)=>{
  function cut(poly,y,above){
   const out=[];
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length],ina=above?a[1]>=y:a[1]<=y,inb=above?b[1]>=y:b[1]<=y;
    if(ina)out.push(a);
    if(ina!==inb){const t=(y-a[1])/(b[1]-a[1]);out.push(a.map((x,k)=>mix(x,b[k],t)));}
   }
   return out;
  }
  for(const tri of [face.slice(0,3),face.slice(3)]){
   const lo=Math.min(...tri.map(p=>p[1])),hi=Math.max(...tri.map(p=>p[1]));
   function strip(a,b,shade){
    if(b-a<1e-6)return;
    const poly=cut(cut(tri,a,true),b,false),positions=[];
    for(let i=1;i+1<poly.length;i++)positions.push(...poly[0],...poly[i],...poly[i+1]);
    if(positions.length)batch.raw(key,positions,shade);
   }
   let start=lo;
   for(let k=Math.max(first,Math.floor((lo-datum)/step));k<=last&&datum+k*step<hi;k++){
    const a=Math.max(lo,datum+k*step),b=Math.min(hi,datum+k*step+thin);
    if(b<=a)continue;
    strip(start,a,tint);strip(a,b,tint*contrast);start=b;
   }
   strip(start,hi,tint);
  }
 };
}
function segmentBeam(THREE,batch,key,a,b,size,tint) {
  const start=new THREE.Vector3(...a), finish=new THREE.Vector3(...b), delta=finish.clone().sub(start), length=delta.length();
  if(length<.01) return;
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),delta.divideScalar(length));
  batch.geometry(key,batch.boxGeo,new THREE.Matrix4().compose(start.lerp(finish,.5),q,new THREE.Vector3(length,size,size)),tint);
}

export function buildSanFernando({THREE,batch,keyFor,project,heightAt,qa,detail='full'}){
  const full=detail==='full', key=(component,kind,period='unknown')=>keyFor('san-fernando',component,period,kind);
  const axisOf=coordinates=>wallAxis(coordinates.map(c=>project(...c)));
  const yAt=(axis,u,v)=>{const p=axis.point(u,v);return heightAt(p.x,p.z);};
  const position=(axis,u,v,h)=>{const {x,z}=axis.point(u,v);return [x,typeof h==='function'?h(u,v,x,z):h,z];};
  function slab(axis,material,u0,u1,v0,v1,lower,upper,tint=1,options={}){
    // This short crest sits outside the mapped ring. Apply the observed
    // horizontal bend to the masonry only, preserving both junctions.
    const inset=options.profileOffset??(()=>0);
    if(u1-u0<.001)return;
    const {batter=0,innerStart=u0,innerEnd=u1}=options;
    function corners(y,outside,inside){
      return [[u0,outside],[u1,outside],[innerEnd,inside],[innerStart,inside]].map(([u,v])=>position(axis,u,v+inset(u),y));
    }
    shell(batch,material,corners(lower,v0-batter,v1+batter*.25),corners(upper,v0,v1),tint,options.topSkin!==false,options.innerFinish);
  }

  const curtain=axisOf(westCurtain), {at}=curtain;
  const west='san-fernando-muralla-oeste',south='san-fernando-baluarte-sur';
  const report={perimeterM:curtain.length,threshold:{osmNode:'6864432255',coordinate:westCurtain[4]},loopholes:0,openEmbrasures:0,railLengthM:0};
  // The high and low ends of each restoration terrace are based on ground
  // inside the fortification. The outward slope remains exposed below its foot.
  const datum=(u,v)=>yAt(curtain,u,v);
  const high=datum(at[1]*.6,3.2)+2.6, shoulder=datum(at[4],2.6)+4.7,
        nose=datum(at[10],2)+3.9, base=datum(at[11]+5,5.8)+2.2;
  const benchmarks=[
    [at[0],high],[at[1],high-.35],[at[3],high-1.25],[at[4],shoulder],
    [at[5],nose+.4],[at[10],nose],[at[11],base],[at[12],base+.15],
    [at[15],datum(at[15],4)+1.6],[at[18],datum(at[18],3.5)+1.35],
    [at.at(-1),datum(at.at(-1),2)+2.15]
  ];
  function deck(u){
    let j=1;while(j<benchmarks.length-1&&u>benchmarks[j][0])j++;
    const [s,a]=benchmarks[j-1],[e,b]=benchmarks[j];
    return mix(a,b,(u-s)/(e-s));
  }
  const g0=at[4]-1.18,g1=at[4]+1.18;
  const gateFloor=Math.max(datum(at[4],1.1),datum(at[4],2.4))+.08, gateHead=gateFloor+2.60;
  // Lower south curtain near the Antiquarium. Set the crest of the
  // masonry ribbon visible in ICV 2025 against the 2023 CNIG MDS.
  // Keep the existing route above the wall and fade the unobserved roof join.
  const southCrest=[
    [[0,144.44],[.30,144.71],[1,144.57]],
    [[0,144.57],[.70,144.60],[1,145.92]],
    [[0,145.92],[.12,146.52],[.45,146.44],[.82,146.09],[1,146.12]],
    [[0,146.12],[1,146.22]]
  ];
  function registeredSouthDeck(part,s,raw,crownAboveDeck){
    if(part<16||part>19)return raw;
    const t=Math.max(0,Math.min(1,(s-at[part])/(at[part+1]-at[part])));
    const a=southCrest[part-16],i=Math.max(1,a.findIndex(([u])=>u>=t));
    const [x0,y0]=a[i-1],[x1,y1]=a[i],y=mix(y0,y1,(t-x0)/(x1-x0));
    const d=Math.min(1,Math.max(0,(s-at[16])/1.9));
    return mix(raw,y-crownAboveDeck,d*d*(3-2*d));
  }
  const adarveFoot=24.36,adarveHead=26.58,adarveInner=2.775,adarveEdge=3.80;
  const adarveFinish=28.98;
  let adarveDeck=null;
  function buildBay(u,v,index,part,component,profile,wallWidth,slots){
    const mid=(u+v)/2, span=v-u, inPortal=mid>g0&&mid<g1;
    let d0=profile?deck(mid):deck(u), d1=profile?d0:deck(v);
    if(inPortal){d0=Math.max(d0,gateHead+.40);d1=Math.max(d1,gateHead+.40);}
    // The ~38 m curtain west of the Antiquarium has a continuous coping
    // after the 2017 emergency consolidation (ICV 2018-2025 coverage).
    // Do not repeat the battery embrasures on this repaired run.
    const plain=part===13||part===15||part===17||part===18||part===19;
    const top=s=>{
      const raw=mix(d0,d1,(s-u)/span);
      if(part===0){
        // The last third of the outer parapet is lower than the long first
        // run. ICV separates the exterior ribbon from the path behind it.
        // Adjust the masonry silhouette; keep both ends and every opening.
        const m=s-at[0],l=at[1]-at[0],ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
        const f=ease((m-23.35)/1.92)*ease((l-m)/3.35);
        const crest=154.83+.24*ease((33.0-m)/10.5)-.12*ease(1-Math.abs(m-27.12)/2.17);
        return mix(raw,crest-(slots?1.73:1.20),f);
      }
      if((part===1||part===2)&&!inPortal){
        // The small return and adjacent landing share the same lower edge.
        // On the return blend down only after leaving the taller corner.
        const level=154.70-(slots?1.73:1.20);
        if(part===2)return level;
        const t=(s-at[1])/(at[2]-at[1]),f=Math.max(0,Math.min(1,(t-.36)/.49));
        return mix(raw,level,f*f*(3-2*f));
      }
      if(part===3&&!inPortal){
        // Retain every existing break and opening on the descending wall.
        // CNIG sections along the outer masonry, checked in ICV orthophotos,
        // support higher levels on the lower half, not a change to the path.
        const offsets=[0,0,0,.42,.90,1.30,1.62,1.12];
        const i=Math.min(7,Math.max(0,Math.floor(8*(mid-at[3])/(at[4]-at[3]))));
        return raw+offsets[i];
      }
      if(part===10||part===11){
        // The lower enclosure has a broad crest below the west salient.
        // Match the visible masonry band, not the inner floor or cover.
        if(part===10)return 139.59-1.20;
        const t=Math.max(0,Math.min(1,(s-at[11])/(at[12]-at[11])));
        const crest=mix(139.59,140.58,Math.max(0,(t-.67)/.33));
        const w=Math.min(1,(at[12]-s)/2.0);
        return mix(raw,crest-1.20,w*w*(3-2*w));
      }
      if(part>=5&&part<=9){
        // The small return below the green door is a continuous upper
        // masonry band in the 2025 orthophoto. The interior ground/cover
        // can contaminate the higher 2023 MDS samples; use the wall strip.
        const k=Math.max(0,Math.min(1,(s-at[5])/(at[10]-at[5])));
        return mix(145.58,145.60,k)-(slots?1.73:1.20);
      }
      if(part===13){
        // Narrow lower parapet, separate from the wide west platform.
        // Recover the low middle and the rise towards the eastern end.
        const m=s-at[13],length=at[14]-at[13];
        const pts=[[0,139.40],[2.5,138.79],[4.3,138.23],[7.2,138.42],[9.6,138.61],
          [10.8,139.84],[12.6,141.05],[16.0,141.10],[length,140.90]];
        const k=Math.max(1,pts.findIndex(([u])=>u>=m)),[u0,h0]=pts[k-1],[u1,h1]=pts[k];
        const crest=mix(h0,h1,Math.min(1,Math.max(0,(m-u0)/(u1-u0))));
        const f=Math.max(0,Math.min(1,m/1.7,(length-m)/1.7));
        return mix(raw,crest-.87,f*f*(3-2*f));
      }
      if(part===14){
        // The narrow outer stone ribbon continues east above the interior
        // ground. Keep the existing axis, widths and terminal connections.
        const m=s-at[14],l=at[15]-at[14],t=Math.max(0,Math.min(1,m/l));
        const crest=141.06+.58*Math.pow(t,2.1);
        const f=Math.max(0,Math.min(1,m/1.6,(l-m)/1.8));
        return mix(raw,crest-1.20,f*f*(3-2*f));
      }
      if(part===15){
        // The long plain panel is lower than the shoulder to either side.
        // Match the near-axis stone ribbon, not the terrace behind it.
        const m=s-at[15],l=at[16]-at[15];
        const pts=[[0,139.95],[2.5,139.27],[3.6,138.94],[7.2,138.94],
          [8.4,139.10],[14.5,139.15],[15.6,139.76],[18.2,140.13],[l,140.56]];
        const k=Math.max(1,pts.findIndex(([u])=>u>=m)),[u0,h0]=pts[k-1],[u1,h1]=pts[k];
        const crest=mix(h0,h1,Math.max(0,Math.min(1,(m-u0)/(u1-u0))));
        const f=Math.max(0,Math.min(1,m/2.1,(l-m)/1.95));
        return mix(raw,crest-.87,f*f*(3-2*f));
      }
      return registeredSouthDeck(part,s,raw,plain?.87:1.20);
    };
    const lower=inPortal?gateHead:(s,side,x,z)=>Math.min(heightAt(x,z),datum(s,wallWidth*.5),top(s)-.15)-.38;
    const profileOffset=part===14 ? s=>{
      const m=s-at[14],length=at[15]-at[14];
      const f=Math.max(0,Math.min(1,m/3.2,(length-m)/3.2));
      return -1.0*f*f*(3-2*f);
    }:undefined;
    const repaired=part<11;
    const face=inPortal?'worn-ashlar':repaired&&((part>=4&&part<=9)||part===0||part===10)?'east-render':'east-masonry';
    slab(curtain,key(component,face),u,v,-.15,wallWidth,lower,top,.90+(index%5)*.018,{batter:inPortal?0:.42,profileOffset});
    // The cordon and cap in photographs turn with the outer face; the adarve
    // between this coping and the steps is physically behind the parapet.
    const curb=s=>top(s)+.15;
    if(part===0&&u<=adarveHead&&adarveHead<=v){
      // Use the same straight facet as the wall coping, not a second height.
      adarveDeck=mix(curb(u),curb(v),(adarveHead-u)/span);
    }
    slab(curtain,key(component,'worn-ashlar'),u,v,-.21,wallWidth+.025,top,curb,.88,{profileOffset});
    const sillHeight=slots ? .67 : .47, parapetDepth=slots ? .82 : .72;
    const crownHeight=slots ? 1.58 : 1.05;
    // The coping spans each end bay as a straight facet. Use that same
    // profile for its smaller parapet pieces so the end blocks sit on it.
    const facetEnd=(part===14&&(u===at[14]||v===at[15]))||
      (part===16&&index===1)||
      (part===0&&(index===12||index===13||index===18||index===19))||
      (part===1&&(index===2||index===3));
    const copingAt=facetEnd?s=>mix(curb(u),curb(v),Math.max(0,Math.min(1,(s-u)/span))):curb;
    // On the eighth south bay the sill shell follows its straight facet.
    // Fit the block bottoms to that shell without recutting the silhouette.
    const seat=part===11&&index===8
      ?s=>mix(curb(u),curb(v),Math.max(0,Math.min(1,(s-u)/span)))+sillHeight
      :s=>copingAt(s)+sillHeight;
    const sill=seat,crest=s=>copingAt(s)+crownHeight;
    const parapet=key(component,repaired?'east-render':'east-masonry');
    slab(curtain,parapet,u,v,-.18,parapetDepth,curb,sill,.96,{profileOffset});
    // Use the registered oblique pattern on the low west battery only;
    // its original lower wall, ashlar line and sill stay unchanged.
    if(part===10)return;

    // Plain runs survive between the batteries on the southern skyline.
    if(span<1.62||plain){
      slab(curtain,parapet,u,v,-.18,parapetDepth,sill,plain?s=>sill(s)+.25:crest,.96,{profileOffset});
      return;
    }
    const gap=slots ? .20 : Math.min(1.2,.40*span), splay=slots ? .18 : .12;
    slab(curtain,parapet,u,mid-gap/2,-.18,parapetDepth,sill,crest,.98,{innerEnd:mid-gap/2-splay,profileOffset});
    slab(curtain,parapet,mid+gap/2,v,-.18,parapetDepth,sill,crest,.96,{innerStart:mid+gap/2+splay,profileOffset});
    if(slots){
      slab(curtain,key(component,'worn-ashlar'),mid-gap/2,mid+gap/2,-.18,parapetDepth,s=>crest(s)-.30,crest,.85,{innerStart:mid-gap/2-splay,innerEnd:mid+gap/2+splay,profileOffset});
      report.loopholes++;
    }else report.openEmbrasures++;
  }
  // The Ricsol approach views (56 and 74) show broad, solid steps on
  // this short face, not a row of regularly spaced gun ports. Preserve the
  // high open parapet further up and the low corner beyond the green door.
  // Relative heights and step positions are visual estimates, not site levels.
  const gateFace='san-fernando-frente-puerta-verde',gateEdge=at[4];
  // Absolute crest estimates (including the cap): preserve the same
  // photographed breaks, door floor, jambs and lintel.
  const gateSteps=[
    [gateEdge-1.72,gateEdge-.52,148.48],
    [gateEdge-.52,gateEdge+2.88,147.74],
    [gateEdge+2.88,gateEdge+5.10,147.56],
    [gateEdge+5.10,at[5],146.55]
  ];
  const gateStart=gateSteps[0][0],gateEnd=gateSteps.at(-1)[1];
  function solidGateStep(u,v,topLevel){
    const cuts=[u,...[g0,g1].filter(s=>s>u+1e-8&&s<v-1e-8),v];
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i],inGate=(a+b)*.5>g0&&(a+b)*.5<g1;
      const bottom=inGate?gateHead:(s,side,x,z)=>Math.min(heightAt(x,z),datum(s,1.4),topLevel-.175)-.35;
      // The lime-toned repaired plane is distinct from the rougher basal stones.
      const band=inGate?gateHead:((s,side,x,z)=>Math.min(topLevel-.25,Math.max(gateFloor+.60,heightAt(x,z)+.82)));
      if(!inGate)slab(curtain,key(gateFace,'east-masonry'),a,b,-.15,2.8,bottom,band,.93,{batter:.25});
      slab(curtain,key(gateFace,'east-render'),a,b,-.15,2.8,band,topLevel,.95,{innerFinish:gateFinish(gateHead+.10)});
      slab(curtain,key(gateFace,'worn-ashlar'),a,b,-.172,2.823,topLevel,topLevel+.09,.84);
    }
  }
  for(let i=0;i<at.length-1;i++){
    const a=at[i],b=at[i+1],comp=i<11?west:south;
    const slots=i<11 && i!==10, width=i>=5&&i<=9?1.5:i<11?2.8:2.25;
    const count=Math.max(1,Math.round((b-a)/(slots?2.04:3.0)));
    const cuts=Array.from({length:count+1},(_,n)=>mix(a,b,n/count));
    for(const edge of [g0,g1,gateStart,gateEnd])if(edge>a+1e-8&&edge<b-1e-8)cuts.push(edge);
    cuts.sort((a,b)=>a-b);
    // Keep the original subdivision and seed indices outside the treated face.
    for(let n=1;n<cuts.length;n++){
      const mid=(cuts[n-1]+cuts[n])*.5;
      if(mid>gateStart&&mid<gateEnd)continue;
      buildBay(cuts[n-1],cuts[n],n,i,comp,i>=3&&i<=10,width,slots);
    }
  }
  // Existing stone flight at the quiebro of the first curtain segment.
  // IPCE sheet 1.2.1, aligned against ICV 2025, fixes this part of the wall.
  // The documented height change and existing terrain bound an illustrative
  // profile. Do not mix it with the lower green-door flight or cover.
  const adarve='san-fernando-escalera-adarve';
  const foot=adarveFoot, crestU=adarveHead, upperEnd=adarveFinish;
  const inner=adarveInner, edge=adarveEdge;
  const rampFoot=datum(foot,edge+.28);
  // Let the first tread clear the adjoining graded surface without changing
  // the existing route. Keep the top tied to the measured model coping.
  const toeGrade=Math.max(datum(foot+.16,inner+.37),datum(foot+.16,edge-.15));
  const crest=adarveDeck??(rampFoot+1.32);
  const stairBase=Math.min(crest-.94,Math.max(151.47,rampFoot+.02,toeGrade-.065));
  const rise=Math.max(.94,Math.min(1.67,crest-stairBase));
  const tops=[.167,.333,.523,.674,.848,1].map(f=>rise*f);
  const ends=[foot,24.72,25.09,25.47,25.81,26.24,crestU];
  const stepTints=[.91,.96,.93,1.01,.92,.99];
  const face=key(adarve,'east-masonry');
  const railKey=key(adarve,'shelter-grey','modern');
  for(let n=0;n<tops.length;n++){
    const u=ends[n],v=ends[n+1], top=stairBase+tops[n];
    const front=edge+([0,.025,-.025,.018,-.015,0][n]);
    const bury=(s,o,x,z)=>Math.min(top-.09,heightAt(x,z)-.16);
    slab(curtain,face,u,v,inner,front,bury,top-.10,.94+(n%3)*.035,{topSkin:false});
    slab(curtain,key(adarve,n<3?'blue-limestone':'worn-ashlar'),u,v,inner,front,top-.10,top,stepTints[n]);
  }
  const adarveLanding=stairBase+rise;
  slab(curtain,face,crestU,upperEnd,inner,edge,
    (s,o,x,z)=>Math.min(adarveLanding-.12,heightAt(x,z)-.16),adarveLanding-.09,.94,{topSkin:false});
  slab(curtain,key(adarve,'worn-ashlar'),crestU,upperEnd,inner,edge,adarveLanding-.09,adarveLanding,.97);
  const railV=edge-.075;
  const posts=[[foot+.16,stairBase+tops[0]],[ends[3]+.16,stairBase+tops[3]],
    [crestU+.10,adarveLanding],[upperEnd-.075,adarveLanding]];
  for(let i=0;i<posts.length;i++){
    const [u,h]=posts[i],p=position(curtain,u,railV,h-.016);
    segmentBeam(THREE,batch,railKey,p,[p[0],h+.89,p[2]],.039,1.02);
    if(i===0)continue;
    const [a,y]=posts[i-1];
    for(const level of [.46,.89])
      segmentBeam(THREE,batch,railKey,position(curtain,a,railV,y+level),position(curtain,u,railV,h+level),level>.8?.039:.026,1.02);
  }
  report.adarveStair={start:foot,end:upperEnd,base:stairBase,landing:adarveLanding,
    treads:tops.length,guardPosts:posts.length,coping:adarveDeck,
    copingGap:adarveDeck===null?null:adarveLanding-adarveDeck,accessible:false,approximate:true};

  // The five diagonal traces in the western arm agree in the ICV 2025
  // true orthophoto and PNOA 2015/2024. The interior line is registered in
  // metres then normalized to the local scene axis; widths and recess floor
  // are interpretive. The pre-existing parapet sill/crest limit levels.
  const westLowLength=at[11]-at[10], westLowScale=westLowLength/27.728;
  const westLowDivisions=[2.35,6.93,11.38,16.0,20.60];
  report.openEmbrasures+=westLowDivisions.length;
  const westLowComponent='san-fernando-bateria-oeste-remate';
  const lowPoint=(u,v,h)=>position(curtain,at[10]+u*westLowScale,v,h);
  const lowInnerWidth=2.50,lowOuterWidth=-.18,lowSill=139.01,lowBase=138.52;
  // The axis helper returns a mitred offset at each endpoint. Correct the
  // station of every inner and outer edge in that frame; applying an oblique
  // offset directly to the centreline station would shift the inner cuts
  // several metres toward the gate. Preserve the unchanged terminal mitres.
  const westStart=curtain.point(at[10]),westEnd=curtain.point(at[11]);
  const westT={x:(westEnd.x-westStart.x)/westLowLength,z:(westEnd.z-westStart.z)/westLowLength};
  const westN={x:westT.z,z:-westT.x};
  const components=(s,p)=>{
    const q=curtain.point(s,1),x=q.x-p.x,z=q.z-p.z;
    return {u:x*westT.x+z*westT.z,v:x*westN.x+z*westN.z};
  };
  const m0=components(at[10],westStart),m1=components(at[11],westEnd);
  const inverseStation=(u,v,side)=>{
    const k=.55, L=westLowLength, target=(u+2.50*k)*westLowScale;
    const edge=.35+.09*(2.50-v)/2.68;
    const s=(target+side*edge*westLowScale-v*(m0.u+k*m0.v))/(1+v*(m1.u-m0.u+k*(m1.v-m0.v))/L);
    return Math.max(.001,Math.min(L-.001,s))/westLowScale;
  };
  const edges=westLowDivisions.map(u=>({a:v=>inverseStation(u,v,-1),b:v=>inverseStation(u,v,1)}));
  // Continuous lower fabric, set back from the sill of the five recesses.
  slab(curtain,key(westLowComponent,'east-masonry'),at[10],at[11],.72,lowInnerWidth,lowBase,lowSill,.88);
  const top=(v,u)=>{
    const t=(v-lowOuterWidth)/(lowInnerWidth-lowOuterWidth);
    return 139.59-t*(.045+.032*Math.sin(u*.39+.4));
  };
  for(let i=0;i<=edges.length;i++){
    const L=i===0?()=>0:edges[i-1].b,R=i===edges.length?()=>27.728:edges[i].a;
    const part=(n,f,w0,w1)=>{
      const A=lowPoint(L(w0),w0,lowSill),B=lowPoint(R(w0),w0,lowSill),
        C=lowPoint(R(w1),w1,lowSill),D=lowPoint(L(w1),w1,lowSill);
      const E=lowPoint(L(w0),w0,top(w0,L(w0))),F=lowPoint(R(w0),w0,top(w0,R(w0))),
        G=lowPoint(R(w1),w1,top(w1,R(w1))),H=lowPoint(L(w1),w1,top(w1,L(w1)));
      const faces=[E,F,G,E,G,H,A,E,H,A,H,D,B,C,G,B,G,F];
      if(n===0)faces.push(A,B,F,A,F,E);
      else faces.push(D,H,G,D,G,C);
      batch.raw(key(westLowComponent,n===0?'east-render':'worn-ashlar'),faces.flat(),f);
    };
    part(0,.965+(i%3)*.008,lowOuterWidth,.72);
    part(1,.875+(i%3)*.012,.72,lowInnerWidth);
  }

  // Visible broad backing of the low southern platform, not the nearby
  // roof or stair. The exterior face and narrow eastern continuation stay put.
  const backStrip=[
    [2.05,2.52,139.15],[3.1,3.04,139.46],[7.2,3.16,139.53],
    [11.4,3.19,139.35],[13.2,3.43,139.57],[15.9,3.60,139.54],
    [17.28,3.54,139.39],[17.74,2.54,139.09]
  ];
  for(let i=1;i<backStrip.length;i++){
    const [u0,w0,y0]=backStrip[i-1],[u1,w1,y1]=backStrip[i];
    const a=at[11]+u0,b=at[11]+u1;
    const floor=p=>heightAt(p[0],p[2])-.18;
    const outline=[[a,.88],[b,.88],[b,w1],[a,w0]];
    const upper=outline.map(([u,v],j)=>position(curtain,u,v,(j===0||j===3?y0:y1)-(j<2?.37:0)));
    const toe=outline.map(([u,v])=>{const p=position(curtain,u,v,0);p[1]=Math.min(floor(p),138.30);return p;});
    shell(batch,key('san-fernando-sobreancho-sur','worn-ashlar'),toe,upper,.88);
  }
  for(const [a,b,h] of gateSteps)solidGateStep(a,b,h-.09);
  // Only the visible outer jambs and lintel; the leaf and its opening stay put.
  const gateMoulding=key(gateFace,'worn-ashlar');
  for(const [a,b] of [[g0-.17,g0],[g1,g1+.17]])slab(curtain,gateMoulding,a,b,2.769,2.832,gateFloor-.035,gateHead+.112,.90);
  slab(curtain,gateMoulding,g0-.17,g1+.17,2.769,2.832,gateHead,gateHead+.145,.91);
  report.greenFace={start:gateStart,end:gateEnd,steps:gateSteps.map(([a,b,h])=>[a,b,h]),closedServiceDoor:true};

  // Retain the low backing run already modelled on the lower west wall.
  // Its subdivisions are inherited, not the stair at the green gate in Ricsol 57.
  const stairStart=at[10]+1.5,stairEnd=at[11]-1.5;
  const oldHighStep=deck(stairStart)+.16, lowStep=datum(stairEnd,3.85)+.16;
  // Retain the existing stair footprint and subdivisions; bring its
  // upper tread below the restored low parapet, never open a new route.
  const highStep=Math.max(lowStep,Math.min(oldHighStep,139.59-1.20+.16));
  const stepCount=Math.max(1,Math.ceil(Math.abs(oldHighStep-lowStep)/.195));
  for(let n=0;n<stepCount;n++){
    const u=mix(stairStart,stairEnd,n/stepCount),v=mix(stairStart,stairEnd,(n+1)/stepCount);
    const target=mix(highStep,lowStep,n/stepCount);
    const tread=(s,d,x,z)=>Math.max(target,heightAt(x,z)+.09);
    // The rendered land drops below this backing in the Simulator. Extend
    // only the inherited support underneath, not its crest or footprint.
    const bottom=(s,d,x,z)=>{
      const m=s-at[10],f=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
      const support=1.18*f((m-1.6)/1.95)*f((22.2-m)/2.25);
      return heightAt(x,z)-.20-support;
    };
    slab(curtain,key(west,'worn-ashlar'),u,v,2.78,3.90,bottom,tread,.91+(n%3)*.013);
  }
  report.stairTreads=stepCount;

  // CASVA p.17 and Ricsol 57: an exposed stone flight climbs beside the
  // south jamb on the plaza face. Its short run is supported by original
  // 2015 ICV returns; its subdivisions and the metal landing are estimates.
  // Keep the low backing run above separate and do not mark either piece as
  // public walking surface or connect this flight to the four-panel cover.
  const gateStair='san-fernando-escalera-junto-reja',stairFoot=gateEdge+2.38;
  const stairTop=gateEdge+5.25,landingEnd=gateEdge+5.93;
  const inside=2.79,outside=3.88,nGateSteps=11;
  const baseGateStep=gateFloor-.10,landingY=gateFloor+2.07;
  const stepY=i=>mix(baseGateStep,landingY,i/nGateSteps);
  const stairBody=key(gateStair,'east-masonry');
  const stepStone=key(gateStair,'worn-ashlar');
  const deckMetal=key(gateStair,'metal','modern');
  const railMetal=key(gateStair,'shelter-grey','modern');
  // CASVA 7, p.17: the elevated view distinguishes two grating fields and
  // a central seam on the exposed landing. Partition only the old top face;
  // the grille is a surface finish, not a perforation or a walkable extension.
  const metalTop=(u0,u1,v0,v1,y,panels)=>{
    const paint=(k,a,b,c,d,shade)=>{
      const p=[position(curtain,a,c,y),position(curtain,b,c,y),position(curtain,b,d,y),position(curtain,a,d,y)];
      batch.raw(k,[...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]],shade);
    };
    const f=.023,u=u0+f,w=u1-f,a=v0+f,b=v1-f;
    paint(railMetal,u0,u,v0,v1,.97);paint(railMetal,w,u1,v0,v1,.94);
    paint(deckMetal,u,w,v0,a,1.08);paint(railMetal,u,w,b,v1,.85);
    const mid=(a+b)*.5, seam=.016;
    const fields=panels===2?[[a,mid-seam],[mid+seam,b]]:[[a,b]];
    if(panels===2)paint(deckMetal,u,w,mid-seam,mid+seam,.80);
    for(const [left,right] of fields){
      if(!full){paint(deckMetal,u,w,left,right,1.06);continue;}
      const n=panels===2?14:22,d=(right-left)/n;
      for(let i=0;i<n;i++){
        const c=left+i*d, end=i===n-1?right:c+d, split=c+(end-c)*.46;
        paint(deckMetal,u,w,c,split,1.15);
        paint(deckMetal,u,w,split,end,.97);
      }
    }
  };
  const toe=(u,v,x,z)=>Math.min(heightAt(x,z)-.13,baseGateStep-.13);
  // Exposed metal steps and landing have a short projection past the stone
  // backing (CASVA 7, p.17). Set back only the upper shoulder; the lower
  // footprint, tread skins, handrail and heights remain unchanged.
  function stairBacking(u,w,y,edge,recess,tint){
    const thickness=.28;
    const ring=(edge,h)=>[[u,inside],[w,inside],[w,edge],[u,edge]].map(([a,b])=>position(curtain,a,b,h));
    const a=ring(edge,toe),b=ring(edge,y-thickness),c=ring(edge-recess,y);
    shell(batch,stairBody,a,b,tint,false);
    shell(batch,stairBody,b,c,tint);
  }
  for(let i=0;i<nGateSteps;i++){
    const u=mix(stairFoot,stairTop,i/nGateSteps),w=mix(stairFoot,stairTop,(i+1)/nGateSteps);
    const y=stepY(i+1);
    const tint=.94+(i%3)*.035;
    if(i>=nGateSteps-2)stairBacking(u,w,y-.05,outside,i===nGateSteps-2?.10:.16,tint);
    else slab(curtain,stairBody,u,w,inside,outside,toe,y-.05,tint);
    // Aparici 2025 (CASVA 7, p.17): two pale tread-edge profiles immediately
    // below the dark landing. Change only the finish of two existing skins;
    // the visible masonry backing and the shape of the flight stay untouched.
    const transition=i>=nGateSteps-2;
    slab(curtain,transition?railMetal:stepStone,u,w,inside,outside,y-.05,y,transition?1.06:.88+(i%4)*.03,{topSkin:!transition});
    if(transition)metalTop(u,w,inside,outside,y,1);
  }
  stairBacking(stairTop,landingEnd,landingY-.11,outside-.13,.10,.96);
  slab(curtain,deckMetal,stairTop,landingEnd,inside,outside+.08,landingY-.11,landingY,.99,{topSkin:false});
  metalTop(stairTop,landingEnd,inside,outside+.08,landingY,2);
  const railSide=outside-.055;
  const railStations=[[stairFoot+.21,stepY(1)],[mix(stairFoot,stairTop,.44),stepY(5)],[stairTop-.06,landingY],[landingEnd-.05,landingY]];
  for(let i=0;i<railStations.length;i++){
    const [u,y]=railStations[i],p=position(curtain,u,railSide,y);
    segmentBeam(THREE,batch,railMetal,p,[p[0],y+.89,p[2]],.036,1);
    if(i===0)continue;
    const [last,baseY]=railStations[i-1];
    for(const h of [.46,.88]){
      segmentBeam(THREE,batch,railMetal,position(curtain,last,railSide,baseY+h),position(curtain,u,railSide,y+h),h>.8?.039:.028,1);
    }
  }
  report.gateStair={start:stairFoot,end:landingEnd,landing:landingY,treads:nGateSteps,landingGratingFields:2,metalTransitionTreads:2,accessible:false};

  // Both current photographs show the shut rectilinear service entrance.
  // It is recessed behind a real opening on both faces, never a traversable gate.
  for(const [a,b] of [[g0+.05,at[4]-.028],[at[4]+.028,g1-.05]]){
    shadeSanFernandoDoor({batch,key:key(west,'gallery-green','modern'),axis:curtain,start:a,end:b,leafStart:g0+.05,leafEnd:g1-.05,foot:gateFloor-.24,head:gateHead-.05});
    if(full){
      for(const y of [.20,1.43,2.28]) slab(curtain,key(west,'gallery-green','modern'),a+.035,b-.035,1.87,1.90,gateFloor+y,gateFloor+y+.055,sanFernandoDoorBandTint(y));
    }
  }
  // The closed leaves read as a dark central join in the plaza photo.
  // Keep the existing edges and thin front reveal; a recessed backing
  // removes the daylight seam without changing doorway dimensions or access.
  slab(curtain,key(west,'gallery-green','modern'),at[4]-.0285,at[4]+.0285,1.811,1.842,gateFloor-.24,gateHead-.05,.37);
  report.threshold.floor=gateFloor;report.threshold.soffit=gateHead;report.threshold.width=g1-g0;

  const ramp=axisOf(rampEdge),rampId='san-fernando-rampa';
  const oldRail=key(rampId,'iron','modern'), panelRail=key(rampId,'ramp-panel-grey','modern');
  const upper=(u)=>Math.max(yAt(ramp,u,-1.45),yAt(ramp,u,0))+.11;
  const foundation=(u,v,x,z)=>Math.min(heightAt(x,z),yAt(ramp,u,1.65))-.27;
  const pads=[];
  const verifiedLegs=3;
  for(let i=1;i<ramp.at.length;i++){
    const start=ramp.at[i-1],end=ramp.at[i],n=Math.ceil((end-start)/2.4);
    for(let j=0;j<n;j++){
      const a=mix(start,end,j/n),b=mix(start,end,(j+1)/n);
      if(!splitSanFernandoRamp({batch,axis:ramp,start:a,end:b,placement:position,foundation,upper,stone:key(rampId,'east-masonry'),foot:key(rampId,'rubble'),crest:key(rampId,'worn-ashlar','modern')}))slab(ramp,key(rampId,'east-masonry'),a,b,-.15,.36,foundation,upper,.82,{batter:.16});
      const p=position(ramp,a,.1,upper), q=position(ramp,b,.1,upper);
      if((i===1&&j>0)||i===2&&j===0)pads.push(appendSanFernandoRampAnchor(batch,key('san-fernando-rampa-anclajes','worn-ashlar','modern'),ramp,position,upper,a));
      // July 2025 and March/July 2026 photos show vertical infill past the first
      // bend. Limit the extension to the next existing ramp segment.
      // Keep the existing axis and top envelope; rail sizes and spacing are estimates.
      if(i<=verifiedLegs){
        batch.box(panelRail,p[0],p[1]+.51,p[2],.061,1.05,.061,0,.92);
        for(const [h,size,tint] of [[.11,.051,.90],[1.03,.057,.96]]){
          segmentBeam(THREE,batch,panelRail,[p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],size,tint);
        }
        const intervals=Math.ceil((b-a)/.119);
        for(let l=1;l<intervals;l++){
          const t=l/intervals;
          batch.box(panelRail,mix(p[0],q[0],t),mix(p[1],q[1],t)+.57,mix(p[2],q[2],t),.024,.92,.026,0,.91);
        }
        continue;
      }
      batch.box(oldRail,p[0],p[1]+.51,p[2],.061,1.05,.061,0,.9);
      if(i===ramp.at.length-1&&j===n-1)batch.box(oldRail,q[0],q[1]+.51,q[2],.061,1.05,.061,0,.9);
      for(const h of [.48,1.03]){
        segmentBeam(THREE,batch,oldRail,[p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],h>.8?.057:.038,.94);
      }
    }
  }
  report.rampPhotoPanels={extentM:ramp.at[verifiedLegs],source:'photos-2025-07-12-2026-03-and-2026-07-04',dimensions:'visual estimate; lower ascent only'};
  report.railLengthM=ramp.length;
  report.rampAnchorBases={points:pads,source:'sf-ascenso-foto',dimensions:'visual estimate; lower straight stretch only'};

  // The separating wall ends at an open break opposite the plaza, with
  // surviving jambs in the photographs. The east continuation remains mapped.
  const dividing=axisOf(dividingWall), dividerId='san-fernando-paso-estudiantes';
  const dividerBottom=(u,v,x,z)=>heightAt(x,z)-.34;
  const dividerTop=u=>{
    const raw=Math.max(yAt(dividing,u,1),yAt(dividing,u,-1))+1.88;
    // The complete west rampart remains a single sloping line in the 2026
    // view from Ciudadela. ICV 2015 MDS, narrow swath at its crown; the
    // stations below describe the cap, not the plaza or the gate jambs.
    const blend=t=>{const f=Math.max(0,Math.min(1,t));return f*f*(3-2*f);};
    const limit=dividing.at[1],uRef=u/limit*58.009;
    const strength=blend(uRef/4.0)*blend((56.5-uRef)/5.5);
    if(!strength)return raw;
    const controls=[[0,147.45],[10,145.98],[24,144.38],[36,142.97],[48,142.05],[54,141.41],[56.5,141.13]];
    const i=controls.findIndex(([s])=>s>=uRef);
    if(i<=0)return raw;
    const [a,y]=controls[i-1],[b,z]=controls[i];
    const target=mix(y,z,(uRef-a)/(b-a))-.10;
    return raw+Math.max(0,target-raw)*strength;
  };
  let dividerStones=0;
  for(let i=1;i<dividing.at.length;i++){
    const start=dividing.at[i-1],end=dividing.at[i],n=Math.ceil((end-start)/2.8);
    for(let j=0;j<n;j++){
      const a=mix(start,end,j/n),b=mix(start,end,(j+1)/n);
      slab(dividing,key(dividerId,'east-masonry'),a,b,-.49,.52,dividerBottom,dividerTop,.87+(j%4)*.021,{batter:.14});
      dividerStones+=appendSanFernandoDividerSkin({batch,axis:dividing,start:a,end:b,placement:position,bottom:dividerBottom,top:dividerTop,faceKey:key(dividerId,'east-render'),stoneKey:key(dividerId,'forum-stone'),stoneAltKey:key(dividerId,'refectorio-ashlar')});
      slab(dividing,key(dividerId,'worn-ashlar'),a,b,-.51,.54,dividerTop,u=>dividerTop(u)+.10,.84);
    }
  }
  const last=dividing.length;
  slab(dividing,key(dividerId,'east-masonry'),last-1.5,last+.0,-.77,.80,dividerBottom,u=>dividerTop(u)+.98,.91);
  slab(dividing,key(dividerId,'gate-brick'),last-.38,last,-.67,.69,u=>dividerTop(u)+.24,u=>dividerTop(u)+1.22,.82);
  // The shallow masonry ledge on the path side reads separately from
  // the dividing wall and the lower railing. Dates/position are supported
  // by ground photos from 2018 and 2025; widths and heights are interpreted.
  // Trial only: retain the ends, the path and the visible jambs.
  const ledgeStart=6.5,ledgeEnd=dividing.at[1]-7.5;
  const ledge=key('san-fernando-muro-norte-zocalo','worn-ashlar');
  function ledgeTop(u,v,x,z){
    const t=Math.max(0,Math.min(1,(u-ledgeStart)/1.4,(ledgeEnd-u)/1.4));
    return heightAt(x,z)+.20*t*t*(3-2*t);
  }
  for(let u=ledgeStart;u<ledgeEnd-.001;u+=.82){
    const b=Math.min(ledgeEnd,u+.82);
    slab(dividing,ledge,u,b,-1.06,-.57,dividerBottom,ledgeTop,.91+.034*Math.sin(u*1.6));
  }
  report.dividerLedge={start:ledgeStart,end:ledgeEnd,maxReveal:.20,width:.49,records:'2018 and 2025 path-side photographs',interpretive:true};
  report.dividingWallM=dividing.length;report.dividerStones=dividerStones;

  // In the open yard the orthophoto shows a few short traces and a single
  // framed rectangle. Its use and the form below ground are undetermined.
  const plaza='san-fernando-explanada';
  for(const trace of exposedTraces){
    const axis=axisOf(trace),n=Math.ceil(axis.length/1.4);
    for(let i=0;i<n;i++){
      const base=(u,v,x,z)=>heightAt(x,z)-.18;
      slab(axis,key(plaza,'forum-stone'),axis.length*i/n,axis.length*(i+1)/n,-.26,.32,base,(u,v,x,z)=>heightAt(x,z)+.20+.06*Math.sin(u*1.8),.91);
    }
  }
  // The four-panel cover is visible already in the 2006 annual orthophoto.
  // The paired 2015 ICV grids bound the exposed roof level; they say nothing
  // about the use, structure or access of the space underneath.
  const cover='san-fernando-cubierta-sur',corners=hatch.map(c=>project(...c));
  const center=project(...hatchHeightAnchor);
  const centerH=heightAt(center.x,center.z),roofY=centerH+1.45;
  const rings=lift=>corners.map(p=>[p.x,lift,p.z]).reverse();
  const basePoints=corners.map(p=>[p.x,heightAt(p.x,p.z)-.26,p.z]).reverse();
  const frameY=roofY-.046,lipY=frameY-.045,bearingY=frameY-.165;
  const along=(x,z,y)=>[mix(mix(corners[0].x,corners[1].x,x),mix(corners[3].x,corners[2].x,x),z),
    y,mix(mix(corners[0].z,corners[1].z,x),mix(corners[3].z,corners[2].z,x),z)];
  const surround=key(cover,'east-masonry','modern');
  const [a,b,c,d,e,f,g,h]=[...basePoints,...rings(bearingY)];
  // Burchell 097/102: pale board-finished south face, rubble on the
  // path side. Keep the overall ring and close its top, without an interior.
  // Two faint horizontal traces read on the exposed pale south face.
  // Use tint only; never cut the fascia or change the support geometry.
  gateFinish(bearingY-.22,{step:.22,thin:.017,contrast:.90,first:-1,last:0})(
    batch,key(cover,'san-fernando-cover-render','modern'),[a,b,f,a,f,e],1.095);
  batch.raw(surround,[e,f,g,e,g,h,a,d,c,a,c,b,b,c,g,b,g,f,c,d,h,c,h,g,d,a,e,d,e,h].flat(),.94);
  // In the 2017 and 2025 photos a shadow line separates the bearing walls
  // from the thin edge. Recess an opaque backing, not a visible interior.
  const fascia=key(cover,'worn-ashlar','modern');
  shell(batch,fascia,rings(lipY),rings(frameY),1.04);
  const footprint=(x0,x1,z0,z1,y)=>[along(x0,z0,y),along(x1,z0,y),along(x1,z1,y),along(x0,z1,y)].reverse();
  shell(batch,key(cover,'east-recess','modern'),footprint(.044,.956,.10,.90,bearingY-.008),footprint(.044,.956,.10,.90,lipY+.008),.79);
  // Approximate the three intermediate supports under the pane breaks.
  // Leave their ends inset and keep all four panes at their previous level.
  for(const x of [.284,.503,.728]){
    for(const [z0,z1] of [[.013,.115],[.885,.987]]){
      const shape=y=>footprint(x-.0045,x+.0045,z0,z1,y);
      shell(batch,fascia,shape(bearingY-.008),shape(lipY+.008),1.01);
    }
  }
  const panes=[[.092,.271],[.297,.490],[.516,.715],[.741,.945]];
  for(let i=0;i<panes.length;i++){
    const [a,b]=panes[i];
    const inset=y=>[along(a,.145,y),along(b,.145,y),along(b,.827,y),along(a,.827,y)].reverse();
    // Read the framed panels as opaque, not as evidence of an interior.
    shell(batch,key(cover,'san-fernando-cover-pane','modern'),inset(frameY-.009),inset(roofY),.91+[.031,.016,.027,.009][i]);
  }
  // The mapped external rib meets the existing head wall below the roof. No
  // second arm or cavity is inferred in its shadow; keep the end wall sealed.
  const returnId='san-fernando-cubierta-zocalo-este';
  const lowReturn=hatchEastReturn.map(c=>project(...c));
  const returnGround=lowReturn.map(p=>heightAt(p.x,p.z));
  const returnTop=returnGround.reduce((a,b)=>a+b,0)/4+.145;
  shell(batch,key(returnId,'worn-ashlar','modern'),
    lowReturn.map((p,i)=>[p.x,returnGround[i]-.24,p.z]),
    lowReturn.map(p=>[p.x,returnTop,p.z]),1.03);
  report.cover={component:cover,panels:4,roofY,baseH:centerH,planMapped:true,closed:true,interior:false,
    eastReturn:{component:returnId,coordinates:hatchEastReturn,top:returnTop,visualHeight:true,accessible:false}};
  // The lone dark crown is conspicuous against the otherwise open western
  // yard in the current ortho; approximate its form without assigning a species.
  const treeLL=[-.28063823,39.6756088], tree=project(...treeLL);
  const treeBase=heightAt(tree.x,tree.z);
  const treeKey=key(plaza,'wood','modern'), crownKey=key(plaza,'east-scrub','modern');
  const limbs=[[-.75,2.15,.24],[.86,2.36,.20],[-.15,2.45,-.66]];
  segmentBeam(THREE,batch,treeKey,[tree.x,treeBase-.10,tree.z],[tree.x+.12,treeBase+1.37,tree.z-.04],.24,.67);
  for(const [x,y,z] of limbs){
    segmentBeam(THREE,batch,treeKey,[tree.x+.12,treeBase+1.20,tree.z-.04],[tree.x+x,treeBase+y,tree.z+z],.16,.67);
  }
  const crown=new THREE.IcosahedronGeometry(1,1);
  for(const [i,[x,y,z]] of limbs.entries()){
    const m=new THREE.Matrix4().compose(new THREE.Vector3(tree.x+x,treeBase+y+.44,tree.z+z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),i*1.17),new THREE.Vector3(1.54,1.15,1.24));
    batch.geometry(crownKey,crown,m,.72+.105*i);
  }
  crown.dispose();
  report.surfaceTraces=exposedTraces.length;report.hatch=hatch;report.tree=treeLL;
  const talud=buildSanFernandoTalud({batch,project,heightAt,key,detail});
  report.talud={plants:talud.count,triangles:talud.triangles};
  qa.sanFernandoWest=report;
  return report;
}

