// Carrer Major, Sagunt. Municipal Pla Especial, volume II, PDF pp. 186–189.
// The street photographs establish the composition. Paint colours, projection
// and joinery dimensions are estimates. Geometry is attached only to these
// four publicly surveyed street fronts. The ring numbers are zero-based.
const fronts = new Map([
  ['cat-3858333YJ3935H_part1-0', {number:53, page:186, finish:'#dfd7c7', width:8.33, atlas:[0,1,[0]], territory:[4,5,[4]]}],
  ['cat-3858334YJ3935H_part4-0', {number:51, page:187, finish:'#d1c7b5', width:8.20, atlas:[0,1,[0]], territory:[22,23,[22]]}],
  ['cat-3858335YJ3935H_part1-0', {number:47, page:188, finish:'#cbbfb0', width:11.41, atlas:[0,1,[0]], territory:[12,13,[12]]}],
  ['cat-3858336YJ3945H_part1-0', {number:45, page:189, finish:'#e4ddcd', width:6.43, atlas:[5,0,[5]], territory:[11,1,[11,12,0]]}]
]);

// One street frontage can span several cadastral segments in the simulator.
// Skip generic windows on every returned match. Draw once, where owner=true,
// using the two full-front endpoints ring[start], ring[end], in that order.
export function majorFront(id, edge, frame='atlas') {
  const part=fronts.get(id), span=part?.[frame];
  if (!Array.isArray(span) || !span[2].includes(edge)) return null;
  return {number:part.number, page:part.page, start:span[0], end:span[1], owner:edge===span[0]};
}

// a,b are the full front's endpoints as [lon,lat], [x,z], or {x,z}, with +x
// east. Heights are world-space metres at the same endpoints. emit(vertices,
// tint) receives four vertices [t,worldY,outwardMetres], with t from a to b.
// Quad winding is outward after mapping into a world with x east and z south.
export function majorElevation(id, a, b, {groundA,groundB,topA,topB,emit}) {
  const part=fronts.get(id);
  if (!part || ![groundA,groundB,topA,topB].every(Number.isFinite) ||
      Math.min(topA-groundA,topB-groundB)<2.5) return 0;
  // All four houses stand north of Carrer Major. Facing them from the street,
  // the photograph's left edge is the western end of the cadastral frontage.
  const westFirst=(a.x??a[0])<(b.x??b[0]), width=part.width;
  const height=(topA+topB-groundA-groundB)/2;
  const dv=metres=>metres/height, du=metres=>metres/width;
  const frame='#bcb09d', stone='#c6bcaa', sill='#d1c7b6', iron='#5a5951';
  const recess='#726d62', blind='#b7ad9c', glass='#718384', wood='#776755';
  let faces=0;
  function vertex(u,v,d) {
    const t=westFirst?u:1-u;
    const floor=groundA+(groundB-groundA)*t, top=topA+(topB-topA)*t;
    return [t,floor+(top-floor)*v,d];
  }
  function quad(a,b,c,d,colour) {
    emit([vertex(...a),vertex(...b),vertex(...c),vertex(...d)],colour);
    faces++;
  }
  function face(l,r,lo,hi,d,colour) {
    quad([l,lo,d],[r,lo,d],[r,hi,d],[l,hi,d],colour);
  }
  // The wall occludes the back. Keep the soffit, jambs and top of projections.
  function body(l,r,lo,hi,back,front,colour,cap=colour,edge=colour) {
    face(l,r,lo,hi,front,colour);
    quad([l,lo,back],[l,lo,front],[l,hi,front],[l,hi,back],edge);
    quad([r,lo,front],[r,lo,back],[r,hi,back],[r,hi,front],edge);
    quad([l,hi,back],[l,hi,front],[r,hi,front],[r,hi,back],cap);
    quad([l,lo,front],[l,lo,back],[r,lo,back],[r,lo,front],edge);
  }
  // Render the visible jambs from the raised frame to the joinery at its back.
  function opening(l,r,lo,hi,fill,depth=.03) {
    const fw=du(.065),fh=dv(.065), lip=depth+.075;
    face(l,r,lo,hi,depth,fill);
    face(l-fw,l,lo,hi,lip,frame);face(r,r+fw,lo,hi,lip,frame);
    face(l-fw,r+fw,hi,hi+fh,lip,sill);
    quad([l,lo,lip],[l,lo,depth],[l,hi,depth],[l,hi,lip],recess);
    quad([r,lo,depth],[r,lo,lip],[r,hi,lip],[r,hi,depth],recess);
    if(lo>.02) body(l-fw,r+fw,lo-fh,lo,depth,lip+.04,stone,sill);
    // Fine joinery is interpretive. The bounds, balcony and vertical
    // rhythm stay those of the four elevations in the municipal dossier.
    if(fill===glass||fill===blind){
      body(l-fw,r+fw,hi,hi+fh,depth,lip,frame,sill,recess);
      if(fill===glass){
        const n=Math.max(2,Math.round((r-l)*width/.78));
        for(let i=0;i<n;i++){
          const a=l+(r-l)*i/n,b=l+(r-l)*(i+1)/n;
          face(a,b,lo,hi,depth+.003,i%2?'#47575b':'#536469');
          face(a,b,hi-(hi-lo)*.31,hi,depth+.006,i%2?'#606965':'#748082');
          if(i)body(a-du(.018),a+du(.018),lo,hi,depth+.006,depth+.042,'#d7cdbc');
        }
        face(l,r,lo,lo+dv(.048),depth+.036,iron);
      }else if(lo>.04){
        for(let v=lo+dv(.109);v<hi;v+=dv(.109))face(l,r,v-dv(.013),v,depth+.011,'#998b78');
        body(l,r,lo,lo+dv(.053),depth+.011,depth+.055,'#a1937c');
      }
      face(l,r,hi-dv(.095),hi,depth+.052,fill===glass?'#394142':'#998976');
    }
  }
  function bars(l,r,lo,hi,depth,step=.19) {
    const n=Math.max(2,Math.round((r-l)*width/step));
    const half=du(.016);
    for(let i=0;i<=n;i++) {
      const centre=l+(r-l)*i/n;
      face(centre-half,centre+half,lo,hi,depth,iron);
    }
    face(l,r,hi-dv(.036),hi,depth+.008,iron);
    face(l,r,lo,lo+dv(.033),depth+.008,iron);
  }
  function shutter(l,r,lo,hi) {
    opening(l,r,lo,hi,blind);
    // Fine roll lines disappear naturally at a distance against their field.
    const spacing=dv(.16);
    for(let v=lo+spacing;v<hi-dv(.04);v+=spacing) face(l,r,v,v+dv(.018),.039,'#a39888');
  }
  function balcony(l,r,v,reach=.47) {
    body(l,r,v-dv(.15),v,.021,reach,stone,sill,'#aeaa9c');
    const railTop=v+dv(.88);
    bars(l+du(.06),r-du(.06),v,railTop,reach-.025);
    for(const u of [l+du(.06),r-du(.06)]) {
      quad([u,railTop-dv(.04),.08],[u,railTop-dv(.04),reach],[u,railTop,reach],[u,railTop,.08],iron);
      for(let d=.12;d<reach-.06;d+=.14)
        quad([u,v,d],[u,v,d+.023],[u,railTop,d+.023],[u,railTop,d],iron);
    }
  }
  function port(l,r,hi) {
    opening(l,r,.008,hi,wood);
    face(l+du(.08),r-du(.08),.035,hi-dv(.15),.04,'#897a68');
    face((l+r)/2-du(.013),(l+r)/2+du(.013),.02,hi-dv(.07),.047,'#5e574c');
    body(l-du(.06),r+du(.06),hi,hi+dv(.124),.028,.138,stone,sill,recess);
    for(let i=0;i<2;i++){
      const a=l+(r-l)*i*.5+du(.067),b=l+(r-l)*(i+1)*.5-du(.067);
      face(a,b,.012,hi-dv(.09),.052,'#695141');
      for(const [base,top] of [[.016,hi*.36],[hi*.38,hi*.92]])
        body(a+du(.035),b-du(.035),base,top,.053,.069,i?'#81654e':'#8c7159');
      const x=i?a+du(.06):b-du(.06);
      body(x-du(.022),x+du(.022),dv(.93),dv(1.11),.069,.104,'#b39861');
    }
  }
  function plinth(hi,colour) {face(.001,.999,.002,hi,.022,colour);}
  function cornice(lo,depth=.17) {body(0,1,lo,Math.min(.997,lo+dv(.12)),.018,depth,stone,sill);}
  face(0,1,0,1,.012,part.finish);
  switch(part.number) {
    case 53:
      plinth(.095,'#998f7e');
      port(.345,.565,.385);
      opening(.695,.935,.10,.29,'#89908a');bars(.703,.926,.106,.284,.095,.15);
      shutter(.35,.565,.438,.85);balcony(.302,.613,.438,.45);
      shutter(.718,.896,.616,.858);
      cornice(.968,.29);
      break;
    case 51:
      // The municipal picture is oblique. Its distinctive overhanging body
      // and the change in depth at the ground-floor opening are clearly legible.
      plinth(.071,'#a39c90');
      opening(.08,.686,.015,.248,'#827c71');
      body(.048,.715,.254,.925,.015,.42,'#d7cfc0','#d9d3c8','#b6ad9e');
      for(const v of [.292,.523,.751]) {
        opening(.115,.636,v+.009,v+.135,glass,.427);
        face(.145,.604,v+.032,v+.113,.432,'#7f8e8d');
        for(const u of [.273,.435]) face(u-du(.033),u+du(.033),v+.009,v+.135,.436,frame);
        body(.048,.715,v-dv(.07),v,.42,.49,stone,sill);
        opening(.780,.936,v+.030,v+.13,'#88877c');
      }
      port(.781,.929,.245);
      cornice(.965,.15);
      break;
    case 47:
      plinth(.060,'#a69b8a');
      shutter(.06,.348,.013,.224);port(.439,.548,.224);shutter(.668,.952,.013,.224);
      for(const v of [.295,.527,.756]) {
        opening(.064,.207,v,v+.164,blind);
        opening(.309,.423,v+.051,v+.167,glass);
        opening(.562,.671,v+.051,v+.167,blind);
        opening(.796,.923,v,v+.164,glass);
        balcony(.032,.237,v,.42);balcony(.773,.955,v,.43);
      }
      cornice(.964,.22);
      break;
    case 45: {
      // Its median surface height rests on five terrain samples and towers over
      // the two registered storeys. Retain the current roof but keep the door
      // and the balcony joinery at a plausible human scale.
      const level=Math.min(.415,dv(3.55));
      plinth(Math.min(.107,dv(.85)),'#9b9282');
      port(.115,.381,Math.min(level-dv(.15),dv(3.05)));
      shutter(.105,.391,level,level+Math.min(.327,dv(2.50)));
      balcony(.087,.412,level,.38);
      opening(.191,.279,.923-Math.min(.083,dv(.74)),.923,'#756f60');
      cornice(.966,.25);
      break;
    }
  }
  return faces;
}

// Both renderers use metric X/Z grids. Convert the photographed front once,
// even where the territorial perimeter subdivides the same straight wall.
export function emitMajorFront(front,id,ring,sign,groundAt,topAt,emit){
 if(!front.owner)return;
 const start=ring[front.start],end=ring[front.end];
 const ax=start.x??start[0],az=start.z??start[1],bx=end.x??end[0],bz=end.z??end[1];
 const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
 if(length<.1)return;
 const nx=sign*dz/length,nz=-sign*dx/length;
 return majorElevation(id,start,end,{
  groundA:groundAt(ax,az),groundB:groundAt(bx,bz),topA:topAt(ax,az),topB:topAt(bx,bz),
  emit(points,tint){
   emit(points.map(([t,y,depth])=>[ax+dx*t+nx*depth,y,az+dz*t+nz*depth]),tint);
  }
 });
}
