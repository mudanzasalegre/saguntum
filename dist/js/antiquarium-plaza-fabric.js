// The long wall towards the plaza has irregular dull aggregate inside.
// Keep the plaza-facing finish, opening reveals and structural shell.
export const ANTIQUARIUM_PLAZA_FABRIC=Object.freeze({
 key:'gallery-plaza-fabric',color:'#b8ad9b',bump:.016,repeat:Object.freeze([1.85,1.25])
});

// Partition only this newly appended run. Copy the original face attributes,
// keeping exterior faces in their original batch and preserving winding.
export function refineAntiquariumInsideWall({batch,key,tx,tz,build,original='east-masonry',finish=ANTIQUARIUM_PLAZA_FABRIC.key}){
 const oldKey=key(original),start=batch.parts.get(oldKey)?.p.length??0;
 build();
 const old=batch.parts.get(oldKey);
 if(!old||old.p.length===start)return;
 const insideKey=key(finish);
 let inside=batch.parts.get(insideKey),keep=start;
 for(let src=start;src<old.p.length;src+=9){
  const n=old.n;
  if(-tz*n[src]+tx*n[src+2]>.9999){
   if(!inside){inside={p:[],n:[],c:[],uv:[]};batch.parts.set(insideKey,inside);}
   for(const a of ['p','n','c'])inside[a].push(...old[a].slice(src,src+9));
   const u=src/3*2;inside.uv.push(...old.uv.slice(u,u+6));
  }else{
   if(keep!==src){
    for(const a of ['p','n','c'])for(let i=0;i<9;i++)old[a][keep+i]=old[a][src+i];
    const k=keep/3*2,j=src/3*2;
    for(let i=0;i<6;i++)old.uv[k+i]=old.uv[j+i];
   }
   keep+=9;
  }
 }
 for(const a of ['p','n','c'])old[a].length=keep;
 old.uv.length=keep/3*2;
}

export function makeAntiquariumPlazaFabric(T){
 const w=512,h=384,data=new Uint8ClampedArray(w*h*4);
 const fract=x=>x-Math.floor(x),wrap=(n,d)=>(n%d+d)%d;
 const rand=n=>fract(Math.sin(n*127.13+43.7)*43758.5453);
 const smooth=x=>x*x*(3-2*x);
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const bands=[0,.12,.246,.39,.516,.651,.746,.887,1];
 const rows=bands.slice(1).map((_,r)=>{
  let s=0;const hard=Array.from({length:11},(_,i)=>.43+rand(193+r*19+i*11)*1.31);
  const sum=hard.reduce((a,b)=>a+b,0);
  return {cuts:[0,...hard.map(x=>s+=x/sum)],offset:rand(r*25+415)};
 });
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,tau=Math.PI*2;
  const walk=Math.sin(tau*(3*u+v))*.014+Math.sin(tau*(9*u+3*v))*.006;
  const vv=clamp(v+walk*Math.sin(Math.PI*v),0,.999999);
  let r=0;while(vv>bands[r+1])r++;
  const {cuts,offset}=rows[r],xx=fract(u+offset+(Math.sin(tau*(4*v+3*u))+.48*Math.cos(tau*(17*v-2*u)))*.014);
  let j=0;while(j<cuts.length-2&&xx>cuts[j+1])j++;
  const seed=j*47+r*601,base=rand(seed+170);
  const yy=Math.min(vv-bands[r],bands[r+1]-vv)*h,dx=Math.min(xx-cuts[j],cuts[j+1]-xx)*w;
  const g=rand(x+y*561+71),f=rand(wrap(x>>2,128)+wrap(y>>2,96)*619+157);
  const pale=1-smooth(clamp((Math.min(dx,yy)+(f-.5)*5-1.6)/5.5,0,1));
  const irregular=Math.sin(tau*(2*u+.6*Math.sin(tau*v)))*Math.cos(tau*3*v);
  const hue=rand(seed+4),tone=184+base*36+12*pale+irregular*10+(f-.5)*23+(g-.5)*23;
  const pore=rand((x>>1)+(y>>1)*318+73)>.95&&pale<.28?14+g*18:0;
  const k=4*(y*w+x);data[k]=tone+4+5*hue-pore;data[k+1]=tone+1-pore;data[k+2]=tone-3-7*hue-pore;data[k+3]=255;
 }
 const tex=new T.DataTexture(new Uint8Array(data.buffer),w,h,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}

// Only the window jamb faces seen from the nave use this quieter palette.
// Preserve the visible brick coursing and keep both the reveal and exterior.
export const ANTIQUARIUM_JAMB_FINISH=Object.freeze({
 key:'gallery-jamb-muted',color:'#b8ad9f',repeat:Object.freeze([1.8,1.35])
});
export function muteAntiquariumJamb(texture){
 const data=texture.image.data;
 for(let i=0;i<data.length;i+=4){
  const tone=Math.round(15+.94*(.26*data[i]+.64*data[i+1]+.10*data[i+2]));
  data[i]=Math.min(255,tone+3);data[i+1]=Math.min(255,tone+1);data[i+2]=Math.min(255,tone);
 }
 texture.needsUpdate=true;
 return texture;
}
