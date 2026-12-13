// Reading the two photographed signs, not a survey of position or height.
// Nothing in this study is mounted onto the territorial Castle.
export const SAN_FERNANDO_SIGNS=Object.freeze({
 earlier:Object.freeze({photoYear:2018, aspectRatio:2.06, finish:'dark-metal', supportsSeen:1}),
 later:Object.freeze({photoYear:2025, aspectRatio:1.55, finish:'cream-blue', supportsSeen:2})
});
export function createSanFernandoSignStudy(T,{era,canvas=document.createElement('canvas')}){
 const spec=SAN_FERNANDO_SIGNS[era];
 if(!spec)throw new RangeError('Undocumented sign');
 // Both faces are independently normalised. Relative scale is not known.
 const g=new T.Group(),w=1.12,h=w/spec.aspectRatio,y=1.12;
 g.name='San Fernando · señal fotografiada en '+spec.photoYear;
 g.userData={year:spec.photoYear,normalized:true,asBuiltLocation:null,physicalAccess:false};
 const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,roughness:.88,metalness});
 const metal=mat(era==='earlier'?'#56514b':'#b6b4a4',.17);
 const plate=mat(era==='earlier'?'#443e3d':'#e5e3d7',.10);
 function box(id,x,Y,z,W,H,D,m){
  const n=new T.Mesh(new T.BoxGeometry(W,H,D),m);
  n.name=id;n.position.set(x,Y,z);g.add(n);return n;
 }
 const footY=y-h/2,posts=era==='earlier'?[-w*.46]:[-w*.42,w*.42];
 for(const x of posts)box('Soporte visible',x,(footY+.12)/2,-.032,era==='earlier'?.06:.031,footY+.12,.036,metal);
 box('Tablero',0,y,0,w,h,.031,plate);
 if(era==='earlier')box('Pliegue junto al soporte',-w*.47,y,.025,.065,h,.034,metal);
 canvas.width=768;canvas.height=Math.round(768/spec.aspectRatio);
 const ctx=canvas.getContext('2d',{alpha:false}),W=canvas.width,H=canvas.height;
 ctx.textBaseline='middle';ctx.textAlign='center';
 if(era==='earlier'){
  ctx.fillStyle='#504b46';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#635950';ctx.lineWidth=7;ctx.strokeRect(17,17,W-33,H-34);
  ctx.fillStyle='#d2c2a0';ctx.font='bold 43px Georgia, serif';
  ctx.fillText('PLAZA DE SAN FERNANDO',W/2,H*.23);
  // A deliberately schematic layout, not a traced map or publisher mark.
  ctx.strokeStyle='#b9ac8e';ctx.lineJoin='round';ctx.lineWidth=4;
  ctx.beginPath();[[.14,.63],[.21,.47],[.35,.43],[.46,.49],[.55,.42],[.69,.55],[.78,.57],[.86,.69],[.81,.73],[.63,.65],[.54,.58],[.45,.64],[.38,.55],[.31,.66],[.22,.64],[.18,.72],[.14,.63]].forEach(([x,z],i)=>i?ctx.lineTo(W*x,H*z):ctx.moveTo(W*x,H*z));ctx.stroke();
 }else{
  ctx.fillStyle='#e2e8de';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#264b60';ctx.fillRect(0,0,W,H*.105);ctx.fillRect(W*.06,H*.81,W*.88,H*.104);
  ctx.font='bold 67px sans-serif';ctx.fillText('PLAÇA DE',W/2,H*.30);ctx.fillText('SANT FERRAN',W/2,H*.48);
  // Lower text is not legible enough to transcribe from this source.
  ctx.fillStyle='#71929c';ctx.fillRect(W*.2,H*.62,W*.6,H*.024);ctx.fillRect(W*.28,H*.69,W*.44,H*.017);
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.93}));
 face.position.set(0,y,.017);face.name='Lectura gráfica, sin logotipos';g.add(face);
 return g;
}
