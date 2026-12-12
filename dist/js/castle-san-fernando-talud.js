// Low ground cover interpreted from the documented ICV 2025 orthophoto.
// The patches are not positions or measurements of individual plants.
export const TALUD_PATCHES=[{"id":"base-oeste","geo":[[-0.2811915,39.6759287],[-0.28107616,39.67589718],[-0.28095913,39.67584939],[-0.28086779,39.67580041],[-0.28094544,39.67578241],[-0.28105689,39.67579403],[-0.2811884,39.67582954]],"density":0.46},{"id":"base-centro","geo":[[-0.28089158,39.67578835],[-0.28081414,39.67580095],[-0.28072612,39.67578628],[-0.28064297,39.67576631],[-0.28059497,39.67574177],[-0.28067699,39.67573108],[-0.2807905,39.67574995]],"density":0.57},{"id":"mancha-sureste","geo":[[-0.2806093,39.67573309],[-0.28048386,39.67572115],[-0.28040283,39.67570663],[-0.28030076,39.67569343],[-0.2802246,39.67567363],[-0.28031657,39.67564696],[-0.28045048,39.67562127],[-0.28054697,39.67565776]],"density":0.79}];
export const TALUD_EXCLUSIONS=[{"geo":[[-0.2801052,39.6756886],[-0.2801869,39.6757056],[-0.28073,39.6758058],[-0.2813049,39.6759971],[-0.2817394,39.6760302],[-0.2817689,39.6760467],[-0.2818172,39.6760611],[-0.2817314,39.6760838],[-0.2814865,39.6761138],[-0.2813797,39.6761269],[-0.2813263,39.6761334],[-0.2812352,39.6761333]],"margin":2.4},{"geo":[[-0.2812969,39.675803],[-0.2811128,39.6757844],[-0.2808365,39.6757091],[-0.2804803,39.6756034],[-0.2802798,39.6756407],[-0.2802169,39.6756533],[-0.2801052,39.6756886]],"margin":1.85}];
const TAU=Math.PI*2;
const rand=n=>{const x=Math.sin(n*17.27+.194)*43228.723;return x-Math.floor(x);};
const square=(x,z)=>x*x+z*z;
function gap(p,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,h=square(dx,dz);
  const t=h?Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.z-a.z)*dz)/h)):0;
  return Math.sqrt(square(p.x-a.x-t*dx,p.z-a.z-t*dz));
}
function inPatch(p,ring,r){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j],b=ring[i];
    if(gap(p,a,b)<r)return false;
    if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)inside=!inside;
  }
  return inside;
}
function tuft(p,seed,r,h,dry,full,heightAt){
  const v=[];
  if(dry){
    for(let i=0;i<(full?7:4);i++){
      const a=i*TAU/7+rand(seed+i)*.45;
      const x=p.x+Math.cos(a)*r*.23,z=p.z+Math.sin(a)*r*.23,y=heightAt(x,z)-.028;
      const w=.018+rand(seed+6*i)*.032,dx=Math.cos(a)*w,dz=Math.sin(a)*w;
      const left=[x+dx,y,z+dz],right=[x-dx,y,z-dz];
      const tip=[x+Math.sin(a)*r*.51,y+(.62+.38*rand(seed+i*11))*h,z-Math.cos(a)*r*.51];
      v.push(...left,...right,...tip,...right,...left,...tip);
    }
    return v;
  }
  // Branches with staggered leaf clusters, not faceted solid boulders.
  const stems=full?10:6;
  for(let i=0;i<stems;i++){
    const t=i*TAU/stems+(rand(seed+19*i)-.5)*.51;
    const spread=r*(.37+.53*rand(seed+i*31)),c=Math.cos(t),s=Math.sin(t);
    const x=p.x+c*spread,z=p.z+s*spread;
    const stemH=h*(.38+.53*rand(seed+13*i)+.1*(1-spread/r));
    const a=heightAt(p.x,p.z)-.045,b=heightAt(x,z)+stemH;
    const foot=[p.x-.008*s,a,p.z+.008*c],heel=[p.x+.008*s,a,p.z-.008*c],tip=[x,b,z];
    v.push(...foot,...heel,...tip,...heel,...foot,...tip);
    for(let k=0;k<(full?4:3);k++){
      const along=.41+.55*rand(seed*3+13*i+19*k);
      const qx=p.x+(x-p.x)*along,qz=p.z+(z-p.z)*along,qy=heightAt(qx,qz)+stemH*along;
      const length=Math.min((r*.17+.035)*(.75+.46*rand(seed+i*29+k)),(r-Math.hypot(qx-p.x,qz-p.z))*.91),yaw=t+(k%2?1:-1)*(.35+rand(seed+i*3+k*11)*.75);
      const dx=Math.cos(yaw)*length,dz=Math.sin(yaw)*length,wx=-dz*.34,wz=dx*.34;
      const base=[qx,qy,qz],left=[qx+dx*.53+wx,qy+stemH*.09,qz+dz*.53+wz],right=[qx+dx*.53-wx,qy+stemH*.055,qz+dz*.53-wz],end=[qx+dx,qy+stemH*(.07+.10*rand(seed+k)),qz+dz];
      v.push(...base,...end,...left,...left,...end,...base,...base,...right,...end,...end,...right,...base);
    }
  }
  return v;
}
export function buildSanFernandoTalud({batch,project,heightAt,key,detail='full'}){
  const to=items=>items.map(p=>project(...p));
  const full=detail==='full', corridor=TALUD_EXCLUSIONS.map(p=>({...p,pts:to(p.geo)}));
  const step=full?1.85:2.85, footprints=[];
  let triangles=0;
  for(let i=0;i<TALUD_PATCHES.length;i++){
    const {id,geo,density}=TALUD_PATCHES[i],ring=to(geo);
    const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
    const loX=Math.min(...xs),loZ=Math.min(...zs),hiX=Math.max(...xs),hiZ=Math.max(...zs);
    const component='san-fernando-talud-'+id;
    let slot=0;
    for(let x=loX;x<=hiX;x+=step)for(let z=loZ;z<=hiZ;z+=step){
      const seed=i*5021+(++slot)*61;
      if(rand(seed)>density)continue;
      const p={x:x+(rand(seed+1)-.5)*step*.73,z:z+(rand(seed+2)-.5)*step*.73};
      const dry=rand(seed+3)>(.33+.18*i),radius=(dry?.20:.37)+rand(seed+5)*(dry?.24:.42);
      if(!inPatch(p,ring,radius)||corridor.some(c=>c.pts.slice(1).some((b,j)=>gap(p,c.pts[j],b)<radius+c.margin)))continue;
      if(footprints.some(q=>square(q.x-p.x,q.z-p.z)<((q.radius+radius)*.82)**2))continue;
      const height=(dry?.16:.23)+rand(seed+7)*(dry?.17:.32);
      const vertices=tuft(p,seed,radius,height,dry,full,heightAt);
      batch.raw(key(component,dry?'dry-grass':'east-scrub','modern'),vertices,.84+.20*rand(seed+11));
      footprints.push({...p,radius,height,dry,id});
      triangles+=vertices.length/9;
    }
  }
  return {count:footprints.length,triangles,footprints};
}
