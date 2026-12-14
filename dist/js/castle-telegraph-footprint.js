// Plan orientation read from the ICV 2025 true ortho, confirmed in the
// 2020 flight. This is a grid rotation, not a new survey of the tower.
export const TELEGRAPH_PLAN_TURN = 18 * Math.PI / 180;
export function telegraphFootprintFrame(batch,center,sample){
 const c=Math.cos(TELEGRAPH_PLAN_TURN),s=Math.sin(TELEGRAPH_PLAN_TURN);
 const origin=new Map([...batch.parts].filter(([key])=>key.split('|')[1]==='telegrafo').map(([key,v])=>[key,v.p.length]));
 const point=(x,z)=>{const dx=x-center.x,dz=z-center.z;return [center.x+c*dx-s*dz,center.z+s*dx+c*dz];};
 function apply(){
  for(const [key,v] of batch.parts){
   if(key.split('|')[1]!=='telegrafo')continue;
   for(let i=origin.get(key)??0;i<v.p.length;i+=3){
    const [x,z]=point(v.p[i],v.p[i+2]),nx=v.n[i],nz=v.n[i+2];
    v.p[i]=x;v.p[i+2]=z;
    v.n[i]=c*nx-s*nz;v.n[i+2]=s*nx+c*nz;
   }
  }
 }
 return {ground:(x,z)=>sample(...point(x,z)),apply};
}
