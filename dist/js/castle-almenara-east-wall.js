// The long backing wall of the eastern Almenara hall, as photographed from
// the south in 2010 and 2014. Appearance only; no stratigraphic attribution.
export const ALMENARA_HALL='almenara-east-hall-wall';
export const HALL_REPEAT=Object.freeze([4.5,4.1]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const start=[-.275176,39.676257],end=[-.2749399,39.6765876];
const near=(v,w)=>Math.hypot(v[0]-w[0],v[1]-w[1])<.000001;
export function almenaraHallFace(a,b){
 // The mapped perimeter runs SW to NE here; its minus side faces the hall.
 return near(a,start)&&near(b,end)?-1:0;
}
export function appendAlmenaraHallFace(batch,key,positions,tone,floor){
 const startUv=batch.parts.get(key)?.uv.length??0;
 batch.raw(key,positions,tone);
 const output=batch.parts.get(key).uv;
 for(let v=0;v<positions.length/3;v++){
  output[startUv+2*v]=positions[3*v+2]/HALL_REPEAT[0];
  output[startUv+2*v+1]=clamp((positions[3*v+1]-floor)/HALL_REPEAT[1],.001,.999);
 }
}
const tau=2*Math.PI;
const fract=x=>x-Math.floor(x);
const rand=(x,y)=>fract(Math.sin(x*127.1+y*311.7)*43758.5453);
const sin=(u,n)=>Math.sin(tau*u*n);
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function makeAlmenaraHallTexture(T){
 const w=256,h=256,p=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,g=rand(x,y)-.5;
  const wear=sin(u*2+v*1.7,1)*sin(u*3-v*3.2,1)+.46*sin(u*7+v*9,1);
  const border=.40+.021*sin(u,3)+.014*sin(u+.16,9)+.009*wear;
  const courses=smooth(border-.025,border+.06,v);
  const rowV=v*37+.07*sin(u,6)+.025*wear,row=Math.floor(rowV),jV=fract(rowV);
  const uCell=u*18+row*.48+.09*sin(v,11),col=Math.floor(uCell),cell=rand((col%18+18)%18,row);
  const joint=Math.max(1-smooth(.04,.125,jV),1-smooth(.014,.064,fract(uCell)));
  const aggregate=sin(u*11+v*15,1)*sin(u*15-v*9,1);
  const lower=.88+.093*wear+.04*aggregate+.085*g;
  const upper=.70+.12*cell+.055*wear+.07*g+.08*joint;
  const shade=lower*(1-courses)+upper*courses,i=(y*w+x)*4;
  p[i]=Math.round(255*clamp(shade,0,1));p[i+1]=Math.round(255*clamp(shade*(.985-.010*courses),0,1));p[i+2]=Math.round(255*clamp(shade*(.968-.024*courses),0,1));p[i+3]=255;
 }
 const tex=new T.DataTexture(p,w,h,T.RGBAFormat);
 tex.name='Almenara · muro interior de la nave oriental';tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=T.RepeatWrapping;tex.wrapT=T.ClampToEdgeWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
