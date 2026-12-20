import assert from 'node:assert/strict';
import {execFileSync as E} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const sha='0955f38cc0353a74d28ffc9bb4bf82aae32ebdd6';
const bin=f=>E('git',['show',sha+':'+f],{maxBuffer:60_000_000}),text=f=>bin(f).toString('utf8'),J=f=>JSON.parse(text(f));
for(const f of ['dist/js/territory-ground.js','dist/js/territory-coordinates.js','dist/js/territory-heritage-catalog.js','dist/js/app.js'])assert.equal(E('git',['show','HEAD:'+f],{encoding:'utf8'}),text(f),f);
const {project,terrainSampler}=await import('../dist/js/territory-coordinates.js'),
 {atlasProject}=await import('../dist/js/territory-heritage-catalog.js'),{createHeightSampler}=await import('../dist/js/terrain.js');
const meta=J('dist/assets/territory/world.json').terrain,r=J('dist/assets/territory/atlas-relief/index.json').find(x=>x.region==='marjal');
const open=(a,f,z=false)=>{const wrote=bin('dist/assets/territory/'+f),buf=z?gunzipSync(wrote):wrote,d=new Int16Array(buf.length/2);
 assert.equal(d.length,a.width*a.height);
 for(let i=0;i<d.length;i++)d[i]=buf.readInt16LE(2*i);
 if(z)for(let y=0;y<a.height;y++)for(let x=1;x<a.width;x++){const i=y*a.width+x;d[i]+=d[i-1];}
 return {...a,data:d};};
const gd={base:open(meta,meta.heights),detail:open(meta.detail,meta.detail.heights),regional:[open(r,r.file,true)]};
const H=terrainSampler(gd);
const [mnX,mnZ,mxX,mxZ]=meta.bounds, size=600;
const [[mL,mT,mR,mB]]=gd.regional.map(q=>q.bounds);
const record=J('dist/assets/data/landscape-marjal.json').sites[0], pan=record.survey.panorama, cfg=J('dist/assets/data/landscape-regions.json').marjal;
const classic=createHeightSampler(J('dist/assets/data/marjal-elevation.json')), stake=project(...pan.coordinate), stakeC=atlasProject(...pan.coordinate);
const picayo={x:380.577,z:3273.849,y:372.812,lon:-((18+54.45223/60)/60),lat:39+(38+39.53333/60)/60};
const dx=picayo.x-stake.x,dz=picayo.z-stake.z,length=Math.hypot(dx,dz),yaw=Math.atan2(dx,-dz),az=(yaw*180/Math.PI+360)%360,eye=H(stake.x,stake.z)+1.62;
const reference=Math.atan2(picayo.y-eye,length)*180/Math.PI;
const mesh=(x,z,path='settled')=>{
 if(x<mnX||x>mxX||z<mnZ||z>mxZ)return null;
 const l=mnX+size*Math.floor((x-mnX)/size),t=mnZ+size*Math.floor((z-mnZ)/size),w=Math.min(size,mxX-l),h=Math.min(size,mxZ-t);
 const d=Math.hypot(Math.max(l-stake.x,0,stake.x-l-w),Math.max(t-stake.z,0,stake.z-t-h),eye*.55),
  regional=l+w>mL&&l<mR&&t+h>mT&&t<mB,
  div=path==='baseline'?6:regional&&d<155?150:d<580?60:d<1900?24:6;
 const col=(x-l)*div/w,row=(z-t)*div/h,i=Math.min(div-1,Math.floor(col)),j=Math.min(div-1,Math.floor(row)),
  u=col-i,v=row-j,h00=H(l+w*i/div,t+h*j/div),h10=H(l+w*(i+1)/div,t+h*j/div),h01=H(l+w*i/div,t+h*(j+1)/div),h11=H(l+w*(i+1)/div,t+h*(j+1)/div);
 return {y:u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v),div};
};
// Survey angle of the highest grounded triangle/ray hit along the selected azimuth.
// This is terrain only, not a proof of absence of weather, trees or buildings.
function scanRadius(a,maxR){
 let raw,live,coarse;
 for(let d=25;d<=maxR;d+=12.5){const x=stake.x+Math.sin(a)*d,z=stake.z-Math.cos(a)*d;if(x<mnX||x>mxX||z<mnZ||z>mxZ)break;
  const hs=[H(x,z),mesh(x,z).y,mesh(x,z,'baseline').y],st=hs.map(y=>({d,x,z,y,angle:Math.atan2(y-eye,d)*180/Math.PI}));
  if(!raw||st[0].angle>raw.angle)raw=st[0];if(!live||st[1].angle>live.angle)live=st[1];if(!coarse||st[2].angle>coarse.angle)coarse=st[2];
 }
 return {raw,live,coarse};
}
const rad=Math.PI/180;
function shapeCenter(a,d){
 // Linearized inverse around the Mirador: test error before using it for a hypothetical seam.
 const p=project(...pan.coordinate),eps=1e-5,ep=project(pan.coordinate[0]+eps,pan.coordinate[1]),np=project(pan.coordinate[0],pan.coordinate[1]+eps);
 const A=(ep.x-p.x)/eps,B=(np.x-p.x)/eps,C=(ep.z-p.z)/eps,D=(np.z-p.z)/eps,det=A*D-B*C;
 const dx=Math.sin(a)*d,dz=-Math.cos(a)*d;
 const ll=[pan.coordinate[0]+(D*dx-B*dz)/det,pan.coordinate[1]+(-C*dx+A*dz)/det];
 return {ll,p:atlasProject(...ll),ppt:project(...ll),expected:[p.x+dx,p.z+dz]};
}
const seam=[];
for(let offset=-16;offset<=16;offset+=.5){
 const a=yaw+offset*rad;
 let l=800,r=2600;
 for(let i=0;i<22;i++){
  const t=(l+r)/2,{p}=shapeCenter(a,t),sh=cfg.shape;
  if(((p.x-sh.cx)/sh.rx)**2+((p.z-sh.cz)/sh.rz)**2<1)l=t;else r=t;
 }
 const dist=l,{p,ppt,expected}=shapeCenter(a,dist);
 seam.push({offset,dist,classic:classic(p.x,p.z),territorial:H(...expected),err:Math.hypot(ppt.x-expected[0],ppt.z-expected[1])});
}
const rangeOf=a=>[Math.min(...a),Math.max(...a)];
const budgets=[];
for(const [spacing,da]of[[100,1],[75,.75],[50,.5]]){
 const nas=Math.ceil(32/da)+1,nrs=Math.ceil((6800-1600)/spacing)+1,vertices=nas*nrs;
 // CPU-only linear interpolation in radial/azimuth pairs of the sampled
 // terrain. Positions on the rendered polar triangle would differ slightly.
 const angles=Array.from({length:nas},(_,i)=>yaw+(-16+32*i/(nas-1))*rad);
 const rs=Array.from({length:nrs},(_,i)=>1600+(6800-1600)*i/(nrs-1));
 const all=angles.map(a=>rs.map(d=>H(stake.x+Math.sin(a)*d,stake.z-Math.cos(a)*d)));
 let dMax=0,a0Max=0;
 for(let k=0;k<=128;k++){
  const offset=-16+k*.25,u0=(offset+16)*(nas-1)/32,i=Math.min(nas-2,Math.floor(u0)),u=u0-i,a=yaw+offset*rad;
  const raw=scanRadius(a,6800).raw.angle;
  let visible=-Infinity;
  for(let d=1600;d<=6800;d+=12.5){const col=(d-1600)*(nrs-1)/5200,j=Math.min(nrs-2,Math.floor(col)),v=col-j;
   const h00=all[i][j],h10=all[i+1][j],h01=all[i][j+1],h11=all[i+1][j+1];
   const yh=u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v);
   visible=Math.max(visible,Math.atan2(yh-eye,d)/rad);
  }
  dMax=Math.max(dMax,Math.abs(visible-raw));if(k===64)a0Max=Math.abs(visible-raw);
 }
 budgets.push({targetSpacing:spacing,desiredDeltaDeg:da,vertices,triangles:(nas-1)*(nrs-1)*2,heightBytes:2*vertices,maxAngularDelta:dMax,deltaAtPicayo:a0Max});
}
const trial={seamDistances:rangeOf(seam.map(s=>s.dist)),classicYAtSeam:rangeOf(seam.map(s=>s.classic)),territorialYAtSeam:rangeOf(seam.map(s=>s.territorial)),
 seamDelta:rangeOf(seam.map(s=>s.territorial-s.classic)),maxLinearizedUTMResidual:Math.max(...seam.map(s=>s.err)),budgets};
let sectors=[];
for(let offset=-12;offset<=12;offset+=.25)sectors.push([offset,scanRadius(yaw+offset*Math.PI/180,6800)]);
const maxDelta=Math.max(...sectors.map(([,s])=>Math.abs(s.raw.angle-s.live.angle)));
const range={startYaw:az-12,endYaw:az+12,physical:sectors.find(([d])=>d===0)[1],
 extremeAngles:sectors.reduce((a,[o,s])=>[Math.min(a[0],s.live.angle),Math.max(a[1],s.live.angle)],[Infinity,-Infinity]),maxDelta,
 maxDeltaPixelsAt900:maxDelta*900/38};
const u=atlasProject(picayo.lon,picayo.lat),axis={x:(u.x-stakeC.x),z:(u.z-stakeC.z)},clen=Math.hypot(axis.x,axis.z);
let oldClassicMax=-Infinity,edge=0;
for(let d=25;d<=clen;d+=5){const x=stakeC.x+axis.x*d/clen,z=stakeC.z+axis.z*d/clen,shape=cfg.shape;
 if(((x-shape.cx)/shape.rx)**2+((z-shape.cz)/shape.rz)**2>=1)break;
 edge=d;const slope=Math.atan2(classic(x,z)-(classic(stakeC.x,stakeC.z)+1.62),d)*180/Math.PI;
 oldClassicMax=Math.max(oldClassicMax,slope);
}
const selected={id:'marjal-moros/panoramica',geodetic:picayo,projectedClassic:u,classicGridBoundary:cfg.geographicBounds,
 UTMDist:length,bearingGrid:az,bearingTrueApprox:az+1.714,eye,referenceAngle:reference,
 localMaxVerifiedTerritorial:range,pinoxAtNativeH:H(picayo.x,picayo.z),picayoAtRenderedMesh:mesh(picayo.x,picayo.z),
 cutoffClassicEllipse:edge,classicTerrainHorizonAtPicayo:oldClassicMax, trial, dataDigest:meta.heightTransport.rawSha256,sections:sectors};
console.log(JSON.stringify(selected));
