// Chen Hao DSC6346 and DSC6422, published 2023: a narrow warmer/darker
// fringe directly below the upper edge of the wide eastern brick panel,
// with shallow interruptions. No projected shadow or photograph in the map.
export const EAST_BAND_FINISH=Object.freeze({
 reference:'Chen Hao Â· DSC6346 / DSC6422, publicadas en 2023',
 sampledDepth:1.75,measured:false,materialOnly:true
});
// The opposite panel, above the old masonry, shows longer brown-grey streaks.
export const EAST_SOUTH_FINISH=Object.freeze({
 reference:EAST_BAND_FINISH.reference,sampledDepth:3.20,measured:false,materialOnly:true
});
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=sat(x);return t*t*(3-2*t);};
function finish(t,drop){
 const mild=.23+.11*Math.sin(t*35+.3)+.09*Math.cos(t*79+.6);
 const tongues=[[.12,.062,.76],[.29,.072,.44],[.45,.058,.64],[.58,.060,.43],[.72,.064,.58],[.90,.052,.41]];
 let paint=.17+.49*mild;
 for(const [center,width,gain] of tongues){
  const shift=center+.006*Math.sin(drop*7+center*17);
  paint=Math.max(paint,gain*Math.exp(-(((t-shift)/width)**2)));
 }
 const run=.80+.33*Math.sin(t*21+.8)+.22*Math.cos(t*46);
 const edge=(1-smooth(drop/1.75))*Math.exp(-drop/Math.max(.43,run));
 const alfa=paint*edge*.43*smooth(t*23)*smooth((1-t)*23);
 return [1-alfa*.61,1-alfa*.86,1-alfa*1.10];
}
function finishSouth(t,drop){
 const broad=(.13+.14*smooth((t-.35)/.50))*(1-smooth(drop/1.49));
 const falls=[[.14,.043,.25,.68],[.28,.028,.44,1.08],[.39,.022,.49,1.35],
  [.54,.048,.29,.88],[.67,.032,.49,1.18],[.79,.038,.62,1.67],[.91,.039,.71,2.24]];
 let streak=.025;
 for(const [center,width,gain,length] of falls){
  const shift=center+.006*Math.sin(drop*1.9+center*19);
  const x=(t-shift)/(width*(1+.07*drop));
  streak=Math.max(streak,gain*Math.exp(-x*x)*Math.exp(-drop/length));
 }
 const grain=.92+.05*Math.sin(t*112)+.03*Math.sin(t*247+.7);
 const alpha=(broad+streak)*grain*(1-smooth(drop/EAST_SOUTH_FINISH.sampledDepth))*.52*smooth(t*22)*smooth((1-t)*27);
 return [1-alpha*.73,1-alpha*.92,1-alpha*1.10];
}
// Work on a single, just-appended box face. Every other triangle remains
// byte-for-byte unchanged. Retessellation lies on the exact same plane,
// with the identical affine brick mapping and one shared edge to the base.
export function refineEastBandFace(part,begin,side = 'north'){
 const south=side==='south',profile=south?EAST_SOUTH_FINISH:EAST_BAND_FINISH;
 if(!part||!['p','n','u','c'].every(n=>Array.isArray(part[n]))||part.p.length-begin!==108)return null;
 const matches=[];
 for(let i=begin;i<part.p.length;i+=9){
  if([0,3,6].every(d=>part.n[i+d]>.9999))matches.push(i);
 }
 if(matches.length!==2)return null;
 const old=matches.flatMap(i=>[i,i+3,i+6]);
 const coords=old.map(i=>[part.p[i],part.p[i+1],part.p[i+2]]);
 const x=coords[0][0],minY=Math.min(...coords.map(p=>p[1])),maxY=Math.max(...coords.map(p=>p[1]));
 const minZ=Math.min(...coords.map(p=>p[2])),maxZ=Math.max(...coords.map(p=>p[2]));
 if(coords.some(p=>Math.abs(p[0]-x)>1e-5)||maxY-minY<2||maxZ-minZ<1)return null;
 const from=old.find(i=>Math.abs(part.p[i+1]-minY)<1e-5&&Math.abs(part.p[i+2]-minZ)<1e-5);
 const north=old.find(i=>Math.abs(part.p[i+1]-minY)<1e-5&&Math.abs(part.p[i+2]-maxZ)<1e-5);
 const high=old.find(i=>Math.abs(part.p[i+1]-maxY)<1e-5&&Math.abs(part.p[i+2]-minZ)<1e-5);
 if([from,north,high].some(i=>i==null))return null;
 const uv=i=>i/3*2,u0=part.u[uv(from)],v0=part.u[uv(from)+1];
 const du=(part.u[uv(north)]-u0)/(maxZ-minZ),dv=(part.u[uv(high)+1]-v0)/(maxY-minY);
 const base=part.c.slice(from,from+3),nx=32,ny=south?10:8,edge=maxY-profile.sampledDepth;
 const p=[],n=[],u=[],c=[];
 const vertex=(y,z)=>{
  const t=(z-minZ)/(maxZ-minZ),color=(south?finishSouth:finish)(t,maxY-y);
  p.push(x,y,z);n.push(1,0,0);u.push(u0+du*(z-minZ),v0+dv*(y-minY));
  c.push(...base.map((v,i)=>v*color[i]));
 };
 const quad=(a,b,l,h)=>{vertex(a,l);vertex(b,l);vertex(b,h);vertex(a,l);vertex(b,h);vertex(a,h);};
 for(let i=0;i<nx;i++){
  const l=minZ+(maxZ-minZ)*i/nx,h=minZ+(maxZ-minZ)*(i+1)/nx;
  quad(minY,edge,l,h);
  for(let j=0;j<ny;j++)quad(edge+(maxY-edge)*j/ny,edge+(maxY-edge)*(j+1)/ny,l,h);
 }
 for(const i of matches.slice().reverse()){
  for(const name of ['p','n','c'])part[name].splice(i,9);
  part.u.splice(uv(i),6);
 }
 for(const [name,arr] of Object.entries({p,n,u,c}))part[name].push(...arr);
 return {...profile,triangles:p.length/9,side:south?'south of recess':'north of recess'};
}
