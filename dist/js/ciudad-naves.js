import {roofEquipment} from './ciudad-azoteas.js';
// Transverse profiles measured on the 2023 PNOA cloud. One function is used
// for the roof surface, wall head and every intersection with a fold or step.
// No new XY extent or independent footprint is created.
const eps=1e-8;
const interpolate=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const valid=a=>Array.isArray(a)&&a.every(Number.isSafeInteger);
function area(p){
  let sum=0;
  for(let i=1;i+1<p.length;i++){
    const u=p[i],v=p[i+1];
    sum+=(u[0]-p[0][0])*(v[1]-p[0][1])-(u[1]-p[0][1])*(v[0]-p[0][0]);
  }
  return sum*.5;
}
function splitPolygon(points,level){
  const left=[],right=[];
  let a=points.at(-1),d=level(a);
  for(const b of points){
    const e=level(b);
    if((d< -eps&&e>eps)||(d>eps&&e< -eps)){
      const p=interpolate(a,b,d/(d-e));left.push(p);right.push(p);
    }
    if(e<eps)left.push(b);
    if(e> -eps)right.push(b);
    d=e;a=b;
  }
  return [left,right].map(p=>p.length>2&&Math.abs(area(p))>1e-9?p:null);
}
function breaks(planes,a,b){
  const events=[];
  for(const plane of planes){
    const x=plane(a),y=plane(b);
    if((x< -eps&&y>eps)||(x>eps&&y< -eps)){
      const t=x/(x-y);
      if(t>1e-8&&t<1-1e-8)events.push(t);
    }
  }
  events.sort((a,b)=>a-b);
  return events.filter((v,j)=>!j||v-events[j-1]>1e-7);
}

// A small warehouse annex can be several metres below the principal deck.
// Adjacent pieces may only share a step over a *common* edge. Signed edges on
// the outside boundary and in a patio must not receive a second raised wall.
function seamBook(planes){
  return planes.map(({level,n,at})=>({level,n,at,outer:[],inner:[]}));
}
function registerSeams(seams,polygon,profile){
  for(const seam of seams){
    const {level,n}=seam;
    const run=p=>n[0]*p[1]-n[1]*p[0];
    const side=profile===seam.at?seam.outer:seam.inner;
    let a=polygon.at(-1);
    for(const b of polygon){
      if(Math.abs(level(a))<.000001&&Math.abs(level(b))<.000001){
        const s=run(a),t=run(b);
        if(Math.abs(t-s)>eps)side.push(s<t?[s,t,a,b,profile]:[t,s,b,a,profile]);
      }
      a=b;
    }
  }
}
function drawSeams(seams,face,lid){
  if(!seams.length)return;
  const shade=lid.clone().multiplyScalar(.77);
  for(const {outer,inner} of seams)for(const [s,t,a,b,front] of outer){
    for(const [u,v,,,back] of inner){
      const lo=Math.max(s,u),hi=Math.min(t,v);
      if(hi-lo<.00001)continue;
      const p=interpolate(a,b,(lo-s)/(t-s)),q=interpolate(a,b,(hi-s)/(t-s));
      const first=front(p),last=front(q),upper=back(p),end=back(q);
      if(Math.max(Math.abs(first-upper),Math.abs(last-end))<.01)continue;
      face([p,q,q,p],[first,last,end,upper],0,shade,-1);
    }
  }
}

export function warehouseRoof(row,rings,x,z,groundHigh,stockTop,classic,asUtm,equipment,heightAt,alias){
  if(!Array.isArray(row)||row.length!==9||!valid(row.slice(0,7)))return null;
  const [u0,v0,w,d,old,angle,gradient,knots,wings]=row;
  const outer=rings?.[0];
  if(!outer||outer.length<3||!Number.isFinite(groundHigh+stockTop+x+z)||!valid(knots)||
     knots.length<4||knots.length>64||knots.length%2||Math.abs(old*.01-stockTop)>(classic?4.2:3.4)||
     Math.abs(gradient)>4800||!Array.isArray(wings)||wings.length>2)return null;
  for(let j=2;j<knots.length;j+=2){
    if(knots[j]-knots[j-2]<96||Math.abs(knots[j+1]-knots[j-1])>.68*(knots[j]-knots[j-2]))return null;
  }
  if(!wings.every(q=>valid(q)&&q.length===5&&Math.hypot(q[3],q[4])<=2100))return null;
  const origin=classic?asUtm(x,z):{x,z};
  const du=origin.x-u0*.01,dv=origin.z-v0*.01;
  const simplified=!classic&&outer[0]?.isVector2&&valid(alias)&&alias.length===4&&
    Math.abs(x-alias[0]*.01)<.006&&Math.abs(z-alias[1]*.01)<.006;
  if(!Number.isFinite(du+dv)||Math.hypot(du,dv)>(classic||simplified?5:.92))return null;
  const east=classic?asUtm(x+1,z):{x:x+1,z},south=classic?asUtm(x,z+1):{x,z:z+1};
  const a=east.x-origin.x,b=south.x-origin.x,c=east.z-origin.z,e=south.z-origin.z;
  if(!Number.isFinite(a+b+c+e)||Math.abs(a*e-b*c-1)>.05)return null;
  const u=p=>du+a*(p[0]-x)+b*(p[1]-z);
  const v=p=>dv+c*(p[0]-x)+e*(p[1]-z);
  const cs=Math.cos(angle*.00001),sn=Math.sin(angle*.00001);
  const run=p=>u(p)*cs+v(p)*sn,cross=p=>v(p)*cs-u(p)*sn;
  const folded=p=>{
    const distance=100*run(p);
    let j=2;
    while(j<knots.length-2&&knots[j]<distance)j+=2;
    const t=(distance-knots[j-2])/(knots[j]-knots[j-2]);
    return (knots[j-1]+t*(knots[j+1]-knots[j-1]))*.01+gradient*.00001*cross(p);
  };
  const phases=[];
  for(let j=2;j<knots.length-2;j+=2){
    const x=knots[j]*.01;
    phases.push(p=>run(p)-x);
  }
  const decks=wings.map(([theta,pos,y,gx,gz])=>{
    const nx=Math.cos(theta*.00001),nz=Math.sin(theta*.00001);
    return {level:p=>nx*u(p)+nz*v(p)-pos*.01,n:[nx*a+nz*c,nx*b+nz*e],
      at:p=>y*.01+.0001*(gx*u(p)+gz*v(p))};
  });
  const planes=[...phases,...decks.map(item=>item.level)];
  const cuts=(p,q)=>breaks(planes,p,q);
  const wallAt=p=>decks.find(d=>d.level(p)>eps)?.at||folded;
  const at=p=>wallAt(p)(p);
  const xs=outer.map(p=>[p.x??p[0],p.z??p.y??p[1]]);
  // The axis-aligned centre may move several metres for an asymmetric long
  // shed when switching projections. Validate the transformed extents too.
  const registered=(project,span,shift=0)=>{
    const values=xs.map(project),lo=Math.min(...values),hi=Math.max(...values);
    return Math.abs(hi-lo-span*.1)<=(simplified?.01:.85)&&Math.abs((hi+lo)*.5-shift)<(simplified?.01:.48);
  };
  if(simplified){
    if(!registered(u,alias[2],du)||!registered(v,alias[3],dv))return null;
  }else if(!registered(u,w)||!registered(v,d))return null;
  let peak=-Infinity,eave=Infinity;
  for(let k=0;k<xs.length;k++){
    const p=xs[k],q=xs[(k+1)%xs.length],rs=[0,...cuts(p,q),1];
    for(let i=1;i<rs.length;i++){
      const lo=rs[i-1],hi=rs[i],f=wallAt(interpolate(p,q,(lo+hi)*.5));
      const left=f(interpolate(p,q,lo)),right=f(interpolate(p,q,hi));
      peak=Math.max(peak,left,right);eave=Math.min(eave,left,right);
    }
  }
  // Stronger discrepancy checks during fitting apply to all parts that were
  // previously given the four-metre default for a single cadastral level.
  if(!Number.isFinite(peak+eave)||peak-groundHigh>45||eave<=groundHigh||Math.abs(peak-stockTop)>25)return null;
  if(eave<=groundHigh+.92){
    // On a very long sloping parcel the high terrain and the lower annex
    // can be separated by hundreds of metres. Check their actual clearance.
    if(!classic||typeof heightAt!=='function')return null;
    for(let i=0;i<xs.length;i++){
      const p=xs[i],q=xs[(i+1)%xs.length],rs=[0,...cuts(p,q),1];
      for(let j=1;j<rs.length;j++){
        const lo=rs[j-1],hi=rs[j],roof=wallAt(interpolate(p,q,(lo+hi)*.5));
        const count=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*(hi-lo)/.45)||1;
        for(let l=0;l<=count;l++){
          const xy=interpolate(p,q,lo+(hi-lo)*l/count);
          if(!(roof(xy)-heightAt(...xy)>.92))return null;
        }
      }
    }
  }
  const profile=[cs*a+sn*c,cs*b+sn*e,null,0];
  profile.warehouse=(triangles,all,face,lid)=>{
    const seams=seamBook(decks);
    const emit=(points,level)=>{
      if(!points)return;
      if(seams.length)registerSeams(seams,points,level);
      face(points,points.map(level),6,lid,-2);
    };
    for(const tri of triangles){
      let poly=tri.map(i=>all[i]);
      for(const wing of decks){
        const [back,front]=splitPolygon(poly,wing.level);
        emit(front,wing.at);poly=back;
        if(!poly)break;
      }
      if(!poly)continue;
      for(const plane of phases){
        const [left,right]=splitPolygon(poly,plane);
        emit(left,folded);poly=right;
        if(!poly)break;
      }
      emit(poly,folded);
    }
    drawSeams(seams,face,lid);
    return {at,wallAt,cuts,rim:false,crest:null,surface:6,deck:eave};
  };
  let fittings;
  if(equipment){
    const scale=1/(a*e-b*c);
    const point=(s,t)=>{
      const X=cs*s-sn*t-du,Z=sn*s+cs*t-dv;
      return [x+scale*(X*e-Z*b),z+scale*(Z*a-X*c)];
    };
    fittings=roofEquipment(equipment,point,at,knots);
  }
  return {peak,eave,profile,flat:false,warehouse:true,fittings};
}
