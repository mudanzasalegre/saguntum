// Plan read on ICV true ortho 2025, RGB, 15 cm native. Two EPSG:25830
// anchors (733423.389,4395308.422) and (733433.128,4395310.692) define
// the court-aligned axes. Dimensions and kinds of individual stones are
// illustrative; the painted stone footprints are not an inventory.
const ANCHORS=[[-.278436511336151,39.6757310006517],[-.278322278981561,39.6757487707015]];
export const refectorioBanks=[
 {id:'noroeste',limits:[1.1,8.5,.4,6.1],rows:[5,5,7,5,6],bias:.46},
 {id:'noreste',limits:[12.8,20.2,.6,6.2],rows:[6,5,6,6,7],bias:.40},
 {id:'suroeste',limits:[1.0,8.6,8.65,13.55],rows:[5,5,4,5,4],bias:.57},
 {id:'sureste',limits:[12.35,21.2,8.5,14.7],rows:[7,8,7,7,8,7],bias:.33},
];
// A few examples of the forms visible in SEGIPSA photo 4. This is not a
// placement or identification of those individual fragments.
const sampleForms=[
 ['0:2:3','moulding-long'],['0:1:2','moulding'],['0:2:4','horizontal'],['0:4:2','round'],
 ['1:1:1','moulding'],['1:3:3','horizontal'],['1:4:4','horizontal'],
 ['2:1:2','round'],['2:2:1','moulding'],['2:4:2','horizontal'],
 ['3:0:2','moulding'],['3:2:5','round'],['3:4:3','horizontal'],
];
const forms=new Map(sampleForms);
// Two documented types of recessed circular stone can be read in SEGIPSA
// photo 4. These remain representative forms, not identified objects.
const recessedRound=new Set(['0:4:2','3:2:5']);
const angular=[[-.84,-1],[.84,-1],[1,-.84],[1,.84],[.84,1],[-.84,1],[-1,.84],[-1,-.84]];
const circle=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);
function detailedFragment(type,at,y0,y1,emit,seed,recess=false){
 const y=t=>y0+(y1-y0)*t;
 if(type==='moulding-long'){
  // Flat elongated sample from the documented range of pieces. Keep it
  // inside the existing model slot; do not identify or move a find.
  const profile=[[0,.96],[.22,.96],[.27,.83],[.33,.79],[.40,.89],
   [.50,.89],[.56,.74],[.63,.69],[.70,.79],[.82,.79],[.88,.59],[1,.59]];
  const ring=([f,w])=>angular.map(([u,v])=>at(.95*u,w*v,y(f)));
  // Build just the visible outer surface; don't stack internal caps.
  const surface=[];
  const base=ring(profile[0]),cap=ring(profile.at(-1)),n=base.length;
  for(let i=1;i<n-1;i++)surface.push(...base[0],...base[i],...base[i+1],...cap[0],...cap[i+1],...cap[i]);
  for(let k=1;k<profile.length;k++){
   const a=ring(profile[k-1]),b=ring(profile[k]);
   for(let i=0;i<n;i++){const j=(i+1)%n;surface.push(...a[i],...b[i],...b[j],...a[i],...b[j],...a[j]);}
  }
  emit('gate-stone',null,surface,.96);return;
 }
 if(type==='horizontal'){
  const end=(u,broken)=>circle.map(([c,s],k)=>at(u+(broken?(random(seed+93+k)-.5)*.11:0),c*.90,y(.49+s*.49)));
  emit('forum-stone',end(-.87,true),end(.92,false),.90);return;
 }
 const profile=type==='moulding'?[[0,.96],[.18,.96],[.24,.90],[.28,.90],[.35,.72],[.48,.70],[.60,.60],[.77,.59],[.83,.56],[1,.54]]:[[0,.96],[.18,.95],[.34,.83],[.54,.80],[.61,.70],[.75,.71],[1,.63]];
 const outline=type==='moulding'?angular:circle;
 const ring=([f,scale])=>outline.map(([u,v])=>at(u*scale,v*scale,y(f)));
 const kind=type==='moulding'?'worn-ashlar':'forum-stone';
 const layers=profile.length-(recess?1:0);
 for(let i=1;i<layers;i++)emit(kind,ring(profile[i-1]),ring(profile[i]),type==='moulding'?.96:.91);
 if(recess){
  const base=ring(profile.at(-2)),lip=ring(profile.at(-1));
  const innerAt=height=>circle.map(([u,v],k)=>{
   const width=.18+.024*(random(seed+68+k)-.5);
   return at(.045+u*width,-.037+v*width,y(height));
  });
  const innerLow=innerAt(profile.at(-2)[0]),innerHigh=innerAt(1);
  // A stone rim surrounds a dark pocket, not a see-through shaft. Segment
  // the top itself so no surviving cap overlaps or covers the opening.
  for(let i=0;i<circle.length;i++){
   const j=(i+1)%circle.length;
   emit(kind,[base[i],base[j],innerLow[j],innerLow[i]],[lip[i],lip[j],innerHigh[j],innerHigh[i]],.89+.065*random(seed+109+i));
  }
  emit('worn-ashlar',innerAt(.752),innerAt(.782),.76);
 }
}
function random(seed){const p=Math.sin(seed*48.132+.781)*19141.21;return p-Math.floor(p);}
// Documentary gravel finish within the existing acopio envelope,
// not a new walking surface or a surveyed edge of the restoration.
const gravelRows=[[.4,1.1,19.65],[.63,1.05,20.17],[6.12,1.02,20.20],[8.52,1,21.14],[13.46,1.04,21.19],[14.68,12.41,21.16]];
const lerp=(a,b,t)=>a+(b-a)*t;
function addGravel(point,heightAt,surface,qa){
 if(typeof surface!=='function')return;
 const trim=.045,columns=32,triangles=[];
 const pt=(u,v)=>{const p=point(u,v);return[p.x,heightAt(p.x,p.z)+trim,p.z];};
 let prior=null;
 for(let k=1;k<gravelRows.length;k++){
  const [v0,l0,r0]=gravelRows[k-1],[v1,l1,r1]=gravelRows[k],rows=Math.max(1,Math.ceil((v1-v0)/.56));
  for(let j=k===1?0:1;j<=rows;j++){
   const t=j/rows,v=lerp(v0,v1,t),l=lerp(l0,l1,t),r=lerp(r0,r1,t);
   // Clip the southern edge to the two bank outlines; no long invented
   // diagonal across the left bank where its edge steps inward.
   const left=k===gravelRows.length-1?lerp(l,12.41,Math.min(1,t*3.1)):l;
   const curr=Array.from({length:columns+1},(_,i)=>pt(lerp(left,r,i/columns),v));
   if(prior)for(let i=0;i<columns;i++){
    const a=prior[i],b=prior[i+1],c=curr[i+1],d=curr[i];
    triangles.push(...a,...d,...c,...a,...c,...b);
   }
   prior=curr;
  }
 }
 surface('refectorio-acopio-suelo','forum-gravel',triangles,.96);
 qa.refectorioGravel={triangles:triangles.length/9,visualOnly:true,physicalAccess:false};
}
export function buildRefectorioAcopio({project,heightAt,qa,part,surface}){
 const [a,b]=ANCHORS.map(ll=>project(...ll)),dx=b.x-a.x,dz=b.z-a.z;
 const norm=Math.hypot(dx,dz),x=dx/norm,z=dz/norm;
 const point=(u,v)=>({x:a.x+x*u-z*v,z:a.z+z*u+x*v});
 addGravel(point,heightAt,surface,qa);
 const id='refectorio-acopio-2025';let count=0,maxHeight=0;
 const visibleForms={moulding:0,round:0,horizontal:0,'moulding-long':0};let recessedRoundExamples=0;
 for(const [g,{limits,rows,bias}] of refectorioBanks.entries()){
  const [u0,u1,v0,v1]=limits;
  const pitchV=(v1-v0)/rows.length;
  for(const [j,lots] of rows.entries()){
   const pitchU=(u1-u0)/lots;
   for(let i=0;i<lots;i++){
    const seed=1009*(g+1)+57*j+19*i;
    const u=u0+pitchU*(i+.50)+pitchU*(random(seed)-.5)*.24;
    const v=v0+pitchV*(j+.50)+pitchV*(random(seed+1)-.5)*.23;
    const slab=random(seed+2)<bias;
    const w=Math.min(pitchU*.7,.40+random(seed+3)*.51);
    const d=Math.min(pitchV*.69,.28+random(seed+4)*.43);
    const h=slab?.12+random(seed+5)*.15:.20+random(seed+5)*.32;
    const twist=(random(seed+6)-.5)*.25,cs=Math.cos(twist),sn=Math.sin(twist);
    const foot=[];
    // Chamfers vary by fragment; the identically aligned outer courtyards
    // are documentary, not individual stone silhouettes or inscriptions.
    const bevel=.09+random(seed+7)*.14;
    for(const [s,t] of [[-1+bevel,-1],[1-bevel,-1],[1,-1+bevel],[1,1-bevel],[1-bevel,1],[-1+bevel,1],[-1,1-bevel],[-1,-1+bevel]]){
     const x0=s*w/2,z0=t*d/2;
     foot.push(point(u+x0*cs-z0*sn,v+x0*sn+z0*cs));
    }
    const p=point(u,v),floor=Math.min(...foot.map(q=>heightAt(q.x,q.z)));
    const shape=foot.map(q=>[q.x,floor-.035,q.z]);
    const cap=foot.map((q,k)=>{
     const scale=.86+random(seed+17+k)*.10;
     return [p.x+(q.x-p.x)*scale,Math.max(floor+.06,heightAt(p.x,p.z)+h+(random(seed+32+k)-.5)*.04),p.z+(q.z-p.z)*scale];
    });
    const formKey=`${g}:${j}:${i}`,type=forms.get(formKey);
    if(type&&(type!=='moulding-long'||typeof surface==='function')){
     const at=(s,t,y)=>{const a=s*w/2,b=t*d/2,q=point(u+a*cs-b*sn,v+a*sn+b*cs);return [q.x,y,q.z];};
     const recess=type==='round'&&recessedRound.has(formKey);
     detailedFragment(type,at,floor-.035,Math.min(...cap.map(q=>q[1])),(kind,a,b,t)=>a===null?surface(id,kind,b,t):part(id,kind,a,b,t),seed,recess);
     visibleForms[type]++;if(recess)recessedRoundExamples++;
    }else part(id,slab?'worn-ashlar':'forum-stone',shape,cap,.79+.21*random(seed+13));
    count++;maxHeight=Math.max(maxHeight,h);
   }
  }
 }
 qa.refectorioStorage={count,maxHeight,visibleForms,recessedRoundExamples,layout:refectorioBanks.map(({id,limits,rows})=>({id,limits,rows:rows.length})),anchors:ANCHORS,source:'ICV true ortho RGB 2025; SEGIPSA gallery, file 4 (published 2025)'};
}
