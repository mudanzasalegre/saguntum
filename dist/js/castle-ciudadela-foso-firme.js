// Atlas-only correction to the false ridge cutting through the documented
// gravel turn. Source surface: CNIG 2023 MDT50cm, independently checked in
// ICV 2015. Only a short collar of the road is eligible; preserve walls.
const anchors=[[-0.282247464609,39.676469621368],[-0.282130993207,39.67646689363],[-0.282243934697,39.676559622852]];
const rows=[[48,45,45,44,39,33,30,29,32,38,48,94,178],[48,46,45,44,39,34,30,29,31,35,44,90,169],[47,46,45,45,42,36,32,30,30,34,44,81,149],[46,45,44,44,43,38,34,31,30,31,41,70,131],[44,43,43,42,41,38,35,31,30,30,35,59,104],[45,45,45,43,40,39,37,33,30,29,31,47,71],[51,50,50,48,46,44,41,36,32,29,29,36,47],[56,55,53,52,51,48,45,40,35,31,30,31,35],[62,60,57,54,53,49,46,43,39,34,31,30,31],[75,64,60,55,51,48,45,43,41,37,34,32,30],[96,77,69,61,52,48,46,44,43,41,38,34,31],[124,100,82,69,56,51,49,46,45,44,42,38,33],[152,122,94,75,61,53,49,47,46,45,44,42,38]];
const center=[[2.160288601415232,-0.5002259258180857],[2.639814540510997,2.7998086800798774],[4.61983786302153,5.599773263558745]];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function gap(e,n,a,b){
 const x=b[0]-a[0],z=b[1]-a[1];
 const t=clamp(((e-a[0])*x+(n-a[1])*z)/(x*x+z*z),0,1);
 return Math.hypot(e-a[0]-t*x,n-a[1]-t*z);
}
export function createCiudadelaFosoFirme(project){
 const [p,e,n]=anchors.map(a=>project(...a));
 const ex=(e.x-p.x)/10,ez=(e.z-p.z)/10,nx=(n.x-p.x)/10,nz=(n.z-p.z)/10,d=ex*nz-ez*nx;
 const box=[[0,0],[6,0],[0,6],[6,6]].map(([u,v])=>({x:p.x+ex*u+nx*v,z:p.z+ez*u+nz*v}));
 // The correction lies across the coarse-to-fine terrain join. Refine a
 // collar as one conforming area so no corrected vertex is on its seam.
 const detail={minX:Math.min(...box.map(q=>q.x)),maxX:Math.max(...box.map(q=>q.x)),minZ:Math.min(...box.map(q=>q.z)),maxZ:Math.max(...box.map(q=>q.z))};
 function grade(x,z,raw){
  const a=x-p.x,b=z-p.z,u=(a*nz-b*nx)/d,v=(b*ex-a*ez)/d;
  if(u<=0||v<=0||u>=6||v>=6)return raw;
  const w=Math.min(gap(u,v,center[0],center[1]),gap(u,v,center[1],center[2]));
  const mask=smooth((1.68-w)/.78)*smooth((v-1.10)/.60)*smooth((5.65-v)/.75);
  const i=Math.min(11,Math.floor(u*2)),j=Math.min(11,Math.floor(v*2)),s=u*2-i,t=v*2-j;
  const target=164+.01*mix(mix(rows[j][i],rows[j][i+1],s),mix(rows[j+1][i],rows[j+1][i+1],s),t)+.10;
  return raw-mask*Math.min(2.40,Math.max(0,raw-target));
 }
 return {detail,grade};
}
