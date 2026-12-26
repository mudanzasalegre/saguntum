// The side of a pavement follows the same piecewise-linear height field
// as its top. A single high chord across the square can emerge in front
// of the doorways, even when both of its end vertices are correct.
export function cantoEnrasado(paving,a,b,batch,kind,tint,depth=.405){
 function span(p,q){
  // The consumer stores single precision positions. Suppress edges that
  // collapse to the same horizontal point in the actual vertex buffer.
  if(Math.fround(p[0])===Math.fround(q[0])&&Math.fround(p[2])===Math.fround(q[2]))return;
  batch.quad(kind,p,q,[q[0],q[1]-depth,q[2]],[p[0],p[1]-depth,p[2]],tint);
 }
 // Fuse collinear spans on planar terrain and foundations. Restrict the
 // slope from the first point to the interval permitted by every cut.
 const axis=Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?0:2;
 let first,last,low=-Infinity,high=Infinity;
 paving.edge(a,b,(p,q)=>{
  first??=p;
  const at=Math.abs(q[axis]-first[axis]);
  const gradient=(q[1]-first[1])/at;
  if(gradient<low||gradient>high){
   span(first,p);first=p;low=-Infinity;high=Infinity;
  }
  const len=Math.abs(q[axis]-first[axis]);
  if(len>0){
   low=Math.max(low,(q[1]-first[1]-.000001)/len);
   high=Math.min(high,(q[1]-first[1]+.000001)/len);
  }
  last=q;
 });
 if(first)span(first,last);
}
