// Interior face of the roofless eastern pavilion's northern window.
// Plaça Almenara 02 (Mike1979 Russia, 29 July 2014) shows a long
// weathered head beam, brick leaving the two side reveals and a low sill.
// Ricsol 28 matches the outside window, not the measurements of the trim.
export function finishAlmenaraEastWindow({batch,key,id,a,b,floor,center,window,thickness=.70}){
 const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 const {at,width,sill,head}=window,px=a.x+ux*at,pz=a.z+uz*at;
 const sign=Math.sign((center.x-px)*(-uz)+(center.z-pz)*ux)||1;
 const nx=-uz*sign,nz=ux*sign,yaw=-Math.atan2(dz,dx),f=thickness/2;
 const box=(kind,u,y,v,w,h,d,tint)=>batch.box(key(id,kind),px+ux*u+nx*v,floor+y,pz+uz*u+nz*v,w,h,d,yaw,tint);
 // The sill stays just below the lower edge so the existing window ray
 // can still pass. The return is visible from within, not a grille.
 box('gate-brick',0,sill-.067,f+.038,width+.43,.114,.171,.88);
 for(let i=0;i<8;i++){
  const u=(i-3.5)*.167,y=sill-.055+.006*Math.sin(i*3.1);
  box('brick',u,y,f+.141,.151,.078,.048,.81+.12*Math.sin(i*2.7));
 }
 // Pier bricks have a weathered irregular outer edge; their inner
 // edge doesn't reduce the clear width of the window.
 for(const side of [-1,1])for(let i=0;i<(side<0?10:8);i++){
  const row=side<0?i:[0,1,2,3,5,6,8,9][i];
  const w=.16+.134*(.5+.5*Math.sin(row*5.31+side)), y=sill+.075+row*(head-sill-.13)/10;
  box('gate-brick',side*(width/2+w/2+.011),y,f+.025,w,.054,.078,.76+(row%4)*.053);
 }
 const span=width*1.94;
 box('wood',0,head+.082,f+.069,span,.155,.145,.57);
 box('wood',.018,head+.034,f+.142,span*.962,.019,.016,.41);
 box('wood',-.051,head+.092,f+.144,span*.921,.014,.014,.66);
 return {side:'court',woodenHead:true,spanM:span,clearWidth:width,clearHeight:head-sill,noClearanceChange:true,dimensionsEstimated:true};
}
