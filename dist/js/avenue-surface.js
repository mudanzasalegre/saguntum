// Local metres in each tile. A common height grid keeps the rims, tactile
// crossings and painted marks on exactly the same planes as the roadway.
import {drawStreetEdges} from './ciudad-cierres.js';
import {cityPaving} from './ciudad-malla.js';
import {createPavingTessellator} from './conforming-paving.js';
import {drawBasins,ditchMask} from './courtyard-water.js';
import {Color} from '../assets/vendor/three.core.js';
import {fitBanks,drawBanks} from './palancia-walls.js';
import {joinedHeight} from './avenue-joins.js';

// Monochrome relief, sRGB base, rise (m) relative to traffic, metric period.
const colours={
  clay:['asphalt',0xbf6d56,0,2.4],courtGreen:['asphalt',0x81987c,0,2.4],
  checker:['checker',0xe8c5ab,.096,3.2],play:['asphalt',0x77a0b7,.096,2.4],
  sandstone:['paving',0xd9c7ad,.096,3.84],shoreBand:['paving',0x878a8b,.106,3.84],
  boards:['boards',0xdaba94,.062,2.08],accessible:['asphalt',0x6693ad,.006,2.23],
  court:['asphalt',0x467ca5,0,2.4],courtKey:['asphalt',0xab594b,0,2.4],
  courtLine:['asphalt',0xf3efe1,.013,1.39],
  oxideTile:['paving',0xc16e56,.103,2.4],rimRed:['paving',0xcc4a39,.124,3.2],rimWhite:['paving',0xf3eddd,.124,3.2],
  trail:['gravel',0xd3c5a9,.025,2.38],trackbed:['asphalt',0xccc6b5,.025,2.64],
  ford:['asphalt',0xd4cfc3,.025,3.8],fordJoint:['asphalt',0x928d82,.032,2.1],strand:['gravel',0xcaba9e,-.014,1.72],
  ditch:['pool',0x426866,(ditchMask-100)*.001,7.61],reedBank:['grass',0x697446,.01,2.8],
  granite:['sett',0x939397,0,2.71],header:['sett',0x797778,0,3.8],rodeno:['sett',0xa38d83,0,3.93],
  asphalt:['asphalt',0x797977,0,3.8],sett:['sett',0x9b958c,0,3.53],
  ashlar:['limestone',0xaaa79c,0,3.36],slab:['paving',0xb7b4ab,.096,3.2],
  cream:['paving',0xcfc2a9,.096,3.2],apricot:['paving',0xbf8971,.096,2.4],
  cycle:['asphalt',0xa45046,.074,2.8],brick:['paving',0xb96047,.108,2.8],
  dust:['grass',0xb7a58b,.066,2.3],earth:['grass',0x99805d,.056,3.34],
  shingle:['grass',0xc0ad8e,.06,1.3],garden:['grass',0x707840,.071,3.1],
  rose:['paving',0xc48673,.097,3.2],kerb:['paving',0xd1c9b9,.12,4.8],ramp:['paving',0xbd8f7e,.021,1.88],
  zebra:['asphalt',0xf3efe1,.013,1.39],white:['asphalt',0xe8e5d7,.011,1.53],
  yellow:['asphalt',0xe3b139,.013,1.1],blue:['asphalt',0x528aa7,.012,1.28],
  joint:['sett',0x6f6a63,.01,2.96],brickStripe:['sett',0x985e47,.01,2.59],
  oxide:['asphalt',0xb7645b,.009,3.47],bikeLane:['asphalt',0x98675c,.008,2.13]
};
const tones=Object.fromEntries(Object.entries(colours).map(([k,[,colour]])=>[k,new Color(colour)]));
const masks=new Set(['trail','trackbed','ford','strand','court','courtKey','granite','header','rodeno','asphalt','sett','ashlar','slab','cream','apricot','dust','earth','garden','shingle','rose','kerb','ramp','brick','cycle','oxideTile','rimRed','rimWhite','ditch','reedBank','checker','clay','courtGreen','play','sandstone','boards']);

// Even/odd scan conversion, keeping the open centres of rings and courtyards.
// The masked channel is sampled by both the original street renderer and the
// walk controller. It only ever covers geometry that is already on screen.
function fill(rings,mask,n,scale,value){
  let low=n,high=0;
  const edges=[];
  for(const vertices of rings){
    for(let i=0,j=vertices.length-2;i<vertices.length;j=i,i+=2){
      const x=vertices[j]*scale,z=vertices[j+1]*scale,x2=vertices[i]*scale,z2=vertices[i+1]*scale;
      if(z===z2)continue;
      low=Math.min(low,z,z2);high=Math.max(high,z,z2);
      edges.push([x,z,(x2-x)/(z2-z),Math.min(z,z2),Math.max(z,z2)]);
    }
  }
  const ends=[];
  for(let j=Math.max(0,Math.ceil(low-.5));j<Math.min(n,Math.ceil(high-.5));j++){
    ends.length=0;
    const z=j+.5;
    for(const e of edges)if(z>=e[3]&&z<e[4])ends.push(e[0]+(z-e[1])*e[2]);
    ends.sort((a,b)=>a-b);
    for(let i=1;i<ends.length;i+=2){
      const left=Math.max(0,Math.ceil(ends[i-1]-.5)),right=Math.min(n,Math.ceil(ends[i]-.5));
      mask.fill(value,j*n+left,j*n+right);
    }
  }
}

// Samples extend over the four neighbours. The fit is symmetric, preserves
// linear grades and cannot introduce a step at the edge of a tile. In the
// Atlas, closely spaced one-way streets otherwise compete for the same DEM
// vertex. Leave the Simulator's traffic and bridge heights close to source.
export function avenueGrade(raw,steps,atlas){
  const width=steps+1,stride=width+4,out=new Float32Array(width*width);
  const tmp=new Float32Array(stride*width);
  if(raw.length===out.length)return raw;
  for(let z=0;z<stride;z++)for(let x=0;x<width;x++){
    const p=z*stride+x+2;
    tmp[z*width+x]=(raw[p-2]+4*raw[p-1]+6*raw[p]+4*raw[p+1]+raw[p+2])/16;
  }
  for(let z=0;z<width;z++)for(let x=0;x<width;x++){
    const p=(z+2)*width+x,h=raw[(z+2)*stride+x+2];
    const avg=(tmp[p-2*width]+4*tmp[p-width]+6*tmp[p]+4*tmp[p+width]+tmp[p+2*width])/16;
    out[z*width+x]=atlas?Math.max(h-.48,Math.min(h+.49,avg)):Math.max(h-.074,Math.min(h+.084,avg));
  }
  return out;
}

// Keep the photographic ground under the shingle. Its sloping outer
// edge settles back into the beach before the construction line ends.
export function shoulderDrop(sections,x,z){
  if(!sections)return 0;
  let d=1;
  for(const [x0,z0,x1,z1,r] of sections){
    const dx=x1-x0,dz=z1-z0;
    const t=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz||1)));
    d=Math.min(d,Math.hypot(x-x0-dx*t,z-z0-dz*t)-r);
  }
  return .37*Math.max(0,d)-.025;
}
export function drawAvenueTile({size,grid:raw,steps,frame,cells,cityFirst,edges,layers,resolution,base,origin,atlas,basins,ties,banks,batter}){
  const grid=avenueGrade(raw,steps,atlas);
  const step=size/steps,width=steps+1;
  fitBanks(banks,origin,grid,steps,step,base);
  const address=x=>Math.max(0,Math.min(steps,Math.round(x/step)));
  const ground=(x,z)=>grid[address(x)+address(z)*width];
  const sample=cityPaving(createPavingTessellator(ground,{step,offset:base}),
    {step,steps,cells,cityFirst,layers,colours});
  const mask=new Uint8Array(resolution*resolution),buffers={};
  const [x0,z0,xx,xz,zx,zz]=frame;
  const unpack=a=>{
    const out=[];
    for(let k=0;k<a.length;k+=2)out.push({x:a[k]*.01,z:a[k+1]*.01});
    return out;
  };
  for(const [index,angle,...rings] of cells){
    const kind=layers[index],tone=tones[kind],layout=colours[kind];
    if(!tone||!layout)throw Error('Perfil vial desconocido '+kind);
    const [paint,,rise,scale]=layout;
    if(masks.has(kind))fill(rings,mask,resolution,resolution/(size*100),100+Math.round(rise*1000));
    const a=angle*.001+(kind==='rodeno'||kind==='granite'?Math.PI/2:0);
    const cs=Math.cos(a),sn=Math.sin(a);
    const [outer,...holes]=rings.map(unpack);
    const batch=buffers[paint]??={positions:[],uv:[],rgb:[]};
    const xPhase=((origin[0]*cs+origin[1]*sn)/scale)%1,zPhase=((-origin[0]*sn+origin[1]*cs)/scale)%1;
    const put=(p,height,light)=>{
      const x=p[0],z=p[2];
      const stepUp=masks.has(kind)?rise:0;
      const taper=kind==='strand'?shoulderDrop(batter,x+origin[0],z+origin[1]):0;
      const y=joinedHeight(ties,size,x,z,p[1]+stepUp)+height-stepUp-taper;
      batch.positions.push(x0+xx*x+zx*z,y,z0+xz*x+zz*z);
      batch.uv.push((x*cs+z*sn)/scale+xPhase,(z*cs-x*sn)/scale+zPhase);
      batch.rgb.push(Math.min(255,Math.round(255*light*tone.r)),Math.min(255,Math.round(255*light*tone.g)),Math.min(255,Math.round(255*light*tone.b)));
    };
    const surface=p=>{
      const x=p[0]+origin[0],z=p[2]+origin[1];
      const weather=Math.sin(x*.31+z*.446)*Math.sin(z*.27-x*.18)+.58*Math.sin(x*.067-z*.269)+.4*Math.cos(x*1.14-z*.63);
      put(p,rise,.978+weather*(kind==='asphalt'?.078:paint==='grass'?.086:.028));
    };
    sample.triangulate(outer,holes,(a,b,c)=>{surface(a);surface(b);surface(c);});
    if(masks.has(kind)){
      for(const path of [outer,...holes])for(let i=0;i<path.length;i++){
        const a=path[i],b=path[(i+1)%path.length];
        if((a.x===b.x&&(a.x===0||a.x===size))||(a.z===b.z&&(a.z===0||a.z===size)))continue;
        sample.edge(a,b,(p,q)=>{
          if(Math.hypot(p[0]-q[0],p[2]-q[2])<.001)return;
          const depth=kind==='kerb'?-.038:-.62;
          put(p,rise,.81);put(q,rise,.81);put(q,depth,.36);
          put(q,depth,.36);put(p,depth,.36);put(p,rise,.81);
        });
      }
    }
  }
  sample.finish?.(mask,resolution);
  drawStreetEdges(buffers,edges,frame,grid,steps,base);
  drawBasins(buffers,basins,frame,origin);
  drawBanks(buffers,banks,frame,origin,grid,steps,step,base);
  for(const batch of Object.values(buffers)){
    batch.positions=new Float32Array(batch.positions);
    batch.uv=new Float32Array(batch.uv);
    batch.rgb=new Uint8Array(batch.rgb);
  }
  const visibility=new Uint8Array(mask.length);
  for(let k=0;k<mask.length;k++){
    if(!mask[k])continue;
    // Keep a texel of uncut photographic terrain under every border.
    const x=k%resolution;
    visibility[k]=mask[k]!==86&&x&&x+1<resolution&&mask[k-1]&&mask[k+1]&&mask[k+resolution]&&mask[k-resolution]?255:128;
  }
  return {mask,visibility,grid,steps,buffers};
}
