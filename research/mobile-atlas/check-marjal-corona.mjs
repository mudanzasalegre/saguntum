import {readFileSync} from "node:fs";
import {registerThreeTestLoader} from "./research/three-test-loader.mjs";
registerThreeTestLoader();
globalThis.fetch=async input=>{const u=new URL(String(input),new URL("./dist/",import.meta.url));try{return new Response(readFileSync(u))} catch(e){if(e.code!=="ENOENT")throw e;return new Response("",{status:404})}};
const [{project},{atlasProject},{roadWidth},{loadElevation,makeSampler},{streetGeometry},T]=await Promise.all([
 import("./dist/js/territory-coordinates.js"),import("./dist/js/territory-heritage-catalog.js"),import("./dist/js/urban-surface.js"),
 import("./dist/js/territory-ground.js"),import("./dist/js/territory-street-surfaces.js"),import("three")]);
const j=name=>JSON.parse(readFileSync("dist/assets/"+name,"utf8"));
const historic=j("data/landscape-marjal.json").sites[0].survey.ceacv.historicGarden;
const ids=new Set(["223352302","223352269","223352286","223352309","223352311"]);
const classic=j("data/marjal-cartography.json").roads.filter(r=>ids.has(r.id));
const native=j("network/4_4.json").roads.filter(r=>ids.has(String(r.osm)));
const ent=classic.find(r=>r.id===historic.centralRoundabout).coordinates.slice(0,-1).map(ll=>project(...ll));
const center={x:ent.reduce((s,p)=>s+p.x,0)/ent.length,z:ent.reduce((s,p)=>s+p.z,0)/ent.length};
const fix=(x,y)=>[-.2673+(x+.5)/1240*.00265,39.63400-(y+.5)/1240*.00335];
const island=[
 {year:2021,outer:[669,352,703,372],core:[673,355,700,369]},
 {year:2024,outer:[670,354,704,374],core:[672,356,701,373]},
 {year:2025,outer:[668,351,706,373],core:[672,354,703,371]},
];
const terrain=makeSampler(await loadElevation(j("territory/world.json").terrain));
const mesh=new T.Mesh(streetGeometry({roads:native},terrain),new T.MeshStandardMaterial({side:T.DoubleSide}));
const down=new T.Vector3(0,-1,0),rc=new T.Raycaster(new T.Vector3(),down,0,50);
const classicDist=(ll)=>{
 const p=atlasProject(...ll);
 return Math.min(...classic.flatMap(r=>r.coordinates.slice(1).map((b,j)=>{
  const a=atlasProject(...r.coordinates[j]),c=atlasProject(...b);
  const x=c.x-a.x,z=c.z-a.z,t=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z)));
  return Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z)-roadWidth(r)/2;
 })));
};
function areas({year,outer,core}){
 const cx=(outer[0]+outer[2])*.5,cy=(outer[1]+outer[3])*.5,mid=project(...fix(cx,cy));
 const geom=([l,t,r,b],x,y)=>((x-(l+r)*.5)/((r-l)*.5))**2+((y-(t+b)*.5)/((b-t)*.5))**2;
 const result={year,mid,raycount:{edge:0,core:0},clipping:{edge:{classic:0,native:0},core:{classic:0,native:0}},margin:{edge:{classic:Infinity,native:Infinity},core:{classic:Infinity,native:Infinity}},terrain:[Infinity,-Infinity]};
 for(let px=outer[0];px<=outer[2];px+=.5)for(let py=outer[1];py<=outer[3];py+=.5){
  if(geom(outer,px,py)>1) continue;
  const isCore=geom(core,px,py)<1, k=isCore?"core":"edge";
  const ll=fix(px,py), p=project(...ll),h=terrain(p.x,p.z); result.terrain=[Math.min(result.terrain[0],h),Math.max(result.terrain[1],h)];result.raycount[k]++;
  const c=classicDist(ll);if(c<=0)result.clipping[k].classic++;
  rc.ray.origin.set(p.x,30,p.z);const nn=rc.intersectObject(mesh)[0];
  if(nn)result.clipping[k].native++;
  result.margin[k].classic=Math.min(c,result.margin[k].classic);
  if(nn)result.margin[k].native=Math.min(nn.point.y-h,result.margin[k].native);
 }
 result.delta=[mid.x-center.x,mid.z-center.z];return result;
}

const distSeg=(p,a,b)=>{
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
};
const f=island.map(areas), [dx,dz]=f[2].delta, shifted=ent.map(({x,z})=>({x:x+dx,z:z+dz}));
const joins=classic.filter(r=>r.id!==historic.centralRoundabout).map(r=>{
 const endpoints=[r.coordinates[0],r.coordinates.at(-1)].map(ll=>project(...ll));
 const ds=(p,ring)=>Math.min(...ring.map((a,i)=>distSeg(p,a,ring[(i+1)%ring.length])));
 const p=endpoints.sort((a,b)=>ds(a,ent)-ds(b,ent))[0];return {id:r.id,point:p,offsetOriginal:ds(p,ent),offsetShifted:ds(p,shifted)};
});
console.log(JSON.stringify({center,rd:ent.length,countNative:native.length,widths:[roadWidth(classic[0]),native[0].width],joinControl2025:joins,perFlight:f},null,2));
