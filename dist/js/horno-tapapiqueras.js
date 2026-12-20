// Display silhouette of the industrial tapapiqueras brought from Sestao.
// Patricia Cerezo (UPV), figs. 19, 21, 24 and 26, and 2023 photographs:
// the machine is an overhung assembly with a large horizontal round head,
// not a cylindrical object laid lengthwise. This is not a functional replica.
// The position is a fit to the 2021/2024 PNOA footprint and the pavilion/fence context
// in the 2023 views; ICV 2025 is in shade here. This is not a land-survey coordinate.
export const HORNO_TAPAPIQUERAS={id:'horno-industrial-pieces',coordinate:[-.2201216,39.6543494],yaw:.17};
export function emitHornoTapapiqueras(p, y, yaw, {box,face}) {
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const world=(x,h,z)=>[p.x+x*c+z*s,y+h,p.z-x*s+z*c];
 const putBox=(kind,x,h,z,w,height,d,color)=>{
  const [X,H,Z]=world(x,h,z);
  box(kind,'horno-entorno',X,H,Z,w,height,d,yaw,color);
 };
 const putFace=(kind,poly,color)=>face(kind,'horno-entorno',poly.map(v=>world(...v)),color);
 const metal='#735143',dark='#4f3c35',rim='#674638',light='#9e8d70';
 const around=(axis,x,h,z,r,t)=>{
  const u=Math.cos(t)*r,v=Math.sin(t)*r;
  return axis==='vertical'?[x+u,h,z+v]:axis==='across'?[x+u,h+v,z]:[x,h+u,z+v];
 };
 const drum=(axis,x,h,z,from,to,r0,r1,color,{n=18,caps=true}={})=>{
  const delta=(q)=>axis==='vertical'?[x,h+q,z]:axis==='across'?[x,h,z+q]:[x+q,h,z];
  const a=delta(from),b=delta(to),v0=[],v1=[];
  for(let i=0;i<n;i++){
   const t=i*2*Math.PI/n;
   v0.push(around(axis,...a,r0,t));v1.push(around(axis,...b,r1,t));
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   putFace('rust-steel',[v0[i],v0[j],v1[j],v1[i]],color);
  }
  if(caps){putFace('rust-steel',v0.slice().reverse(),color);putFace('rust-steel',v1,color);}
 };
 // Support stands to one side of the suspended body, beside the gravel/fence.
 putBox('concrete',1.48,.31,0,1.30,.62,1.27,'#b5aea0');
 putBox('rust-steel',1.48,.642,0,1.27,.044,1.24,metal);
 for(let i=0;i<6;i++){
  const t=i*Math.PI/3, a=[1.48+Math.cos(t)*.55,.666,Math.sin(t)*.55];
  const b=[1.48+Math.cos(t)*.16,.666,Math.sin(t)*.16];
  putFace('rust-steel',[a,b,[b[0],.92,b[2]]],rim);
 }
 drum('vertical',1.48,0,0,.667,1.62,.24,.21,metal);
 drum('vertical',1.48,0,0,.95,1.27,.32,.32,rim);
 drum('vertical',1.48,0,0,1.56,1.72,.35,.32,dark);
 drum('vertical',1.48,0,0,1.85,2.38,.22,.29,metal);
 drum('vertical',1.48,0,0,2.30,2.37,.77,.77,rim);
 drum('vertical',1.48,0,0,2.37,2.49,.72,.72,dark);
 drum('vertical',1.48,0,0,2.49,2.55,.77,.77,metal);
 for(let i=0;i<24;i++){
  const t=i*Math.PI/12;
  putBox('rust-steel',1.48+Math.cos(t)*.738,2.43,Math.sin(t)*.738,.057,.12,.058,metal);
 }
 // Upper, boxed cantilever with its side ribs and the tall hanging casting.
 putBox('rust-steel',-.20,2.11,0,2.79,.16,.60,rim);
 putBox('rust-steel',-.20,1.88,0,2.72,.43,.48,dark);
 putBox('rust-steel',-.14,1.64,0,2.80,.10,.62,metal);
 for(const side of [-1,1])for(const x of [-1.47,-1.03,-.52,.04,.57,1.12]){
  putBox('rust-steel',x,1.88,side*.267,.063,.43,.06,metal);
 }
 for(const z of [-.21,.21])putFace('rust-steel',[[-1.28,1.61,z],[-.24,1.61,z],[-.50,1.10,z],[-.86,1.10,z]],rim);
 drum('along',-.62,.92,0,-1.30,.45,.415,.405,dark);
 drum('along',-.62,.92,0,-1.63,-1.23,.28,.405,metal);
 drum('along',-.62,.92,0,-.96,-.85,.44,.44,rim);
 drum('along',-.62,.92,0,-.45,-.33,.43,.43,rim);
 putBox('rust-steel',-.95,1.35,0,1.13,.37,.79,metal);
 putBox('rust-steel',-.73,1.34,.417,.62,.22,.038,dark);
 drum('across',-.86,.82,0,.404,.430,.254,.254,light,{n:16});
 drum('across',1.49,1.99,0,.33,.41,.275,.275,metal,{n:16});
 drum('across',1.49,1.99,0,.41,.42,.242,.242,light,{n:16});
 // Photographed tie below the overhang, registered to the existing supports.
 // Its section and exact dimensions are not determined; display only.
 putBox('rust-steel',.435,1.15,0,1.97,.108,.152,rim);
}
