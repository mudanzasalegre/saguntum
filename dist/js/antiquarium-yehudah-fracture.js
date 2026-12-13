// Corell, MEAH 43 (1994), p. 84 n. 2, and Roca, ARSE 40 (2006), fig. 2.
// a (43 cm) retains a fracture; b (103 cm) is sawn at the break.
// Only that distinction is documented: the particular facets are interpretive.
export function appendYehudahFragment({solid,material,start,size,v,y,profile,tris,broken}) {
 const n=profile.length;
 const recession=[.048,.071,.047,.029,.035,.021,.022,.010,.014,.006,.003,.008,.014,.019,.016,.028,.022,.035];
 const vertices=[];
 for(const end of [0,1])for(const [i,[z,h]] of profile.entries()){
  const dx=broken&&end===1?recession[i]:0;
  vertices.push([start+size*end-dx,y+h,v+z]);
 }
 const side=profile.map((_,j)=>[j,(j+1)%n,(j+1)%n+n,j+n]);
 const end=tris.map(([a,b,c])=>[c+n,b+n,a+n]);
 solid(material,vertices,[...tris,...(!broken?end:[]),...side],.82);
 if(!broken)return;
 // Subdivide only the broken face. All triangles share their original
 // triangle edges. Recessions and tints are visual, not a scanned relief.
 for(const [i,[a,b,c]] of end.entries()){
  const A=vertices[a],B=vertices[b],C=vertices[c];
  const P=[(A[0]+B[0]+C[0])/3-(.004+((i*7)%11)*.0025),
    (A[1]+B[1]+C[1])/3,(A[2]+B[2]+C[2])/3];
  [[A,B],[B,C],[C,A]].forEach(([a,b],j)=>{
   const tint=.735+((i*5+j*7)%11)*.012;
   solid(material,[a,b,P],[[0,1,2]],tint);
  });
 }
}
