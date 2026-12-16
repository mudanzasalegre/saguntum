// Keep the Dos de Mayo interior finish within the mapped run between the
// rocky turn and the Ciudadela crossing. Not the surveyed extent of the work.
const NORTH_PALE_RUN=Object.freeze([
 [-.2828545,39.6765865],[-.2827018,39.6765129],[-.2826439,39.6765044],
 [-.2825553,39.6764718],[-.2824521,39.6764655]
].map(Object.freeze));
export const PALER_DOS_MAYO_TAPIA='dos-mayo-tapia-clara';
const near=(a,b)=>a&&b&&Math.hypot((a[0]-b[0])*85650,(a[1]-b[1])*111050)<.32;
export function isDosMayoPaleFinish(a,b){
 return NORTH_PALE_RUN.slice(1).some((q,i)=>{
  const p=NORTH_PALE_RUN[i];
  return near(a,p)&&near(b,q)||near(a,q)&&near(b,p);
 });
}
const mix=(a,b)=>a.map((v,i)=>v+.53*(b[i]-v));
/** Split each existing triangle at the same relative height. Preserves its
 * plane, original corner positions, footprint, crown, and wall thickness. */
export function appendDosMayoPaleFace(batch,key,v,A,B,C,D,tint){
 const ac=mix(A,C),bc=mix(B,C),ad=mix(A,D);
 v.push(...A,...B,...bc,...A,...bc,...ac,...A,...ac,...ad);
 batch.raw(key,[...ac,...bc,...C,...ac,...C,...D,...ac,...D,...ad],tint);
}

// Upper blocks read in 2014/2026 ground views and in the broken shadow of
// the southern curtain in the ICV 2025 orthophoto. Only the early part of
// that crown is represented: no extrapolation onto the lower east return.
export const DOS_MAYO_MERLONS=Object.freeze([2.4,4.35,6.24,8.21,10.10,12.04,13.93,15.96,17.92,19.64,21.51,23.43,25.40,27.26]);
const CHAIN=Object.freeze([0,15.4447,20.5025,28.9240,37.8081]);
export function dosMayoCrownChain(a,b){
  const i=NORTH_PALE_RUN.findIndex((p,i)=>near(a,p)&&near(b,NORTH_PALE_RUN[i+1]));
  return i>=0&&i<3?[CHAIN[i],CHAIN[i+1]]:null;
}
export function appendDosMayoUpperBlocks(batch,key,chain,ta,tb,pa,pb,ha,hb,nx,nz,inward,thickness){
  const [offset,end]=chain,from=offset+(end-offset)*ta,to=offset+(end-offset)*tb;
  if(to-from<1e-8)return;
  const front=[-inward*nx,0,-inward*nz],forward=[nz,0,-nx],up=[0,1,0],neg=n=>n.map(x=>-x);
  const c=thickness/2-.37,half=.30,style=[.86,.89,.83,.88],buf=[];
  function pt(s,d,v){const t=(s-from)/(to-from),q=c+d;
    return [pa.x+(pb.x-pa.x)*t+front[0]*q,ha.top+(hb.top-ha.top)*t+v,pa.z+(pb.z-pa.z)*t+front[2]*q];}
  const quad=(p,a,b,c,d,n)=>{
    const u=b.map((e,i)=>e-a[i]),v=c.map((e,i)=>e-a[i]);
    if((u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2]>=0)p.push(...a,...b,...c,...a,...c,...d);
    else p.push(...d,...c,...b,...d,...b,...a);
  };
  DOS_MAYO_MERLONS.forEach((s,i)=>{
    const width=i%3===0?.97:.89,L=s-width/2,R=s+width/2,l=Math.max(L,from),r=Math.min(R,to);
    if(r-l<1e-7)return;
    const floor=-.058,top=style[i%style.length];
    const a=pt(l,half,floor),b=pt(r,half,floor),c=pt(r,half,top),d=pt(l,half,top);
    const e=pt(l,-half,floor),f=pt(r,-half,floor),g=pt(r,-half,top),h=pt(l,-half,top);
    quad(buf,a,b,c,d,front);quad(buf,f,e,h,g,neg(front));quad(buf,d,c,g,h,up);
    if(l===L)quad(buf,e,a,d,h,neg(forward));
    if(r===R)quad(buf,b,f,g,c,forward);
  });
  if(buf.length)batch.raw(key,buf,.98);
}

// The high restored face is not the generic tapial family: two soft
// horizontal bands read at a distance, smaller lifts and lime grain close up.
// Keep the existing 5.5 × 3.1 m UV repeat; these are not measured seam levels.
export function makeDosMayoPaleFinish(T){
  const n=256,bytes=new Uint8Array(n*n*4),TAU=2*Math.PI;
  const rand=(x,y)=>{const a=Math.sin(x*114.97+y*37.31+12.65)*43927.53;return a-Math.floor(a);};
  const fract=x=>x-Math.floor(x);
  const wrapped=(x,y,px,py)=>{
    const iu=Math.floor(x*px),iv=Math.floor(y*py),u=fract(x*px),v=fract(y*py);
    const a=rand(iu%px,iv%py),b=rand((iu+1)%px,iv%py),c=rand(iu%px,(iv+1)%py),d=rand((iu+1)%px,(iv+1)%py);
    const su=u*u*(3-2*u),sv=v*v*(3-2*v);
    return (a+(b-a)*su)*(1-sv)+(c+(d-c)*su)*sv;
  };
  const gauss=(d,w)=>Math.exp(-((d/w)**2));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,m=wrapped(u,v,8,7),p=wrapped(u,v,57,51),grain=rand(x+920,y+621);
    const v1=v+.012*Math.sin(u*TAU)+.006*Math.sin(u*TAU*3+.97);
    const c=fract(v1*2+.18),d=Math.min(c,1-c);
    const lift=fract((v+.0026*Math.cos(u*TAU*3))*14+.7);
    const strength=.65+.35*wrapped(u,v,4,3);
    const joint=(gauss(d,.048)*.108-gauss(c-.076,.034)*.022)*strength;
    const band=.018*Math.sin((v1+.14)*TAU*2)+.013*Math.sin(v1*TAU);
    const fine=.039*gauss(Math.min(lift,1-lift),.052)*(.28+.72*m);
    const pore=grain>.986?.14+.08*p:0;
    const q=.882+band+(m-.5)*.084+(p-.5)*.09+(grain-.5)*.063-joint-fine-pore;
    const i=4*(y*n+x);
    for(const [j,z] of [1,.994,.981].entries())bytes[i+j]=Math.min(255,Math.max(0,Math.round(q*z*255)));
    bytes[i+3]=255;
  }
  const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
  tex.name='Dos de Mayo · cal y tongadas del paño alto';tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  tex.userData={originalProcedural:true,materialFamily:PALER_DOS_MAYO_TAPIA,repeatMetres:[5.5,3.1],observational:true,dimensionsMeasured:false};
  return tex;
}

// The existing blanket wall height follows interpolated ground, producing a
// sag and then a cliff in the crown across this single restored zigzag.
// Calibrate the silhouette only, against the continuous rim in the ICV ortho
// and 2023 CNIG 0.5 m surface cross-sections. Values are envelope estimates;
// the orthophoto and field photos locate the merlons, not these individual heights.
const SOUTH_CREST=Object.freeze([
 [-.2828586,39.6765651,165.79],
 [-.2828545,39.6765865,167.03],
 [-.2827018,39.6765129,167.15],
 [-.2826439,39.6765044,167.36],
 [-.2825553,39.6764718,167.66],
 [-.2824521,39.6764655,167.37],
 [-.28243,39.6764494,166.88],
 [-.2822717,39.676388,167.53],
 [-.2822434,39.6763732,168.43],
 [-.2822021,39.6763688,169.29],
 // Low return towards Ciudadela, distinguished from the higher, irregular
 // mass at the tower in the orthophoto and the south panoramas.
 [-.2821834,39.6763576,170.49],
 [-.2821492,39.676341,172.27],
 [-.2821052,39.6762997,172.22],
 [-.282072,39.6762629,172.19],
 [-.2820489,39.676246,172.36],
 [-.282051,39.6762268,174.35]
].map(Object.freeze));
// u is ordered as in the closing ring. Existing geometry is used at the
// external seams; do not extend the profile to the upper Ciudadela or Espolón.
// Southern salient of Dos de Mayo, west of the existing high curtain.
// Follow the 2023 CNIG MDS crest through the 2025 ICV masonry ribbon;
// no merlons, construction date or change to the path is inferred.
const WEST_SALIENT=Object.freeze([[-0.2832299,39.6766666,162.68],[-0.2829861,39.6765458,162.55],[-0.2829955,39.6765413,161.7],[-0.2829861,39.6765243,161.3],[-0.2829174,39.6765114,161.7],[-0.2828891,39.6765697,165.76],[-0.2828586,39.6765651,165.79]].map(Object.freeze));
function westSalientCrest(a,b,from,to){
 const i=WEST_SALIENT.findIndex((p,j)=>near(a,p)&&near(b,WEST_SALIENT[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 return (p,raw)=>{
  const t=Math.max(0,Math.min(1,((p.x-from.x)*dx+(p.z-from.z)*dz)/n));
  const ay=WEST_SALIENT[i][2],by=WEST_SALIENT[i+1][2];
  let y=ay+(by-ay)*t;
  if(i===4){
   // The adjoining low return is already at the documented height. This
   // turn stays low for the first half, then rises to its existing join.
   const l=Math.sqrt(n),m=t*l,p=[[0,ay],[.55,162.06],[1.7,162.24],[2.85,162.39],
    [3.47,162.87],[4.05,164.24],[5.20,164.76],[6.36,165.70],[l,by]];
   const k=Math.max(1,p.findIndex(([u])=>u>=m)),[u0,h0]=p[k-1],[u1,h1]=p[k];
   y=h0+(h1-h0)*Math.max(0,Math.min(1,(m-u0)/(u1-u0)));
  }
  const f=i===0?Math.min(1,t/.38):i===WEST_SALIENT.length-2?Math.min(1,(1-t)/.55):1, w=f*f*(3-2*f);
  return raw+w*(y-raw);
 };
}
export function dosMayoSouthCrest(a,b,from,to){
 const i=SOUTH_CREST.findIndex((p,j)=>near(a,p)&&near(b,SOUTH_CREST[j+1]));
 if(i<0)return westSalientCrest(a,b,from,to);
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const ay=SOUTH_CREST[i][2],by=SOUTH_CREST[i+1][2],last=SOUTH_CREST.length-2;
 return (p,raw)=>{
  const t=Math.max(0,Math.min(1,((p.x-from.x)*dx+(p.z-from.z)*dz)/n));
  const fade=i===0?t:i===last?Math.min(1,(1-t)/.55):1, w=fade*fade*(3-2*fade);
  return raw+w*(ay+(by-ay)*t-raw);
 };
}
