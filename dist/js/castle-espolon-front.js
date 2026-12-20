// Only the photographed round nose at the western end of Dos de Mayo.
export const ESPOLON_REGISTER = Object.freeze([[-0.2836208,39.6770984],[-0.2836376,39.6771055],[-0.2836539,39.6771085],[-0.2836829,39.6771052],[-0.2836949,39.6770922],[-0.2836964,39.6770713],[-0.28369,39.6770533],[-0.2836793,39.6770394],[-0.2836687,39.6770333],[-0.283686,39.677023]].map(Object.freeze));

// Profile readings supported by the 1 m ICV pair and the outside photograph.
// Decimetre controls are modelling estimates, not masonry survey elevations.
// Rounded front and angular return share their hinge. Trim to the neighbouring run.
const FRONT_CREST=[164.0,164.0,164.2,164.4,164.45,164.4,164.28,164.22];
// Localised splayed masonry below the round nose, not a ledge across the
// return. Interpret the external photographs within the existing wall toe.
const BASE_BUTTRESS=[0,0,.24,1,.48,.10,0,0];
const ANGLE_CREST=[164.22,164.15,164.25,164.55,165.0,163.6];
export function espolonCrestAtSeam(range,index){
 if(!range)return null;
 if(index===range[0])return FRONT_CREST[0];
 if(index===range[1])return ANGLE_CREST.at(-1);
 return null;
}

const THICKNESS=2.9,H=(x,z)=>Math.hypot(x,z);
const lerp=(a,b,t)=>a+(b-a)*t;
const near=(a,b)=>a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])<.00000045;
function quad(out,a,b,c,d,normal,colors,tints){
 const u=b.map((v,i)=>v-a[i]),v=c.map((e,i)=>e-a[i]);
 const dot=(u[1]*v[2]-u[2]*v[1])*normal[0]+(u[2]*v[0]-u[0]*v[2])*normal[1]+(u[0]*v[1]-u[1]*v[0])*normal[2];
 if(dot>=0){
  out.push(...a,...b,...c,...a,...c,...d);
  if(colors)colors.push(tints[0],tints[1],tints[2],tints[0],tints[2],tints[3]);
 }else{
  out.push(...d,...c,...b,...d,...b,...a);
  if(colors)colors.push(tints[3],tints[2],tints[1],tints[3],tints[1],tints[0]);
 }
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
 const seam=(p,n)=>({bottom:Math.min(...triple(p,n))-.35});
 const l=seam(rail[0],pre),r=seam(rail.at(-1),post);
 const chain=[0];for(const n of normals)chain.push(chain.at(-1)+n.len);
 const length=chain.at(-1);
 const section=rail.map((p,i)=>{
  const edge=i===0||i===rail.length-1, before=normals[Math.max(0,i-1)], after=normals[Math.min(i,normals.length-1)];
  const denom=Math.max(.90,1+before.x*after.x+before.z*after.z);
  const n=i===0?pre:i===rail.length-1?post:{x:(before.x+after.x)/denom,z:(before.z+after.z)/denom};
  const u=chain[i]/length,q=Math.sin(Math.PI*u);
  const bodyBottom=edge?(i===0?l:r).bottom:Math.min(...triple(p,n))-.35;
  const top=FRONT_CREST[i];
  const outside=(k,y)=>[p.x+n.x*k,y,p.z+n.z*k];
  const baseWidth=THICKNESS*.57,topWidth=THICKNESS*.5;
  const head=outside(topWidth,top),inHead=outside(-topWidth,top),inFoot=outside(-baseWidth,bodyBottom);
  const toeDistance=baseWidth+1.07*q, footY=edge?bodyBottom:Math.min(bodyBottom,field(p,n,toeDistance)-.24);
  const foot=outside(toeDistance,footY);
  const brace=BASE_BUTTRESS[i]??0;
  const shoulder=edge?outside(lerp(baseWidth,topWidth,.32),lerp(bodyBottom,top,.32))
    :outside(lerp(THICKNESS*.53,toeDistance,.34*brace),Math.min(top-1.10,bodyBottom+1.95+1.45*brace));
  return {head,inHead,inFoot,foot,shoulder,p,brace};
 });
 const torso=[],base=[],baseColors=[];
 // Keep the tonal contrast only on the existing splayed stone support.
 // Two photographs distinguish it from the dark upper wall and exposed rock.
 const lower=x=>.80+.08*x.brace,upper=x=>.80+.18*x.brace;
 for(let i=0;i<normals.length;i++){
  const a=section[i],b=section[i+1],n=normals[i],ex=[n.x,0,n.z];
  quad(torso,a.shoulder,b.shoulder,b.head,a.head,ex);
  quad(base,a.foot,b.foot,b.shoulder,a.shoulder,ex,baseColors,[lower(a),lower(b),upper(b),upper(a)]);
  quad(torso,a.inFoot,b.inFoot,b.inHead,a.inHead,[-n.x,0,-n.z]);
  quad(torso,a.head,b.head,b.inHead,a.inHead,[0,1,0]);
  qa.wallBases.push({x:(a.p.x+b.p.x)*.5,z:(a.p.z+b.p.z)*.5,bottom:Math.min(a.foot[1],b.foot[1]),top:Math.max(a.head[1],b.head[1]),component:'espolon-frente-curvo',kind:'east-masonry',thickness:THICKNESS});
 }
 // The untouched butt faces close both interfaces; do not duplicate them.
 const key=keyFor('dos-mayo','espolon-frente-curvo','unknown','east-masonry');
 batch.raw(key,torso,.96);batch.raw(key,base,baseColors);
 stats.wallLengthM+=length;stats.perimeterLengthM+=length;
 qa.espolonFront={first,last,length,stations:section.map(({head,inHead,inFoot,foot,shoulder})=>({head,inHead,inFoot,foot,shoulder})),triangles:(torso.length+base.length)/9,dimensions:'approximate',walkable:false};
 return [first,last];
}

// Photograph 98 shows a solid angled return, not separate cuboids.
// Match only the next five mapped runs, leaving horseshoe, path, and terrace alone.
export const ESPOLON_RETURN_REGISTER=Object.freeze([...ESPOLON_REGISTER.slice(7),
 [-.2837034,39.6770022],[-.2837119,39.6769856],[-.2836895,39.6769585],
 [-.2835582,39.6768416],[-.2835791,39.6768073]].map(Object.freeze));
export function buildEspolonReturn({outline,world,batch,keyFor,heightAt,qa,stats,inside,noise}){
 const at=outline.findIndex((_p,i)=>ESPOLON_RETURN_REGISTER.every((q,j)=>near(outline[i+j],q)));
 if(at<0||qa.espolonFront?.last!==at+1)return null;
 const first=at+1,last=at+6,nodes=world.slice(first,last+1);
 const side=(a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z,l=H(dx,dz),nx=-dz/l,nz=dx/l;
  const inner=inside((a.x+b.x)*.5+nx*3,(a.z+b.z)*.5+nz*3,world)?1:-1;
  return {x:-inner*nx,z:-inner*nz,len:l};
 };
 const normals=nodes.slice(1).map((b,i)=>side(nodes[i],b)),out=side(nodes.at(-1),world[last+1]);
 const field=(p,n,k)=>heightAt(p.x+n.x*k,p.z+n.z*k);
 const triple=(p,n)=>[field(p,n,-THICKNESS*.6),field(p,n,0),field(p,n,THICKNESS*.6)];
 const sectionAt=(p,n,top,flare,seam=false)=>{
  const base=Math.min(...triple(p,n))-.35,w=THICKNESS*.57,tw=THICKNESS*.5;
  const to=(k,y)=>[p.x+n.x*k,y,p.z+n.z*k];
  const toe=to(w+flare,seam?base:Math.min(base,field(p,n,w+flare)-.22));
  return {head:to(tw,top),inHead:to(-tw,top),inFoot:to(-w,base),foot:toe,
   shoulder:to(seam?lerp(w,tw,.32):w*.97,seam?lerp(base,top,.32):Math.min(top-1.10,base+1.66)),p};
 };
 const seam0={...qa.espolonFront.stations.at(-1),p:nodes[0]};
 const seam1=sectionAt(nodes.at(-1),out,ANGLE_CREST.at(-1),0,true);
 const cornerTop=[seam0.head[1],null,null,null,null,seam1.head[1]];
 const cornerSections=nodes.map((p,i)=>{
  if(i===0)return seam0;if(i===nodes.length-1)return seam1;
  const a=normals[i-1],b=normals[i],f=Math.max(1.05,1+a.x*b.x+a.z*b.z);
  const n={x:(a.x+b.x)/f,z:(a.z+b.z)/f};
  const t=cornerTop[i]=ANGLE_CREST[i];
  return sectionAt(p,n,t,[0,.36,.53,.45,.17,0][i]);
 });
 const wall=[],foot=[],corner=[],band=[],stations=[cornerSections[0]];let length=0;
 // The two low western views show a pale stone course just below the rough
 // crest on the short outward return, not across the circular nose.
 // Keep the supporting faces intact so their common edges do not crack.
 const split=(a,b,c,d,normal)=>{
  const u=b.map((v,k)=>v-a[k]),v=c.map((e,k)=>e-a[k]);
  const dot=(u[1]*v[2]-u[2]*v[1])*normal[0]+(u[2]*v[0]-u[0]*v[2])*normal[2];
  const sample=(p,crest)=>({p,h:crest-p[1]});
  const q=[sample(a,d[1]),sample(b,c[1]),sample(c,c[1]),sample(d,d[1])];
  const faces=dot>=0?[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]:[[q[3],q[2],q[1]],[q[3],q[1],q[0]]];
  function clip(poly,depth,down){
   const out=[];
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length],k=down?a.h>=depth:a.h<=depth,n=down?b.h>=depth:b.h<=depth;
    if(k)out.push(a);
    if(k!==n){
     const t=(depth-a.h)/(b.h-a.h);
     out.push({p:a.p.map((p,i)=>lerp(p,b.p[i],t)),h:depth});
    }
   }
   return out;
  }
  function emit(p,out){for(let j=1;j+1<p.length;j++)out.push(...p[0].p,...p[j].p,...p[j+1].p);}
  for(const tri of faces){
   const strip=clip(clip(tri,.22,true),.48,false);
   emit(strip.map(({p})=>({p:[p[0]+normal[0]*.018,p[1],p[2]+normal[2]*.018]})),band);
  }
 };
 for(let i=0;i<normals.length;i++){
  const n=normals[i],ext=[n.x,0,n.z],a=nodes[i],b=nodes[i+1];
  const slices=Math.max(2,Math.ceil(n.len/2.1));let prev=cornerSections[i];
  const k0=[0,.36,.53,.45,.17,0];
  for(let j=1;j<=slices;j++){
   const u=j/slices,pt={x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u)};
   const next=j===slices?cornerSections[i+1]:sectionAt(pt,n,lerp(cornerTop[i],cornerTop[i+1],u),lerp(k0[i],k0[i+1],u));
   quad(wall,prev.shoulder,next.shoulder,next.head,prev.head,ext);
   if(i<3)split(prev.shoulder,next.shoulder,next.head,prev.head,ext);
   quad((i===2&&j===slices)||(i===3&&j===1)?corner:foot,prev.foot,next.foot,next.shoulder,prev.shoulder,ext);
   quad(wall,prev.inFoot,next.inFoot,next.inHead,prev.inHead,[-n.x,0,-n.z]);
   quad(wall,prev.head,next.head,next.inHead,prev.inHead,[0,1,0]);
   stations.push(next);prev=next;
  }
  qa.wallBases.push({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,bottom:Math.min(cornerSections[i].foot[1],cornerSections[i+1].foot[1]),top:Math.max(cornerTop[i],cornerTop[i+1]),component:'espolon-retorno-angular',kind:'east-masonry',thickness:THICKNESS});
  length+=n.len;
 }
 const key=keyFor('dos-mayo','espolon-retorno-angular','unknown','east-masonry');
 batch.raw(key,wall,.92);batch.raw(key,foot,.80);batch.raw(key,corner,.87);
 batch.raw(keyFor('dos-mayo','espolon-retorno-angular-faja','unknown','worn-ashlar'),band,.88);
 stats.wallLengthM+=length;stats.perimeterLengthM+=length;
 qa.espolonReturn={first,last,length,stations:stations.map(({p,...q})=>q),triangles:(wall.length+foot.length+corner.length+band.length)/9,dimensions:'approximate',walkable:false};
 return [first,last];
}

// Low northern approach to the rounded nose, restricted to the mapped
// return between the terrace corner and the previously modelled arc.
// CNIG MDS50cm 2023 shows a low, gently rising silhouette here; the 2014
// view from the plaza distinguishes the close smooth rim from the higher
// crenellated runs farther east. No gates, paving or terrain are inferred.
const NORTH_RIM=Object.freeze([
 [-.2832726,39.6772163,157.70],
 [-.2833146,39.6771201,163.48],
 [-.2834082,39.6771297,163.91],
 [-.283565,39.6771665,164.40],
 [-.2835944,39.6771369,164.20],
 [-.2836208,39.6770984,164.13],
 [-.2836376,39.6771055,FRONT_CREST[0]]
].map(Object.freeze));
export function espolonNorthRim(a,b,from,to){
 const i=NORTH_RIM.findIndex((p,j)=>near(a,p)&&near(b,NORTH_RIM[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const lo=NORTH_RIM[i][2],hi=NORTH_RIM[i+1][2];
 return (p,raw)=>{
  const t=Math.max(0,Math.min(1,((p.x-from.x)*dx+(p.z-from.z)*dz)/n));
  if(i!==0)return lerp(lo,hi,t);
  // Start blending only where the rock bank joins the level terrace.
  const blend=Math.max(0,Math.min(1,(t-.32)/.40)),w=blend*blend*(3-2*blend);
  return lerp(raw,lerp(lo,hi,Math.min(1,t/.65)),w);
 };
}
