// The finished gravel in the SEGIPSA gallery has visible mixed stones.
// Original procedural material. Keeping the former 3.6 m UV repeat makes
// this a finish only; no surveyed grain size or aggregate provenance.
export const FORUM_ROUTE_GRAVEL='forum-route-gravel-2025';
export const forumRouteGravelApplies=(component,kind)=>(component==='foro-recorrido-2025'||component==='refectorio-acopio-suelo')&&kind==='forum-gravel';
export const FORUM_ROUTE_GRAVEL_TINT='#efece5';
const palette=[[92,94,92],[113,111,101],[135,133,126],[146,138,121],[158,151,134],[166,164,151],[186,181,163],[132,115,105]];
const hash=n=>{n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;};
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
export function makeForumRouteGravel(THREE){
 const size=512,N=78,cell=N/size,data=new Uint8Array(size*size*4);
 const wrap=i=>(i+N)%N,sites=Array.from({length:N*N},(_,i)=>{
  const seed=i*67+483,colour=Math.min(palette.length-1,Math.floor(hash(seed+7)*palette.length));
  return {x:.15+hash(seed+1)*.70,y:.15+hash(seed+2)*.70,
   scaleX:.73+hash(seed+3)*.52,scaleY:.76+hash(seed+4)*.50,p:palette[colour],
   shade:(hash(seed+5)-.5)*22,outline:.073+hash(seed+8)*.075};
 });
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)*cell,v=(y+.5)*cell,ix=Math.floor(u),iy=Math.floor(v);
  let nearest=Infinity,next=Infinity,rock,dx0=0,dy0=0;
  for(let j=iy-1;j<=iy+1;j++)for(let i=ix-1;i<=ix+1;i++){
   const k=sites[wrap(j)*N+wrap(i)];
   const dx=(u-i-k.x)*k.scaleX,dy=(v-j-k.y)*k.scaleY;
   const d=dx*dx+dy*dy;
   if(d<nearest){next=nearest;nearest=d;rock=k;dx0=dx;dy0=dy;}
   else if(d<next)next=d;
  }
  const i=y*size+x,pix=i*4,grain=(hash(i*29+1)-.5)*13;
  const edge=next-nearest,stone=clamp((edge-rock.outline*.42)/(rock.outline*.90)),lip=clamp((edge-rock.outline)/.16);
  const gradual=Math.max(-28,Math.min(34,(-.84*dx0-.57*dy0)*55))*(.45+.55*lip);
  const value=grain+rock.shade+gradual;
  const soil=69+grain+hash(i+6829)*12;
  data[pix]=lerp(soil+3,rock.p[0]+value,stone);
  data[pix+1]=lerp(soil+1,rock.p[1]+value,stone);
  data[pix+2]=lerp(soil-4,rock.p[2]+value,stone);
  data[pix+3]=255;
 }
 const t=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 t.name='Foro · árido del itinerario contemporáneo';
 t.userData={originalProcedural:true,materialFamily:FORUM_ROUTE_GRAVEL,repeatMetres:[3.6,3.6],surveyed:false};
 return t;
}
