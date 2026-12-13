// Read the dressed-stone rings at the two external entrances (Grassi–Portaceli
// east/west elevations; lateral arch photographs). This partitions an existing
// planar face, not the clear opening or the barrel profile. Joint spacing is
// an interpretation, not a counted stone survey.
export function appendAditusOuterRing(batch,spec,{radius,outerRadius,spring,point,sign,depth}){
 const wedge=[.93,.98,.955,.985,.945,.97,.935,.96,.985,.95,.975,.945];
 const edge=radius+Math.min(.55,(outerRadius-radius)*.73);
 const panels=wedge.map(()=>[]),joints=[],shoulder=[];
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const at=(r,t)=>point(Math.cos(t)*r,spring+Math.sin(t)*r,depth);
 function quad(out,a,b,c,d){
   if(sign>0)out.push(...a,...c,...b,...a,...d,...c);
   else out.push(...a,...b,...c,...a,...c,...d);
 }
 for(let i=0;i<24;i++){
   const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
   const lo=at(radius,a),hi=at(radius,b),e0=at(edge,a),e1=at(edge,b);
   const from=i%2===0?.025:0,to=i%2===1?.975:1;
   const L=lerp(lo,hi,from),H=lerp(lo,hi,to),E=lerp(e0,e1,from),F=lerp(e0,e1,to);
   quad(panels[i>>1],L,H,F,E);
   if(from)quad(joints,lo,L,E,e0);
   if(to<1)quad(joints,H,hi,e1,F);
   quad(shoulder,e0,e1,at(outerRadius,b),at(outerRadius,a));
 }
 batch.raw(spec.shoulder,shoulder);
 for(let i=0;i<panels.length;i++)batch.raw(spec.stone,panels[i],wedge[i]);
 batch.raw(spec.stone,joints,.78);
}
