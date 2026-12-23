// Berenguer 5: only the retained north street elevation visible on 4 Aug 2025,
// Ayuntamiento IMG 7475. No reconstruction of roof, floors, side walls or interior.
// Historical CNIG 2023 roof-edge sampling suggests 69.90–70.05 m before demolition;
// 69.70 m and opening proportions below are an expressly interpretive retained-wall
// envelope, not a 2025/2026 level survey. Cadastral face and ICV portal anchor owner,
// not the door centre. Keep the closure opaque and the site inaccessible.
const GEO=[[-.2790884,39.6786381],[-.2791651,39.6786508],[-.2791558,39.6786859],[-.2790885,39.6786716],[-.2790884,39.6786381]];
const exact=(a,b)=>a?.length===b.length&&a.every((p,i)=>p?.length===2&&p[0]===b[i][0]&&p[1]===b[i][1]);
const CLIP=(poly,axis,val,sign)=> {
 const inside=p=>sign*(p[axis]-val)>=-1e-8,out=[];
 for(let i=0;i<poly.length;i++) {
  const a=poly[i],b=poly[(i+1)%poly.length],A=inside(a),B=inside(b);
  if(A)out.push(a);
  if(A!==B){const t=(val-a[axis])/(b[axis]-a[axis]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
 }
 return out;
};
export function emitBerenguerRetainedNorth(b,K,ap,i,a,c,lower,{edgeFrame,shape,rect}) {
 if(ap?.id!=='cat-3558201YJ3935G_part2-0'||ap.parentId!=='3558201YJ3935G'||ap.levels!==3||ap.surfaceHeightEstimate!==9||
  !exact(ap.coordinates,GEO)||ap.poly?.length!==4||i!==2||a!==ap.poly[2]||c!==ap.poly[3]||lower!==62.15)return null;
 const dx=c.x-a.x,dz=c.z-a.z,L=Math.hypot(dx,dz);
 if(!(L>5.95&&L<6.025&&dx/L>.95&&dz/L>.20&&dz/L<.30))return null;
 const f=edgeFrame(a,c),base=lower-.15,crest=69.70,wallTop=crest-.11,H=wallTop-base,depth=.4;
 // In the northern view east is image left; the physical door is on the west.
 // The catalogue point is a face-level registration only.
 const openings=[
  {id:'puerta-cerrada',u:-.245*L,y:lower+.015,w:1.28,h:2.26,kind:'door'},
  {id:'reja-inferior',u:.215*L,y:lower+.035,w:1.00,h:2.18,kind:'lowerGrille'},
  {id:'reja-superior',u:.19*L,y:65.36,w:1.12,h:1.55,kind:'upperGrille'},
  {id:'hueco-alto-este',u:.225*L,y:68.30,w:.68,h:.67,kind:'upperClosed'},
  {id:'hueco-alto-oeste',u:-.135*L,y:68.31,w:.68,h:.67,kind:'upperOpen'}
 ];
 const boxes=openings.map(o=>[o.u-o.w/2,o.y-base,o.u+o.w/2,o.y-base+o.h]);
 if(boxes.some(([l,y,r,Y])=>l<=-L/2+.11||r>=L/2-.11||y<.08||Y>=H-.11)||boxes.some((o,j)=>boxes.slice(j+1).some(q=>o[0]<q[2]&&q[0]<o[2]&&o[1]<q[3]&&q[1]<o[3])))return null;
 shape(b,K('rubble'),rect(L,H),f,base,0,depth,openings.map(o=>rect(o.w,o.h,o.u,o.y-base)));
 // Thin, original plaster remnants on the visible face only. Authored irregular
 // shapes are clipped to solid cells around each opening and never span a void.
 const patchSpecs=[
  [[[-.48,.13],[-.34,.04],[-.31,1.20],[-.42,2.38],[-.47,2.01]],'lime',.87],
  [[[-.46,2.36],[-.23,2.29],[-.14,2.44],[-.01,2.28],[.27,2.38],[.47,2.61],[.45,3.00],[.28,2.87],[.03,2.87],[-.20,2.69],[-.42,2.77]],'lime',.91],
  [[[-.46,3.03],[-.31,3.08],[-.27,4.19],[-.19,4.92],[-.33,5.08],[-.46,4.62]],'northLime',.84],
  [[[-.24,2.92],[-.12,3.14],[-.10,4.75],[-.16,5.57],[-.25,5.27]],'northLime',.86],
  [[[-.15,5.35],[.02,5.50],[.15,5.22],[.26,5.54],[.46,5.45],[.46,6.17],[.23,6.08],[.06,5.98],[-.12,6.12]],'lime',.86],
  [[[-.48,6.26],[-.32,6.36],[-.20,6.29],[-.17,7.44],[-.41,7.40],[-.46,7.08]],'northLime',.88],
  [[[.07,6.22],[.16,6.23],[.28,6.08],[.45,6.36],[.47,7.44],[.33,7.48],[.08,7.30]],'lime',.87],
  [[[.29,.22],[.48,.13],[.47,1.94],[.40,2.19],[.32,1.55]],'northLime',.80],
  [[[-.05,.10],[.07,.15],[.10,1.14],[.04,1.70],[-.06,1.40]],'lime',.80]
 ];
 const xs=[-L/2+.012,...boxes.flatMap(q=>[q[0]-.008,q[2]+.008]),L/2-.012].sort((a,b)=>a-b);
 const ys=[.012,...boxes.flatMap(q=>[q[1]-.008,q[3]+.008]),H-.012].sort((a,b)=>a-b);
 for(let j=0;j<patchSpecs.length;j++){
  const [coords,material,tint]=patchSpecs[j],P=coords.map(([u,y])=>[u*L,y]),z=-depth/2-.004-j*.0007;
  for(let ix=1;ix<xs.length;ix++)for(let iy=1;iy<ys.length;iy++){
   const l=xs[ix-1],r=xs[ix],y=ys[iy-1],Y=ys[iy],cx=(l+r)/2,cy=(y+Y)/2;
   if(r-l<.012||Y-y<.012||boxes.some(q=>cx>q[0]-.008&&cx<q[2]+.008&&cy>q[1]-.008&&cy<q[3]+.008))continue;
   const poly=CLIP(CLIP(CLIP(CLIP(P,0,l,1),0,r,-1),1,y,1),1,Y,-1);
   if(poly.length<3)continue;
   const area=poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p[0]*q[1]-p[1]*q[0];},0);
   if(Math.abs(area)<1e-6)continue;
   if(area>0)poly.reverse();
   // Every solid-cell patch is small and clipped to the opening-free rectangle.
   // Ear clipping via the same scene primitive avoids concave fan triangles.
   shape(b,K(material),poly,f,base,z,.004,[]);
  }
 }
 // Crest beam is a thin visible steel member, not a covered volume.
 f.box(b,K('metal'),0,crest-.055,0,L,.11,.26,0,.70);
 function surround(o,kind='wood'){
  const t=.065;
  for(const s of [-1,1])f.box(b,K(kind),o.u+s*(o.w-t)/2,o.y+o.h/2,-.12,t,o.h,.09,0,.86);
  for(const s of [0,1])f.box(b,K(kind),o.u,o.y+(s?o.h-t/2:t/2),-.12,o.w,t,.09,0,.86);
 }
 function grille(o,n,rows){
  for(let k=1;k<=n;k++){const x=o.u+(k/(n+1)-.5)*o.w;f.box(b,K('metal'),x,o.y+o.h/2,-.174,.034,o.h-.02,.032,0,.82);}
  for(const t of rows)f.box(b,K('metal'),o.u,o.y+o.h*t,-.177,o.w-.02,.032,.035,0,.82);
 }
 for(const o of openings){
  if(o.kind==='door'){
   // An opaque closed timber leaf makes no claim of ongoing access.
   surround(o);
   f.box(b,K('portalOak'),o.u,o.y+o.h/2,-.026,o.w,o.h,.075,0,.78);
   f.box(b,K('wood'),o.u,o.y+o.h/2,-.071,.035,o.h-.12,.022,0,.58);
   for(const side of [-1,1])for(const v of [.25,.72]){
    const x=o.u+side*o.w*.24,y=o.y+o.h*v;
    f.box(b,K('wood'),x,y,-.083,o.w*.38,o.h*.35,.022,0,.85);
   }
   f.box(b,K('metal'),o.u+.055,o.y+o.h*.43,-.110,.058,.10,.045,0,.74);
  }else if(o.kind==='lowerGrille'){
   surround(o);
   // Lower opening visibly barred; conservatively opaque behind bars.
   f.box(b,K('shadow'),o.u,o.y+o.h/2,.055,o.w,o.h,.055,0,.77);
   grille(o,7,[.12,.42,.71,.89]);
  }else if(o.kind==='upperGrille'){
   surround(o);grille(o,7,[.10,.47,.86]);
  }else{
   // Brick fragments flank the two upper rectangular openings. The west
   // remains a genuine high aperture; the east has a muted opaque backing.
   surround(o,'wood');
   for(const side of [-1,1])for(let row=0;row<5;row++){
    f.box(b,K('brick'),o.u+side*(o.w/2+.065),o.y+.064+row*.126,-.215,.13,.106,.022,0,.89);
   }
   f.box(b,K('brick'),o.u,o.y+o.h+.061,-.215,o.w+.22,.106,.025,0,.89);
   if(o.kind==='upperClosed')f.box(b,K('shadow'),o.u,o.y+o.h/2,.025,o.w,o.h,.044,0,.88);
  }
 }
 return {id:ap.id,edge:2,widthM:L,baseM:base,crestM:crest,historicalRoofEdgeRangeM:[69.90,70.05],
  sourceDate:'2025-08-04',source:'Ayuntamiento de Sagunto IMG 7475',survey:false,crestInterpretive:true,openingsInterpretive:true,
  openings:openings.map(o=>({id:o.id,u:o.u,y:o.y,width:o.w,height:o.h,closed:o.kind==='door'||o.kind==='lowerGrille'||o.kind==='upperClosed'})),
  roofAdded:false,routeAdded:false,externalFaceOnly:true};
}
