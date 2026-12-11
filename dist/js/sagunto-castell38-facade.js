// Castell 38: Catastro photo (June 2014) and Caminos de Sefarad, p. 12.
// Procedural interpretation of the visible composition; not a measured survey.
export const CASTELL_38_ID='cat-3557912YJ3935H_part1-0';

export function addCastell38Facade(batch,{id,a,c,nx,nz,eave,ground,length}){
 if(id!==CASTELL_38_ID||nx<.8||length<4||length>5.2)return false;
 const gx=(a.x+c.x)/2,gz=(a.z+c.z)/2,floor=ground(gx,gz)+.11,wall=eave-floor;
 if(!Number.isFinite(wall)||wall<3.6)return false;
 const vz=(c.z-a.z)/length,vx=(c.x-a.x)/length;
 const at=(u,v,d)=>[gx+vx*u+nx*d,floor+v,gz+vz*u+nz*d];
 const rect=(kind,l,b,r,t,d,color)=>batch.quad(kind,at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d),color);
 const jamb=1.48,door=.62,rim=.105,yTop=wall-.52, edge=length/2-.022;
 // Express the street slope at both ends without changing the solid/roof.
 const yl=ground(a.x,a.z)-floor-.42,yr=ground(c.x,c.z)-floor-.42;
 batch.quad('plaster',at(-edge,yl,.027),at(edge,yr,.027),at(edge,wall-.015,.027),at(-edge,wall-.015,.027),'#d1bc97');
 // Small staggered blocks kept flush with the facade. Procedural, no image pixels.
 const colors=['#c2a883','#ccb38c','#c9ad84','#d2ba92','#bba17b','#c7aa82'];
 for(let row=0;row<Math.ceil((yTop+.5)/.245);row++){
  const y=-.50+row*.245;
  for(let col=0;col<10;col++){
   const x=-edge+(col-.5*(row%2))*.54;
   const l=Math.max(-edge,x)+.009,r=Math.min(edge,x+.54)-.009;
   if(r>l&&y+.013<yTop&&y+.22>Math.min(yl,yr))rect('plaster',l,y+.013,r,Math.min(yTop,y+.233),.035,colors[(row*7+col*13+row*col)%6]);
  }
 }
 // Masonry surround and wooden face under the same continuous round arch.
 // The Civera and Red de Juderías photographs locate the empty groove
 // on the right seen from the street. The recess profile is indicative;
 // there is no measured section, nor a case or parchment to reconstruct.
 const viewRight=Math.sign(nz*vx-nx*vz),rock='#b4976d';
 const plain=-viewRight*door,plainEdge=plain-viewRight*rim;
 rect('stone',Math.min(plain,plainEdge),0,Math.max(plain,plainEdge),jamb,.054,rock);
 const frameAt=(u,y,z)=>at(viewRight*u,y,z),edgeIn=door,edgeOut=door+rim,
  rows=[[1.278,.658,.681],[1.312,.654,.682],[1.390,.652,.679],[1.462,.659,.677]];
 const st=(l,b,r,t,d,color)=>batch.quad('stone',frameAt(l,b,d),frameAt(r,b,d),frameAt(r,t,d),frameAt(l,t,d),color);
 st(edgeIn,0,edgeOut,rows[0][0],.054,rock);
 st(edgeIn,rows.at(-1)[0],edgeOut,jamb,.054,rock);
 for(let i=0;i<rows.length-1;i++){
  const [y,lo,hi]=rows[i],[Y,Lo,Hi]=rows[i+1];
  batch.quad('stone',frameAt(edgeIn,y,.054),frameAt(lo,y,.054),frameAt(Lo,Y,.054),frameAt(edgeIn,Y,.054),rock);
  batch.quad('stone',frameAt(hi,y,.054),frameAt(edgeOut,y,.054),frameAt(edgeOut,Y,.054),frameAt(Hi,Y,.054),rock);
  batch.quad('stone',frameAt(lo,y,.054),frameAt(lo,y,.037),frameAt(Lo,Y,.037),frameAt(Lo,Y,.054),'#927854');
  batch.quad('stone',frameAt(hi,y,.037),frameAt(hi,y,.054),frameAt(Hi,Y,.054),frameAt(Hi,Y,.037),'#9d8764');
  batch.quad('stone',frameAt(lo,y,.037),frameAt(hi,y,.037),frameAt(Hi,Y,.037),frameAt(Lo,Y,.037),i%2?'#605545':'#554b3d');
 }
 for(const i of [0,rows.length-1]){
  const [y,lo,hi]=rows[i];
  batch.quad('stone',frameAt(lo,y,.037),frameAt(hi,y,.037),frameAt(hi,y,.054),frameAt(lo,y,.054),'#987c53');
 }
 rect('wood',-door,0,door,jamb,.061,'#675038');
 for(let i=0;i<16;i++){
  const t0=i*Math.PI/16,t1=(i+1)*Math.PI/16;
  const arc=(radius,t,d)=>at(radius*Math.cos(t),jamb+radius*Math.sin(t),d);
  batch.triangle('wood',at(0,jamb,.061),arc(door,t0,.061),arc(door,t1,.061),'#675038');
  batch.quad('stone',arc(door,t0,.057),arc(door+rim,t0,.057),arc(door+rim,t1,.057),arc(door,t1,.057),'#b4976d');
 }
 const line=(kind,u,v,U,V,d,w,color)=>{
  const l=Math.hypot(U-u,V-v),x=(V-v)/l*w/2,y=(u-U)/l*w/2;
  batch.quad(kind,at(u+x,v+y,d),at(U+x,V+y,d),at(U-x,V-y,d),at(u-x,v-y,d),color);
 };
 // Paneled timber leaves and narrower decorative iron opening, from the photo.
 for(let i=-5;i<=5;i++){
  const u=i*.103,y=jamb+Math.sqrt(door**2-(Math.abs(u)+.011)**2)-.018;
  rect('wood',u-.009,.02,u+.009,y,.064,'#503a28');
 }
 rect('wood',-.038,.02,.038,1.98,.070,'#806044');
 rect('wood',-.565,.55,.565,.62,.070,'#806044');
 rect('wood',-.44,.66,.44,1.62,.072,'#8a6b45');
 rect('wood',-.37,.73,.37,1.56,.075,'#42362a');
 for(let i=-3;i<=3;i++)rect('iron',i*.102-.008,.75,i*.102+.008,1.55,.099,'#282924');
 for(const v of [.76,1.13,1.52])rect('iron',-.36,v,.36,v+.022,.104,'#292a25');
 for(const v of [.90,1.34])for(const u of [-.22,0,.22]){
  let last;
  for(let i=0;i<=12;i++){
   const t=i*Math.PI/6,r=.073*(1-i/15),p=[u+r*Math.cos(t),v+r*Math.sin(t)];
   if(last)line('iron',...last,...p,.108,.012,'#30312b');
   last=p;
  }
 }
 // The small pale address tile is visible above the arch; only the documented house number.
 rect('stone',-.113,jamb+door+.17,.113,jamb+door+.285,.069,'#e1d2b4');
 const numeral=(x,segments)=>{
  const points=[[0,.065],[.034,.065],[.034,.033],[.034,0],[0,0],[0,.033]];
  const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[5,2]];
  for(const i of segments){const [a,b]=edges[i].map(j=>points[j]);line('wood',viewRight*(x+a[0]),jamb+door+.195+a[1],viewRight*(x+b[0]),jamb+door+.195+b[1],.078,.006,'#776448');}
 };
 numeral(-.043,[0,1,2,3,6]);numeral(.009,[0,1,2,3,4,5,6]);
 // Separate dark timber window surrounds, not a single centered generic window.
 const low=Math.max(2.58,wall*.57),high=Math.min(low+.73,yTop-.04);
 if(high>low+.18)for(const x of [-.61,.64]){
  rect('wood',x-.275,low-.04,x+.275,high+.04,.063,'#5e492f');
  rect('glass',x-.204,low+.02,x+.204,high-.03,.073,'#413d34');
  rect('wood',x-.015,low+.02,x+.015,high-.03,.079,'#806648');
  rect('stone',x-.305,low-.07,x+.305,low-.02,.088,'#b59367');
 }
 return true;
}
