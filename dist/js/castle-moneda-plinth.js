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
 // Four broader courses per repeat. Long and short visible faces
 // occur together in the plinth photographs, but not in a strict rhythm
 // or as a measured stone-by-stone reconstruction.
 const heights=[.24,.235,.256,.269],cuts=[0];
 for(const height of heights)cuts.push(cuts.at(-1)+height);
 const widths=[[1.24,.40,.89,1.14,.42,.66],[.48,1.13,.53,1.32,.42,.87],
               [1.50,.43,1.09,.49,.93,.32],[.36,1.10,1.06,.47,1.40,.36]];
 const palette=[[178,174,157],[186,174,151],[166,167,155],[190,165,136],[174,158,138]];
 const rows=widths.map((raw,j)=>{
  const sum=raw.reduce((a,b)=>a+b,0),x=[0];
  for(const k of raw)x.push(x.at(-1)+k/sum);
  return {x,offset:rand(j+667)*.79};
 });
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h;
  const bed=wrap(v+Math.sin(Math.PI*2*u*3)*.0046+Math.sin(Math.PI*2*u)*.0024,1);
  const j=Math.min(heights.length-1,cuts.findIndex(t=>t>bed)-1),row=rows[j];
  const a=wrap(u+row.offset+Math.sin(Math.PI*v*2)*.0032,1);
  const i=Math.min(row.x.length-2,row.x.findIndex(t=>t>a)-1);
  const seed=j*177+i*71,grain=rand(y*w+x),fine=rand((y>>1)*w+(x>>1));
  const across=Math.min(a-row.x[i],row.x[i+1]-a)*1.885,rise=Math.min(bed-cuts[j],cuts[j+1]-bed);
  const rounded=Math.max(0,.014-across)*Math.max(0,.013-rise)*35;
  const edge=Math.min(across,rise)-rounded+(fine-.5)*.0035;
  const joint=1-clamp((edge-.0013)/.0084),halo=Math.max(0,1-Math.abs(edge-.012)/.010);
  const hue=palette[Math.floor(rand(seed+665)*palette.length)],t=(y*w+x)*4;
  const bright=12*(rand(seed+13)-.5)+9*(grain-.5)+9*(fine-.5)+halo*7;
  for(let k=0;k<3;k++){
   const grout=[111,106,94][k]+(grain-.5)*8;
   p[t+k]=Math.round(255*clamp(((hue[k]+bright)*(1-joint*.70)+grout*joint*.70)/255));
  }
  p[t+3]=255;
 }
 const tex=new T.DataTexture(p,w,h,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 tex.name='Torre de la Moneda · sillería del basamento';
 return tex;
}
