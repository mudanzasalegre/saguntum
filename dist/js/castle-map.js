// Local plan: documented positions, contemporary OSM walls and IGN terrain.
// Labels are displaced only for readability; leader lines retain the real point.
import {EAST_PLAN_FEATURES,EAST_ROUTE_DEFS} from './castle-east-layout.js';
import {EAST_EXTERIOR_FEATURES,EAST_EXTERIOR_REPLACED_WALL_IDS,EAST_EXTERIOR_REPLACED_BUILDING_IDS} from './castle-east-exterior-layout.js';
import {centralFeatures} from './castle-refectorio-plan.js';
import {WEST_PLAN_FEATURES} from './castle-west-plan.js';
const project = (lon, lat) => ({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const fallback = {background:'#102b31',surface:'#193a40',text:'#f4f4ec',muted:'#abc3c1',accent:'#dec18a',accentInk:'#173038',border:'#42666b',water:'#2c6b7c',vegetation:'#35564d',building:'#60736a',road:'#a4ae94',ancient:'#e2ad78',medieval:'#74bcb4',modern:'#aaa5d4',unknown:'#8c9c98'};
const finite = p => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite);
const eastStops=new Set(['puerta-almenara','almenara','almenara-bateria','almenara-aljibes','almenara-baluarte','almenara-dependencias','conejera']);
function planFeatures(source){
  return (Array.isArray(source)?source:Object.values(source||{}).flat()).map(feature=>{
    let coordinates=feature.coordinates;
    if(finite(coordinates)||coordinates?.length===1&&finite(coordinates[0])){
      const [lon,lat]=finite(coordinates)?coordinates:coordinates[0],radius=feature.radiusM||(/recess/.test(feature.kind||'')?.55:1.3);
      coordinates=Array.from({length:20},(_,i)=>{const a=i*Math.PI/10;return [lon+Math.cos(a)*radius/(111320*Math.cos(lat*Math.PI/180)),lat+Math.sin(a)*radius/111320];});
    }
    return {...feature,coordinates,closed:feature.closed??!/(trace|low-remains)/.test(feature.kind||'')};
  }).filter(feature=>Array.isArray(feature.coordinates)&&feature.coordinates.length>=2&&feature.coordinates.every(finite));
}
const mix = (a,b,t) => {
  const rgb = s => s.replace('#','').match(/.{2}/g).map(v=>parseInt(v,16));
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return a;
  const x=rgb(a),y=rgb(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')+')';
};

export function drawCastleMap(canvas, cartography, visit, {selected=null,heightAt,palette={},large=false,readingMode='materials',showLabels=true,regionGeometry=[],modelGeometry=null,insets={}}={}) {
  const ctx=canvas.getContext('2d');if(!ctx||!cartography||!visit)return null;
  const p={...fallback,...palette}, w=canvas.width,h=canvas.height, pad=large?42:18;
  const outline=(cartography.castlePolygon||[]).filter(finite),allStops=(visit.stops||[]).filter(s=>finite(s.coordinate||s.coordinates));
  if(!outline.length)return null;
  const exterior=planFeatures(modelGeometry?.east?.exterior?.features||EAST_EXTERIOR_FEATURES);
  const eastFeatures=[...planFeatures(modelGeometry?.east?.features||EAST_PLAN_FEATURES).filter(feature=>feature.id!=='north-round-projection'),...exterior];
  const western=selected==='ciudadela'||selected==='san-fernando';
  const eastern=eastStops.has(selected),westFeatures=planFeatures(WEST_PLAN_FEATURES);
  const central=['puerta-san-fernando','torre-moneda'].includes(selected),midFeatures=planFeatures(centralFeatures);
  const features=eastern?eastFeatures:western?westFeatures:central?midFeatures:[...eastFeatures,...westFeatures,...midFeatures];
  const world=[...outline,...exterior.flatMap(f=>f.coordinates)].map(c=>project(...c));
  let box={minX:Math.min(...world.map(p=>p.x))-65,maxX:Math.max(...world.map(p=>p.x))+65,minZ:Math.min(...world.map(p=>p.z))-75,maxZ:Math.max(...world.map(p=>p.z))+65};
  if(eastern||western||central){
    const points=[...features.flatMap(f=>f.coordinates),...allStops.filter(s=>eastern?eastStops.has(s.id):central?['puerta-san-fernando','torre-moneda','antiquarium'].includes(s.id):['ciudadela','san-fernando'].includes(s.id)).map(s=>s.coordinate||s.coordinates)].map(c=>project(...c));
    if(points.length)box={minX:Math.min(...points.map(p=>p.x))-22,maxX:Math.max(...points.map(p=>p.x))+22,minZ:Math.min(...points.map(p=>p.z))-22,maxZ:Math.max(...points.map(p=>p.z))+22};
  }else for(const stop of allStops){const a=project(...(stop.coordinate||stop.coordinates));box.minX=Math.min(box.minX,a.x-35);box.maxX=Math.max(box.maxX,a.x+35);box.minZ=Math.min(box.minZ,a.z-35);box.maxZ=Math.max(box.maxZ,a.z+35);}
  const stops=eastern||western||central?allStops.filter(s=>{const p=project(...(s.coordinate||s.coordinates));return p.x>=box.minX&&p.x<=box.maxX&&p.z>=box.minZ&&p.z<=box.maxZ;}):allStops;
  const frame={left:insets.left||0,right:insets.right||0,top:insets.top||0,bottom:insets.bottom||0};
  const availableW=Math.max(80,w-frame.left-frame.right-pad*2),availableH=Math.max(80,h-frame.top-frame.bottom-pad*2);
  const scale=Math.min(availableW/(box.maxX-box.minX),availableH/(box.maxZ-box.minZ));
  const ox=frame.left+pad+(availableW-(box.maxX-box.minX)*scale)/2,oy=frame.top+pad+(availableH-(box.maxZ-box.minZ)*scale)/2;
  const map=a=>({x:ox+(a.x-box.minX)*scale,y:oy+(a.z-box.minZ)*scale});
  const bounds={x:ox,y:oy,width:(box.maxX-box.minX)*scale,height:(box.maxZ-box.minZ)*scale};
  ctx.clearRect(0,0,w,h);ctx.fillStyle=p.background;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.beginPath();ctx.rect(ox,oy,bounds.width,bounds.height);ctx.clip();
  let shadeCells=0;
  if(heightAt){
    const px=large?5:7,step=px/scale;
    for(let z=box.minZ;z<box.maxZ;z+=step)for(let x=box.minX;x<box.maxX;x+=step){
      const y=heightAt(x,z),right=heightAt(x+step,z),top=heightAt(x,z-step),a=map({x,z});
      const slope=Number.isFinite(right+top+y)?Math.max(-.15,Math.min(.15,(top-right)/(step*9))):0;
      const t=Math.max(0,Math.min(1,(Number.isFinite(y)?y:70)/200));
      ctx.fillStyle=mix(p.terrainLow||p.background,p.terrainHigh||p.vegetation,Math.max(0,Math.min(1,t+slope)));ctx.fillRect(a.x,a.y,px+1,px+1);shadeCells++;
    }
  }
  function path(coords,close=false){if(!coords?.length)return false;ctx.beginPath();coords.forEach((c,i)=>{const a=map(Array.isArray(c)?project(...c):c);i?ctx.lineTo(a.x,a.y):ctx.moveTo(a.x,a.y);});if(close)ctx.closePath();return true;}
  const inView=coords=>coords?.some(c=>{const a=project(...c);return a.x>=box.minX&&a.x<=box.maxX&&a.z>=box.minZ&&a.z<=box.maxZ;});
  for(const building of cartography.buildings||[])if(!EAST_EXTERIOR_REPLACED_BUILDING_IDS.has(String(building.osmId||building.id))&&inView(building.coordinates)&&path(building.coordinates,true)){ctx.fillStyle=p.building;ctx.globalAlpha=.55;ctx.fill();}
  ctx.globalAlpha=1;
  for(const road of cartography.roads||[]){
    const coordinates=EAST_ROUTE_DEFS.find(route=>route.id===String(road.osmId||road.id))?.coordinates||road.coordinates;
    if(inView(coordinates)&&path(coordinates)){ctx.strokeStyle=p.road;ctx.globalAlpha=.55;ctx.lineWidth=large?1.3:.65;ctx.stroke();}
  }
  ctx.globalAlpha=1;path(outline,true);ctx.fillStyle=mix(p.accent,p.background,.72);ctx.globalAlpha=.33;ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=p.accent;ctx.lineWidth=large?3:1.5;ctx.stroke();
  if(readingMode==='periods')for(const region of regionGeometry){
    const coords=region.polygon||region.coordinates;if(!Array.isArray(coords)||coords.length<3||!coords.every(finite)||!path(coords,true))continue;
    ctx.globalAlpha=.15;ctx.fillStyle=p[region.period]||p.unknown;ctx.fill();ctx.globalAlpha=1;
  }
  for(const wall of cartography.castleWalls||[])if(!(central&&['82898193','733219595'].includes(String(wall.id)))&&!EAST_EXTERIOR_REPLACED_WALL_IDS.has(String(wall.osmId||wall.id))&&path(wall.coordinates||wall.geometry?.coordinates)){ctx.strokeStyle=p.accent;ctx.globalAlpha=.75;ctx.lineWidth=large?1.7:.8;ctx.stroke();}
  let featuresDrawn=0,openingsDrawn=0;const featureIds=[];
  for(const feature of features){
    if(!inView(feature.coordinates)||!path(feature.coordinates,feature.closed!==false))continue;
    const kind=feature.kind||'ruin',period=({iberian:'ancient',roman:'ancient',andalusi:'medieval'}[feature.period]||feature.period);
    // Source gaps remain gaps. A road-coloured dashed trace distinguishes the
    // crossing from the solid surviving wall without inventing another gate.
    if(kind==='current-path-opening'){
      ctx.strokeStyle=p.background;ctx.globalAlpha=1;ctx.lineWidth=large?4.2:2.5;ctx.stroke();
      ctx.strokeStyle=p.road;ctx.lineWidth=large?1.1:.6;ctx.setLineDash([large?2:1.2,large?2:1.2]);ctx.stroke();ctx.setLineDash([]);
      featuresDrawn++;openingsDrawn++;featureIds.push(feature.id);continue;
    }
    const colour=readingMode==='periods'?(p[period]||p.unknown):['path','steps'].includes(kind)?p.road:/rock/.test(kind)?(p.terrainHigh||p.muted):/(cistern|deposit)/.test(kind)?'#a39a80':p.accent;
    ctx.strokeStyle=colour;ctx.lineWidth=large?1.8:.9;ctx.setLineDash(feature.interpretive?[large?5:3,large?3:2]:[]);
    if(feature.closed!==false){ctx.fillStyle=colour;ctx.globalAlpha=['ground','terrace','earth','platform'].includes(kind)?.10:.30;ctx.fill();}
    ctx.globalAlpha=.90;ctx.stroke();ctx.setLineDash([]);featuresDrawn++;featureIds.push(feature.id);
  }
  ctx.globalAlpha=1;ctx.restore();
  const targets=[],placed=[];
  const size=large?13:7,separation=large?32:17;
  // Selected stop is placed first, so its actual position is never displaced.
  const ordered=[...stops].sort((a,b)=>(b.id===selected)-(a.id===selected));
  for(const stop of ordered){
    const real=map(project(...(stop.coordinate||stop.coordinates))),index=allStops.indexOf(stop)+1;
    let draw={...real};
    for(let n=0;n<80&&placed.some(q=>Math.hypot(q.x-draw.x,q.y-draw.y)<separation);n++){
      const radius=(large?15:9)+n*(large?1.5:.85);
      draw={x:Math.max(frame.left+pad+size,Math.min(w-frame.right-pad-size,real.x+Math.cos(n*2.399963)*radius)),y:Math.max(frame.top+pad+size,Math.min(h-frame.bottom-pad-size,real.y+Math.sin(n*2.399963)*radius))};
    }
    const active=stop.id===selected,periodKey=({iberian:'ancient',roman:'ancient',andalusi:'medieval',medieval:'medieval',modern:'modern'}[stop.period]||'unknown'),ink=readingMode==='periods'?p[periodKey]:p.muted;placed.push(draw);
    if(Math.hypot(draw.x-real.x,draw.y-real.y)>3){ctx.beginPath();ctx.moveTo(real.x,real.y);ctx.lineTo(draw.x,draw.y);ctx.strokeStyle=p.muted;ctx.lineWidth=large?1:.6;ctx.stroke();}
    if(active){ctx.beginPath();ctx.arc(draw.x,draw.y,size+(large?6:4),0,Math.PI*2);ctx.strokeStyle=p.accent;ctx.lineWidth=large?2:1;ctx.stroke();}
    ctx.beginPath();ctx.arc(draw.x,draw.y,size,0,Math.PI*2);ctx.fillStyle=active?p.accent:p.surface;ctx.fill();ctx.strokeStyle=active?p.accent:ink;ctx.lineWidth=large?2:1.4;ctx.stroke();
    ctx.fillStyle=active?p.accentInk:readingMode==='periods'?ink:p.text;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+(large?13:9)+'px Manrope,sans-serif';ctx.fillText(String(index),draw.x,draw.y+.4);
    targets.push({id:stop.id,x:draw.x,y:draw.y,r:large?20:13,real,index});
  }
  const right=w-frame.right-pad,top=frame.top+pad,bottom=h-frame.bottom-pad;
  ctx.fillStyle=p.text;ctx.font=(large?14:10)+'px Manrope,sans-serif';ctx.textAlign='right';ctx.textBaseline='top';ctx.fillText('N',right,top);
  ctx.beginPath();ctx.moveTo(right-5,top+36);ctx.lineTo(right-5,top+20);ctx.strokeStyle=p.text;ctx.lineWidth=1.4;ctx.stroke();
  const metres=central?20:eastern||western?50:100,bar=metres*scale;ctx.beginPath();ctx.moveTo(right-bar,bottom-5);ctx.lineTo(right,bottom-5);ctx.strokeStyle=p.text;ctx.stroke();ctx.font=(large?12:9)+'px Manrope,sans-serif';ctx.fillText(metres+' m',right,bottom-23);
  // The dialog already names the monument. Its narrow canvas needs the full
  // drawing area for the 22 numbered stops rather than a duplicate heading.
  if(large&&showLabels&&w>=600){
    ctx.textAlign='left';ctx.font='600 14px Manrope,sans-serif';ctx.fillStyle=p.text;ctx.fillText(central?'EL RECINTO DEL REFECTORIO':western?'SAN FERNANDO Y LA CIUDADELA':eastern?'CASTILLO · SECTOR ORIENTAL':'CASTILLO DE SAGUNTO',frame.left+pad,top);
    ctx.font='12px Manrope,sans-serif';ctx.fillStyle=p.muted;ctx.fillText(central?'Paso de San Fernando y Torre de la Moneda':western?'Subida, escarpe y defensas occidentales':eastern?'Almenara, sus estructuras y la ladera oriental':'Planta cartografiada · posiciones de la visita',frame.left+pad,top+24);
  }
  const floorLabel=central?'Recinto del Refectorio':western?'San Fernando y la Ciudadela':eastern?'Sector oriental':'Castillo completo';
  canvas.setAttribute?.('aria-label','Plano del Castillo: '+floorLabel+' · '+targets.length+' paradas en el plano');
  return {targets,bounds:box,shadeCells,featuresDrawn,featureIds,openingsDrawn,floorLabel,mapScope:central?'refectorio':western?'west':eastern?'east':'castle',scaleMetres:metres,hitTarget(x,y){let result=null,closest=Infinity;for(const t of targets){const d=Math.hypot(t.x-x,t.y-y);if(d<t.r&&d<closest){result=t.id;closest=d;}}return result;}};
}
