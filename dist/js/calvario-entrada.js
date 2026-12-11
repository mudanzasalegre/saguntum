// Axes are metres at the portal. Positive u is the viewer's left when entering.
// The rectangles of the regional footway layer do not describe the whole plaza.
import * as THREE from 'three';

export const entranceFinishes = {
  lime: {color:'#faf9f2',roughness:.96,map:'entryLime'},
  rubbleLime: {color:'#faf9f3',roughness:1,map:'entryRubble'},
  limeTrim: {color:'#fffdf6',roughness:.86},
  limeRecess: {color:'#e6e1d4',roughness:.94},
  sill: {color:'#ddd6c7',roughness:.94},
  pebbleField: {color:'#ffffff',roughness:1,map:'pebbleField'},
  redSetts: {color:'#ffffff',roughness:.98,map:'redSetts'},
  borderStone: {color:'#cfbda2',roughness:.96},
  iron: {color:'#39433c',roughness:.74,metalness:.22},
  signGreen: {color:'#335449',roughness:.91}
};

function entranceSurface(type){
  const n=512,c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d');
  const sin=Math.sin,cos=Math.cos,PI=Math.PI,hash=(x,y,j=0)=>{const a=sin(x*219.17+y*81.75+j*59.7+113.9)*41273.827;return a-Math.floor(a);};
  const lime=type==='lime',rubble=type==='rubble',pebbles=type==='pebbles',tile=!lime&&!rubble&&!pebbles;
  const mortar=lime?'#efeee7':rubble?'#e4e0d8':pebbles?'#7d6a5a':'#8c695a';ctx.fillStyle=mortar;ctx.fillRect(0,0,n,n);
  const stroke=ps=>{ctx.beginPath();for(const [i,[x,y]] of ps.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);ctx.closePath();};
  if(!lime){
   // Hand-laid field and worn ceramic strips. A periodic seed makes the
   // generated tile seamless without repeating the same pebble on every row.
   const rows=rubble?9:pebbles?13:10,cols=rubble?8:pebbles?13:7,h=n/rows,w=n/cols;
   for(let iy=-1;iy<=rows;iy++)for(let ix=-1;ix<=cols;ix++){
    const i=(ix+cols)%cols,j=(iy+rows)%rows,k=hash(i,j,7),l=hash(i,j,19);
    const x=(ix+.5+(iy%2)*.5)*w+(hash(i,j)-.5)*w*(pebbles?.37:.16);
    const y=(iy+.50)*h+(hash(i,j,4)-.5)*h*(pebbles?.40:.17);
    const rx=w*(pebbles?.36+.16*l:rubble?.44+.07*l:.46+.02*l),ry=h*(pebbles?.36+.15*k:rubble?.46+.05*k:.46+.012*k);
    const angle=(hash(i,j,8)-.5)*(pebbles?.62:tile?.07:.31);
    const poly=tile?[[-.89,-1],[.80,-1],[1,-.82],[1,.81],[.81,1],[-.80,1],[-1,.81],[-1,-.81]]:Array.from({length:11},(_,a)=>{
     const q=a*2*PI/11,A=.81+.18*hash(i,j,a+25);return[cos(q)*A,sin(q)*A];
    });
    const rgb=rubble?[236+k*16,233+k*16,226+k*18]:pebbles?
     [122+k*67+(l>.78?21:0),106+k*61+(l>.78?12:0),91+k*53+(l>.78?7:0)]:[141+k*63,91+k*56,75+k*46];
    const color=(f,alpha=1)=>'rgba('+rgb.map(t=>Math.round(Math.min(255,t*f))).join(',')+','+alpha+')';
    const ps=poly.map(([a,b])=>[x+a*rx*cos(angle)-b*ry*sin(angle),y+a*rx*sin(angle)+b*ry*cos(angle)]);
    const grad=tile?ctx.createLinearGradient(x-.30*rx,y-ry,x+.30*rx,y+ry):ctx.createRadialGradient(x-.30*rx,y-.31*ry,Math.min(rx,ry)*.12,x,y,Math.max(rx,ry)*1.19);
    grad.addColorStop(0,color(rubble?1.033:tile?1.075:1.14));
    grad.addColorStop(tile?.19:.61,color(1));
    if(tile)grad.addColorStop(.86,color(.984));
    grad.addColorStop(1,color(rubble?.92:tile?.91:.79));
    ctx.fillStyle=grad;stroke(ps);ctx.fill();
    ctx.save();ctx.clip();
    for(let d=0;d<(rubble?12:36);d++){
     const px=x+(hash(i,j,d+64)-.5)*2*rx,py=y+(hash(i,j,d+234)-.5)*2*ry,ww=.8+hash(i,j,d+11)*2.1;
     ctx.fillStyle=color(d%3===0?.67:1.14,rubble?.11:.32);ctx.fillRect(px,py,ww,ww*.8);
    }
    ctx.restore();
   }
  }
  for(let i=0;i<16000;i++){
   const x=hash(i,10)*n,y=hash(i,70)*n,w=.6+1.9*hash(i,48),a=.025+hash(i,93)*(lime?.10:.135);
   ctx.fillStyle=i%5===0?'rgba(75,64,53,'+a+')':'rgba(255,251,240,'+a+')';ctx.fillRect(x,y,w,w*(.45+.76*hash(i,42)));
  }
  const map=new THREE.CanvasTexture(c);map.name='Calvario acceso · '+type+' · procedural';
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;return map;
}
export function entranceTextures(){
 return {pebbleField:entranceSurface('pebbles'),redSetts:entranceSurface('brick'),entryLime:entranceSurface('lime'),entryRubble:entranceSurface('rubble')};
}

// Looking down from the portal, the left house follows the long cadastral
// frontage. The opposite edge curves in towards the descending approach.
const plazaRows=[
  // v, right edge, axis of setts, left edge
  [0,-8.45,0,7.62],[-2.9,-8.52,-.20,7.53],[-6.0,-8.18,-.46,7.45],
  [-9.2,-7.65,-.71,6.98],[-12.4,-6.70,-.96,6.52],[-15.0,-5.10,-1.16,6.14],
  [-17.1,-3.65,-1.32,5.83],[-18.35,-3.54,-1.41,5.57]
];
export function entranceFrame(route,frame) {
  const a=route[0],b=route[1],yaw=Math.atan2(b.x-a.x,b.z-a.z);
  const corner=frame(a.x,a.z,yaw).world(1.23,-3.03);
  return frame(corner.x,corner.z,yaw+.105);
}

export function buildEntrance({batch,frame:makeFrame,f,route,heightAt,shape,arch,archRing,flat,quad,geo}){
  const kind=k=>batch.key('acceso','route',k);
  const paint=k=>batch.key('acceso','ceramic',k);
  const alleyEnd=route[0];
  const threshold=heightAt(alleyEnd.x,alleyEnd.z)+.13;
  const origin=threshold-.46;
  const nearStreet=f.world(-1.4,-18.35);
  const rise=Math.min(.105,Math.max(.028,(origin-heightAt(nearStreet.x,nearStreet.z))/18.35));
  const grade=(u,v)=>origin+v*rise+u*.009;
  const at=(u,v)=>f.world(u,v);
  const onGrade=(x,z)=>{const p=f.local({x,z});return grade(p.x,p.z);};
  const face=(mat,points)=>{const p=[];quad(p,...points);batch.raw(kind(mat),p);};
  const outline=plazaRows.map(([v,right])=>at(right,v)).concat(plazaRows.slice().reverse().map(([v,,,left])=>at(left,v)));
  const edge=.18,band=1.67,top=(u,v,dy=0)=>f.p(u,grade(u,v)+edge+dy,v);
  function strip(a,b,l0,r0,l1,r1,material){
    face(material,[top(l0,a[0]),top(l1,b[0]),top(r1,b[0]),top(r0,a[0])]);
  }
  for(let i=1;i<plazaRows.length;i++){
    const a=plazaRows[i-1],b=plazaRows[i];
    const profile=row=>[row[1],row[2]-band-.105,row[2]-band,row[2]+band,row[2]+band+.105,row[3]];
    const p=profile(a),q=profile(b);
    ['pebbleField','borderStone','redSetts','borderStone','pebbleField'].forEach((m,j)=>strip(a,b,p[j],p[j+1],q[j],q[j+1],m));
  }
  // Thin flush bands divide the rounded aggregate into bays.
  for(const i of [2,4,6]){
    const [v,right,axis,left]=plazaRows[i];
    for(const [u,w] of [[right+.02,axis-band-.105],[axis+band+.105,left-.02]])
      face('borderStone',[top(u,v,.003),top(u,v-.065,.003),top(w,v-.065,.003),top(w,v,.003)]);
  }
  function solid(poly,level,material,bottom,surface=material){
    const world=poly.map(([u,v])=>at(u,v));
    flat(batch,batch.key('acceso-pisada','route',surface),world,level);
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length,[u,v]=poly[i],[s,t]=poly[j];
      face(material,[f.p(u,level,v),f.p(s,level,t),f.p(s,bottom,t),f.p(u,bottom,v)]);
    }
  }
  // The square has a solid edge at the drop to the street to the north.
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    const edgePoint=p=>[p.x,onGrade(p.x,p.z)+edge,p.z];
    const foot=p=>[p.x,Math.min(onGrade(p.x,p.z)-.42,heightAt(p.x,p.z)-.65),p.z];
    face('sill',[edgePoint(a),edgePoint(b),foot(b),foot(a)]);
  }
  const landing=origin+.34;
  const landingPoly=[[-4.26,.23],[4.24,.23],[4.24,-.69],[4.13,-.91],[3.96,-1.05],[-3.96,-1.05],[-4.17,-.94],[-4.26,-.73]];
  solid(landingPoly,landing,'sill',origin-.40,'redSetts');
  solid([[-1.27,-.36],[1.27,-.36],[1.27,.45],[-1.27,.45]],threshold,'sill',landing-.04);
  // Transition into the surveyed path. Its two outer vertices must meet
  // the final rendered terrain even on the coarser regional mesh.
  const rearKey=batch.key('acceso-enlace','route','paving'),transition=[];
  const cos=Math.cos(f.yaw-.105),sin=Math.sin(f.yaw-.105);
  function join(u,t,sample){
    const a=at(1.23*u,.44),x=alleyEnd.x+cos*1.325*u,z=alleyEnd.z-sin*1.325*u;
    return [a.x+(x-a.x)*t,threshold+(sample(x,z)+.13-threshold)*t,a.z+(z-a.z)*t];
  }
  for(let j=0;j<12;j++){
    const u=-1+j/6,w=u+1/6;
    const corners=[[u,0],[u,1],[w,1],[w,0]];
    for(const i of [0,1,2,0,2,3])transition.push(corners[i]);
  }
  batch.raw(rearKey,transition.flatMap(([u,t])=>join(u,t,heightAt)));
  const bindJoin=(mesh,sample)=>{
    const p=mesh.geometry.attributes.position;
    transition.forEach(([u,t],i)=>p.setY(i,join(u,t,sample)[1]));
    p.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
  };
  // The body is built in two leaves. Only the street-side leaf is recessed.
  // The continuous rear leaf returns around the passage and closes all niches.
  const half=[[0,6.77],[.28,6.74],[.56,6.64],[.79,6.44],[.97,6.19],[1.05,5.93],
    [1.27,5.92],[1.46,5.85],[1.64,5.71],[1.82,5.46],[2.06,5.17],[2.32,4.98],
    [2.52,4.88],[2.61,4.87],[2.62,4.76],[2.74,4.73],[2.82,4.49],[3.00,4.14],
    [3.23,3.82],[3.48,3.55],[3.75,3.32],[3.91,3.23]];
  const crest=[...half.slice(1).reverse().map(([u,y])=>[-u,y]),...half];
  const width=2.46,h=3.98,spring=h-width/2;
  const silhouette=[[-3.91,-.65],[-width/2,-.65],...arch(width,h),[width/2,-.65],[3.91,-.65],...crest.slice().reverse()];
  const sockets=[[-2.61,1.96,.79,1.37],[0,4.67,.74,1.12],[2.61,1.96,.79,1.37]];
  const holes=sockets.map(([u,y,w,h])=>arch(w,h).map(([x,t])=>[u+x,y+t]));
  shape(batch,kind('lime'),silhouette,f,landing,-.205,.25,holes);
  shape(batch,kind('lime'),silhouette,f,landing,.13,.42);
  archRing(batch,kind('limeTrim'),f,width,h,landing,.09,.095,-.35);
  const beam=(m,a,b,r)=>batch.beam(kind(m),f.p(...a),f.p(...b),r,1,8);
  const box=(m,u,y,v,w,h,d)=>f.box(batch,kind(m),u,y,v,w,h,d);
  for(let i=1;i<crest.length;i++){
    const [u,y]=crest[i-1],[s,t]=crest[i];
    for(const [v,r] of [[-.343,.055],[.315,.035]])
      beam('limeTrim',[u,landing+y,v],[s,landing+t,v],r);
  }
  for(const [u,y,w,hh] of sockets){
    const at=f.world(u,0),socket=makeFrame(at.x,at.z,f.yaw);
    shape(batch,kind('limeRecess'),arch(w-.007,hh-.007),socket,landing+y,-.079,.012);
    archRing(batch,kind('limeTrim'),socket,w,hh,landing+y,.095,.069,-.353);
    box('limeTrim',u,landing+y-.032,-.35,w+.29,.10,.25);
    box('sill',u,landing+y-.115,-.325,w+.17,.065,.18);
    const ph=u===0?.48:.56,pw=.56,base=landing+y+.12;
    box('cream',u,base+ph/2,-.125,pw,ph,.052);
    // Small original ceramic silhouettes. The individual painted scenes are interpretive.
    function tileShape(points,mat){shape(batch,paint(mat),points.map(([x,y])=>[u+x*pw,base+y*ph]),f,0,-.161,.008);}
    tileShape([[-.46,.14],[.46,.14],[.46,.38],[.24,.46],[-.05,.36],[-.26,.44],[-.46,.33]],'sepia');
    for(const [j,dx] of [-.23,0,.21].entries()){
      const floor=.15+(j%2)*.045;
      tileShape([[dx-.12,floor],[dx-.075,.47],[dx-.025,.59],[dx+.075,.55],[dx+.09,.42],[dx+.13,floor]],(j+(u<0?1:0))%2?'blue':'ochre');
      tileShape([[dx-.046,.57],[dx-.052,.66],[dx-.023,.72],[dx+.036,.73],[dx+.069,.66],[dx+.055,.58]],'sepia');
    }
    for(let j=1;j<3;j++)box('sill',u-pw*.5+j*pw/3,base+ph/2,-.17,.006,ph,.005);
  }
  for(const s of [-1,1]){
    const inner=width/2+.09,outer=Math.abs(sockets[0][0])-.79/2-.068;
    box('limeTrim',s*(inner+outer)/2,landing+spring,-.361,outer-inner,.09,.12);
    box('lime',s*(3.91+width/2)/2,landing+.45,-.35,3.91-width/2,.99,.11);
    box('limeTrim',s*(3.91+width/2)/2,landing+.95,-.37,3.91-width/2,.052,.13);
  }
  // The wrought-iron crown is asymmetric in both oblique photographs:
  // a narrow ladder at the viewer's right, and slender stays to the left.
  // Its proportions are a visual reading, not an ironwork survey.
  const crown=landing+6.78;
  const crossBeam=(u,y,v,U,Y,V,r)=>beam('iron',[u,crown+y,v],[U,crown+Y,V],r);
  const crownStrip=(coords,r,v=0)=>{for(let i=1;i<coords.length;i++)crossBeam(...coords[i-1],v,...coords[i],v,r);};
  crossBeam(0,-.035,0,0,1.015,0,.025);
  crossBeam(-.424,.754,-.019,.424,.754,-.019,.021);
  for(const s of [-1,1]){
    for(const n of [0,1,2]){
      const x=s*(.11+n*.102),d=(.023+n*.004);
      crownStrip([[x,.755],[x+d*s,.811],[x+d*2*s,.816],[x+d*2.7*s,.775]],.010,-.027);
      crownStrip([[x,.753],[x+d*s,.708],[x+d*2*s,.704]],.010,-.018);
    }
    crownStrip([[s*.41,.75],[s*.46,.796],[s*.445,.828],[s*.416,.82]],.012);
    crownStrip([[s*.41,.748],[s*.468,.718],[s*.46,.691],[s*.419,.707]],.012);
    crownStrip([[0,.864],[s*.058,.928],[s*.079,.976],[s*.057,.993],[s*.021,.958]],.012);
    crownStrip([[0,.895],[s*.089,.897],[s*.121,.928],[s*.092,.95]],.012);
    crownStrip([[0,.55],[s*.048,.61],[s*.054,.660],[s*.024,.668]],.011);
  }
  crownStrip([[0,.963],[0,1.053],[-.045,1.02],[0,1.071],[.045,1.02],[0,1.053]],.013);
  // One ladder, not one on each side. Its rails and regular treads can
  // be seen through against the sky when looking back at the plaza.
  const ladder=t=>[-.095-.359*t,.014+.835*t,.041+.022*t];
  const rail=t=>{const [u,y,v]=ladder(t);return[u-.101,y+.044,v];};
  for(const [a,b] of [[ladder(0),ladder(1)],[rail(0),rail(1)]])crossBeam(...a,...b,.013);
  for(let i=1;i<=9;i++){const t=i/10;crossBeam(...ladder(t),...rail(t),.0105);}
  for(const [u0,u1,baseY,topY] of [[.055,.349,-.017,.865],[.123,.429,-.013,.765],[.164,.418,-.016,.711]]){
    crossBeam(u0,baseY,.065,u1,topY,.025,.009);
  }
  // Existing narrow tie over the middle niche, visible as a small dark vertical.
  const nicheTie=landing+5.88;
  beam('iron',[.008,nicheTie,-.361],[.004,nicheTie+.32,-.366],.013);
  beam('iron',[.004,nicheTie+.32,-.366],[-.025,nicheTie+.41,-.359],.011);
  // Separate stair tucked against the hillside, with crossed diagonal balusters.
  const n=9,stairLower=[7.02,-2.64],stairUpper=[4.56,.53];
  const du=stairUpper[0]-stairLower[0],dv=stairUpper[1]-stairLower[1],len=Math.hypot(du,dv);
  const stairPoint=(i,side)=>[stairLower[0]+du*i/n-dv/len*side,stairLower[1]+dv*i/n+du/len*side];
  const stairBase=grade(...stairLower)+edge,stepRise=.171,stairTop=i=>stairBase+(i+1)*stepRise;
  for(let i=0;i<n;i++){
    const plan=[stairPoint(i,-.57),stairPoint(i+1,-.57),stairPoint(i+1,.57),stairPoint(i,.57)];
    solid(plan,stairTop(i),'sill',origin-.52);
  }
  const sideRail=(i,h)=>{
    const [u,v]=stairPoint(i,.56);return [u,stairBase+stepRise*(i+.65)+h,v];
  };
  for(let j=0;j<3;j++){
    const i=j*3,end=i+3;
    for(const [a,b] of [[sideRail(i,0),sideRail(i,.88)],[sideRail(i,.88),sideRail(end,.88)],
        [sideRail(i,.08),sideRail(end,.08)],[sideRail(i,.10),sideRail(end,.84)],[sideRail(i,.84),sideRail(end,.10)]])
      beam('iron',a,b,.023);
  }
  beam('iron',sideRail(n,0),sideRail(n,.88),.026);
  function wall(u0,u1,v,top0,top1,depth){
    const bottom=origin-1.1,pts=[[u0,bottom],[u1,bottom],[u1,top1],[u0,top0]];
    shape(batch,kind('rubbleLime'),pts,f,0,v,depth);
    beam('limeTrim',[u0,top0,v],[u1,top1,v],.078);
  }
  wall(3.86,7.59,.62,landing+1.81,landing+2.93,.42);
  wall(-8.38,-3.85,.38,landing+1.80,landing+1.92,.40);
  // The limewashed side wall turns towards the neighbouring house.
  const turnTop=landing+2.93,streetTop=grade(7.55,-7.6)+3.05;
  const sideWall=(u,v)=>f.p(u,grade(u,v)-.65,v);
  for(const u of [7.48,7.81])
    face('rubbleLime',[sideWall(u,.67),sideWall(u,-7.6),f.p(u,streetTop,-7.6),f.p(u,turnTop,.67)]);
  face('limeTrim',[f.p(7.48,turnTop,.67),f.p(7.48,streetTop,-7.6),f.p(7.81,streetTop,-7.6),f.p(7.81,turnTop,.67)]);
  face('rubbleLime',[sideWall(7.48,-7.6),sideWall(7.81,-7.6),f.p(7.81,streetTop,-7.6),f.p(7.48,streetTop,-7.6)]);
  const binBase=grade(5.83,-2.7)+edge;
  box('iron',5.83,binBase+.26,-2.7,.063,.52,.065);
  batch.cylinder(kind('signGreen'),...f.p(5.83,binBase+.62,-2.7),.18,.145,.46,10);
  batch.cylinder(kind('iron'),...f.p(5.83,binBase+.86,-2.7),.16,.16,.024,10);
  const bracketU=6.92,lampY=landing+2.62;
  beam('iron',[bracketU,lampY,.42],[bracketU,lampY,-.12],.025);
  beam('iron',[bracketU,lampY-.24,.42],[bracketU,lampY,-.065],.018);
  for(const [r1,r2,yy,hh,material] of [[.055,.21,.09,.11,'iron'],[.15,.11,-.105,.29,'cream'],[.13,.039,-.292,.075,'iron']])
    batch.cylinder(kind(material),...f.p(bracketU,lampY+yy,-.12),r1,r2,hh,4);
  const pole=at(-4.76,-.31),poleBase=onGrade(pole.x,pole.z)+edge;
  box('iron',-4.76,poleBase+1.05,-.34,.05,2.10,.05);
  for(let i=0;i<2;i++)box('signGreen',-4.79,poleBase+2.01+i*.16,-.38,1.14,.135,.055);
  return {portal:at(0,0),bindJoin,threshold,landing,outline,
    patch:{id:'calvario-plaza-acceso',height:origin,polygon:outline,margin:1.4,heightAt:onGrade,walkable:true},
    plans:[{id:'plaza-acceso',label:'Plaza empedrada ante el portal',kind:'plaza',closed:true,coordinates:outline.map(geo),sourceId:'cv-pnoa',period:'route',interpretive:true},
      {id:'escalera-lateral',label:'Escalera lateral con barandilla',kind:'stairs',closed:false,coordinates:[at(...stairLower),at(...stairUpper)].map(geo),sourceId:'cv-plaza2016',period:'route',interpretive:true}],
    trees:[[-6.05,-2.90,7.65],[5.20,-10.28,7.15]].map(([u,v,height],i)=>({...at(u,v),height,seed:320+i})),
    surfaceHeight:onGrade,edge,rows:plazaRows};
}
