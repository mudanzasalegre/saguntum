// Short pale masonry remnant at the toe of the Ciudadela nose. Positions and
// sizes are an interpretation; the two images do not expose its foundations.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const xyz=(a,b,k)=>a.map((e,i)=>e+(b[i]-e)*k);
const panels=[
 [.15,.37,-.11,.16,.25,.76],[.38,.60,-.11,.18,.28,.71],[.61,.87,-.12,.19,.30,.74],
 [.23,.43,.115,.25,.20,.86],[.44,.63,.127,.29,.26,.80],[.64,.85,.132,.32,.28,.84]
];
export function appendCiudadelaToeRest(batch,key,profile,normal,heightAt){
 const direction=normal;
 const advance=(p,l)=>[p[0]+direction[0]*l,p[1],p[2]+direction[2]*l];
 const floor=(p)=>heightAt(p.bo[0]+direction[0]*.15,p.bo[2]+direction[2]*.15);
 const corner=(p,dy,depth)=>{
  const y=floor(p)+dy,f=clamp((y-p.bo[1])/Math.max(.24,p.o[1]-p.bo[1]),0,1);
  const x=advance(xyz(p.bo,p.o,f),depth);x[1]=y;return x;
 };
 function facet(out,a,b,c,d,op){
  const u=b.map((y,i)=>y-a[i]),v=c.map((y,i)=>y-a[i]);
  if((u[1]*v[2]-u[2]*v[1])*op[0]+(u[2]*v[0]-u[0]*v[2])*op[1]+(u[0]*v[1]-u[1]*v[0])*op[2]>=0)out.push(...a,...b,...c,...a,...c,...d);
  else out.push(...a,...c,...b,...a,...d,...c);
 }
 return panels.map(([lo,hi,h0,h1,front,tint],i)=>{
  const a=profile(lo),b=profile(hi),n=direction,back=direction.map(x=>-x),out=[];
  const dz=[b.bo[0]-a.bo[0],0,b.bo[2]-a.bo[2]],f=h1-.025*(i%2),ff=front-.025*(i%2);
  const A=corner(a,h0,front-.02), B=corner(b,h0,ff),C=corner(b,f,ff-.025),D=corner(a,h1,front-.03);
  const E=corner(a,h0,-.17),F=corner(b,h0,-.17),G=corner(b,f-.01,-.16),H=corner(a,h1-.01,-.16);
  facet(out,A,B,C,D,n);facet(out,F,E,H,G,back);facet(out,E,A,D,H,dz.map(x=>-x));
  facet(out,B,F,G,C,dz);facet(out,D,C,G,H,[0,1,0]);facet(out,E,F,B,A,[0,-1,0]);
  batch.raw(key,out,tint);return out.length/9;
 });
}
