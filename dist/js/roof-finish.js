import {registerUrbanMaterial} from './territory-urban-material-record.js';

// Project a roof in its own frame, never in the map's north/south frame.
// The measured gradient, if available, sets both the direction and run.
export function roofCourse(ring,repeat,profile){
 const {x,z}=ring[0];
 let u=1,v=0,run=1;
 if(profile){
  [v,u]=profile;
  v=-v;
  run=Math.hypot(1,profile[3]||0);
 }else{
  let longest=0;
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
   if(l>longest){longest=l;u=dx;v=dz;}
  }
 }
 const norm=1/(Math.hypot(u,v)*repeat);
 u*=norm;v*=norm;
 return ([a,,b])=>[(a-x)*u+(b-z)*v,((b-z)*u-(a-x)*v)*run];
}

// The metre frame follows the eaves. Use the orthophoto at district scale,
// the archived material colour and individual joints at walking distances.
// Channels 4 / 5 / 6 match the roof entries of the architecture scan.
export const roofFinishGLSL=`
vec3 roofFinish(vec3 paint,vec2 metric,float kind,float range,vec2 footprint){
 float visibility=(1.-smoothstep(42.,148.,range))*(1.-smoothstep(.067,.20,max(footprint.x,footprint.y)));
 if(visibility<.001)return paint;
 bool pan=kind>4.5&&kind<5.5;
 bool sheet=kind>=5.5;
 vec2 size=sheet?vec2(.195,2.4):(pan?vec2(.194,.358):vec2(.30));
 vec2 tile=metric/size;
 vec2 delta=max(vec2(.003),.64*footprint/size);
 vec2 local=fract(tile);
 vec2 edge=min(local,1.-local);
 vec2 joint=1.-smoothstep(vec2(.016)-delta,vec2(.016)+delta,edge);
 float patches=fract(dot(floor(tile),vec2(.217,.491))+.319*fract(dot(floor(tile),vec2(.41,.69))));
 float fine=fract(52.982*fract(dot(floor(metric*126.),vec2(.06711,.005837))));
 float shade=1.+(fine-.5)*.11*(1.-smoothstep(.006,.026,max(footprint.x,footprint.y)));
 if(pan){
  // Convex tiles cover the valleys. Each pan has an overlap at its toe.
  float ridge=cos(6.283185*local.x);
  float tread=1.-smoothstep(.026,.142,local.y);
  shade*=.98+.215*ridge+.093*sin(6.283185*local.x)-.27*tread+.18*(patches-.5);
 }else if(sheet){
  float rib=1.-smoothstep(.085-delta.x,.16+delta.x,edge.x);
  shade*=1.+rib*mix(.24,-.26,step(.5,local.x))-.19*joint.y;
 }else{
  vec2 panel=fract(tile*.1);
  panel=min(panel,1.-panel);
  float expansion=1.-smoothstep(.003,.008+max(delta.x,delta.y)*.1,min(panel.x,panel.y));
  shade*=1.+.135*(patches-.5)-.28*max(joint.x,joint.y)-.23*expansion;
 }
 return paint*mix(1.,shade,visibility);
}
`;

// Glorieta stores one PNOA sheet as a map and the individual roof
// colours as vertex data. Its UVs remain in photographic coordinates.
export function finishPlazaRoofs(material){
 material.vertexColors=true;
 registerUrbanMaterial(material,'plaza-roof');
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 roofMetric; varying vec2 vDeck;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n vDeck=roofMetric;');
  shader.fragmentShader='varying vec2 vDeck;\n'+roofFinishGLSL+shader.fragmentShader
   .replace('#include <map_fragment>',`vec3 survey=texture2D(map,vMapUv).rgb;`)
   .replace('#include <color_fragment>',`#include <color_fragment>
    float deckDistance=length(vViewPosition);
    float aerial=smoothstep(16.,110.,deckDistance);
    vec3 tiles=roofFinish(diffuseColor.rgb,vDeck,4.,deckDistance,fwidth(vDeck));
    diffuseColor.rgb=mix(tiles,survey,mix(.08,1.,aerial));`);
 };
 material.customProgramCacheKey=()=>'glorieta-pnoa-metric-1';
}
