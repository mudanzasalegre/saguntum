// Partial near-vault reading, not registered interior surveying.
// Ricsol photos 92 and 94 show a curved inlet and an upper aperture
// into the same volume. They do not identify individual stores/colours.
export const DOS_MAYO_LININGS=Object.freeze({
 reference:'Ricsol, Almacenes subterráneos, vistas 92 y 94',
 revealFront:-.63,backLimit:-1.52,surveyed:false,walkingSurface:false,
 tintScope:'neutral lime plaster above weathered exposed masonry'
});
export function appendDosMayoLining({at,put,cell,w,detail}){
 const {u,base,high}=cell,d0=DOS_MAYO_LININGS.revealFront,d1=DOS_MAYO_LININGS.backLimit-.002;
 const n=detail==='full'?16:10,segments=detail==='full'?4:2;
 const curve=(q,v)=>{
  const radius=w*(.59+q*.32),start=high-.94+q*.04,arch=1.09+q*.077;
  const x=u+Math.cos(v)*radius,y=start+Math.sin(v)*arch;
  return at(x,y,d0+(d1-d0)*q);
 };
 const edgeAt=(x,y)=>at(u+x,y,d0-.001);
 const q0=at(u,0,0),q1=at(u,0,1),fromFront=[q1[0]-q0[0],0,q1[2]-q0[2]];
 const topAt=(offset)=>high-.94+1.09*Math.sqrt(Math.max(0,1-(offset/(w*.59))**2));
 // Knit the rectangular upper reveal into the round vault. Fillets here
 // are behind the preserved jamb, not a chamfer of the façade opening.
 for(let i=0;i<20;i++){
  const a=-w*.5+i*w/20,b=-w*.5+(i+1)*w/20,ya=Math.min(high,topAt(a)),yb=Math.min(high,topAt(b));
  if(ya<high-.001||yb<high-.001)put('vault-plaster',.69,fromFront,edgeAt(a,ya),edgeAt(b,yb),edgeAt(b,high),edgeAt(a,high));
 }
 for(const sign of [-1,1]){
  const a=sign*w*.5,b=sign*w*.59;
  put('east-masonry',.70,fromFront,edgeAt(a,base),edgeAt(b,base),edgeAt(b,high-.94),edgeAt(a,topAt(a)));
 }
 for(let j=0;j<segments;j++){
  const a=j/segments,b=(j+1)/segments,fade=1-.28*b;
  const foot=(p,phi,y=base+.008)=>{const radius=w*(.59+p*.32);return at(u+Math.cos(phi)*radius,y,d0+(d1-d0)*p);};
  const mould=(p,phi)=>{const [,y]=curve(p,phi);return foot(p,phi,y-.46+.032*Math.sin(13*p+Math.cos(phi)));};
  for(let i=0;i<n;i++){
   const x=i*Math.PI/n,y=(i+1)*Math.PI/n,normal=[-Math.cos((x+y)/2),-Math.sin((x+y)/2),0];
   const p=curve(a,x),q=curve(a,y),r=curve(b,y),s=curve(b,x);
   // put faces the longitudinal axis / beam of light. For angled wall
   // faces material on the intrados is seen only from inside the volume.
   const nx=Math.cos((x+y)/2),ny=Math.sin((x+y)/2);
   const v0=at(u,0,0),v1=at(u+1,0,0);
   normal[0]=-nx*(v1[0]-v0[0]);normal[2]=-nx*(v1[2]-v0[2]);normal[1]=-ny;
   const shade=(.86+.038*Math.cos(i*.83+j*.91)+.018*Math.sin(i*3.13+j*2.7))*fade;
   put('vault-plaster',shade,normal,p,q,r,s);
  }
  for(const phi of [0,Math.PI]){
   const sign=-Math.cos(phi),a0=at(u,0,0),a1=at(u+1,0,0),normal=[(a1[0]-a0[0])*sign,0,(a1[2]-a0[2])*sign];
   put('vault-plaster',.77*fade,normal,mould(a,phi),mould(b,phi),curve(b,phi),curve(a,phi));
   put('east-masonry',.70*fade,normal,foot(a,phi),foot(b,phi),mould(b,phi),mould(a,phi));
  }
  put('vault-floor',.73*fade,[0,1,0],foot(a,0),foot(a,Math.PI),foot(b,Math.PI),foot(b,0));
 }
 // This is the existing shadow cut at -1.52 m, closed up to the widened
 // shape. It doesn't depict a back wall or a length of the actual vault.
 const dir0=at(u,0,0),dir1=at(u,0,1),front=[dir1[0]-dir0[0],0,dir1[2]-dir0[2]];
 const backU=w*.912, back=(x,y)=>at(u+x,y,DOS_MAYO_LININGS.backLimit);
 const sill=high-.90;
 put('east-recess',.53,front,back(-backU,base-.17),back(backU,base-.17),back(backU,sill),back(-backU,sill));
 for(let i=0;i<n;i++){
  const x=i*Math.PI/n,y=(i+1)*Math.PI/n;
  const p=back(backU*Math.cos(x),sill), q=back(backU*Math.cos(y),sill);
  const c=back(backU*Math.cos(y),sill+1.178*Math.sin(y)),d=back(backU*Math.cos(x),sill+1.178*Math.sin(x));
  put('east-recess',.54,front,p,q,c,d);
 }
}
