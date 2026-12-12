// The iron pattern is an interpretation of the visible 2025 ironwork.
// Leaves are parked open in the 3D itinerary; this is not physical access advice.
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
};
const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
export function buildAntiquariumEntrance({box,solid,u,w,top}){
 const frameStart=.046,frameEnd=.774,fromY=.10,toY=top-.09,mid=(frameStart+frameEnd)/2;
 for(const side of [-1,1]){
  const x=u+side*(w/2-.038),thick=.023,half=.010;
  const bar=(y,v,h,d,k=.88)=>box('iron',x,y,v,thick,h,d,k);
  function stroke(a,b,width=.019){
   const [ay,av]=a,[by,bv]=b,dy=by-ay,dv=bv-av,L=Math.hypot(dy,dv);
   if(L<.001)return;
   const v=width*dy/(2*L),y=-width*dv/(2*L);
   const p=[[ay+y,av+v],[by+y,bv+v],[by-y,bv-v],[ay-y,av-v]];
   const vs=[x-half,x+half].flatMap(X=>p.map(([y,v])=>[X,y,v]));
   solid('iron',vs,faces,.88);
  }
  function line(ps,width){for(let i=1;i<ps.length;i++)stroke(ps[i-1],ps[i],width);}
  for(const v of [frameStart,frameEnd])bar((fromY+toY)/2,v,toY-fromY,.035);
  for(const y of [fromY,.42,1.08,1.70,toY])bar(y,mid,.036,frameEnd-frameStart);
  for(const v of [.175,.293,.527,.645]){
   bar(1.37,v,1.85,.017,.89);
  }
  for(const y of [.66,1.43,1.97]){
   const h=y>1.8?.17:.19;
   line([[y-h,mid],[y,mid+.24],[y+h,mid],[y,mid-.24],[y-h,mid]],.022);
   bar(y,mid,.30,.024);
  }
  // The repeated scrolls read at close range but leave the opening free.
  for(const s of [-1,1]){
   const ps=[];
   for(let i=0;i<10;i++){
    const a=i/9*Math.PI*1.52;
    ps.push([1.13+.14*Math.sin(a),mid+s*(.155+.095*Math.cos(a))]);
   }
   line(ps,.019);
  }
 }
 const y=top+.51;
 box('sign-cream',u,y,-.066,.58,.243,.057,.95);
 for(const side of [-1,1])box('gallery-green',u+.263*side,y,-.097,.012,.014,.006,.84);
 function label(word,Y){
  const pitch=.0102,h=.0104,chars=[...word],grid=chars.map(c=>glyphs[c==='À'?'A':c]),count=grid.reduce((a,g)=>a+g[0].length+1,-1);
  // The outside viewer looks south: screen right is towards decreasing
  // longitudinal u. Map every glyph column in that direction.
  let left=-count*pitch/2;
  for(const [i,g] of grid.entries()){
   for(const [row,run] of g.entries()){
    for(const found of run.matchAll(/1+/g)){
     const n=found[0].length,start=found.index;
     box('gallery-green',u-left-(start+n/2)*pitch,Y+(3-row)*h,-.097,n*pitch+.0004,h*.96,.005,.78);
    }
   }
   if(chars[i]==='À'){
    box('gallery-green',u-left-1.6*pitch,Y+4.4*h,-.097,.009,.009,.005,.78);
    box('gallery-green',u-left-2.3*pitch,Y+3.9*h,-.097,.009,.009,.005,.78);
   }
   left+=(g[0].length+1)*pitch;
  }
 }
 label('ANTIQUARI',y+.056);
 label('EPIGRÀFIC',y-.054);
}
