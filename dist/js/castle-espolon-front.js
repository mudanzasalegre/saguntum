// Only the photographed round nose at the western end of Dos de Mayo.
export const ESPOLON_REGISTER = Object.freeze([[-0.2836208,39.6770984],[-0.2836376,39.6771055],[-0.2836539,39.6771085],[-0.2836829,39.6771052],[-0.2836949,39.6770922],[-0.2836964,39.6770713],[-0.28369,39.6770533],[-0.2836793,39.6770394],[-0.2836687,39.6770333],[-0.283686,39.677023]].map(Object.freeze));
const THICKNESS=2.9,H=(x,z)=>Math.hypot(x,z);
const lerp=(a,b,t)=>a+(b-a)*t;
const near=(a,b)=>a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])<.00000045;
function quad(out,a,b,c,d,normal){
 const u=b.map((v,i)=>v-a[i]),v=c.map((e,i)=>e-a[i]);
 const dot=(u[1]*v[2]-u[2]*v[1])*normal[0]+(u[2]*v[0]-u[0]*v[2])*normal[1]+(u[0]*v[1]-u[1]*v[0])*normal[2];
 if(dot>=0)out.push(...a,...b,...c,...a,...c,...d);
 else out.push(...d,...c,...b,...d,...b,...a);
}
export function buildEspolonFront({outline,world,batch,keyFor,heightAt,qa,stats,inside,noise}){
 const at=outline.findIndex((_p,i)=>ESPOLON_REGISTER.every((q,j)=>near(outline[i+j],q)));
 if(at<0)return null;
 const first=at+1,last=at+8,rail=world.slice(first,last+1);
 const side=(a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z,l=H(dx,dz),nx=-dz/l,nz=dx/l;
  const inner=inside((a.x+b.x)*.5+nx*3,(a.z+b.z)*.5+nz*3,world)?1:-1;
  return {x:-inner*nx,z:-inner*nz,len:l};
 };
 const normals=rail.slice(1).map((b,i)=>side(rail[i],b));
 const pre=side(world[first-1],rail[0]),post=side(rail.at(-1),world[last+1]);
 const field=(p,n,k)=>heightAt(p.x+n.x*k,p.z+n.z*k);
 const triple=(p,n)=>[field(p,n,-THICKNESS*.6),field(p,n,0),field(p,n,THICKNESS*.6)];
 const seam=(p,n,i,step)=>{
  const h=triple(p,n),north=n.z<-.34,height=north?4.25:4.85;
  const weather=north?Math.min(.32,height*.08):Math.min(1.12,height*.32);
  return {bottom:Math.min(...h)-.35,top:Math.max(...h)+height+(noise(400+i*13+step)-.5)*weather};
 };
 const l=seam(rail[0],pre,first-1,Math.ceil(pre.len/1.8)),r=seam(rail.at(-1),post,last,0);
 const chain=[0];for(const n of normals)chain.push(chain.at(-1)+n.len);
 const length=chain.at(-1);
 const section=rail.map((p,i)=>{
  const edge=i===0||i===rail.length-1, before=normals[Math.max(0,i-1)], after=normals[Math.min(i,normals.length-1)];
  const denom=Math.max(.90,1+before.x*after.x+before.z*after.z);
  const n=i===0?pre:i===rail.length-1?post:{x:(before.x+after.x)/denom,z:(before.z+after.z)/denom};
  const u=chain[i]/length,q=Math.sin(Math.PI*u);
  const bodyBottom=edge?(i===0?l:r).bottom:Math.min(...triple(p,n))-.35;
  const top=edge?(i===0?l:r).top:lerp(l.top,r.top,u)+.13*Math.sin(u*3.1)*q;
  const outside=(k,y)=>[p.x+n.x*k,y,p.z+n.z*k];
  const baseWidth=THICKNESS*.57,topWidth=THICKNESS*.5;
  const head=outside(topWidth,top),inHead=outside(-topWidth,top),inFoot=outside(-baseWidth,bodyBottom);
  const toeDistance=baseWidth+1.07*q, footY=edge?bodyBottom:Math.min(bodyBottom,field(p,n,toeDistance)-.24);
  const foot=outside(toeDistance,footY);
  const shoulder=edge?outside(lerp(baseWidth,topWidth,.32),lerp(bodyBottom,top,.32)):outside(THICKNESS*.53,Math.min(top-1.10,bodyBottom+1.95));
  return {head,inHead,inFoot,foot,shoulder,p};
 });
 const torso=[],base=[];
 for(let i=0;i<normals.length;i++){
  const a=section[i],b=section[i+1],n=normals[i],ex=[n.x,0,n.z];
  quad(torso,a.shoulder,b.shoulder,b.head,a.head,ex);
  quad(base,a.foot,b.foot,b.shoulder,a.shoulder,ex);
  quad(torso,a.inFoot,b.inFoot,b.inHead,a.inHead,[-n.x,0,-n.z]);
  quad(torso,a.head,b.head,b.inHead,a.inHead,[0,1,0]);
  qa.wallBases.push({x:(a.p.x+b.p.x)*.5,z:(a.p.z+b.p.z)*.5,bottom:Math.min(a.foot[1],b.foot[1]),top:Math.max(a.head[1],b.head[1]),component:'espolon-frente-curvo',kind:'east-masonry',thickness:THICKNESS});
 }
 // The untouched butt faces close both interfaces; do not duplicate them.
 const key=keyFor('dos-mayo','espolon-frente-curvo','unknown','east-masonry');
 batch.raw(key,torso,.96);batch.raw(key,base,.80);
 stats.wallLengthM+=length;stats.perimeterLengthM+=length;
 qa.espolonFront={first,last,length,stations:section.map(({head,inHead,inFoot,foot,shoulder})=>({head,inHead,inFoot,foot,shoulder})),triangles:(torso.length+base.length)/9,dimensions:'approximate',walkable:false};
 return [first,last];
}
