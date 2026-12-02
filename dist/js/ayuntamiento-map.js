// The street map uses the same metric frame as the Glorieta ensemble.
// Interior sheets describe only the spaces visible in the photographic record.
const metres = 111320;
const lonMetres = metres * Math.cos(39.679 * Math.PI / 180);
const xy = ([lon,lat]) => [(lon + .278) * lonMetres, (39.679 - lat) * metres];
const valid = coord => Array.isArray(coord) && coord.length >= 2 && coord.slice(0,2).every(Number.isFinite);
const hallOutline = [[-59.185,-104.93],[-42.812,-99.42],[-33.122,-126.326],[-49.795,-132.638]];
const gardenEntrance = [-.27828986,39.68024560];
const limit = (v,lo,hi) => Math.max(lo,Math.min(v,hi));
const paper = {road:'#737977',paving:'#c4bca7',block:'#ac9f85',wall:'#615e52',hall:'#c89b68',tree:'#68806b',bed:'#94a37b',ink:'#263733',cream:'#f4ecda'};

function sheet(ctx,area,coords,margin,turn=false) {
  const orient = ([x,z]) => turn ? [z,-x] : [x,z];
  const pts=coords.map(orient);
  const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
  const minX=Math.min(...xs)-margin,maxX=Math.max(...xs)+margin,minY=Math.min(...ys)-margin,maxY=Math.max(...ys)+margin;
  const scale=Math.min(area.w/(maxX-minX),area.h/(maxY-minY));
  const map=coord=>{
    const [x,y]=orient(coord);
    return [area.x+area.w/2+(x-(minX+maxX)/2)*scale,area.y+area.h/2+(y-(minY+maxY)/2)*scale];
  };
  function path(ring,close) {
    if(!ring?.length)return;
    for(const [i,p] of ring.entries()) {
      const [x,y]=map(p);
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    if(close)ctx.closePath();
  }
  function polygon(ring,fill,stroke,holes=[],width=1) {
    if(!ring?.length)return;
    ctx.beginPath();path(ring,true);
    for(const inner of holes)path(inner,true);
    ctx.fillStyle=fill;ctx.fill('evenodd');
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function line(points,color,width=1) {
    ctx.beginPath();path(points,false);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function rect(x0,z0,x1,z1,fill,stroke) {
    polygon([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],fill,stroke);
  }
  return {map,scale,polygon,line,rect};
}

function drawStreet(ctx,s,plan,cartography,outline) {
  const {layout={},buildings={}}=plan;
  for(const shape of buildings.roads||[])s.polygon(shape.outer,paper.road,null,shape.holes);
  for(const shape of buildings.pavements||[])s.polygon(shape.outer,paper.paving,null,shape.holes);
  const rings=buildings.protectedFootprints?.length?buildings.protectedFootprints:buildings.buildings||cartography?.buildings||[];
  for(const f of rings) {
    if(f.coordinates?.length&&valid(f.coordinates[0]))
      s.polygon(f.coordinates.map(xy),paper.block,paper.wall,(f.holes||[]).filter(r=>valid(r[0])).map(r=>r.map(xy)));
  }
  const geo=(ring,fill,edge)=>ring?.length&&s.polygon(ring.map(xy),fill,edge);
  geo(layout.perimeter,'#d7cbb0','#9c957d');
  for(const b of layout.beds||[])geo(b.ring,paper.bed,'#748163');
  for(const b of layout.pavilions||[])geo(b.ring,paper.block,paper.wall);
  for(const t of layout.trees||[]) {
    const [x,y]=s.map(xy(t.point));
    ctx.beginPath();ctx.arc(x,y,Math.max(1,(t.radius||1)*s.scale),0,Math.PI*2);
    ctx.fillStyle='#618261aa';ctx.fill();
  }
  // Opposite the main entrance and at the south garden approach, traced from IGN PNOA.
  const ortho=(px,py)=>xy([-.2791+.0015*px/1200,39.6808-.00122*py/1200]);
  for(const [a,b,step,count] of [[[545,802],[552,775],[7.55,2.1],7],[[555,556],[582,564],[-2.25,6.48],6]]) {
    for(let i=0;i<count;i++)s.line([a,b].map(([x,y])=>ortho(x+step[0]*i,y+step[1]*i)),'#eee8d7',Math.max(.7,s.scale*.38));
  }
  s.polygon(outline,paper.hall,'#785837',[],1.6);
}

const halfLength=133.10/7.2/2;
const salonPositions={plenos:[0,-3.55],presidencia:[0,-halfLength+1.32],publico:[0,4.27]};
function drawChamber(s) {
  const end=halfLength;
  s.rect(-3.6,-end,3.6,end,'#e4d7b6',paper.wall);
  s.rect(-2.74,-end+.23,2.74,-end+2.41,'#c6ab83','#8a735a');
  s.line([[-2.74,-end+2.22],[2.74,-end+2.22]],'#927e63');
  s.rect(-1.155,-end+1.33,1.155,-end+1.99,'#8e6045');
  for(let i=-2;i<=2;i++)s.rect(i*.62-.23,-end+.62,i*.62+.23,-end+1.08,'#9b5243');
  for(const side of [-1,1])for(const outer of [true,false]){
    const count=outer?6:5;
    const curve=t=>[side*((outer?2.89:1.73)+.20*Math.sin(t*Math.PI)), -end+2.52+t*(outer?5.79:5.39)];
    const desk=Array.from({length:18},(_,i)=>{const [x,z]=curve(i/17);return [x-side*.36,z];});
    s.line(desk,'#85634a',Math.max(1,s.scale*.25));
    for(let j=0;j<count;j++){
      const [x,z]=curve(j/(count-1));
      s.rect(x-.19,z-.20,x+.19,z+.20,'#a04f43');
    }
  }
  for(let row=0;row<7;row++){
    const count=row?7:6;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*.7,z=.56+.94*row;
      s.rect(x-.24,z-.21,x+.24,z+.21,'#526e86');
    }
  }
}

function drawStair(s) {
  s.rect(-2.96,-3.95,2.96,3.95,'#e9dfc9',paper.wall);
  s.rect(-2.07,-3.48,2.07,-1.04,'#e4d8c2');
  s.rect(-1.815,-1.04,1.815,1.52,'#d5c9b0','#8e8a77');
  for(let i=0;i<8;i++){
    const z=1.52-i*.32;
    s.line([[-1.81,z],[1.81,z]],'#867f70',Math.max(.75,s.scale*.035));
  }
  for(const side of [-1,1]){
    s.rect(side*1.67,-1.31,side*2.96,-1.04,'#c19a60','#846e4b');
    s.line([[side*1.05,-1.94],[side*1.05,-3.45]],'#494c44',Math.max(1.3,s.scale*.08));
  }
}

function placeMarkers(stops,anchor,area,hitRadius,selected) {
  const placed=[];
  const reserve=hitRadius+1, gap=hitRadius*2+2;
  for(const stop of [...stops].sort((a,b)=>Number(b.id===selected)-Number(a.id===selected))){
    const [ax,ay]=anchor(stop);
    const fit=(x,y)=>[limit(x,area.x+reserve,area.x+area.w-reserve),limit(y,area.y+reserve,area.y+area.h-reserve)];
    let [x,y]=fit(ax,ay);
    const crowded=()=>placed.some(q=>Math.hypot(q.x-x,q.y-y)<gap);
    for(let i=1;i<=450&&crowded();i++) {
      const angle=i*2.39996323,r=gap*Math.sqrt(i*.24);
      [x,y]=fit(ax+r*Math.cos(angle),ay+r*Math.sin(angle));
    }
    placed.push({id:stop.id,index:stop.index,x,y,ax,ay,r:hitRadius});
  }
  return placed.sort((a,b)=>a.index-b.index);
}

export function drawAyuntamientoMap(canvas,cartography,guide,{selected,large=false,palette={},showLabels=true,insets={}}={}) {
  const ctx=canvas?.getContext('2d');
  if(!ctx||!guide?.stops?.length)return null;
  const all=guide.stops.map((s,i)=>({...s,index:i+1}));
  const current=all.find(s=>s.id===selected);
  function interior(stop) {
    if(stop?.mobileInterior==='salon'||stop?.mobileInterior==='zaguan')return stop.mobileInterior;
    if(stop?.id==='zaguan')return 'zaguan';
    return Object.hasOwn(salonPositions,stop?.id)?'salon':null;
  }
  const scope=interior(current)||'entorno',street=scope==='entorno',salon=scope==='salon';
  const floorLabel=street?'Ayuntamiento y acceso a la Glorieta':salon?'Salón de plenos · planta interpretativa':'Zaguán · tramo interpretativo';
  const stops=all.filter(s=>street?valid(s.coordinate):interior(s)===scope);
  const w=canvas.width,h=canvas.height,pad=large?15:7;
  const left=(insets.left||0)+pad,top=(insets.top||0)+pad;
  const area={x:left,y:top,w:Math.max(1,w-left-(insets.right||0)-pad),h:Math.max(1,h-top-(insets.bottom||0)-pad)};
  const labels=(showLabels||!street)&&area.h>105,header=labels?(large?25:17):0,footer=labels?20:0;
  const view={x:area.x,y:area.y+header,w:area.w,h:Math.max(1,area.h-header-footer)};
  const plan=guide.plan||{},outline=plan.buildings?.outlines?.ayuntamiento||hallOutline;
  const dimensions=street?[...outline,xy(gardenEntrance),...stops.map(s=>xy(s.coordinate))]:salon?[[-3.6,-halfLength],[3.6,halfLength]]:[[-2.96,-3.95],[2.96,3.95]];
  const margin=street?8:salon ? .8 : .75;
  const s=sheet(ctx,view,dimensions,margin,salon&&view.w>view.h*1.2);
  ctx.save();
  ctx.fillStyle=palette.surface||'#253936';ctx.fillRect(0,0,w,h);
  ctx.save();ctx.beginPath();ctx.rect(view.x,view.y,view.w,view.h);ctx.clip();
  if(street){
    ctx.fillStyle='#b9b19c';ctx.fillRect(view.x,view.y,view.w,view.h);
    drawStreet(ctx,s,plan,cartography,outline);
  } else if(salon)drawChamber(s);else drawStair(s);
  const radius=Math.min(large?12:8,Math.max(4,Math.min(view.w,view.h)/12));
  const targets=placeMarkers(stops,stop=>s.map(street?xy(stop.coordinate):salon?(salonPositions[stop.id]||[0,0]):[0,.12]),view,radius+2,selected);
  for(const {x,y,ax,ay} of targets)if(Math.hypot(x-ax,y-ay)>radius){
    ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(x,y);ctx.strokeStyle='#504b40';ctx.lineWidth=1.15;ctx.stroke();
    ctx.beginPath();ctx.arc(ax,ay,1.6,0,Math.PI*2);ctx.fillStyle='#504b40';ctx.fill();
  }
  for(const q of targets){
    const active=q.id===selected;
    ctx.beginPath();ctx.arc(q.x,q.y,radius,0,Math.PI*2);
    ctx.fillStyle=active?'#81472b':'#fcf4df';ctx.fill();ctx.lineWidth=active?2:1;
    ctx.strokeStyle=active?'#fff5dd':'#5e5748';ctx.stroke();
    ctx.font='bold '+Math.max(7,radius+2)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=active?'#ffffff':'#252a25';ctx.fillText(String(q.index),q.x,q.y+.2);
  }
  ctx.restore();
  const scaleMetres=street?10:2,scaleLabel=street?'10 m':'≈ 2 m';
  if(labels){
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=palette.text||'#f1ebdb';
    ctx.font='600 '+(large?13:10)+'px sans-serif';
    ctx.fillText(floorLabel,area.x,area.y+header*.45,area.w-(street?29:0));
    if(street){ctx.textAlign='right';ctx.fillText('N ↑',area.x+area.w,area.y+header*.45);}
    const x=area.x+area.w,y=area.y+area.h-8,bar=s.scale*scaleMetres;
    ctx.textAlign='right';ctx.font=(large?11:9)+'px sans-serif';ctx.fillText(scaleLabel,x-bar-6,y);
    ctx.beginPath();ctx.moveTo(x-bar,y-3);ctx.lineTo(x-bar,y+2);ctx.lineTo(x,y+2);ctx.lineTo(x,y-3);
    ctx.strokeStyle=palette.text||'#f1ebdb';ctx.lineWidth=1.25;ctx.stroke();
    if(large&&showLabels&&area.w>330){
      const legend=street?[[paper.hall,'Ayuntamiento'],[paper.bed,'Glorieta']]:salon?[['#c6ab83','Estrado'],['#a04f43','Corporación'],['#526e86','Público']]:[];
      ctx.textAlign='left';let lx=area.x;
      for(const [color,label] of legend){
        const width=ctx.measureText(label).width+29;
        if(lx+width>x-bar-36)break;
        ctx.fillStyle=color;ctx.fillRect(lx,y-4,9,8);
        ctx.fillStyle=palette.text||'#f1ebdb';ctx.fillText(label,lx+14,y);lx+=width;
      }
    }
  }
  ctx.restore();
  return {targets,totalStops:all.length,visibleStops:targets.length,mapScope:scope,interior:!street,floorLabel,scaleMetres,scaleLabel,
    hitTarget(x,y){let id=null,nearest=Infinity;for(const t of targets){const d=Math.hypot(t.x-x,t.y-y);if(d<=t.r&&d<nearest){nearest=d;id=t.id;}}return id;}};
}
