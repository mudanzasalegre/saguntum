// Modern curved guardrails of the cavea. Add the closely spaced pickets
// visible in photographs, between structural posts already modelled.
// Spacing and section are visual estimates, not dimensions for fabrication.
export function appendTheatreRailPickets(batch,key,r,y,a0,a1,spans){
 const divisions=6; // a picket roughly every 14 cm at the existing bay scale
 for(let bay=0;bay<spans;bay++){
  for(let i=1;i<divisions;i++){
   const a=a0+(a1-a0)*(bay+i/divisions)/spans;
   // At the existing guardrail radius; end just inside the handrail.
   batch.box(key,Math.cos(a)*r,y+.508,Math.sin(a)*r,.019,.862,.019,-a,.98);
  }
 }
}

// Top and thin lip of the painted steel are weathered in the photo readings.
// The finish is procedural, not a tracing: all four original faces, both
// end caps and each chord stay on the same closed, walk-safe envelope.
export function appendTheatreWornHandrail(batch,key,patinaKey,r,y,a0,a1){
 const steps=Math.max(4,Math.ceil((a1-a0)*r/1.8));
 const lo=r-.027,hi=r+.027,bottom=y+.93,top=y+.98,lip=top-.009;
 const plain=[],weather=[[],[],[]];
 const point=(rad,h,a)=>[Math.cos(a)*rad,h,Math.sin(a)*rad];
 const q=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
 const uv=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 const hash=i=>{const h=Math.sin((i+1)*42.363+r*13.97)*43758.5453;return h-Math.floor(h);};
 for(let i=0;i<steps;i++){
  const a=a0+(a1-a0)*i/steps,b=a0+(a1-a0)*(i+1)/steps;
  const chord=(rad,h,t)=>uv(point(rad,h,a),point(rad,h,b),t);
  const c0=.07+.30*hash(i*5),c1=Math.min(.99,c0+.23+.40*hash(i*5+1));
  for(const [s,t,faces] of [[0,c0,plain],[c0,c1,weather[Math.floor(hash(i*5+2)*3)]],[c1,1,plain]]){
   q(faces,chord(lo,top,s),chord(lo,top,t),chord(hi,top,t),chord(hi,top,s));
   q(faces,chord(lo,lip,s),chord(lo,lip,t),chord(lo,top,t),chord(lo,top,s));
   q(faces,chord(hi,lip,t),chord(hi,lip,s),chord(hi,top,s),chord(hi,top,t));
  }
  q(plain,point(lo,bottom,b),point(lo,bottom,a),point(hi,bottom,a),point(hi,bottom,b));
  q(plain,point(lo,bottom,a),point(lo,bottom,b),point(lo,lip,b),point(lo,lip,a));
  q(plain,point(hi,bottom,b),point(hi,bottom,a),point(hi,lip,a),point(hi,lip,b));
  if(i===0)q(plain,point(hi,bottom,a),point(lo,bottom,a),point(lo,top,a),point(hi,top,a));
  if(i===steps-1)q(plain,point(lo,bottom,b),point(hi,bottom,b),point(hi,top,b),point(lo,top,b));
 }
 batch.raw(key,plain,1);
 for(let i=0;i<weather.length;i++)if(weather[i].length)batch.raw(patinaKey,weather[i],[.69,.85,.98][i]);
}
