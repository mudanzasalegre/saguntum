// Exterior face of the retaining edge from ICV true ortho 2025, capped to
// the 1 m 2015 ground section. Shape is approximate; no hidden rooms or stairs.
const EDGE=[[-0.283563245, 39.676895898], [-0.283519869, 39.676946681], [-0.283468869, 39.677013501], [-0.28342288, 39.677071429]];
export function buildEspolonLining({batch,keyFor,project,heightAt,ground,qa}){
 const p=EDGE.map(x=>project(...x));
 const pos=[],nodes=[],face=keyFor('dos-mayo','espolon-contencion-interior','unknown','east-masonry');
 const mix=(a,b,t)=>a+(b-a)*t;
 for(let k=0;k<p.length-1;k++){
  const a=p[k],b=p[k+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
  // The documented high ground is northwest of this line.
  const west=nx>0?-1:1,parts=Math.ceil(l/1.35);
  const c=u=>{
   const x=mix(a.x,b.x,u),z=mix(a.z,b.z,u);
   const inner=ground.espolon.heightAt(x+west*nx*1.95,z+west*nz*1.95),outer=heightAt(x-west*nx*2.7,z-west*nz*2.7);
   return [[x,z],inner,outer];
  };
  for(let i=0;i<parts;i++){
   const [a0,at,ab]=c(i/parts),[b0,bt,bb]=c((i+1)/parts);
   const w=.48,A=[a0[0],ab-.38,a0[1]],B=[b0[0],bb-.38,b0[1]],
    C=[b0[0]+nx*west*w,Math.max(bb,bt)+.10,b0[1]+nz*west*w],D=[a0[0]+nx*west*w,Math.max(ab,at)+.10,a0[1]+nz*west*w];
   const Ai=[A[0]+nx*west*.9,A[1],A[2]+nz*west*.9],Bi=[B[0]+nx*west*.9,B[1],B[2]+nz*west*.9];
   const Ci=[C[0]+nx*west*.48,C[1]-.12,C[2]+nz*west*.48],Di=[D[0]+nx*west*.48,D[1]-.12,D[2]+nz*west*.48];
   if(west>0)pos.push(...A,...D,...C,...A,...C,...B,...D,...Di,...Ci,...D,...Ci,...C,...Ai,...Bi,...Ci,...Ai,...Ci,...Di);
   else pos.push(...A,...B,...C,...A,...C,...D,...D,...C,...Ci,...D,...Ci,...Di,...Ai,...Di,...Ci,...Ai,...Ci,...Bi);
   nodes.push({x:a0[0],z:a0[1],base:ab-.38,top:D[1]});
  }
 }
 batch.raw(face,pos,.9);
 qa.espolonLining={nodes,triangles:pos.length/9};
}
