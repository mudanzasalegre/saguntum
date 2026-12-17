// Exposed depression outside the southern curtain of Dos de Mayo.
// ICV 2009/2015 and CNIG PNOA 2023 class-2 returns, EPSG:25830, SCNE CC BY 4.0.
// An open-slope correction only: no edges of masonry, steps or access.
const anchors=[[-0.282916750598549,39.6761988259471],[-0.282911790250379,39.6762069736554],[-0.282906206685454,39.6761949928966]];
// The low territorial silhouette uses the documented OSM way 733336640.
 // Hold ground under that approximate standing fabric; the fit of its
 // height and concealed footing is a separate task.
const trace=[[-.2828898,39.6762461],[-.2829099,39.6761904],[-.2828321,39.6761749],[-.2828254,39.6761997]];
const smooth=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
export function createDosMayoLowerCut(project){
 const [p,e,s]=anchors.map(a=>project(...a));
 const a=e.x-p.x,b=s.x-p.x,c=e.z-p.z,d=s.z-p.z,det=a*d-b*c;
 const stone=trace.map(ll=>project(...ll));
 function distanceToStone(x,z) {
   let distance=Infinity;
   for(let i=1;i<stone.length;i++){
    const p=stone[i-1],q=stone[i],dx=q.x-p.x,dz=q.z-p.z;
    const t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz)));
    distance=Math.min(distance,Math.hypot(x-p.x-t*dx,z-p.z-t*dz));
   }
   return distance;
 }
 const rim=[[-.90,-2.55],[-.90,.35],[4.90,-2.55],[4.90,.35]].map(([u,v])=>({x:p.x+a*u+b*v,z:p.z+c*u+d*v}));
 const detail={minX:Math.min(...rim.map(q=>q.x))-.35,maxX:Math.max(...rim.map(q=>q.x))+.35,
   minZ:Math.min(...rim.map(q=>q.z))-.35,maxZ:Math.max(...rim.map(q=>q.z))+.35};
 function grade(x,z,raw){
  if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ)return raw;
  const u=(d*(x-p.x)-b*(z-p.z))/det,v=(a*(z-p.z)-c*(x-p.x))/det;
  const weight=smooth((u+.90)/1.60)*smooth((4.90-u)/2.10)*
   smooth((v+2.55)/1.09)*smooth((.35-v)/1.22)*smooth((distanceToStone(x,z)-1.04)/.53);
  if(!weight)return raw;
  // Do not chase the deepest returns. Keep a margin above the longitudinal
  // floor and attenuate toward the upper end and the open western flank.
  const floor=133.76+.49*u+.026*u*u + .30;
  return raw-weight*Math.min(.78,Math.max(0,(raw-floor)*.74));
 }
 return {detail,grade,meshStep:.24};
}
