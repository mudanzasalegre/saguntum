import {Color} from 'three';
import {createJuderiaContext} from './juderia-context.js';

// Transfer only explicitly listed source parts. Retained source datasets are
// immutable, and their paving, focus coordinates and terrain patches stay put.
export function withoutBerenguerClaims(contextData={},berenguerContextData={}){
 const owner=String(contextData.id||'').replace(/-context$/,'');
 const claims=berenguerContextData.ownershipTransfers?.[owner];
 if(!claims)return contextData;
 const buildings=new Set((claims.retiredBuildingPartIds||[]).map(String));
 const roads=new Set((claims.retiredRoadIds||[]).map(String));
 if(!buildings.size&&!roads.size)return contextData;
 const retained={...contextData,retiredSourceClaims:{owner:'berenguer-core',buildingPartIds:[...buildings],roadIds:[...roads]}};
 for(const key of['buildings','coreBuildings'])if(contextData[key])retained[key]=contextData[key].filter(row=>!buildings.has(String(row.id)));
 for(const key of['excludedBuildingIds','coreExcludedBuildingIds'])if(contextData[key])retained[key]=contextData[key].filter(id=>!buildings.has(String(id)));
 if(roads.size){
  if(contextData.roads)retained.roads=contextData.roads.filter(row=>!roads.has(String(row.id)));
  if(contextData.excludedRoadIds)retained.excludedRoadIds=contextData.excludedRoadIds.filter(id=>!roads.has(String(id)));
 }
 return retained;
}


// Architectural reading of one ordinary east facade. References: Catastro
// 3458212YJ3935G (2014-06-30) and oblique street views (2018-07, 2022-08).
// Only layout and materials are observed; normalized proportions and shallow
// closed relief are interpretive. The parcel, route and structural shell stay.
const ESCOLA4_PART='cat-3458212YJ3935G_part3-0';
function renderEscola4Front(batch,{record,i,a,c,nx,nz,wallTop,length,ya,yc,contextComponent}){
 if(contextComponent!=='berenguer-entorno'||record.id!==ESCOLA4_PART||i!==6||
    record.coordinates?.length!==11||record.coordinates[6]?.[0]!==-.2794195||
    record.coordinates[7]?.[1]!==39.6785408||(record.holes?.length??0)!==0||
    !(length>7.5&&length<7.95&&nx>.97&&nz>.02&&nz<.15))return false;
 const g0=ya+.75,g1=yc+.75,g=u=>g0+(g1-g0)*u,
  h=wallTop-(g0+g1)*.5;
 if(![g0,g1,wallTop].every(Number.isFinite)||h<7||h>9.6||Math.abs(g0-g1)>1.1)return false;
 const p=(u,y,v)=>[a.x+(c.x-a.x)*u+nx*v,y,a.z+(c.z-a.z)*u+nz*v];
 const y=(u,f)=>g(u)+(wallTop-g(u))*f;
 const f=(u,v)=>typeof v==='function'?v(u):v;
 const q=(kind,l,r,lo,hi,d,tint)=>batch.quad(kind,p(l,f(l,lo),d),p(l,f(l,hi),d),p(r,f(r,hi),d),p(r,f(r,lo),d),tint);
 const plaster='#dfdcd7',stone='#aaa192',sett='#8b8172';
 // Keep the existing source edge's cornice and roof junction.
 const angle=-Math.atan2(c.z-a.z,c.x-a.x);
 batch.box('stone',(a.x+c.x)*.5+nx*.09,wallTop-.15,(a.z+c.z)*.5+nz*.09,
  length,.18,.24,angle,new Color(record.facadeColor||'#e8dfca').multiplyScalar(1.03));
 // u increases from the north door to the wider southern shutter.
 const aperture=(l,r,b,t,d,kind)=>({l,r,b:u=>y(u,b),t:u=>y(u,t),d,kind});
 const holes=[
  aperture(.095,.257,.012,.271,.126,'entry'),
  aperture(.480,.941,.008,.279,.082,'shutter'),
  ...[[.392,.561],[.707,.834]].flatMap(([lo,hi])=>[
   aperture(.105,.251,lo,hi,.065,'window'),aperture(.599,.781,lo,hi,.065,'window')
  ])
 ];
 const boundaries=[0,1,...holes.flatMap(o=>[o.l,o.r])].sort((a,b)=>a-b).filter((u,j,seq)=>!j||u-seq[j-1]>1e-8);
 for(let j=1;j<boundaries.length;j++){
  const l=boundaries[j-1],r=boundaries[j],u=(l+r)*.5;
  const hs=holes.filter(o=>o.l<u&&u<o.r).sort((a,b)=>a.b(u)-b.b(u));
  let bottom=u=>g(u)-.75;
  for(const o of hs){q('plaster',l,r,bottom,o.b,0,plaster);bottom=o.t;}
  q('plaster',l,r,bottom,wallTop,0,plaster);
  const low=hs[0]?.b;
  if(!low||low(u)>g(u)+.085)q('stone',l,r,u=>g(u)-.73,u=>Math.min(g(u)+.49,low?low(u)-.015:Infinity),.013,stone);
 }
 // Closed backs and plaster-lined reveals. Recesses affect display only;
 // the common parcel outline is still the collision authority.
 for(const {l,r,b,t,d,kind} of holes){
  for(const u of [l,r])batch.quad('plaster',p(u,b(u),0),p(u,t(u),0),p(u,t(u),-d),p(u,b(u),-d),'#c4beb5');
  for(const k of [b,t])batch.quad('stone',p(l,k(l),0),p(r,k(r),0),p(r,k(r),-d),p(l,k(l),-d),'#b2a79a');
  const w=r-l,span=w*length,window=kind==='window';
  const surface=kind==='entry'?'wood':kind==='shutter'?'iron':'wood',v=-d+.007;
  q(surface,l,r,b,t,-d,kind==='entry'?'#674438':kind==='shutter'?'#373733':'#7b6e53');
  const rails=kind==='shutter'?15:window?10:4;
  for(let k=1;k<rails;k++){
   const h=u=>b(u)+(t(u)-b(u))*k/rails;
   if(kind==='entry'){
    const u=l+w*k/rails;
    q('wood',u-.002,u+.002,u=>b(u)+.025,u=>t(u)-.02,v,'#553c32');
   }else q(surface,l+.002,r-.002,h,u=>h(u)+.014,v,kind==='shutter'?'#484742':'#968665');
  }
  if(window){
   const bar=u=>b(u)+.118;
   q('iron',l-.003,r+.003,bar,u=>bar(u)+.022,.008,'#373631');
  }
  for(const [side,u] of [[-1,l],[1,r]]){
   const rows=window?6:9;
   for(let j=0;j<rows;j++){
    const a=u+side*(j%3===0?.025:.014),lo=Math.min(u,a),hi=Math.max(u,a);
    const y0=v=>b(v)+(t(v)-b(v))*j/rows+.009;
    const y1=v=>b(v)+(t(v)-b(v))*(j+1)/rows-.008;
    q('stone',lo,hi,y0,y1,.023,j%3===0?sett:stone);
   }
  }
  const n=Math.max(4,Math.round(span/.24));
  for(let j=0;j<n;j++){
   const l0=l+w*j/n+.0009,r0=l+w*(j+1)/n-.0009,crest=j%2===0?.176:.099;
   q('stone',l0,r0,t,u=>t(u)+crest,.024,j%3===0?sett:stone);
   if(window)q('stone',l0,r0,u=>b(u)-crest*.7,b,.022,stone);
  }
 }
 return true;
}

// Source-preserving surroundings share the established cadastral renderer.
// Palace, annex and Diana court have independent ownership in berenguer.js.
export function createBerenguerContext(options={}){
 const context=createJuderiaContext({...options,renderBuildingFront:(batch,front)=>
  Boolean(options.renderBuildingFront?.(batch,front))||renderEscola4Front(batch,front)});
 const contextColor=options.visitData?.readingLegend?.find(layer=>layer.id==='context')?.color||options.contextData?.readingColor||'#80aa85';
 let mode='materials';
 const style=()=>context.group.traverse(object=>{
  if(!object.isMesh)return;
  const data=object.userData,material=object.material;
  delete data.juderiaContext;data.berenguerContext=true;data.period='context';
  data.baseBumpMap=data.baseMap;
  const map=mode==='periods'?null:data.baseBumpMap;
  if(material.bumpMap!==map){material.bumpMap=map;material.needsUpdate=true;}
  material.bumpScale=data.materialKind==='tile'?.025:data.materialKind==='stone'?.02:.01;
  if(mode==='periods')material.color.set(contextColor);
 });
 const normalize=()=>{
  context.group.name='Casa dels Berenguer · calles y caserío colindantes';
  context.group.userData.id='berenguer-context';
  Object.assign(context.stats,{preservedSantaMaria:true,preservedPlazaMayor:true,preservedJuderia:true,preservedCalvario:true});
  context.group.traverse(object=>{
   if(object.userData.component==='juderia-pavimento')object.userData.component='berenguer-entorno';
  });
  style();
 };
 const bind=context.bindGround,read=context.setReadingMode,select=context.selectFocus;
 context.bindGround=ground=>{bind(ground);normalize();return context;};
 context.setReadingMode=value=>{mode=read(value);style();return mode;};
 context.selectFocus=id=>{const selected=select(id);style();return selected;};
 normalize();return context;
}
