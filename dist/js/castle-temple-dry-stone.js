// Aranegui, fig. 6 and MARQ fig. 6 show a dry-set edge and a broken,
// angular crown. These units are procedural and stay inside their existing
// foundation course; they do not represent individually recorded stones.
const rand=seed=>{const n=Math.sin(seed*64.683+.723)*31157.7481;return n-Math.floor(n);};

export function buildTempleDryStoneCrown(emit,x,bottom,z,width,height,depth,yaw,seed) {
 if(Math.min(width,height,depth)<=0)return 0;
 const left=-width/2,right=width/2,back=-depth/2,front=depth/2,c=Math.cos(yaw),s=Math.sin(yaw);
 const seam=Math.min(.019,width*.045,depth*.04);
 const a=width*(.38+.23*rand(seed+4)) + left;
 // The joint is oblique, not a tile grid. A fraction at either end keeps
 // the corners and all the stones safely inside the parent footprint.
 const slant=(rand(seed+9)-.5)*Math.min(.20,width*.23);
 const f=a+slant,g=a-slant;
 const split=width>.52;
 const outlines=split?[
  [[left,back],[f-seam,back],[g-seam,front],[left,front]],
  [[f+seam,back],[right,back],[right,front],[g+seam,front]]
 ]:[[[left,back],[right,back],[right,front],[left,front]]];
 for(let k=0;k<outlines.length;k++){
  const q=outlines[k],v=[];
  // Unequal short chamfers make the dry, nearly squared stones read as a
  // rough exposed crown. The height never exceeds its pre-existing course.
  for(let i=0;i<4;i++){
   const prev=q[(i+3)%4],cur=q[i],next=q[(i+1)%4];
   for(const [n,p] of [prev,next].entries()){
    const f=.07+rand(seed+13*k+i*7+n*23)*.16;
    v.push([cur[0]+(p[0]-cur[0])*f,cur[1]+(p[1]-cur[1])*f]);
   }
  }
  const pos=[],center=v.reduce((r,p)=>[r[0]+p[0]/v.length,r[1]+p[1]/v.length],[0,0]);
  const world=(u,v,h)=>[x+u*c+v*s,bottom+h,z-u*s+v*c];
  const base=v.map(([u,v])=>world(u,v,0));
  const top=v.map(([u,v],i)=>{
   const wear=Math.min(.075,height*.33)*(.18+.82*rand(seed+40*k+i*19));
   return world(u*.945+center[0]*.055,v*.945+center[1]*.055,height-wear);
  });
  const crown=world(...center,height-Math.min(.021,height*.1)*rand(seed+42+k));
  for(let i=0;i<v.length;i++){
   const j=(i+1)%v.length;
   pos.push(...base[j],...base[i],...top[i],...base[j],...top[i],...top[j]);
   pos.push(...crown,...top[j],...top[i]);
  }
  // Diffuse-only surface, without another masonry grid painted over the
  // actual joints. Palette variation is restrained and not photogrammetry.
  emit(pos,.86+.13*rand(seed+213*k+31));
 }
 return outlines.length;
}
