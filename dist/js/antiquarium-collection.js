import {ShapeUtils, Vector2} from 'three';

// The display arrangement follows the photographed hall in Caminos de Sefarad,
// Sagunto, p. 31. S.1.176 uses UC3M C150, Caecilius uses Alföldy
// no. 411, and Deuterus uses HEp 18, 448. The location of each item is interpretive.
const LETTERS = {
  A:['00 15 20','03 23'], B:['00 05 15 24 23 12 02','12 21 20 00'],
  C:['25 15 04 01 10 20'], D:['00 05 15 24 21 10 00'], E:['25 05 00 20','03 13'],
  F:['00 05 25','03 13'], G:['25 15 04 01 10 20 22 12'], H:['00 05','20 25','03 23'],
  I:['05 25','15 10','00 20'], L:['05 00 20'], M:['00 05 12 25 20'],
  N:['00 05 20 25'], O:['10 01 04 15 24 21 10'], P:['00 05 15 24 23 12 02'],
  Q:['10 01 04 15 24 21 10','12 20'], R:['00 05 15 24 23 12 02','12 20'],
  S:['25 15 04 03 22 21 10 00'], T:['05 25','15 10'], V:['05 10 25'],
  Y:['05 13 25','13 10']
};
const glyphs = Object.fromEntries(Object.entries(LETTERS).map(([key, paths]) =>
  [key, paths.map(path => path.split(' ').map(point => [+point[0]/2, +point[1]/5]))]));

// All outlines below are given as seen by a visitor looking at the exhibit.
// A north-wall exhibit faces south, so its recto reads from west to east.
export function buildAntiquariumCollection({box, solid, cylinder, length, widthAt, detail, setPeriod=()=>{}}) {
  const points = [], showLetters = detail === 'full';
  const limestone = 'worn-ashlar', dark = 'metal', surface = 'wood';
  function display(fraction, side, shelfDepth=.65) {
    const u = fraction * length, width = widthAt(u), direction = side === 'north' ? 1 : -1;
    const v = direction === 1 ? Math.min(.75, width*.32-.74-shelfDepth/2) : width-.86;
    return {u,v,direction, point:(x,y,d=0) => [u+direction*x, y, v+direction*d]};
  }
  function pointOfInterest(id, mount, height, frontOffset=0) {
    const [u,y,v] = mount.point(0,height,frontOffset);
    const landmark = {id,u,y,v};
    points.push(landmark);
    return landmark;
  }
  function bench(mount, span, depth, top) {
    const {u,v} = mount, foot = top > .48 ? .13 : .085;
    box(surface,u,top-.032,v,span,.064,depth,0.85);
    for(const x of [-span*.34,span*.34]){
      box(dark,u+x,(top-.064)/2,v,foot,top-.064,depth*.57,.65);
      box(dark,u+x,.028,v,foot+.09,.056,depth*.8,.63);
    }
  }
  function card(mount,x,y,front) {
    if(!showLetters)return;
    const [u,,v] = mount.point(x,y,front);
    box('ashlar',u,y,v,.17,.105,.012,1.01);
  }
  // A planar front and a slightly undercut back preserve the distinct broken edges.
  function slab(mount,bottom,width,height,depth,outline,tint=.98){
    const face = outline.map(([x,y]) => mount.point((x-.5)*width,bottom+y*height,depth/2));
    const back = outline.map(([x,y]) => mount.point((x-.5)*width*.98,bottom+y*height,-depth/2));
    const n = face.length, triangles=ShapeUtils.triangulateShape(outline.map(([x,y])=>new Vector2(x,y)),[]);
    const sides=face.map((_,i)=>[i,(i+1)%n,(i+1)%n+n,i+n]);
    solid(limestone,[...face,...back],[...triangles,...triangles.map(([a,b,c])=>[c+n,b+n,a+n]),...sides],tint);
    return (x,y) => mount.point((x-.5)*width,bottom+y*height,depth/2+.0015);
  }
  function stroke(point,a,b,thickness,kind=dark,tint=.85) {
    const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
    if(!len)return;
    const ox=-dy/len*thickness/2, oy=dx/len*thickness/2;
    solid(kind,[point(a[0]+ox,a[1]+oy),point(b[0]+ox,b[1]+oy),
      point(b[0]-ox,b[1]-oy),point(a[0]-ox,a[1]-oy)],[[0,1,2,3]],tint);
  }
  // Original single-line capital lettering, copied only where attested in the
  // catalogue or visible in the photograph. Damaged/expanded letters stay absent.
  function inscribe(point,entries,size=.068) {
    if(!showLetters)return;
    for(const [text,x,y] of entries){
      [...text].forEach((letter,i)=>{
        for(const path of glyphs[letter]||[]){
          for(let k=1;k<path.length;k++){
            const pair=[path[k-1],path[k]].map(([a,b])=>[x+size*(i*.78+a*.58),y+b*size]);
            stroke(point,pair[0],pair[1],size*.050);
          }
        }
      });
    }
  }
  function frame(point,x0,y0,x1,y1,thickness){
    const corners=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    corners.forEach((p,i)=>stroke(point,p,corners[(i+1)%4],thickness,limestone,.73));
  }
  function metricFace(mount,base,depth,scaleX=1,scaleY=1){
    return (x,y)=>mount.point(x*scaleX,base+y*scaleY,depth/2+.003);
  }

  // The same timber platforms and iron feet appear under the signed pieces.
  const grattius = display(.50,'south'), gb=.46, gw=.56, gh=.35, gd=.19;
  bench(grattius,.82,.60,gb);
  const crackTop=.353, crackBottom=.286;
  slab(grattius,gb,gw,gh,gd,[[.01,.04],[.1,0],[crackBottom,0],[.30,.30],[.334,.54],[crackTop,.99],[.15,.98],[.03,.92],[0,.45]],.90);
  slab(grattius,gb,gw,gh,gd,[[crackBottom+.008,0],[.93,.01],[1,.035],[.994,.83],[.98,.993],[.53,1],[crackTop+.008,.99],[.34,.54],[.31,.30]],.91);
  const grFace=metricFace(grattius,gb,gd,gw/1.12,gh/.72);
  frame(grFace,-.434,.04,.426,.50,.011);
  inscribe(grFace,[['G GRATTIO',-.34,.364],['POLYANTHO',-.27,.285],['ANN LV',-.24,.202],
    ['GEMINIA PHOEBAS',-.35,.119],['VIRO ET SIBI',-.30,.045]],.066);
  pointOfInterest('grattius-polyanthus',grattius,gb+gh*.48,gd/2);

  const caecilius=display(.64,'north'), cb=.42,cw=.57,ch=.37,cd=.20;
  bench(caecilius,.83,.60,cb);
  slab(caecilius,cb,cw,ch,cd,[[.025,.06],[.1,.018],[.80,0],[.98,.06],[.92,.32],[.82,.47],
    [.69,.58],[.46,.83],[.36,.98],[.21,1],[.085,.93],[.0,.81]],.89);
  const caFace=metricFace(caecilius,cb,cd,cw/1.02,ch/.69);
  stroke(caFace,[-.415,.08],[-.415,.54],.012,limestone,.74);
  inscribe(caFace,[['Q CAECI',-.353,.431],['GAL VALER',-.349,.324],
    ['AED II VIR',-.35,.216],['FLAMINI PONTIF',-.35,.09]],.066);
  pointOfInterest('caecilius-valerianus',caecilius,cb+ch*.42,cd/2);

  // HEp 18, 448 / AE 2009, 658. The photograph shows Clodius Deuterus,
  // independently of the different person named in its Commons filename.
  const deuterus=display(.725,'north'), db=.45,dw=.91,dh=.59,dd=.16;
  bench(deuterus,1.12,.64,db);
  const df=slab(deuterus,db,dw,dh,dd,[[.016,.965],[.07,.99],[.58,1],[.95,.984],[.999,.87],
    [.988,.73],[.999,.66],[.998,.027],[.72,.013],[.5,0],[.078,.023],[.025,.105],[0,.28]],.93);
  pointOfInterest('clodius-deuterus',deuterus,db+dh*.48,dd/2).face=[df(0,1),df(1,1),df(1,0),df(0,0)];

  // UC3M C150, S.1.176, 56 × 23 × 27 cm. The altar survives as a narrow
  // left corner with a broken right edge and a moulded crown.
  const isis=display(.427,'south'), ib=.62, iw=.23, ih=.56, id=.27;
  bench(isis,.76,.65,ib);
  slab(isis,ib,iw,ih,id,[[.07,0],[.56,.025],[.70,.14],[.68,.28],[.76,.38],[.88,.51],
    [.79,.64],[.78,.74],[.94,.85],[1,.96],[.79,1],[0,1],[.04,.82],[.15,.72],[.12,.27]],.96);
  const isFace=metricFace(isis,ib,id);
  for(const [y,span] of [[.421,.160],[.445,.174],[.478,.19]])
    stroke(isFace,[-.091,y],[span-.091,y+.003],.008,limestone,.78);
  inscribe(isFace,[['L VAL FI',-.077,.33],['ISID',-.075,.27],['PELAG',-.075,.205],['V S L',-.075,.145]],.026);
  pointOfInterest('isis-pelagia',isis,ib+ih*.46,id/2);

  const verano=display(.58,'south'), vb=.56,vw=1.02,vh=vw*441/621,vd=.32;
  bench(verano,1.28,.73,vb);
  // Rectified front of S.1-26. Bounding corners remain in the same UV order as
  // the licensed photograph. The silhouette itself is solid geometry.
  const vf=slab(verano,vb,vw,vh,vd,[[.006,.92],[.022,.98],[.095,1],[.60,.99],[.98,.985],
    [.991,.94],[.968,.82],[.98,.73],[.995,.66],[.986,.59],[.958,.54],[.948,.48],
    [.915,.46],[.885,.41],[.875,.37],[.833,.35],[.82,.31],[.795,.32],[.77,.27],
    [.71,.25],[.65,.22],[.62,.23],[.57,.20],[.52,.14],[.48,.095],[.42,.074],
    [.31,.07],[.23,.052],[.16,.036],[.082,.015],[.063,.043],[.06,.125],[.046,.244],
    [.023,.275],[.014,.36],[.009,.57]],.93);
  pointOfInterest('aemilius-veranus',verano,vb+vh*.53,vd/2).face=[vf(0,1),vf(1,1),vf(1,0),vf(0,0)];

  setPeriod('medieval');
  // Medieval tomb covers. Section profiles follow Facundo Roca's four
  // outline drawings (Arse 40, 2006, p. 68) and the axial row in the guide.
  // Yehudah ben Reba. Corell (1994), pp. 84 and 95–96, records two
  // non-matching pieces of blue limestone, 43 and 103 cm long, 53 cm tall
  // and 35 cm deep. Both rest on one plinth. The gap is a display interval.
  const yt={u:.54*length,v:.565*widthAt(.54*length)}, table=.094, gap=.12;
  const total=1.03+gap+.43, leftEnd=yt.u-total/2;
  box(surface,yt.u,table/2,yt.v,total+.23,table,.53,.86);
  // Rounded fillet and chamfer on both long faces, then a flat inscribed top.
  const crossSection=[[-.175,0],[.175,0],[.159,.33],[.14,.367],[.145,.395],[.159,.423],
    [.16,.455],[.147,.482],[.105,.514],[.101,.53],[-.101,.53],[-.105,.514],
    [-.147,.482],[-.16,.455],[-.159,.423],[-.145,.395],[-.14,.367],[-.159,.33]];
  const profileTris=ShapeUtils.triangulateShape(crossSection.map(([v,y])=>new Vector2(v,y)),[]);
  for(const [start,size,broken] of [[leftEnd,.43,true],[leftEnd+.43+gap,1.03,false]]){
    const vertices=[],n=crossSection.length;
    for(const end of [0,1])for(const [v,y] of crossSection){
      const damage=broken&&end===1 ? .064*(1-y/.53)*(.63+.35*v/.175) : 0;
      vertices.push([start+size*end-damage,table+y,yt.v+v]);
    }
    const sides=crossSection.map((_,j)=>[j,(j+1)%n,(j+1)%n+n,j+n]);
    solid(limestone,vertices,[...profileTris,...profileTris.map(([a,b,c])=>[c+n,b+n,a+n]),...sides],.82);
    const surfacePoint=(x,y)=>[start+x,table+.5315,yt.v+y];
    stroke(surfacePoint,[.025,.080],[size-.026,.080],.004,limestone,.68);
    stroke(surfacePoint,[.025,-.081],[size-.026,-.081],.004,limestone,.68);
    // Each fragment keeps only the original terminal margin; nothing spans the gap.
    const margin=broken?.025:size-.026;
    stroke(surfacePoint,[margin,-.08],[margin,.08],.004,limestone,.68);
  }
  if(showLetters){
    // Legible excerpts only, read right-to-left on the upper face. Letterforms are
    // redrawn at Corell's documented letter height of 4.5 cm. No restoration
    // crosses the missing middle of either line.
    const hebrew={
      'ש':['05 12 20','15 13 12','35 34 21 20'], 'א':['05 30','25 24 12','12 01 00'],
      'ו':['05 15 14 10'],'ק':['05 25 33 31 21','12 10'],
      'י':['05 15 14 13'],'נ':['15 25 20 00'],'ה':['05 25 24 20','02 00'],
      'ד':['05 35','25 20'],'ב':['05 25 24 20','00 30'],'ן':['15 25 20'],
      'ר':['05 15 24 20'],'ע':['05 14 11','25 34 32 21 00']
    };
    const top=(x,y)=>[-x,table+.533,yt.v+y];
    function hebrewLine(words,start,baseline){
      let u=start;
      for(const letter of words){
        for(const path of hebrew[letter]||[]){
          const pts=path.split(' ').map(s=>[-u+(+s[0]/3)*.034,baseline+(+s[1]/5)*.045]);
          for(let j=1;j<pts.length;j++)stroke(top,pts[j-1],pts[j],.003,'metal',.8);
        }
        u+=letter===' '?.021:.041;
      }
    }
    hebrewLine('שאו קינה',leftEnd+.073,.016);
    hebrewLine('יהודה בן רבע',leftEnd+total-.49,-.053);
  }
  points.push({id:'tumulos-hebreos',u:yt.u+.39,y:table+.53,v:yt.v});
  const covers=[
    [.62,1.18,.52,.48,[[0,0],[.99,0],[1,.26],[.71,.72],[.58,.84],[.31,.6],[.03,.32]]],
    [.70,1.63,.57,.57,[[0,0],[1,.035],[.96,.49],[.69,.87],[.53,1],[.37,.94],[.06,.54]]],
    [.78,1.57,.62,.49,[[0,.018],[1,0],[.92,.56],[.63,.95],[.43,1],[.11,.64]]]
  ];
  covers.forEach(([fraction,span,depth,height,profile],i)=>{
    const u=fraction*length, width=widthAt(u), v=Math.max(.565*width,.32*width+.80+depth/2);
    box(surface,u,.047,v,span+.23,.094,depth+.16,.88);
    const vertices=[],n=profile.length;
    for(const end of [-1,1])for(const [w,y] of profile){
      const breakOffset=i===0&&end===1?(1-y)*.20:0;
      vertices.push([u+end*(span/2-breakOffset),.094+y*height*(end===1?.94:1),v+(w-.5)*depth]);
    }
    const face=profile.map((_,j)=>j);
    solid(limestone,vertices,[face,[...face].reverse().map(j=>j+n),...profile.map((_,j)=>[j,(j+1)%n,(j+1)%n+n,j+n])],.88+i*.035);
  });

  setPeriod('unknown');
  // Additional unnamed forms record the ranges visible in the photographs.
  // They have no invented readings, inventory numbers or individual attributions.
  const profiles=[
    [[0,.030],[.89,0],[1,.09],[.97,.63],[.89,1],[.12,.96],[.02,.80]],
    [[.03,0],[.92,.012],[1,.13],[.66,.84],[.39,1],[.09,.94],[0,.60]],
    [[0,.02],[.78,0],[1,.23],[.96,.55],[.88,.63],[.79,.92],[.43,1],[.26,.9],[.05,.78]],
    [[0,.04],[.93,0],[1,.16],[.86,.84],[.73,1],[.13,.99],[.032,.84]]
  ];
  const displays=[
    [.13,'north',1.03,.72,.31],[.205,'north',.84,.83,.34],[.277,'north',.91,.49,.35],
    [.463,'north',.68,.98,.26],[.54,'north',1.18,.68,.30],
    [.82,'north',1.09,.68,.36],[.895,'north',.76,.65,.32],[.086,'south',.92,.77,.31],
    [.16,'south',.88,.58,.5],[.23,'south',1.18,.84,.39],[.32,'south',.76,1.12,.39],
    [.665,'south',1.09,.60,.45],[.925,'south',.97,.53,.38]
  ];
  for(const [i,[fraction,side,w,h,d]] of displays.entries()){
    const mount=display(fraction,side), base=[.24,.40,.32,.28][i%4];
    bench(mount,w+.17,.64,base);
    slab(mount,base,w,h,d,profiles[i%4],.83+(i%5)*.045);
    card(mount,w*.28,base+.038,d/2+.015);
  }

  // Isolated architectural elements at the edge of the hall: column shaft,
  // moulded base and a cornice fragment, not reconstructed as a building.
  const shafts=display(.748,'south');
  bench(shafts,1.68,.88,.14);
  cylinder(limestone,shafts.u-.35,.14+.82,shafts.v,.24,.272,1.64,.95,12);
  cylinder(limestone,shafts.u+.38,.14+.65,shafts.v,.215,.246,1.30,.90,12);
  pointOfInterest('fragmentos-arquitectonicos',shafts,1.04);
  const moulding=display(.845,'south'), mb=.32;
  bench(moulding,1.70,.82,mb);
  for(const [y,w,h,d,t] of [[.10,1.33,.20,.52,.93],[.227,1.43,.055,.58,.91],[.292,1.53,.075,.63,.94],[.375,1.59,.09,.67,.97]]){
    box(limestone,moulding.u,mb+y,moulding.v,w,h,d,t);
  }
  return points;
}
