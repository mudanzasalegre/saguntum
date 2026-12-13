// Front-facing archive photograph and the independent P. van Everdingen
// view of 25 Feb 2020. These are photo-scaled models, not measured stairs.
export const PROSCAENIUM_FACING=Object.freeze({
 deckY:1.20,sillY:.075,z:-3.0,span:[-22,22],
 stairs:[-11.2,11.2],clearWidth:1.12,riseCount:5,run:1.58,
 pilasters:[[-12.22,.78],[-10.19,.92],[-8.75,.90],[-6.35,.97],[-4.82,.94],[-3.29,.89],[-.73,.91],[1.68,.92],[3.10,.88],[4.96,.89],[6.55,.88],[8.58,.91],[10.13,.86],[12.15,.84]]
});

const noise=n=>{const f=Math.sin(n*127.13+43.7)*43758.5453;return f-Math.floor(f);};

// The outer arris of the coping catches the light as a separate narrow
// facet. Preserve the rear top and the old bounds, with no superposed face.
function copingBlock(b,key,x,y,z,w,h,d,bevel,tint=1){
 const l=x-w/2,r=x+w/2,f=z+d/2,back=z-d/2,low=y-h/2,top=y+h/2;
 const ring=[[low,back],[low,f],[top-bevel*.65,f],[top,f-bevel],[top,back]];
 const p=(xx,i)=>[xx,...ring[i]], raw=(q,s,t,shade)=>b.raw(key,[...q,...s,...t],shade);
 for(let i=0;i<ring.length;i++){
  const j=(i+1)%ring.length, a=p(l,i),q=p(r,i),c=p(r,j),s=p(l,j);
  const shade=tint*([.91,.96,1.055,1,.97][i]);
  b.raw(key,[...a,...q,...c,...a,...c,...s],shade);
 }
 for(let i=1;i<ring.length-1;i++){
  raw(p(l,0),p(l,i),p(l,i+1),tint*.97);
  raw(p(r,0),p(r,i+1),p(r,i),tint*.97);
 }
}

export function appendTheatreProscaeniumFacing(b,K){
 // The low brick frontage does not present identical piers to the ends.
 // In both photographs the differentiated central stretch has two stairs
 // with gaps in the coping and pilaster groups set at irregular intervals.
 const face=PROSCAENIUM_FACING,wall=K('proscaenium','contemporary','stageFacingBrick');
 const coping=K('proscaenium','contemporary','stageFacingCoping'),steps=K('proscaenium','contemporary','limestone');
 const [stageLeft,stageRight]=face.span,[leftStair,rightStair]=face.stairs,half=face.clearWidth/2;
 for(const [a,d] of [[stageLeft,leftStair-half],[leftStair+half,rightStair-half],[rightStair+half,stageRight]]){
  const x=(a+d)*.5,w=d-a;
  b.box(wall,x,.53,face.z-.035,w,1.02,.24,0,.98);
  copingBlock(b,coping,x,1.10,face.z-.012,w,.21,.27,.055,.98);
 }
 for(const [x,w] of face.pilasters){
  b.box(wall,x,.523,face.z+.18,w,1.015,.45,0,.96+noise(x)*.04);
  copingBlock(b,coping,x,1.102,face.z+.18,w+.06,.199,.48,.082,.98+noise(x+17)*.055);
 }
 for(const x of face.stairs)for(let i=0;i<face.riseCount;i++){
  const h=(i+1)*(face.deckY-face.sillY)/face.riseCount,d=face.run/face.riseCount;
  b.box(steps,x,face.sillY+h/2,face.z+face.run-(i+.5)*d,face.clearWidth,h,d+.009,0,.97);
 }
 // Both steps meet the pale forecourt, including the part just beyond
 // the old flat orchestra clipping rectangle. Do not leave a terrain slit.
 for(const x of face.stairs)b.box(K('orchestra','contemporary','paving'),x,face.sillY-.13,face.z+face.run,.2+face.clearWidth,.26,1.52,0,.97);
 return {...face,physicalAccessNotVerified:true,gateStateNotInferred:true};
}
