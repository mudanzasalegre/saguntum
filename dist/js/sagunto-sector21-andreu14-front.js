// Exact street face of Andreu 14. The Atlas recovers only the forward body;
// the unresolved L-shaped rear arm is deliberately not restored.
const id='cat-3459230YJ3935G_part1-0';
const face=Object.freeze({key:'andreu14',lo:4.10,hi:4.23});
export function andreu14Front(buildingId,edge,viewer){
 return buildingId===id&&((viewer==='atlas-street-body'&&edge===1)||(viewer==='territory'&&edge===0))?face:null;
}
export function emitAndreu14Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(front!==face||!(L>front.lo&&L<front.hi))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx>.944&&nz>.230&&nz<.316))return 0;
 const [s,t]=a.z>b.z?[a,b]:[b,a],lo=.002,hi=.998,n=12;
 const xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const gy=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u));
 const us=Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n),g=us.map(gy),e=us.map(top);
 if(g.concat(e).some(v=>!Number.isFinite(v)))return 0;
 const base=g[n/2],upper=Math.min(...e)-base;
 if(upper<6.40||Math.max(...g)-Math.min(...g)>1.65)return 0;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.022),z+nz*d];};
 let count=0;
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);count++;};
 const box=(u,v,b,t,col,d=.029)=>{if(t>b&&v>u)poly([[u,b,d],[v,b,d],[v,t,d],[u,t,d]],col);};
 const pier=(l,r,b,t,col,d)=>poly([[l,gy(l)-base+b,d],[r,gy(r)-base+b,d],[r,gy(r)-base+t,d],[l,gy(l)-base+t,d]],col);
 const colors=['#cdb689','#c9b188','#ceb88e','#cbb58a'];
 for(let i=0;i<n;i++)pier(us[i],us[i+1],-.105,upper+3,colors[(i*7+(i>>1))%4],.021);
 const reveal=(l,r,b,t,inside)=>{
  box(l-.016,r+.016,b-.035,t+.042,'#b4a07d',.039);
  box(l,r,b,t,'#675c4d',.051);
  box(l+.024,r-.024,b+.036,t-.054,inside,.061);
 };
 const bars=(l,r,b,t,col,d,number)=>{
  for(let i=0;i<number;i++){const u=l+(r-l)*(i+.5)/number;box(u-.0024,u+.0024,b,t,col,d);}
 };
 const shutter=(l,r,b,t)=>{
  reveal(l,r,b,t,'#82715c');
  for(let i=1;i<17;i++){const y=b+.04+(t-b-.10)*i/17;box(l+.027,r-.027,y,y+.013,'#72624e',.066);}
 };
 const balcony=(l,r,y,d,stone)=>{
  poly([[l,y,.04],[r,y,.04],[r,y,d],[l,y,d]],stone);
  box(l,r,y-.094,y,stone,d);
  for(const u of [l,r])poly([[u,y-.094,.04],[u,y-.094,d],[u,y,d],[u,y,.04]],stone);
  for(const h of [y+.12,y+.81]){
   box(l,r,h,h+.038,'#504c43',d+.004);
   for(const u of [l,r])poly([[u,h,.042],[u,h,d],[u,h+.029,d],[u,h+.029,.042]],'#565149');
  }
  bars(l+.008,r-.008,y+.045,y+.833,'#504b43',d+.009,13);
 };
  // The documented ashlar portal stays closed, not an opening into the model.
  // The slender adjoining window is distinct from the arch and from n. 12.
  const floor=gy(.345)-base;
  const stone=['#afa594','#b1a798','#a89e91','#b5aa99','#ada393','#b8ae9c'];
  for(let row=0;row<8;row++){
   const low=floor-.16+.382*row,high=low+.355;
   const right=row<5?.970:row===5?.926:row===6?.54:.49;
   const left=.024+(row%3)*.008;
   const xs=[left];for(let j=1;j<5;j++)xs.push(left+(right-left)*(j+.19*(row%2))/5);xs.push(right);
   box(left,right,low-.012,high+.022,'#9b9182',.036);
   for(let j=1;j<xs.length;j++)box(xs[j-1]+.002,xs[j]-.002,low,high,stone[(j*3+row)%6],.042);
  }
  const center=.338,r=.183,o=.250,spring=floor+1.79,innerY=.72,outerY=.92;
  const ar=(rr,h,k,steps)=>{const th=Math.PI*k/steps;return [center-rr*Math.cos(th),spring+h*Math.sin(th)];};
  for(let k=0;k<11;k++){
   const [u0,y0]=ar(r,innerY,k,11),[u1,y1]=ar(r,innerY,k+1,11);
   const [ou0,oy0]=ar(o,outerY,k+.025,11),[ou1,oy1]=ar(o,outerY,k+.975,11);
   poly([[u0,y0,.075],[u1,y1,.075],[ou1,oy1,.071],[ou0,oy0,.071]],stone[(k+3)%6]);
   poly([[u0,spring,.079],[u1,spring,.079],[u1,y1,.079],[u0,y0,.079]],k%3?'#96734c':'#93704a');
  }
  box(center-r,center+r,floor+.015,spring+.006,'#96734c',.079);
  for(let i=1;i<13;i++){
   const u=center-r+2*r*i/13,h=spring+innerY*Math.sqrt(1-((u-center)/r)**2);
   box(u-.0022,u+.0022,floor+.035,h-.015,'#755838',.084);
  }
  box(center-r-.008,center+r+.008,floor+.02,floor+.065,'#a59680',.096);
  const step2=gy(.805)-base;
  reveal(.699,.889,step2+.16,2.38,'#8a7456');
  bars(.70,.886,step2+.17,2.35,'#535048',.088,8);
  box(.70,.888,1.10,1.133,'#545046',.090);
  const y=2.94;
  shutter(.275,.565,y+.027,5.04);
  balcony(.206,.621,y,.352,'#a99c87');
 return count;
}

// Original checked 7-vertex cadastral outline plus closing point. The
// supported part stops at the north elbow instead of extrapolating the
// east slope into the shaded arm (cut E733330.328747 m, EPSG:25830).
const source=[
 [-.2793863,39.6794669],[-.2794349,39.6794753],[-.2794276,39.6794945],
 [-.2793791,39.6794861],[-.2793734,39.6795],[-.2792934,39.6794776],
 [-.2793079,39.6794419],[-.2793863,39.6794669]
];
// Fraction along the original south edge (corner 6 → corner 0).
// Interpolate after projection so the cut cannot cross the party wall.
const cutFraction=.8538669513163311;
// 2015 ICV 12 interior returns: local orthometric plane at each corner.
// It is used in the visible forward body only, not as a current survey.
const elevations=[64.621,62.520,62.656,64.430];
export function andreu14StreetGeometry(record,project){
 if(record?.id!==id||record.holes?.length||record.coordinates?.length!==source.length||
  !source.every(([lon,lat],i)=>record.coordinates[i][0]===lon&&record.coordinates[i][1]===lat))return null;
 const p=source.slice(4,7).map(ll=>project(...ll));
 const west=project(...source[0]),end=p[2];
 p.push({x:end.x+(west.x-end.x)*cutFraction,z:end.z+(west.z-end.z)*cutFraction});
 if(p.some(v=>!Number.isFinite(v.x)||!Number.isFinite(v.z)))return null;
 const [a,b,c]=p,x1=b.x-a.x,z1=b.z-a.z,x2=c.x-a.x,z2=c.z-a.z,det=x1*z2-x2*z1;
 if(Math.abs(det)<20||Math.abs(det)>37)return null;
 const dx=((elevations[1]-elevations[0])*z2-(elevations[2]-elevations[0])*z1)/det;
 const dz=(x1*(elevations[2]-elevations[0])-x2*(elevations[1]-elevations[0]))/det;
 return {p,roofAt:(x,z)=>elevations[0]+dx*(x-a.x)+dz*(z-a.z)};
}
