// Photographic interpretation of the visible entrance, not a survey of
// the hinges or an assertion that the real building can be entered today.
const glyphs={
 A:['01110','10001','10001','11111','10001','10001','10001'],
 N:['10001','11001','11001','10101','10011','10011','10001'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 I:['111','010','010','010','010','010','111'],
 Q:['01110','10001','10001','10001','10101','10010','01101'],
 U:['10001','10001','10001','10001','10001','10001','01110'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 P:['11110','10001','10001','11110','10000','10000','10000'],
 G:['01111','10000','10000','10011','10001','10001','01111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 ' ':['00','00','00','00','00','00','00'],
};
const FACES=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
export const ANTIQUARIUM_ENTRANCE=Object.freeze({
 reference:'Frank Rutas Senderismo, noviembre 2025; Zagales viajeros, publicación abril 2026',
 panelWidth:.78,leafAlongW:Object.freeze([.743,.574]),leafOutsideV:Object.freeze([.135,.529]),
 measuredAngles:false,physicalAccess:false
});
export function buildAntiquariumEntrance({box,solid,u,w,top}){
 const frameStart=.035,frameEnd=ANTIQUARIUM_ENTRANCE.panelWidth,fromY=.085,toY=top-.035;
 for(const [i,side] of [-1,1].entries()){
  const dx=side*ANTIQUARIUM_ENTRANCE.leafAlongW[i]/frameEnd;
  const dz=-ANTIQUARIUM_ENTRANCE.leafOutsideV[i]/frameEnd;
  const x=u+side*(w/2-.022),hingeV=-.085;
  const point=(s,y,t)=>[x+dx*s-dz*t,y,hingeV+dz*s+dx*t];
  function bar(kind,s0,s1,y0,y1,d,tint,t=0){
   const ps=[t-d/2,t+d/2].flatMap(a=>[point(s0,y0,a),point(s1,y0,a),point(s1,y1,a),point(s0,y1,a)]);
   solid(kind,ps,FACES,tint);
  }
  for(const s of [frameStart,frameEnd])bar('iron',s-.017,s+.017,fromY,toY,.034,.79);
  for(const y of [fromY,.36,1.10,1.76,toY])bar('iron',frameStart,frameEnd,y-.015,y+.015,.033,.82);
  // Long straight rods and the finer transverse grid, not ornamental scrolls.
  for(const f of [.15,.28,.43,.58,.73,.87]){
   const s=frameStart+(frameEnd-frameStart)*f;
   bar('iron',s-.008,s+.008,fromY,toY,.019,.88);
  }
  for(const y of [.22,.52,.73,.93,1.31,1.52,1.98,2.14]){
   if(y<toY-.025)bar('iron',frameStart,frameEnd,y-.008,y+.008,.017,.88);
  }
  bar('iron',frameEnd-.11,frameEnd-.015,1.00,1.16,.032,.72);
  for(const y of [.32,top-.24])box('iron',x,y,hingeV,.046,.09,.049,.79);
 }
 // Wood inside the surround is visible behind the iron leaves. Place it
 // outside the modeled opening, keeping the sill and its clear width.
 for(const side of [-1,1])box('gallery-timber',u+side*(w/2+.032),top/2,.006,.062,top,.09,.97);
 box('gallery-timber',u,top+.033,.006,w+.126,.062,.09,1.04);
}
export function buildAntiquariumPlaques({box,u}){
 // Source: same left-hand plaque in the 2017 and 2025 views. The small
 // coloured tile above it is not legible; no logos or invented lettering.
 const x=u+1.99,y=1.84;
 box('sign-cream',x,y,-.066,.50,.66,.035,1.06);
 for(const dx of [-.224,.224])for(const dy of [-.3,.3])box('iron',x+dx,y+dy,-.086,.014,.014,.006,.83);
 box('sign-cream',x,2.40,-.060,.193,.257,.027,1.02);
 box('sign-blue',x,2.43,-.075,.154,.134,.006,.78);
 box('sign-blue',x,2.32,-.075,.154,.038,.006,.72);
 box('sign-cream',x,2.478,-.079,.070,.022,.005,.99);
 function label(word,Y){
  const pitch=.0072,h=.0083,chars=[...word],grid=chars.map(c=>glyphs[c==='À'?'A':c]),count=grid.reduce((a,g)=>a+g[0].length+1,-1);
  // The exterior viewer sees the longitudinal axis reversed.
  let left=-count*pitch/2;
  for(const [i,g] of grid.entries()){
   for(const [row,run] of g.entries())for(const found of run.matchAll(/1+/g)){
    const n=found[0].length,start=found.index;
    box('panel-clay',x-left-(start+n/2)*pitch,Y+(3-row)*h,-.086,n*pitch+.0004,h*.96,.005,.73);
   }
   if(chars[i]==='À'){
    box('panel-clay',x-left-1.6*pitch,Y+4.4*h,-.086,.007,.007,.005,.73);
    box('panel-clay',x-left-2.3*pitch,Y+3.9*h,-.086,.007,.007,.005,.73);
   }
   left+=(g[0].length+1)*pitch;
  }
 }
 label('ANTIQUARI',y+.211);
 label('EPIGRÀFIC',y+.102);
 label('CASTELL DE',y-.017);
 label('SAGUNT',y-.124);
 box('iron',x,y-.233,-.086,.135,.007,.006,.82);
}
