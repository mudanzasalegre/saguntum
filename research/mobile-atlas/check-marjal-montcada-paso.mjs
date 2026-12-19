import fs from 'node:fs'; import {registerThreeTestLoader} from './research/three-test-loader.mjs'; registerThreeTestLoader();
globalThis.fetch=async input=>{const u=new URL(String(input),new URL('./dist/',import.meta.url));if(u.protocol!=='file:')throw Error(String(u));try{return new Response(fs.readFileSync(u))}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404})}};
const dyn=n=>import('./dist/js/'+n+'.js');
const [{atlasProject},{project},{loadElevation,makeSampler},{createHeightSampler,buildTerrainGeometry},{createLandscapeWaterMask},{createUrbanSurface},{createLandscapeHeritage,registerLandscapes,landscapeRoadExclusions},{streetGeometry},T]=await Promise.all([dyn('territory-heritage-catalog'),dyn('territory-coordinates'),dyn('territory-ground'),dyn('terrain'),dyn('landscape-environment'),dyn('urban-surface'),dyn('landscapes'),dyn('territory-street-surfaces'),import('three')]);
const read=n=>JSON.parse(fs.readFileSync('./dist/assets/'+n+'.json')), data=n=>read('data/'+n);
const d=data('marjal-cartography'),dem=data('marjal-elevation'),w=data('marjal-water'),dataset=data('landscape-marjal'),note=dataset.sites[0],id='1134646167',geo=d.roads.find(o=>o.id===id);
const cfg=data('landscape-regions').marjal;
const net=read('network/4_6').roads.find(o=>o.id===id+':0');
const records=registerLandscapes([dataset],[],{},[]), excluded=landscapeRoadExclusions(note);
const mp=atlasProject, tp=project;
const mask=createLandscapeWaterMask(w,mp),raw=createHeightSampler(dem),g=mask.groundHeight(raw);
const cityData={...d,castlePolygon:[],theatrePolygon:[],roads:d.roads.filter(r=>!excluded.has(String(r.osmId||r.id)))};
const urban=createUrbanSurface({data:cityData,project:mp,heightAt:g,roadSampleStep:5});
const {meshHeightAt:classic,geometry:cTerrain}=buildTerrainGeometry(dem,urban.groundHeight,[],{shape:cfg.shape,core:cfg.core,coreStep:cfg.coreStep,outerStep:cfg.outerStep});
const classicCandidate=createLandscapeHeritage('marjal',{heightAt:classic,project:mp,records,data:d});
const world=read('territory/world'),grids=await loadElevation(world.terrain),ht=makeSampler(grids),surface=streetGeometry({roads:[net]},ht);
const report={road:net,classicSegments:urban.segments.filter(o=>o.road.id===id).length,territoryTriangles:surface.index.count/3};const rows=[];
const observed=[[-.26523503340811044,39.61765640696196],[-.26521127813790446,39.61764819633085],[-.26523239393364306,39.61761945912193],[-.2652552693790266,39.61762903819157]];
const slabCtr=observed.reduce((acc,[x,z])=>[acc[0]+x/4,acc[1]+z/4],[0,0]);const basePts=net.points;const s=basePts[1].map((v,i)=>v-basePts[0][i]),len=Math.hypot(...s),along=s.map(v=>v/len),perp=[-along[1],along[0]];
const axisCoordinates=(x,z)=>[x-basePts[0][0],z-basePts[0][1]].reduce((p,v,i)=>[p[0]+v*along[i],p[1]+v*perp[i]],[0,0]);
const trace=observed.map(p=>axisCoordinates(...Object.values(project(...p))));
Object.assign(report,{len,slabCtr,observed:observed.map(p=>project(...p)),trace,axis:axisCoordinates(...Object.values(project(...slabCtr))),terrainClassicTris:cTerrain.index.count/3});
const surfaceMesh=new T.Mesh(surface,new T.MeshBasicMaterial({side:T.DoubleSide}));
const renderY=(x,z,group)=>new T.Raycaster(new T.Vector3(x,12,z),new T.Vector3(0,-1,0)).intersectObjects(Array.isArray(group)?group:[group],true)[0]?.point.y;
for(let i=0;i<=12;i++){
 const t=i/12, ll=geo.coordinates[0].map((s,j)=>s+(geo.coordinates[1][j]-s)*t),a=mp(...ll),b=tp(...ll);
 const xy=basePts[0].map((p,j)=>p+s[j]*t),ys=[classic(a.x,a.z),ht(b.x,b.z),renderY(...xy,surfaceMesh),net.deck[0]+(net.deck[1]-net.deck[0])*t];
 const pick=mask.surfaceAt(a.x,a.z);
 rows.push({fraction:t,classicTerrain:ys[0],territorialTerrain:ys[1],territorialDrawn:ys[2],territorialWalk:ys[3],classicVisitMesh:renderY(a.x,a.z,classicCandidate.group)??null,mask:pick?.id??null});
}

if(report.classicSegments!==0||report.territoryTriangles!==2||rows.length!==13||rows.some(r=>r.classicVisitMesh!==null))throw Error('Different bridge geometry');
console.log(JSON.stringify({...report,rows},null,2));
