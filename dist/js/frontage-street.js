import {axes} from './frontage-axes.js';

// The association is made independently for each exposed bay. On a
// corner, the jamb next to the transverse street keeps its own address.
// World coordinates are UTM in the simulator, local in the Atlas.
let cells;
const key=(x,z)=>Math.floor(x/48)*2048+Math.floor(z/48);
function index(){
  cells=new Map();
  for(const [id,lines] of Object.entries(axes))for(const line of lines){
    for(let i=2;i<line.length;i+=2){
      const x=line[i-2]/10,z=line[i-1]/10,u=line[i]/10,v=line[i+1]/10;
      const dx=u-x,dz=v-z,l=Math.hypot(dx,dz);
      if(l<=.01)continue;
      const limit=id==='major'?7:id==='sants'||id==='roda'||id==='pais'||id==='mediterrani'||id==='camp'||id==='nou'?23:15;
      const segment={x,z,dx:dx/l,dz:dz/l,l,id,limit};
      for(let a=Math.floor((Math.min(x,u)-limit)/48);a<=Math.floor((Math.max(x,u)+limit)/48);a++)
        for(let b=Math.floor((Math.min(z,v)-limit)/48);b<=Math.floor((Math.max(z,v)+limit)/48);b++){
          const cell=a*2048+b;
          if(!cells.has(cell))cells.set(cell,[]);
          cells.get(cell).push(segment);
        }
    }
  }
}

export function streetAt(x,z,nx,nz){
  if(!cells)index();
  const candidates=cells.get(key(x,z));
  if(!candidates)return '';
  let best=Infinity,chosen='';
  for(const s of candidates){
    // Ignore frontages that face along the axis or away from it.
    if(Math.abs(nx*s.dx+nz*s.dz)>.69)continue;
    const k=Math.max(0,Math.min(s.l,(x-s.x)*s.dx+(z-s.z)*s.dz));
    const a=s.x+k*s.dx-x,b=s.z+k*s.dz-z;
    const d2=a*a+b*b,front=a*nx+b*nz;
    if(d2>=best||d2>s.limit*s.limit||front<.35||front*front<d2*.44)continue;
    best=d2;chosen=s.id;
  }
  return chosen;
}

// Apartments on either side of the main commercial routes often share the
// ground storey with shops. Estimate the setting once per footprint, not per
// camera or floor, so both versions of the building use the same opening.
export function withShops(x,z){
  if(!cells)index();
  const candidates=cells.get(key(x,z));
  if(!candidates)return false;
  for(const s of candidates){
    if(s.id!=='cami'&&s.id!=='horts'&&s.id!=='pais'&&s.id!=='moreries')continue;
    const k=Math.max(0,Math.min(s.l,(x-s.x)*s.dx+(z-s.z)*s.dz));
    const a=s.x+k*s.dx-x,b=s.z+k*s.dz-z;
    if(a*a+b*b<=s.limit*s.limit)return true;
  }
  return false;
}

export function locateStreet(x,z,project){
  if(!project)return streetAt;
  // Within 50 m the first derivatives keep sub-centimetre registration.
  const a=project(x,z),b=project(x+1,z),c=project(x,z+1);
  const ax=b.x-a.x,bx=c.x-a.x,az=b.z-a.z,bz=c.z-a.z;
  return (u,v,n,m)=>streetAt(a.x+ax*(u-x)+bx*(v-z),a.z+az*(u-x)+bz*(v-z),n*ax+m*bx,n*az+m*bz);
}
