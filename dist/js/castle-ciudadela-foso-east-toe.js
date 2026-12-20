// Exposed apron of the western Ciudadela bastion. Control coordinates derived from local ETRS89.
// Lower vertices of the existing
// masonry, not new surveyed wall geometry. ICV 2015 ground class 2
// and 2018 ground views support the low exterior, not exact current levels.
const foot=[[-0.282166724,39.676497232,164.277],[-0.282150784,39.676497633,164.768],[-0.282134843,39.676498035,165.43],[-0.282124768,39.676497799,165.884],[-0.282114705,39.676497572,166.272],[-0.28210463,39.676497336,166.597],[-0.28209806,39.676508506,165.77],[-0.28209149,39.676519684,165.708],[-0.282084919,39.676530854,165.297],[-0.282078349,39.676542024,165.304],[-0.282071779,39.676553193,165.838],[-0.282065209,39.676564372,165.82]];
const route=[[-.28222464,39.67641549],[-.28222646,39.67642859],
 [-.28222248,39.67646453],[-.28221573,39.67649410],[-.28219168,39.67651876],
 [-.28215449,39.67654555],[-.28211492,39.67656471],
 [-.28208578,39.67657033],[-.2820573,39.6765798]];
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{const t=clamp(v);return t*t*(3-2*t);};
function measure(line){
 let walk=0;
 const segments=[];
 for(let i=1;i<line.length;i++){
  const p=line[i-1],q=line[i],a=q[0]-p[0],b=q[1]-p[1],len=Math.hypot(a,b);
  segments.push({x:p[0],z:p[1],y:p[2],rise:q[2]-p[2],a,b,len,offset:walk});
  walk+=len;
 }
 return {segments,walk};
}
function nearest({segments,walk},x,z,limit){
 let best,weight,squared=limit*limit,bx,bz;
 for(const s of segments){
  const {a,b,len}=s,dx=x-s.x,dz=z-s.z;
  const u=clamp((a*dx+b*dz)/(len*len)),rx=dx-a*u,rz=dz-b*u;
  const next=rx*rx+rz*rz;
  if(next>squared+1e-10)continue;
  // Resolve shared endpoints and nearly equal distances in the original order.
  if(best&&next>=squared-1e-10&&Math.hypot(rx,rz)>=Math.hypot(bx,bz))continue;
  best=s;weight=u;squared=next;bx=rx;bz=rz;
 }
 if(!best)return {d:Infinity};
 const {a,b,len}=best;
 return {d:Math.hypot(bx,bz),sd:(b*(x-best.x)-a*(z-best.z))/len,
  toe:best.y+best.rise*weight,along:best.offset+len*weight,walk};
}
export function createCiudadelaFosoEastToe(project){
 const path=measure(route.map(p=>{const q=project(...p);return [q.x,q.z,0];}));
 const toeLine=measure(foot.map(([lon,lat,y])=>{const p=project(lon,lat);return [p.x,p.z,y];}));
 const corners=[[-0.28217317,39.676580485],[-0.282045051,39.676577485],[-0.282049287,39.676469483],[-0.282177406,39.676472484]].map(p=>project(...p));
 const center=project(...[-0.282105405,39.676524848]);
 const east=project(...[-0.282093758,39.676524575]),south=project(...[-0.282105758,39.676515848]);
 const ax=east.x-center.x,bx=south.x-center.x,az=east.z-center.z,bz=south.z-center.z,det=ax*bz-bx*az;
 const detail={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),
  minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 function grade(x,z,y){
  if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ)return y;
  const {d,sd,toe,along,walk}=nearest(toeLine,x,z,4.5);
  if(sd<-.74||d>4.5)return y;
  const r=nearest(path,x,z,2.28).d;
  if(r<=1.50)return y;
  const end=smooth(along/1.30)*smooth((walk-along)/1.50);
  // A small overlap is hidden within the existing battered face. Leave
  // the retained side, wall crest, path and navigation sampler intact.
  const blend=end*smooth((sd+.74)/.58)*smooth((4.5-d)/2.05)*smooth((r-1.50)/.78)
   *smooth(Math.min(x-detail.minX,detail.maxX-x,z-detail.minZ,detail.maxZ-z)/.64);
  const dx=x-center.x,dz=z-center.z;
  const apron=164.724+(.1012*(bz*dx-bx*dz)+.0074*(ax*dz-az*dx))/det;
  const target=apron+Math.max(0,toe+.10-apron)*(1-smooth(Math.max(0,sd)/1.35));
  return y-blend*Math.max(0,y-target);
 }
 return {detail,meshStep:.24,normalStep:.22,grade};
}
