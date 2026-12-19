import * as T from 'three';
import {registerUrbanMaterial} from './territory-urban-material-record.js';
import {realismUniforms} from './territory-realism.js';

// A single opaque sheet for the ordinary openings. Cell 0 is neutral so
// authored glass elsewhere in the same mesh can keep its own vertex tint.
// The alpha channel identifies only the panes behind open shutters at night.
const nx=8,ny=4,w=112,h=160,pad=5;
let original;
export function bayUV(id){
 const u=(id%nx)*w,v=Math.floor(id/nx)*h;
 return [(u+pad)/(w*nx),(v+pad)/(h*ny),(u+w-pad)/(w*nx),(v+h-pad)/(h*ny)];
}
function draw(){
 const width=w*nx,height=h*ny,rgba=new Uint8ClampedArray(width*height*4);
 const bars=[[93,79,63],[77,97,88],[109,95,81],[85,78,67],[191,187,172],[190,196,186],[122,149,150],[109,131,117]];
 for(let k=0;k<32;k++){
  const timber=k<=8||k===24||k===25,entry=k>=23&&k<=26,shop=k>=27;
  const frame=bars[timber?k%4:4+k%4],slats=k>=17&&k<23,roller=k===28||k===30||k===31;
  const lowered=roller?1:shop?0:entry?.035:[.02,.37,.11,.73,.02,.22,.07,.53][k%8];
  const lit=[1,4,7,10,12,16,19,21,23,26,27].includes(k),split=shop?.32:entry?.76:.5;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=Math.max(0,Math.min(1,(i-pad+.5)/(w-pad*2))),y=Math.max(0,Math.min(1,(j-pad+.5)/(h-pad*2)));
   const edge=Math.min(x,1-x),rim=Math.min(edge,Math.min(y,1-y)*1.45);
   const p=((k%nx)*w+i+(j+Math.floor(k/nx)*h)*width)*4;
   if(!k){rgba[p]=rgba[p+1]=rgba[p+2]=255;continue;}
   const fresnel=15*Math.sin(5.1*x+k)+8*Math.cos(3*y+x),sky=12*y+30*Math.max(0,y-.68);
   const grain=((i*793+j*3727+k*619)%29-14)*.23;
   let r=45+sky+fresnel,g=59+sky+fresnel,b=64+sky+fresnel,mask=lit?.7:0;
   let gain=1;
   if(!shop&&!entry&&(k%3!==1)&&edge<.17+.115*Math.sin(y*3+k)){
    const fold=13*Math.sin((x+.023*Math.sin(y*6))*107);
    r=115+fold;g=113+fold;b=105+fold;mask*=.53;
   }
   if(x>split){r*=.85;g*=.91;b*=.95;}
   if(entry&&timber){
    const panel=Math.min(Math.abs(x-.5),edge,Math.abs(y-.42),Math.abs(y-.88),y);
    r=117;g=84;b=56;mask=0;
    gain=1+.09*Math.sin(x*149)+.05*Math.cos(x*31);
    if(panel>.043&&panel<.061)gain*=.61;
    else if(panel>=.061&&panel<.084)gain*=1.24;
    if(Math.abs(x-.535)<.016&&y>.37&&y<.51){r=204;g=167;b=86;}
   }
   const mullion=Math.abs(x-split),cross=Math.abs(y-(entry||shop?.802:.51));
   if(rim<.056||mullion<.018||cross<(timber||entry||shop?.011:0)||shop&&Math.abs(x-.68)<.012){
    [r,g,b]=frame;mask=0;gain=rim<.017?.49:rim<.029?1.18:mullion<.005?.75:1;
   }
   if(slats&&edge<.215){
    r=frame[0]*.63;g=frame[1]*.70;b=frame[2]*.73;mask=0;
    gain=edge<.028||edge>.19?.83:j%6<1?.45:j%6<3?1.16:.91;
   }
   if(y>1-lowered&&edge>.028&&y<.977){
    const v=(j+5*k)%(roller?5:4);
    gain=v===0?.68:v===1?1.11:.95;
    const base=roller?122+6*(k%4):timber?128:185;
    r=base+6;g=base;b=base-11;mask=0;
   }
   if(k===6||k===20||k===22){
    if(i%13<2||Math.abs(y-.33)<.009||Math.abs(y-.68)<.009){
     r=40;g=49;b=48;mask=0;gain=1;
    }
   }
   if(k===29){
    // Narrow folding metal leaves and a high ventilated transom.
    r=147;g=152;b=149;mask=0;
    gain=edge<.027||y<.025||y>.97?.57:
     y>.795?(i%4<1||j%6<1?.89:.28):
     y>.765?.63:i%25<2?.53:i%5===0?.73:i%5===1?1.19:1;
    if(y>.396&&y<.422&&x>.544&&x<.64)gain=.32;
   }
   gain*=.71+.29*Math.min(1,edge*11,(1-y)*8);
   rgba[p]=r*gain+grain;rgba[p+1]=g*gain+grain;rgba[p+2]=b*gain+grain;rgba[p+3]=255*mask;
  }
 }
 return new Uint8Array(rgba.buffer);
}
export function windowSheet(){
 if(original)return original.clone();
 const map=new T.DataTexture(draw(),w*nx,h*ny);
 map.name='Carpintería · persianas, cristales y portal';
 map.generateMipmaps=true;map.anisotropy=4;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 original=map;
 return map.clone();
}

export function lightWindowSheet(material){
 if(material.userData.roomBays)return;
 material.userData.roomBays=true;
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
 const night=realismUniforms.night;
 material.customProgramCacheKey=()=>key+'-roombay-2';
 material.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.uniforms.uRoomsAtNight=night;
  shader.fragmentShader='uniform float uRoomsAtNight;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    float roomLight=0.;
    #ifdef USE_MAP
      roomLight=diffuseColor.a;
      diffuseColor.a=opacity;
    #endif`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(.98,.55,.23)*uRoomsAtNight*roomLight;`);
 };
 registerUrbanMaterial(material,'room-bays',{night});
}
