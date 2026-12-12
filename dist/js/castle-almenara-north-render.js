// Finish observed on the court-facing north barracks wall below the wall walk.
// Two views record dark vertical weathering; the pattern is procedural.
export const ALMENARA_RENDER='almenara-north-render';
export const ALMENARA_RENDER_REPEAT=Object.freeze([15.2,3.4]);
export function almenaraRenderOnCourtFace(component,kind,thickness){
 return component==='battery-n'&&kind==='east-render'&&thickness===.64;
}
const fract=x=>x-Math.floor(x),wrap=x=>x-Math.round(x);
const streaks=[
 [.064,.024,.50],[.155,.054,.21],[.267,.034,.53],[.411,.063,.44],
 [.535,.018,.39],[.634,.043,.48],[.776,.023,.34],[.911,.041,.55]
];
export function finishAlmenaraNorthRender(texture){
 const {data,width,height}=texture.image,plain=new Uint8Array(data);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/width,v=y/height;
  let film=0;
  for(let n=0;n<streaks.length;n++){
   const [center,radius,opacity]=streaks[n];
   const jitter=.009*Math.sin((v+n*.13)*2*Math.PI)+.0035*Math.sin((v*3+n*.11)*2*Math.PI);
   const shift=wrap(u-center-jitter),long=.78+.22*Math.cos((v+n*.09)*2*Math.PI);
   film=Math.max(film,opacity*long*Math.exp(-((shift/radius)**2)));
  }
  const grain=fract(Math.sin(x*59.7+y*41.11)*43758.5453)*.035;
  const i=(y*width+x)*4,j=(y*width+(4*x)%width)*4;
  data[i]=Math.round(plain[j]*(1-film-grain));data[i+1]=Math.round(plain[j+1]*(1-film*.96-grain));data[i+2]=Math.round(plain[j+2]*(1-film*.91-grain));data[i+3]=plain[j+3];
 }
 texture.needsUpdate=true;
 return texture;
}
