// The plinth below the Torre de la Moneda uses bedded blocks, unlike the
// small rubble pattern used for much of the exterior. This material is
// procedural and does not locate individual stones or identify quarries.
export const MONEDA_PLINTH=Object.freeze({
 key:'moneda-plinth',repeat:Object.freeze([4.75,2.52]),colour:'#c4bcb0',bump:.023
});
const rand=s=>{const f=Math.sin(s*27.19+8.74)*91729.519;return f-Math.floor(f);};
const wrap=(k,n)=>((k%n)+n)%n;
const clamp=x=>Math.max(0,Math.min(1,x));
export function makeMonedaPlinthTexture(T){
 const w=512,h=256,p=new Uint8Array(w*h*4);
 const heights=[.132,.172,.143,.206,.149,.198],cuts=[0];
 for(const height of heights)cuts.push(cuts.at(-1)+height);
 const rows=heights.map((_,j)=>{
  const raw=Array.from({length:7+j%2},(_,i)=>.55+rand(j*93+i*41)*.94),sum=raw.reduce((a,b)=>a+b,0);
  const x=[0];for(const k of raw)x.push(x.at(-1)+k/sum);
  return {x,offset:rand(j+667)*.79};
 });
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h;
  const bed=wrap(v+Math.sin(Math.PI*2*u*3)*.0034+Math.sin(Math.PI*2*u)*.0019,1);
  const j=Math.min(heights.length-1,cuts.findIndex(t=>t>bed)-1),row=rows[j];
  const a=wrap(u+row.offset+Math.sin(Math.PI*v*2)*.0028,1);
  const i=Math.min(row.x.length-2,row.x.findIndex(t=>t>a)-1);
  const edge=Math.min(Math.min(a-row.x[i],row.x[i+1]-a)*1.885,Math.min(bed-cuts[j],cuts[j+1]-bed));
  const dark=1-clamp((edge-.0017)/.0068),halo=Math.max(0,1-Math.abs(edge-.010)/.008);
  const seed=j*177+i*71,grain=rand(y*w+x),fine=rand((y>>1)*w+(x>>1)),warm=rand(seed+223);
  const rock=.65+.26*rand(seed+13)+.030*(grain-.5)+.047*(fine-.5);
  const shade=rock*(1-dark*.65)+(.535+grain*.08)*dark*.65+halo*.026,t=(y*w+x)*4;
  p[t]=Math.round(255*clamp(shade*(.985+.060*warm)));
  p[t+1]=Math.round(255*clamp(shade*(.987-.035*warm)));
  p[t+2]=Math.round(255*clamp(shade*(.998-.10*warm)));p[t+3]=255;
 }
 const tex=new T.DataTexture(p,w,h,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 tex.name='Torre de la Moneda · sillería del basamento';
 return tex;
}
