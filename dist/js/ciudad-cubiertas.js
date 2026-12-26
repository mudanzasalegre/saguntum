// Orthometric roof fits from LiDAR-PNOA-cob3, 2023 / SCNE, CC BY 4.0.
// One shared clipping path: all vertices still come from the viewer's own
// cadastral ring and its holes. No second roof, floating cap or facade mesh.
import {warehouseRoof} from './ciudad-naves.js';
import {project} from './territory-coordinates.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';

const lonScale=111320*Math.cos(39.679*Math.PI/180);
const asUtm=(x,z)=>project(x/lonScale-.278,39.679-z/111320);
let parts=null,pending,review,warehouses,fittings,registeredAerial;

export function prepareCiudad(){
  if(!pending)pending=(async()=>{
    const r=await fetch(new URL('../assets/territory/ciudad/cubiertas.bin',import.meta.url));
    if(!r.ok)throw Error('HTTP '+r.status);
    const d=await decodeAtlasPayload(r);
    if(d?.schema!==1||!d.parts||typeof d.parts!=='object'||Array.isArray(d.parts))
      throw Error('Índice de cubiertas incompatible');
    review=new Set(Array.isArray(d.foot)?d.foot:[]);
    warehouses=d.warehouses;
    fittings=d.fittings;
    registeredAerial=d.registeredAerial;
    parts=d.parts;
    return true;
  })().catch(error=>{
    // The local cadastral volumes stay intact if the optional pack is absent.
    console.warn('Se conserva la volumetría catastral',error);
    return false;
  });
  return pending;
}

/**
 * Runtime dimensions are in metres, not nominal heights above a local DTM.
 * row = X,Z,top in cm; cadastral span X,Z in dm; direction, gradient x1e4;
 * optional ridge offset in cm. A five-number row is a horizontal deck.
 * For a single slope "top" stores the plane's ordinate at its local origin.
 */
export function ciudadRoof(id,rings,x,z,groundHigh,stockTop,classic=false,heightAt){
  const row=parts?.[id];
  if(!row&&warehouses?.[id])return warehouseRoof(warehouses[id],rings,x,z,groundHigh,stockTop,classic,asUtm,fittings?.[id],heightAt,registeredAerial?.[id]);
  if(!Array.isArray(row)||(row.length!==5&&row.length!==7&&row.length!==8)||
     !row.every(Number.isFinite)||!Number.isFinite(groundHigh)||!Number.isFinite(stockTop))return null;
  const outer=rings?.[0];
  if(!outer||outer.length<3)return null;
  const cx=row[0]*.01,cz=row[1]*.01,top=row[2]*.01;
  // Classic uses an equirectangular drawing grid. Transform the plane normal
  // with the transpose of its local Jacobian, not just its crest position.
  const o=classic?asUtm(x,z):{x,z};
  const du=o.x-cx,dv=o.z-cz;
  if(!Number.isFinite(du+dv)||Math.hypot(du,dv)>.82)return null;
  let a=1,b=0,c=0,d=1;
  if(classic){
    const u=asUtm(x+1,z),v=asUtm(x,z+1);
    a=u.x-o.x;b=v.x-o.x;c=u.z-o.z;d=v.z-o.z;
  }
  const theta=(row[5]||0)*.0001,n=Math.cos(theta),m=Math.sin(theta);
  const ax=a*n+c*m,az=b*n+d*m,length=Math.hypot(ax,az);
  const shift=du*n+dv*m;
  const flat=row.length===5,slope=(row[6]||0)*.0001*length;
  const ridge=row.length===8?(row[7]*.01-shift)/length:null;
  if(!(slope>=0&&slope<.7&&length>.95&&length<1.05))return null;
  const nx=ax/length,nz=az/length;
  let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity,lo=Infinity,hi=-Infinity;
  for(const p of outer){
    // Accept Vector2 in the packed aerial worker, numeric arrays elsewhere.
    const X=(p.x??p[0])-x,Z=(p.z??p.y??p[1])-z;
    const u=a*X+b*Z,v=c*X+d*Z,t=nx*X+nz*Z;
    u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);
    lo=Math.min(lo,t);hi=Math.max(hi,t);
  }
  // Reject changed/stale parts while allowing the aerial grid's 0.5 m rounding.
  if(Math.abs(u1-u0-row[3]*.1)>.78||Math.abs(v1-v0-row[4]*.1)>.78||
     !(hi>lo&&u1>u0&&v1>v0))return null;
  if(ridge!==null&&(ridge<=lo+.12||ridge>=hi-.12))return null;
  const peak=ridge===null?top+(shift/length+hi)*slope:top;
  const eave=peak-(ridge===null?hi-lo:Math.max(hi-ridge,ridge-lo))*slope;
  if(!Number.isFinite(peak+eave)||Math.abs(peak-stockTop)>8.5||eave<=groundHigh+.92)return null;
  return {peak,eave,flat,profile:[nx,nz,ridge,slope]};
}


/**
 * Return only the additional buried depth, never a new street grade. The
 * preselection includes walls close to losing support on either baseline.
 * Recheck against the live sampler so a changed terrain cannot force the
 * wrong base onto an ordinary facade, its openings or a captured courtyard.
 */
export function ciudadFoot(id,x,z,low,u,v,high,heightAt){
  if(!review?.has(id))return 0;
  const dx=u-x,dz=v-z;
  const n=Math.max(2,Math.ceil(Math.hypot(dx,dz)/.28));
  let deficit=-Infinity;
  for(let i=1;i<n;i++){
    const t=i/n,y=heightAt(x+t*dx,z+t*dz);
    deficit=Math.max(deficit,low+(high-low)*t-y);
  }
  return Number.isFinite(deficit)&&deficit>-.24?deficit+.48:0;
}
