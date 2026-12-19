import {ANTIQUARIUM_JAMB_FINISH,muteAntiquariumJamb,ANTIQUARIUM_PLAZA_FABRIC,makeAntiquariumPlazaFabric} from './antiquarium-plaza-fabric.js';
import {ANTIQUARIUM_WINDOW_TIMBER} from './antiquarium-window-timber.js';
import {ANTIQUARIUM_SOFFIT,makeAntiquariumSoffit} from './antiquarium-soffit.js';
import {ANTIQUARIUM_REAR_FABRIC,makeAntiquariumRearFabric} from './antiquarium-rear-fabric.js';
import {MUSEUM_EAST_COAT,makeMuseumEastCoat,MUSEUM_SHAFT_FINISH,makeMuseumShaftFinish,MUSEUM_PORCH_WALL,makeMuseumPorchWall} from './castle-museo-militar-render.js';
import {EST_TAPIA,makeEstudiantesTapiaTexture} from './castle-estudiantes-tapia.js';
import {ALMENARA_HALL,HALL_REPEAT,makeAlmenaraHallTexture} from './castle-almenara-east-wall.js';
import {ALMENARA_RENDER,ALMENARA_RENDER_REPEAT,finishAlmenaraNorthRender} from './castle-almenara-north-render.js';
import {SAN_FERNANDO_TRACK,makeSanFernandoTrackTexture} from './castle-san-fernando-track.js';
import {MONEDA_PLINTH,makeMonedaPlinthTexture} from './castle-moneda-plinth.js';
// Module workers have no document import map. This is the same core module
// re-exported by the Atlas renderer.
import * as THREE from '../assets/vendor/three.core.js';
import {TELEGRAPH_MASONRY,makeTelegraphMasonry} from './castle-telegraph-masonry.js';

// Original textures. They describe families of surviving construction, without
// assigning an archaeological date to a wall from its colour alone.
const fract=n=>n-Math.floor(n);
const rand=n=>fract(Math.sin(n*127.13+43.7)*43758.5453);
const mod=(n,m)=>(n%m+m)%m;
export const CASTLE_TEXTURE_METRES={stone:[4.8,3.2],[TELEGRAPH_MASONRY.key]:TELEGRAPH_MASONRY.repeat,rubble:[3.8,2.9],tapial:[5.5,3.1],ashlar:[4.8,3.2],brick:[2.6,2.0],paving:[9.2,9.2],path:[2.1,2.1],tile:[2.3,2.7],
 'refectorio-tapia':[4.6,4.1],'refectorio-ashlar':[2.8,2.8],'gate-stone':[4.2,3.0],[EST_TAPIA.key]:[1,1],[MONEDA_PLINTH.key]:MONEDA_PLINTH.repeat,[MUSEUM_EAST_COAT.key]:MUSEUM_EAST_COAT.repeat,[MUSEUM_SHAFT_FINISH.key]:MUSEUM_SHAFT_FINISH.repeat,[MUSEUM_PORCH_WALL.key]:MUSEUM_PORCH_WALL.repeat,[SAN_FERNANDO_TRACK.key]:[SAN_FERNANDO_TRACK.pitch,2.05],'gate-brick':[1.8,1.5],plaster:[3.6,3.6],wood:[1.8,3.2],'gate-timber':[.94,2.52],
 'forum-earth':[5.4,5.4],'forum-gravel':[3.6,3.6],'forum-stone':[3.2,2.4],'worn-ashlar':[2.8,2.8],
 'east-masonry':[3.8,2.7],'dos-mayo-stair-flank':[1.56,1.12],'san-fernando-armas-wear':[3.8,2.7],'east-render':[3.8,3.4],'san-fernando-cover-render':[2.7,1.2],[ALMENARA_RENDER]:ALMENARA_RENDER_REPEAT,[ALMENARA_HALL]:HALL_REPEAT,'east-rock':[4.6,3.0],'east-earth':[4.8,4.8],'east-concrete':[2.8,2.4]};

const galleryPatterns={[ANTIQUARIUM_JAMB_FINISH.key]:ANTIQUARIUM_JAMB_FINISH.repeat,[ANTIQUARIUM_PLAZA_FABRIC.key]:ANTIQUARIUM_PLAZA_FABRIC.repeat,[ANTIQUARIUM_WINDOW_TIMBER.key]:ANTIQUARIUM_WINDOW_TIMBER.repeat,[ANTIQUARIUM_SOFFIT.key]:ANTIQUARIUM_SOFFIT.repeat,[ANTIQUARIUM_REAR_FABRIC.key]:ANTIQUARIUM_REAR_FABRIC.repeat,'gallery-floor':[1.5,1.5], 'gallery-timber':[1.5,2.0], 'gallery-wall':[1.85,1.25], 'gallery-ground':[3.2,3.2], 'gallery-slab':[.90,.90],'gallery-lintel-face':[1.4,.74]};
Object.assign(CASTLE_TEXTURE_METRES,galleryPatterns);
function galleryTexture(kind){
 const size=256,pixels=new Uint8Array(size*size*4);
 // Broken courses of ochre, grey and blue-grey stone, with scattered fragments
 // of fired brick. The terrazzo and cut stones have their own smaller grain.
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,grain=rand(x+y*size),fleck=rand((x>>1)+173*(y>>1));
  const mottling=Math.sin(u*TAU*2+1.6*Math.cos(v*TAU*2))*Math.sin(v*TAU*3+Math.cos(u*TAU));
  let value=0,red=1,green=1,blue=1;
  if(kind==='gallery-wall'){
   const wy=v*8+Math.sin(u*TAU*3)*.065+Math.sin(u*TAU*7)*.026;
   const row=Math.floor(wy),xw=u*7+row*.477+Math.sin(v*TAU*6)*.08+Math.sin(u*TAU)*.1;
   const col=Math.floor(xw),cx=mod(xw,1),cy=mod(wy,1);
   const cell=rand(mod(col,7)+13*mod(row,8)),joint=Math.min(cx,1-cx,cy*.83,(1-cy)*.83);
   const fracture=Math.abs(Math.sin((u*10+v*6+cell*.16)*TAU));
   if(joint<.055+Math.abs(mottling)*.045){value=.74+.2*grain;}
   else{
    value=.67+cell*.22+(grain-.5)*.16+(fleck-.5)*.12+mottling*.06-(joint<.10?.075:0)-(fracture<.025?.06:0);
    if(cell>.82){red=1.06;green=.91;blue=.78;}else if(cell<.29){red=.90;blue=1.05;}
   }
  }else if(kind==='gallery-floor'){
   value=.83+mottling*.022+(grain-.5)*.12+(fleck>.89?.14:fleck<.14?-.08:0);
  }else if(kind==='gallery-ground'){
   value=.85+mottling*.021+(grain-.5)*.21+(fleck-.5)*.13;
   if(fleck>.89){red=.95;blue=1.04;}
  }else if(kind==='gallery-timber'){
   const flow=Math.sin(u*TAU*15+.7*Math.sin(v*TAU*2))+.48*Math.sin(u*TAU*49+Math.sin(v*TAU));
   value=.8+.065*flow+(grain-.5)*.14-(mod(u*7,1)<.028?.15:0);
  }else{
   value=.86+(grain-.5)*.14+(fleck-.5)*.08+mottling*.065-(grain>.986?.16:0);
  }
  const i=(y*size+x)*4;
  for(const [j,c] of [red,green,blue].entries())pixels[i+j]=Math.min(255,Math.round(value*c*255));
  pixels[i+3]=255;
 }
 const tex=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
 tex.name='Antiquarium · '+kind;tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
const TAU=2*Math.PI;
const detailedKinds=new Set(['refectorio-tapia','refectorio-ashlar','gate-stone','gate-brick','plaster','wood','gate-timber','forum-earth','forum-gravel','forum-stone','worn-ashlar','east-masonry','san-fernando-armas-wear','east-render','east-rock','east-earth','east-concrete']);
// Every 512 px finish samples the same three fields at the same coordinates.
// Keep the original double precision and interpolation order, then let the
// caller drop the working arrays when this castle has been built.
function castleFields(size){
 const samples=new Map();
 function smooth(u,v,frequency){
  const stride=frequency+1;
  let grid=samples.get(frequency);
  if(!grid){
   grid=new Float64Array(stride*stride);
   for(let j=0;j<=frequency;j++)for(let i=0;i<=frequency;i++)
    grid[j*stride+i]=rand(i%frequency+(j%frequency)*71);
   samples.set(frequency,grid);
  }
  const x=u*frequency,y=v*frequency,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j;
  const index=(j%frequency)*stride+i%frequency;
  const a=grid[index],b=grid[index+1],c=grid[index+stride],d=grid[index+stride+1];
  const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return (a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy;
 }
 const grain=new Float64Array(size*size),weather=new Float64Array(size*size),fine=new Float64Array(size*size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=x+y*size;
  grain[k]=rand(k);weather[k]=smooth(x/size,y/size,8);fine[k]=smooth(x/size,y/size,48);
 }
 return {grain,weather,fine,smooth};
}
function detailedTexture(kind,batch){
 const size=512,pixels=new Uint8Array(size*size*4),masonry=kind==='gate-stone'||kind==='forum-stone'||kind==='east-masonry'||kind==='san-fernando-armas-wear';
 const cols=14,rows=12,cells=[];
 if(masonry)for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const seed=row*83+col*17;
  cells.push({x:(col+.24+rand(seed)*.51)/cols,y:(row+.22+rand(seed+7)*.55)/rows,tone:.76+rand(seed+19)*.15});
 }
 const fields=batch.fields??=castleFields(size),smooth=fields.smooth;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,k=x+y*size,grain=fields.grain[k],weather=fields.weather[k],fine=fields.fine[k];
  let value=.87,red=1,green=.995,blue=.98;
  if(masonry){
   const gx=Math.floor(u*cols),gy=Math.floor(v*rows);let d1=Infinity,d2=Infinity,tone=.82;
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    const cell=cells[mod(gy+oy,rows)*cols+mod(gx+ox,cols)];
    const dx=Math.min(Math.abs(u-cell.x),1-Math.abs(u-cell.x)),dy=Math.min(Math.abs(v-cell.y),1-Math.abs(v-cell.y)),d=dx*dx+dy*dy*1.2;
    if(d<d1){d2=d1;d1=d;tone=cell.tone;}else if(d<d2)d2=d;
   }
   const joint=Math.max(0,1-(d2-d1)/.00019),pit=grain>.987?.09:0;
   value=tone+(fine-.5)*.095+(weather-.5)*.075+(grain-.5)*.055-pit;
   // Recessed joints with pale lime edges, rather than large coloured facets.
   value=value*(1-joint*.70)+(.72+(grain-.5)*.10)*joint*.70;
   if(joint>.2&&joint<.5)value+=.045;
   green=.99;blue=.965;
   if(kind==='san-fernando-armas-wear'){
    // Surviving pale surface islands visible from Armas, not traced masonry
    // or an identification of their chemistry or age.
    const diffuse=smooth(u,v,4)*.54+smooth(u,v,14)*.29+fine*.17;
    const islands=Math.max(0,Math.min(1,(diffuse-.554)*11));
    const broken=Math.max(0,Math.min(1,(smooth(u,v,63)-.23)*2.1));
    value+=islands*broken*(.188+(grain-.5)*.09);
    red=1.006;green=.989+islands*.009;blue=.948+islands*.037;
   }
  }else if(kind==='gate-brick'){
   const row=Math.floor(v*18),xx=mod(u*7+(row%2)*.5,1),yy=mod(v*18,1),joint=xx<.038||yy<.11;
   value=(joint?.83:.77+rand(Math.floor(u*7+(row%2)*.5)+row*37)*.10)+(fine-.5)*.07+(grain-.5)*.06;
   green=joint?1:.94;blue=joint?.98:.87;
  }else if(kind==='refectorio-tapia'){
   const course=mod(v*5+(fine-.5)*.09,1),wear=smooth(u,v,12),aggregate=smooth(u,v,90);
   value=.84+(wear-.5)*.22+(aggregate-.5)*.17+(grain-.5)*.14-(course<.026?.075:0);
   red=1.035;green=.985;blue=.945;
  }else if(kind==='east-rock'){
   // Original limestone grain and inclined bedding; the actual ledges are
   // geometry. This is a material study, not a geological field measurement.
   const seam=mod(v*8.5+u*1.35+(weather-.5)*.26,1),crack=seam<.04;
   value=.83+(weather-.5)*.16+(fine-.5)*.12+(grain-.5)*.07-(crack?.17:0);
   green=.995;blue=.965;
  }else if(kind==='east-render'){
   const wear=smooth(u,v,19),eroded=wear<.23,run=smooth(u*1.6,v*.24,28);
   value=.86+(wear-.5)*.10+(fine-.5)*.10+(grain-.5)*.08-(eroded?.075:0)-(run<.23?.065:0);
   green=.985;blue=.96;
  }else if(kind==='east-concrete'){
   const pit=grain>.985,aggregate=smooth(u,v,110),joint=mod(v*6+(weather-.5)*.04,1)<.012;
   value=.85+(weather-.5)*.11+(fine-.5)*.085+(aggregate-.5)*.07+(grain-.5)*.08-(pit?.14:0)-(joint?.045:0);
   green=.998;blue=.985;
  }else if(kind==='plaster'){
   const flake=weather<.24;
   value=.86+(weather-.5)*.12+(fine-.5)*.065+(grain-.5)*.05-(flake?.10:0);
   green=.985;blue=.94;
  }else if(kind==='gate-timber'){
   const wave=u*362+Math.sin(v*TAU*2.0+Math.sin(u*TAU*3))*1.36;
   const longGrain=smooth(u,v*.25,39),checks=Math.sin(wave*2.37);
   value=.87+(longGrain-.5)*.24+(weather-.5)*.085+Math.sin(wave)*.048+checks*.025+(grain-.5)*.075;
   green=.997;blue=.985;
  }else if(kind==='wood'){
   const board=Math.floor(u*8),joint=mod(u*8,1)<.018,flow=u*190+Math.sin(v*18+board)*1.8;
   value=.78+rand(board*11)*.08+Math.sin(flow)*.045+Math.sin(flow*2.9+v*6)*.022+(grain-.5)*.065-(joint?.26:0);
   green=.97;blue=.91;
  }else if(kind==='refectorio-ashlar'){
   const stain=smooth(u,v,9),chips=smooth(u,v,72);
   value=.79+(stain-.5)*.26+(chips-.5)*.15+(grain-.5)*.09;
   red=1.025;green=.985;blue=.93;
  }else if(kind==='worn-ashlar'){
   // Individual blocks are geometry: no false masonry courses painted on them.
   value=.86+(weather-.5)*.10+(fine-.5)*.08+(grain-.5)*.055-(grain>.992?.08:0);
   green=.999;blue=.985;
  }else{
   const gravel=kind==='forum-gravel',pebble=smooth(u,v,128),scar=weather<.18;
   value=.84+(weather-.5)*.095+(fine-.5)*.09+(grain-.5)*(gravel?.14:.10)+(pebble-.5)*(gravel?.15:.05)-(scar?.025:0);
   green=.995;blue=.97;
  }
  const offset=(y*size+x)*4;
  pixels[offset]=Math.max(0,Math.min(255,Math.round(value*red*255)));
  pixels[offset+1]=Math.max(0,Math.min(255,Math.round(value*green*255)));
  pixels[offset+2]=Math.max(0,Math.min(255,Math.round(value*blue*255)));pixels[offset+3]=255;
 }
 const texture=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
 texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
 texture.generateMipmaps=true;texture.needsUpdate=true;texture.name='Castillo · textura propia · '+kind;
 texture.userData={originalProcedural:true,materialFamily:kind,repeatMetres:CASTLE_TEXTURE_METRES[kind],reference:'Material families observed in the forum and Almenara photographs; not a photographic survey'};
 return texture;
}

export function createCastleTexture(kind,batch={}){
 const ready=batch.finishes?.get(kind);
 if(ready){
  const {data,width,height,settings}=ready;
  // Several architectural finishes start from the same grain. Keep their
  // pixel arrays independently editable just as in the direct generator.
  const texture=new THREE.DataTexture(ready.used?data.slice():data,width,height);
  ready.used=true;
  Object.assign(texture,settings);
  texture.userData={...settings.userData};
  texture.needsUpdate=true;
  return texture;
 }
 if(kind==='san-fernando-cover-render'){
  // Fine, low-contrast surface for the pale wall only. The two traces are
  // on the mesh, so they do not recur each time this material repeats.
  const size=128, pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size,i=(y*size+x)*4;
   const field=Math.sin(u*Math.PI*4+Math.sin(v*Math.PI*2))*.014
    +Math.sin(v*Math.PI*6+Math.cos(u*Math.PI*2))*.012;
   const shade=Math.round(255*(.93+field+(rand(i)-.5)*.045));
   pixels[i]=shade;pixels[i+1]=shade;pixels[i+2]=shade;pixels[i+3]=255;
  }
  const texture=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
  texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.generateMipmaps=true;
  texture.needsUpdate=true;return texture;
 }

 if(kind==='dos-mayo-stair-flank'){
  // Fine broken courses on the outer flank only, not a reconstruction of
  // individual stones. Original procedural grain; no photographic pixels.
  const size=256,pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size,i=(y*size+x)*4,g=rand(x+y*size);
   const course=v*11+.085*Math.sin(TAU*(u*2+v))+.037*Math.sin(TAU*(u*5-v*2));
   const row=Math.floor(course),r=mod(row,11),fy=mod(course,1);
   const block=u*8+rand(r*37)*.88+.14*Math.sin(TAU*(v*5+r*.17));
   const col=mod(Math.floor(block),8),fx=mod(block,1),t=rand(col+r*23+19);
   const joint=Math.min(fy,1-fy,fx*.76,(1-fx)*.76);
   const seam=Math.max(0,Math.min(1,(.075-joint)/.047));
   const mottling=.026*Math.sin(TAU*(u*3+v*2))+.021*Math.sin(TAU*(u*7-v*4));
   const val=.78+.20*t+(.075*(g-.5))+mottling;
   const mix=(p,q)=>Math.max(0,Math.min(255,Math.round(255*(p*(1-seam)+q*seam))));
   pixels[i]=mix(val,.70);pixels[i+1]=mix(val*(.95+.10*t),.77);
   pixels[i+2]=mix(val*(.90+.17*t),.84);pixels[i+3]=255;
  }
  const texture=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
  texture.name='Dos de Mayo · cara de peldaños · aparejo propio';
  texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;return texture;
 }

 if(kind===ANTIQUARIUM_JAMB_FINISH.key)return muteAntiquariumJamb(detailedTexture('gate-brick',batch));
 if(kind===ANTIQUARIUM_PLAZA_FABRIC.key)return makeAntiquariumPlazaFabric(THREE);
 if(kind===ANTIQUARIUM_WINDOW_TIMBER.key)return galleryTexture('gallery-timber');
 if(kind===ANTIQUARIUM_SOFFIT.key)return makeAntiquariumSoffit(THREE);
 if(kind===ANTIQUARIUM_REAR_FABRIC.key)return makeAntiquariumRearFabric(THREE);
 if(kind===TELEGRAPH_MASONRY.key)return makeTelegraphMasonry(THREE);
 if(kind===ALMENARA_HALL)return makeAlmenaraHallTexture(THREE);
 if(kind===ALMENARA_RENDER)return finishAlmenaraNorthRender(detailedTexture('east-render',batch));
 if(kind===EST_TAPIA.key)return makeEstudiantesTapiaTexture(THREE);
 if(kind===MONEDA_PLINTH.key)return makeMonedaPlinthTexture(THREE);
 if(kind===MUSEUM_EAST_COAT.key)return makeMuseumEastCoat(THREE);
 if(kind===MUSEUM_SHAFT_FINISH.key)return makeMuseumShaftFinish(THREE);
 if(kind===MUSEUM_PORCH_WALL.key)return makeMuseumPorchWall(THREE);
 if(kind===SAN_FERNANDO_TRACK.key)return makeSanFernandoTrackTexture(THREE);
 if(galleryPatterns[kind])return galleryTexture(kind);
 if(detailedKinds.has(kind))return detailedTexture(kind,batch);
 const width=256,height=256,data=new Uint8Array(width*height*4);
 const rubble=kind==='stone'||kind==='rubble';
 // A wrapped, jittered field gives small irregular stones and uneven courses.
 // Unlike a rectangular brick bitmap it does not turn every curtain into ashlar.
 const cells=[];
 // Sparse worn limestone fragments in an earth/gravel matrix. This is the
 // visible excavation surface, not a reinstated Roman paving grid.
 const fragments=kind==='paving'?Array.from({length:7},(_,i)=>({x:rand(i*31+2),y:rand(i*47+9),a:.028+rand(i*17+4)*.035,b:.022+rand(i*23+8)*.023,angle:rand(i+3)*Math.PI})):[];
 if(rubble)for(let row=0;row<8;row++)for(let col=0;col<9;col++){
  const seed=row*91+col*17;
  cells.push({x:(col+.16+rand(seed)*.65+(row%2)*.46)/9,y:(row+.16+rand(seed+7)*.65)/8,v:.70+rand(seed+19)*.27});
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/width,v=y/height,grain=rand(x+y*width)*.075;
  let value=.88,red=1,green=.99,blue=.96;
  if(rubble){
   let d1=Infinity,d2=Infinity,stone=.82;
   for(const cell of cells){const dx=Math.min(Math.abs(u-cell.x),1-Math.abs(u-cell.x)),dy=Math.min(Math.abs(v-cell.y),1-Math.abs(v-cell.y)),d=dx*dx+dy*dy*1.3;if(d<d1){d2=d1;d1=d;stone=cell.v;}else if(d<d2)d2=d;}
   const seam=Math.max(0,1-(d2-d1)/.00058);
   value=stone+grain-seam*.24;
   // Light lime pointing, occasional darker siliceous fragments and weathering.
   const weather=(Math.sin(x*.051+y*.023)+Math.sin(x*.017-y*.071))*.025;
   value+=weather;green=.97;blue=.91;
  }else if(kind==='tapial'){
   const course=Math.floor(v*7),horizontal=mod(v*7,1),lift=horizontal<.025;
   const holes=mod(u*10+(course%2)*.5,1)<.055&&Math.abs(horizontal-.51)<.032;
   value=.82+rand(course*29)*.07+grain+(Math.sin(x*.032+y*.07)*.027)-(lift?.055:0)-(holes?.22:0);green=.97;blue=.88;
  }else if(kind==='paving'){
   const field=Math.sin(u*Math.PI*2+Math.sin(v*Math.PI*4)*.6)*.022+Math.sin(v*Math.PI*2-u*Math.PI*4)*.018;
   value=.80+grain*1.65+field+(rand(Math.floor(x/2)+Math.floor(y/2)*131)-.5)*.09;
   green=.99;blue=.95;
   for(const fragment of fragments){
    let dx=u-fragment.x,dy=v-fragment.y;dx-=Math.round(dx);dy-=Math.round(dy);
    const c=Math.cos(fragment.angle),s=Math.sin(fragment.angle),fx=(dx*c+dy*s)/fragment.a,fy=(-dx*s+dy*c)/fragment.b;
    const edge=Math.pow(Math.abs(fx),3)+Math.pow(Math.abs(fy),3),worn=1+.13*Math.sin(fx*9+fy*7);
    if(edge<worn){value=.84+grain*.55+(edge>.76?-.035:0);green=1;blue=.985;}
   }
  }else if(kind==='ashlar'||kind==='brick'){
   const rows=kind==='brick'?12:6,cols=kind==='brick'?6:5;
   const row=Math.floor(v*rows),xx=mod(u*cols+(row%2)*.48,1),yy=mod(v*rows,1),joint=xx<.025||yy<.025;
   value=(joint?.64:.80+rand(Math.floor(u*cols+(row%2)*.48)+row*13)*.16)+grain;
   if(kind==='brick'){green=.90;blue=.78;}
  }else if(kind==='tile'){
   const channel=mod(u*12,1),overlap=mod(v*8,1),curve=Math.sin(channel*Math.PI);
   value=.65+.29*curve+grain-(overlap<.075?.16:0);green=.93;blue=.82;
  }else if(kind==='path'){
   value=.78+grain*1.9+(rand(Math.floor(x/3)+Math.floor(y/3)*83)-.5)*.17;green=.99;blue=.95;
  }
  const i=(y*width+x)*4;data[i]=Math.min(255,Math.max(0,Math.round(value*red*255)));data[i+1]=Math.min(255,Math.max(0,Math.round(value*green*255)));data[i+2]=Math.min(255,Math.max(0,Math.round(value*blue*255)));data[i+3]=255;
 }
 const texture=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);
 texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
 texture.generateMipmaps=true;texture.needsUpdate=true;texture.name='Castillo · textura propia · '+kind;
 texture.userData={originalProcedural:true,materialFamily:kind,repeatMetres:CASTLE_TEXTURE_METRES[kind]};
 return texture;
}
