// Gravel route observed in the ICV 2025 orthophoto and May 2025 ground photo.
// The two edging strips belong to the present path, not to the defensive fabric.
// The western throat bends through the already-open gap. Trace the edging
// visible in the 2024/25 orthos and at foot level; this is not an access survey.
// Ortho 2024/25: quiebro bajo el bastion hasta el tramo general de Ciudadela.
// Anchos interpretados; el tramo no corta muros ni reproduce un puente.
// Main leg, including the corrected eastward turn. The final point meets
// the existing general path's node. Neither axis opens a new route.
export const DOS_MAYO_GRAVEL_LINE=[[-0.28341181,39.67710114],[-0.2833423,39.67707937],[-0.28328092,39.67704974],[-0.28322759,39.67701426],[-0.28317725,39.67696879],[-0.28313717,39.67692757],[-0.2830866,39.67688813],[-0.28304833,39.67685682],[-0.28299594,39.67682541],[-0.28292792,39.6768058],[-0.28283568,39.67677977],[-0.28276816,39.67674756],[-0.2827399,39.6767197]];
// Southern leg read on the spring 2025 orthophoto, checked from the west
// in SANTINEBOT's September 2026 photograph. The first point retains the
// old path junction; the last is trimmed to the main leg, not projected
// over it. Widths and present-day construction details are not surveyed.
export const DOS_MAYO_SOUTH_LINE=Object.freeze([[-0.2834587,39.6767816],[-0.28340601,39.67680303],[-0.28332259,39.67678982],[-0.28325265,39.67678953],[-0.28316586,39.67680282],[-0.28310367,39.67681307],[-0.28303451,39.67682271],[-0.28295073,39.67681886]].map(Object.freeze));
const DITCH_APPROACH=[[-0.28251955,39.67666607],[-0.28242232,39.67663335],[-0.2823745,39.67661916],[-0.2823538,39.67661201],[-0.28233431,39.67660345],[-0.28232771,39.67659041],[-0.28235371,39.67654868],[-0.28237775,39.67651249],[-0.28239653,39.6764796],[-0.28238737,39.67646938],[-0.28233094,39.67645158],[-0.28224928,39.67642327],[-0.28222954,39.67640659],[-0.2822222,39.6764028],[-0.28222464,39.67641549],[-0.28222646,39.67642859],[-0.28222248,39.67646453],[-0.28221573,39.67649410],[-0.28219168,39.67651876],[-0.28215449,39.67654555],[-0.28211492,39.67656471],[-0.28208578,39.67657033],[-0.2820573,39.6765798]];
// Only the approximately 5 m meeting the upper landing. The lower
// fabric is left unclassified; tone the relatively level upper end. The two
// orthophotos locate the continuous strip; 2018 ground photos qualify
// its finish. This is not a step or retaining-wall survey.
const UPPER_LANDING=[[-0.2820023,39.6765968]];
const DITCH_WIDTH=[1.20,1.10,.88,.67,.67,.72,.83,.88,.79,.66,.55,.57,.72,.69,.76,.88,1.03,1.00,.87,.69,.58,.50,.39];
const SOUTH_WIDTH=[1.025,1.31,1.45,1.48,1.51,1.39,1.30,1.20];
const side=(a,b)=>{const x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z);return{x:-z/l,z:x/l,l};};
const mix=(a,b,t)=>a+(b-a)*t;
// Preserve the width of the retained western stations. The replacement
// points do not rescale any of those cross-sections.
const w=i=>i<DOS_MAYO_GRAVEL_LINE.length?1.14+.15*Math.sin(.82*Math.PI*Math.min(i,11)/11):DITCH_WIDTH[i-DOS_MAYO_GRAVEL_LINE.length];

export function replacesDosMayoGravel(roadId,coordinates,k){
  if(String(roadId)!=='180732348'||!coordinates||k<0||k+1>=coordinates.length)return false;
  const [a,b]=[coordinates[k],coordinates[k+1]];
  // Match only the segments superseded by the two photographed gravel legs.
  // Keep the remaining western loop and the link to Ciudadela.
  const key=([x,z])=>x.toFixed(7)+','+z.toFixed(7);
  const old=key(a)+'>'+key(b);
  return CUTOVER.has(old);
}
const CUTOVER=new Set([
  '-0.2829223,39.6768136>-0.2831476,39.6767795',
  '-0.2831476,39.6767795>-0.2832200,39.6767919',
  '-0.2832200,39.6767919>-0.2834077,39.6767630',
  '-0.2834077,39.6767630>-0.2834587,39.6767816',
  '-0.2833863,39.6770995>-0.2833179,39.6770789',
  '-0.2833179,39.6770789>-0.2832817,39.6770438',
  '-0.2832817,39.6770438>-0.2831878,39.6770025',
  '-0.2831878,39.6770025>-0.2831207,39.6769158',
  '-0.2831207,39.6769158>-0.2829223,39.6768136',
  '-0.2829223,39.6768136>-0.2827399,39.6767197',
  '-0.2827399,39.6767197>-0.2823255,39.6765958',
  '-0.2823255,39.6765958>-0.2824033,39.6764730',
  '-0.2824033,39.6764730>-0.2822222,39.6764028',
  '-0.2822222,39.6764028>-0.2821981,39.6764781',
  '-0.2821981,39.6764781>-0.2821203,39.6765411',
  '-0.2821203,39.6765411>-0.2820573,39.6765798',
  '-0.2820573,39.6765798>-0.2820023,39.6765968'
]);

// Locate the same replaced segments in the streamed OSM tile geometry.
// Endpoints can be rounded to decimetres or clipped at a tile border;
// both must still lie on one of the source spans already replaced above.
export function makeDosMayoNetworkCut(project){
  const spans=[...CUTOVER].map(key=>key.split('>').map(p=>project(...p.split(',').map(Number))));
  const near=(p,a,b)=>{
    const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
    const t=l?Math.max(0,Math.min(1,((p[0]-a.x)*dx+(p[1]-a.z)*dz)/l)):0;
    return (p[0]-a.x-dx*t)**2+(p[1]-a.z-dz*t)**2<=.11**2;
  };
  return (road,a,b)=>road.osm===180732348&&/^180732348:[012]$/.test(road.id)&&
    road.kind==='path'&&road.foot===true&&!road.offset&&!road.deck&&!road.bridge&&!road.tunnel&&
    spans.some(([p,q])=>near(a,p,q)&&near(b,p,q));
}

function projectedRibbon(src,width){
  const unit=src.slice(1).map((b,i)=>side(src[i],b));
  if(unit.some(f=>!Number.isFinite(f.l)||f.l<.1))return null;
  const miters=src.map((_,i)=>{
    const a=unit[Math.max(0,i-1)],b=unit[Math.min(unit.length-1,i)],d=Math.max(.65,1+a.x*b.x+a.z*b.z);
    return {x:(a.x+b.x)/d,z:(a.z+b.z)/d};
  });
  const state=(i,t,v)=>{
    const a=src[i],b=src[i+1],m=miters[i],n=miters[i+1],u=v*mix(width(i),width(i+1),t);
    return {x:mix(a.x,b.x,t)+u*mix(m.x,n.x,t),z:mix(a.z,b.z,t)+u*mix(m.z,n.z,t)};
  };
  return {state,unit};
}
// Render contact on the existing gravel, not a new path or a grade change.
export function dosMayoGravelContact(project){
 const points=[...DOS_MAYO_GRAVEL_LINE,...DITCH_APPROACH,...UPPER_LANDING].map(p=>project(...p));
 const j=DOS_MAYO_GRAVEL_LINE.length+19,a=points[j],b=points[j+1];
 const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
 const bounds={minX:Math.min(a.x,b.x)-1.12,minZ:Math.min(a.z,b.z)-1.12,
  maxX:Math.max(a.x,b.x)+1.12,maxZ:Math.max(a.z,b.z)+1.12};
 const r=projectedRibbon(points,w);
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 function weight(x,z){
  const u=((x-a.x)*dx+(z-a.z)*dz)/L,t=Math.max(0,Math.min(1,u/L));
  const A=r.state(j,t,-1),B=r.state(j,t,1);
  const midX=(A.x+B.x)*.5,midZ=(A.z+B.z)*.5,H=Math.abs((B.x-A.x)*nx+(B.z-A.z)*nz)*.5;
  const v=Math.abs((x-midX)*nx+(z-midZ)*nz);
  return smooth((u-.42)/.55)*smooth((L+.2-u)/.48)*smooth((H+.23-v)/.20);
 }
 return {bounds,weight};
}

function containsPoint(p,poly){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[i],b=poly[j];
    if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)inside=!inside;
  }
  return inside;
}
function clip2D(poly,f){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],m=f(a),n=f(b);
    if(m>=0)out.push(a);
    if((m>=0)!==(n>=0)){
      const t=m/(m-n);
      out.push({x:mix(a.x,b.x,t),z:mix(a.z,b.z,t)});
    }
  }
  return out;
}
function clipSouthOfRim(poly,segments){
  const minX=Math.min(...poly.map(p=>p.x)),maxX=Math.max(...poly.map(p=>p.x));
  if(maxX<segments[0].a.x)return [poly];
  const result=[];
  // The documented southern leg begins after this bound; the escape
  // clause also preserves it with test projections or incomplete coverage.
  if(minX<segments[0].a.x)result.push(clip2D(poly,p=>segments[0].a.x-p.x));
  for(const {a,b} of segments){
    if(b.x<=minX||a.x>=maxX)continue;
    const dx=b.x-a.x,dz=b.z-a.z,q=clip2D(clip2D(poly,p=>p.x-a.x),p=>b.x-p.x);
    const c=clip2D(q,p=>p.z-a.z-(p.x-a.x)*dz/dx);
    if(c.length>=3)result.push(c);
  }
  const last=segments.at(-1).b.x;
  if(maxX>last)result.push(clip2D(poly,p=>p.x-last));
  return result;
}

// Only where the existing mapped link meets the upper landing. Subtract
// the same 9 cm ribbon patches used by the detailed surface instead of
// letting the coarser path drape cover the ashlar. The route itself is unchanged.
export function isDosMayoLandingExit(road,k){
 const a=road.coordinates[k],b=road.coordinates[k+1];
 return String(road.id)==='180732348'&&a?.[0]===UPPER_LANDING[0][0]&&a?.[1]===UPPER_LANDING[0][1]&&
  b?.[0]===-.2819379&&b?.[1]===39.6765968;
}
export function makeDosMayoLandingCut(project){
  const cut=DOS_MAYO_GRAVEL_LINE.length+DITCH_APPROACH.length-1;
  const r=projectedRibbon([...DOS_MAYO_GRAVEL_LINE,...DITCH_APPROACH,...UPPER_LANDING].map(c=>project(...c)),i=>i>cut?1.025:w(i));
  if(!r)return (_,__,poly)=>[poly];
  const count=Math.ceil(r.unit[cut].l/.09);
  const patches=Array.from({length:count},(_,i)=>{
    const a=i/count,b=(i+1)/count;
    const poly=[r.state(cut,a,-1),r.state(cut,b,-1),r.state(cut,b,1),r.state(cut,a,1)];
    const winding=Math.sign(poly.reduce((s,p,j)=>{const q=poly[(j+1)%poly.length];return s+p.x*q.z-q.x*p.z;},0));
    const box=[Math.min(...poly.map(p=>p.x)),Math.max(...poly.map(p=>p.x)),Math.min(...poly.map(p=>p.z)),Math.max(...poly.map(p=>p.z))];
    return {poly,winding,box};
  });
  const area=poly=>{
    if(poly.length<3)return 0;
    const a=poly[0];return Math.abs(poly.slice(1,-1).reduce((s,b,j)=>{
      const c=poly[j+2];return s+(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
    },0));
  };
  return (road,k,poly)=>{
    if(!isDosMayoLandingExit(road,k))return [poly];
    const x0=Math.min(...poly.map(p=>p.x)),x1=Math.max(...poly.map(p=>p.x)),z0=Math.min(...poly.map(p=>p.z)),z1=Math.max(...poly.map(p=>p.z));
    let out=[poly];
    for(const {poly:mask,winding,box:[a,b,c,d]} of patches){
      if(!winding||b<=x0||a>=x1||d<=z0||c>=z1)continue;
      out=out.flatMap(piece=>{
        const kept=[];let rem=piece;
        for(let i=0;i<mask.length&&rem.length>=3;i++){
          const a=mask[i],b=mask[(i+1)%mask.length],inside=p=>winding*((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x));
          const outside=clip2D(rem,p=>-inside(p));
          if(area(outside)>1e-8)kept.push(outside);
          rem=clip2D(rem,inside);
        }
        // Avoid retessellating patches whose intersection has zero area.
        return area(rem)>1e-8?kept:[piece];
      });
    }
    return out;
  };
}

export function buildDosMayoGravel({batch,keyFor,project,heightAt,qa={},detail='full'}){
  const key=kind=>keyFor('dos-mayo','dos-mayo-gravilla','modern',kind);
  const cut=DOS_MAYO_GRAVEL_LINE.length+DITCH_APPROACH.length-1;
  const surveyed=projectedRibbon([...DOS_MAYO_GRAVEL_LINE,...DITCH_APPROACH,...UPPER_LANDING].map(c=>project(...c)),i=>i>cut?1.025:w(i));
  const south=projectedRibbon(DOS_MAYO_SOUTH_LINE.map(c=>project(...c)),i=>SOUTH_WIDTH[i]);
  if(!surveyed||!south)return;
  const {unit,state}=surveyed,facets={gravel:[],edge:[],contact:[],landing:[],landingJoint:[]};
  const neckTints=new Map();
  const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
  // Keep the 11.5 cm centre overlay; along the documented constriction only,
  // ease the render clearance and contrast toward the existing shoulders.
  // This is a material and contact treatment, not a change of width or grade.
  const blend=(i,t)=>i<cut-2?0:i===cut-2?smooth(t):i<cut?1:1-smooth(t/.72);
  const sideFade=v=>smooth((Math.abs(v)-.46)/.54);
  const neckTop=(p,i,t,v,lift)=>top(p,lift-.077*blend(i,t)*sideFade(v));
  const xyz=(p,y)=>[p.x,y,p.z];
  const sample=rows=>rows.unit.flatMap((f,i)=>{
    const atNeck=rows===surveyed&&i>=cut-5;
    const count=Math.ceil(f.l/(atNeck?.09:detail==='full'?.235:.39));
    return Array.from({length:count},(_,j)=>[i,j/count,(j+1)/count]);
  });
  const primaryStations=sample(surveyed),southStations=sample(south);
  const outlineAt=(def,stations,v)=>[...stations.map(([i,a])=>def.state(i,a,v)),def.state(stations.at(-1)[0],1,v)];
  const southOutline=[...outlineAt(south,southStations,-1),...outlineAt(south,southStations,1).reverse()];
  const rim=outlineAt(surveyed,primaryStations,1);
  // Clip against the sampled south edge of the actual main mesh. One
  // continuous top surface, with no overlapping or diagonal edging at the fork.
  const chunks=rim.slice(1).map((b,i)=>({a:rim[i],b})).filter(({a,b})=>b.x>a.x);
  const top=(p,lift)=>xyz(p,heightAt(p.x,p.z)+lift);
  const faces=(a,b,c,d,buffer)=>{
    const upwards=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])<0;
    buffer.push(...(upwards?[a,b,c,a,c,d]:[a,c,b,a,d,c]).flat());
  };
  const ruler=def=>(i,a,b,s=1)=>[def.state(i,a,s),def.state(i,b,s)];
  const primaryEdge=ruler(surveyed);
  const southCut=(a,b)=>{
    const out=[0,1],dx=b.x-a.x,dz=b.z-a.z;
    for(let i=0;i<southOutline.length;i++){
      const p=southOutline[i],q=southOutline[(i+1)%southOutline.length];
      const ex=q.x-p.x,ez=q.z-p.z,ux=p.x-a.x,uz=p.z-a.z,det=dx*ez-dz*ex;
      if(Math.abs(det)<1e-10)continue;
      const t=(ux*ez-uz*ex)/det,u=(ux*dz-uz*dx)/det;
      if(t>0&&t<1&&u>=0&&u<=1)out.push(t);
    }
    out.sort((a,b)=>a-b);
    return out.slice(1).flatMap((hi,i)=>{
      const lo=out[i],t=(lo+hi)/2,p={x:mix(a.x,b.x,t),z:mix(a.z,b.z,t)};
      return hi-lo>1e-7&&!containsPoint(p,southOutline)?[[lo,hi]]:[];
    });
  };
  const topLanes=[-1,-.75,-.5,-.25,0,.25,.5,.75,1];
  const strip=(def,i,a,b,l,r)=>[def.state(i,a,l),def.state(i,b,l),def.state(i,b,r),def.state(i,a,r)];
  const sideFaces=(a,b,liftA=.122,liftB=.122)=>{
    const j=top(a,-.065),k=top(b,-.065),l=top(b,liftB),m=top(a,liftA);
    facets.contact.push(...j,...k,...l,...j,...l,...m,...l,...k,...j,...m,...l,...j);
  };
  const neckLanes=Array.from({length:25},(_,j)=>j/12-1);
  for(const [i,a,b] of primaryStations){
    const lanes=i>=cut-5?neckLanes:topLanes;
    for(let j=1;j<lanes.length;j++){
      const l=lanes[j-1],r=lanes[j];
      const vertices=(from,to)=>strip(surveyed,i,from,to,l,r)
        .map((p,k)=>neckTop(p,i,k===0||k===3?from:to,k<2?l:r,.115));
      const gravel=(from,to)=>{
        const weight=blend(i,(from+to)/2);
        if(weight===0){faces(...vertices(from,to),facets.gravel);return;}
        const tint=Math.round(100*(1.10-weight*(.115+.125*sideFade((l+r)/2))));
        if(!neckTints.has(tint))neckTints.set(tint,[]);
        faces(...vertices(from,to),neckTints.get(tint));
      };
      if(i<cut||b<=.72)gravel(a,b);
      else {
        if(a<.72)gravel(a,.72);
        faces(...vertices(Math.max(a,.72),b),facets.landing);
      }
    }
    if(i>=cut){
      // Read the transverse seams as shallow tonal lines rather than risers.
      // Keep the entire walking surface on the same terrain triangulation.
      const here=unit[i].l;
      for(const mid of [.77,.86,.95]){
        const left=Math.max(a,mid-.018/here),right=Math.min(b,mid+.018/here);
        if(right<=left)continue;
        for(let j=1;j<lanes.length;j++)
          faces(...strip(surveyed,i,left,right,lanes[j-1]*.97,lanes[j]*.97).map(p=>top(p,.120)),facets.landingJoint);
      }
    }
    // The upper transition has no documented metal edging.
    if(i>=cut)continue;
    for(const s of [-1,1]){
      const intervals=s<0?[[0,1]]:southCut(...primaryEdge(i,a,b,s));
      for(const [lo,hi] of intervals){
        const m=mix(a,b,lo),n=mix(a,b,hi);
        faces(...strip(surveyed,i,m,n,s,s*1.055)
          .map((p,k)=>neckTop(p,i,k===0||k===3?m:n,s,.122)),facets.edge);
        sideFaces(state(i,m,s*1.055),state(i,n,s*1.055),.122-.077*blend(i,m),.122-.077*blend(i,n));
      }
    }
  }
  const clipped=(poly,lift,dest)=>{
    for(const q of clipSouthOfRim(poly,chunks))for(let i=1;i<q.length-1;i++){
      const [a,b,c]=[q[0],q[i],q[i+1]],sign=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
      if(Math.abs(sign)<1e-9)continue;
      for(const p of sign<0?[a,b,c]:[a,c,b])dest.push(...top(p,lift));
    }
  };
  for(const [i,a,b] of southStations){
    for(let j=1;j<topLanes.length;j++)
      clipped(strip(south,i,a,b,topLanes[j-1],topLanes[j]),.115,facets.gravel);
    for(const s of [-1,1]){
      clipped(strip(south,i,a,b,s,s*1.055),.122,facets.edge);
      const q=strip(south,i,a,b,s*1.0549,s*1.055);
      for(const c of clipSouthOfRim(q,chunks)){
        // The clipped outside edge lies in the same tiny interval as the
        // clipping mesh. Its returns are below the open joining surface.
        const by=Array.from(c).sort((a,b)=>a.x-b.x);
        if(by.length>2&&by.at(-1).x-by[0].x>.0002)sideFaces(by[0],by.at(-1));
      }
    }
  }
  batch.raw(key('forum-gravel'),facets.gravel,1.10);
  for(const [tint,positions] of neckTints)batch.raw(key('forum-gravel'),positions,tint/100);
  const neckTriangles=[...neckTints.values()].reduce((n,a)=>n+a.length/9,0);
  batch.raw(key('iron'),facets.edge,1.23);
  batch.raw(key('east-earth'),facets.contact,.81);
  batch.raw(key('worn-ashlar'),facets.landing,1.04);
  batch.raw(key('rubble'),facets.landingJoint,1.04);
  qa.dosMayoGravel={segments:unit.length,length:unit.reduce((s,n)=>s+n.l,0),bins:Object.fromEntries(Object.entries(facets).map(([k,v])=>[k,v.length/9+(k==='gravel'?neckTriangles:0)])),terrainModified:false,ditchApproachLength:unit.slice(DOS_MAYO_GRAVEL_LINE.length-1).reduce((l,f)=>l+f.l,0),southLegLength:south.unit.reduce((l,f)=>l+f.l,0),southLegStations:south.unit.length,landingLength:unit.slice(cut).reduce((l,f)=>l+f.l,0),landingStepCount:0};
  return qa.dosMayoGravel;
}

// The worker grades the castle in a fine local sampler before the rendered
// terrain is assembled. This callback is invoked with that final terrain's
// shared, triangulated relief, so the gravel and both edges keep contact.
export function bindDosMayoGravel(group,initialHeightAt){
  const paths=[];
  group.traverse(mesh=>{
    if(!mesh.isMesh||!['dos-mayo-gravilla','dos-mayo-salida-rellano'].includes(mesh.userData.component))return;
    const position=mesh.geometry?.attributes.position;
    if(!position)return;
    const offset=new Float32Array(position.count);
    for(let i=0;i<position.count;i++){
      offset[i]=position.getY(i)-initialHeightAt(position.getX(i),position.getZ(i));
    }
    paths.push({mesh,position,offset});
    if(mesh.userData.materialKind==='forum-gravel'){
      mesh.material.color.set('#e5e3de');
      mesh.userData.baseColor?.copy(mesh.material.color);
    }
  });
  return function rebind(finalHeightAt){
    for(const {mesh,position,offset} of paths){
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),z=position.getZ(i),h=finalHeightAt(x,z);
        if(Number.isFinite(h))position.setY(i,h+offset[i]);
      }
      position.needsUpdate=true;
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingSphere();
      mesh.geometry.computeBoundingBox();
    }
  };
}
