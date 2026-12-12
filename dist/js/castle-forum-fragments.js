// Low traces visible inside the central protected area in ICV 2025 and
// SEGIPSA gallery photo 6. Georegistered approximate plan, visual heights.
// The finds shown here are not assigned a phase, use, structure or depth.
const comp='foro-huellas-centrales';
const records=[
 {id:'sur-oeste',line:[[755,641],[778,638]],width:.42,relief:.24},
 {id:'sur-centro',line:[[786,637],[808,636]],width:.47,relief:.28},
 {id:'sur-este',line:[[814,634],[830,631]],width:.43,relief:.23},
 {id:'retorno-suelto',line:[[769,611],[775,624],[778,632]],width:.50,relief:.32},
 {id:'oblicua-oeste',line:[[744,556],[751,568],[756,576]],width:.51,relief:.37},
 {id:'banda-noreste',line:[[789,488],[800,491],[812,491]],width:.39,relief:.23},
];
const detached=[
 [775,574,.62,.47,.23,-.33],[789,574,.55,.42,.18,.07],[797,575,.72,.44,.28,.18],
 [816,572,.61,.45,.18,.20],[819,502,.66,.42,.23,.7],
 [818,514,.52,.52,.26,.17],[820,529,.60,.48,.22,.35],
];
const limit=[[713,458],[804,436],[832,615],[733,638]];
const smooth=n=>{const s=Math.sin(n*126.813+37.12)*43758.5453;return s-Math.floor(s);};
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);

export function appendForumFragments({point,batch,keyFor,heightAt,qa,conformingPolygon}){
 const key=kind=>keyFor('armas',comp,'unknown',kind);
 // Distinguish the earth between the traces from the gravel path without
 // carving the DEM or creating a fabricated chamber below the ruins.
 conformingPolygon(limit.map(([x,y])=>point(x,y)),{regionId:'armas',component:'foro-substrato-visible',period:'unknown',kind:'forum-gravel',offset:.148,cell:1.75});
 const lower=.117,surface=.146;
 const southA=point(714,654),southB=point(842,621),rx=southB.x-southA.x,rz=southB.z-southA.z;
 const railLength=Math.hypot(rx,rz);
 let stoneCount=0,rejectedNearRail=0;
 function stone(center,w,d,h,yaw,seed,material){
  // The trace and fence are independently registered at a modest resolution.
  // Leave doubtful marks on the rim out rather than moving them or drawing
  // a reconstructed alignment into the modern path.
  const inside=-(rx*(center.z-southA.z)-rz*(center.x-southA.x))/railLength;
  if(inside<Math.hypot(w,d)/2+.13){rejectedNearRail++;return false;}

  const c=Math.cos(yaw),s=Math.sin(yaw);
  const corners=[[-.50,-.30],[-.30,-.50],[.29,-.50],[.50,-.33],[.50,.29],[.31,.50],[-.28,.50],[-.50,.31]];
  const R=corners.map(([u,v],i)=>{
   const x0=w*(u+(smooth(seed+i*6)-.5)*.09),z0=d*(v+(smooth(seed+i*11)-.5)*.09);
   return {x:center.x+x0*c+z0*s,z:center.z-x0*s+z0*c};
  });
  const ends=R.map(p=>[p.x,heightAt(p.x,p.z)+lower,p.z]);
  const crown=R.map((p,i)=>{
   const q=mix(p,center,.095+smooth(seed+i*7)*.10);
   return [q.x,heightAt(q.x,q.z)+surface+h*(.86+smooth(seed+i*13)*.25),q.z];
  });
  const out=[];
  for(let i=0;i<8;i++){const j=(i+1)%8;quad(out,ends[i],crown[i],crown[j],ends[j]);}
  for(let i=1;i<7;i++)out.push(...crown[0],...crown[i+1],...crown[i]);
  batch.raw(key(material),out,.84+smooth(seed*29)*.21);
  stoneCount++;return true;
 }
 const traces=[];
 for(let i=0;i<records.length;i++){
  const r=records[i],line=r.line.map(([x,y])=>point(x,y));
  let len=0,nStones=0;
  for(let j=1;j<line.length;j++){
   const a=line[j-1],b=line[j],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
   const count=Math.ceil(L/.57),yaw=-Math.atan2(dz,dx);
   len+=L;
   for(let k=0;k<count;k++){
    const seed=101+i*131+j*39+k*17,q=mix(a,b,(k+.5)/count);
    const drift=(smooth(seed+30)-.5)*r.width*.34;
    q.x+=-dz/L*drift;q.z+=dx/L*drift;
    const h=r.relief*(.65+smooth(seed+8)*.55),d=r.width*(.78+smooth(seed+82)*.36);
    if(stone(q,L/count*(.70+smooth(seed+52)*.25),d,h,yaw+(smooth(seed+21)-.5)*.13,seed,k%4===0?'rubble':'forum-stone'))nStones++;
   }
  }
  if(nStones)traces.push({id:r.id,tracedLengthM:len,stones:nStones,maxReliefM:r.relief*1.25});
 }
 for(const [i,[x,y,w,d,h,yaw]] of detached.entries()){
  stone(point(x,y),w,d,h,yaw,533+i*379,i%3===0?'worn-ashlar':'rubble');
 }
 qa.features.push({id:comp,sourceIds:['icv-valencia-rgb-2025','segipsa-sagunt-2025'],traces,detached:detached.length,stoneCount,rejectedNearRail,assignedStructures:false,chronology:'not-assigned',excavatedDepth:false});
}
