// Metric, repeatable finishes for walked and driven surfaces. No photos or
// network requests. Cache only the small raw arrays. A scene owns its textures.
import * as T from '../assets/vendor/three.core.js';
const samples=new Map();
const clamp=x=>Math.min(1,Math.max(0,x));
const byte=x=>Math.max(0,Math.min(255,Math.round(x)));

// A periodic value field with no seam across a repeated tile.
function field(n,span,random){
  const grid=new Float32Array(span*span),col=new Uint16Array(n),next=new Uint16Array(n),t=new Float32Array(n);
  for(let i=0;i<grid.length;i++)grid[i]=random()-.5;
  for(let i=0;i<n;i++){
    const u=i*span/n,j=Math.floor(u),a=u-j;
    col[i]=j;next[i]=(j+1)%span;t[i]=a*a*(3-2*a);
  }
  return (x,y)=>{
    const a=col[y]*span,b=next[y]*span,c=col[x],d=next[x];
    const left=grid[a+c]+t[x]*(grid[a+d]-grid[a+c]),right=grid[b+c]+t[x]*(grid[b+d]-grid[b+c]);
    return left+t[y]*(right-left);
  };
}
function develop(kind){
  let seed=9421;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const slate=kind==='slate',sett=kind==='sett',flags=kind==='limestone'||slate||sett;
  const checker=kind==='checker',boards=kind==='boards';
  const slabs=flags||checker||kind==='paving',road=kind==='asphalt';
  const rows=slate?15:sett?22:8;
  const gravel=kind==='gravel';
  const n=flags||gravel?384:slabs||road||kind==='sand'?256:128,rgba=new Uint8Array(n*n*4);
  const broad=field(n,5,random),wear=field(n,17,random),fleck=field(n,57,random);
  const courses=[];
  if(slabs){
    // Broken bonds for dressed stone, square 40 cm tiles on the sidewalks.
    for(let i=0;i<rows;i++){
      const count=slate?8:sett?15+Math.floor(random()*4):flags?5+Math.floor(random()*3):8,w=n/count;
      const offset=flags?random()*w:0;
      const joints=Array.from({length:count},(_,j)=>j*w+(flags?(random()-.5)*w*.37:0)+offset);
      courses.push(joints.map((start,j)=>({
        start,length:(j===count-1?n+joints[0]:joints[j+1])-start,
        tone:(random()-.5)*(sett?78:slate?47:flags?38:14),tint:(random()-.5)*(sett?36:flags?15:6)
      })));
    }
  }
  // Linear intensities modulate the local stone/asphalt colour. A slight
  // bevel next to each darker joint also supplies a low-amplitude bump.
  for(let y=0;y<n;y++){
    const row=Math.floor((y+.5)*rows/n),course=courses[row],v=y+.5-row*n/rows;
    for(let x=0;x<n;x++){
      const index=(y*n+x)*4,grain=random()-.5,cloud=broad(x,y),patch=wear(x,y),speck=fleck(x,y);
      let value,shift=0;
      if(boards){
        const edge=Math.abs(Math.abs(((x+.5)*16/n)%1-.5)-.5)*n/16;
        const streak=Math.sin(x*5+.087*y+patch+cloud*3);
        value=206+grain*21+streak*9+patch*22+speck*17+cloud*38-139*clamp(1.02-edge);
        if(Math.min(Math.abs(y-14),Math.abs(y-n+14))<1&&Math.abs(edge-4)<1.15)value-=114;
        shift=7+patch*13;
      }else if(slabs){
        let u,tile;
        for(let i=0;i<course.length;i++){
          tile=course[i];u=(x+.5-tile.start+n)%n;
          if(u<tile.length)break;
        }
        const dx=Math.min(u,tile.length-u),dy=Math.min(v,n/rows-v);
        const edge=sett?Math.min(dx,dy,.7*(dx+dy)-1.9):Math.min(dx,dy);
        const chip=flags?Math.max(0,speck+.48*grain-.14)*3.2:Math.max(0,grain-.31);
        const joint=1-clamp((edge-chip)*(flags?.84:1.55)-.22);
        const bevel=clamp(1.3-Math.abs(edge-chip-1.6));
        value=219+tile.tone+cloud*22+patch*17+speck*10+grain*21-(flags?102:73)*joint+bevel*17;
        if(flags)value+=6*speck+7*patch-40*Math.max(0,grain+speck*.5-.42);
        else if((x%8===0||y%8===0)&&edge>2)value-=10;
        if(sett)value+=grain*35+fleck((x+44)%n,y)*31-14;
        if(slate)value+=grain*14+cloud*23-5;
        shift=tile.tint+patch*4;
        if(checker){
          if((row+Math.floor(x*8/n))%2){value*=.72;shift-=20;}
          else shift+=9;
        }
      }else if(kind==='sand'){
        const wind=Math.sin((x*21+y*2)*2*Math.PI/n+patch*3+cloud*4);
        value=213+wind*5+grain*43+speck*29+cloud*21+patch*18;
        if(speck*grain>.18)value-=36;
        shift=7+grain*9+cloud*6;
      }else if(gravel){
        value=210+cloud*27+patch*25+grain*66+speck*29;shift=patch*10+grain*9;
      }else if(road){
        // Aggregate, binder and small patches of discolouration. Tyre tracks
        // are placed along lanes separately, never repeated across the road.
        value=205+grain*62+cloud*34+patch*18+speck*22;
        if(grain<-.425)value-=50;
        if(grain>.35)value+=18;
        shift=cloud*8+grain*11;
      }else if(kind==='grass'){
        value=205+grain*61+cloud*57+patch*42+speck*27;shift=-cloud*19;
      }else if(kind==='paint'){
        value=225+grain*32+cloud*19+speck*34-(grain+patch*.65<-.42?93:0);
      }else{
        value=220+grain*39+cloud*19+patch*13+speck*21;shift=patch*10;
      }
      rgba[index]=byte(value+shift);rgba[index+1]=byte(value);rgba[index+2]=byte(value-shift);rgba[index+3]=255;
    }
  }
  if(gravel){
    // Grit and small rounded stones, 6 mm to 5 cm, with darker recesses.
    for(let i=0;i<6900;i++){
      const x=random()*n,y=random()*n,r=.51+3.9*random()**3;
      const a=random()*Math.PI,c=Math.cos(a),s=Math.sin(a),squash=.46+random()*.54;
      const tone=random()*115+129,shift=random()*26-13;
      for(let dz=Math.floor(y-r);dz<=y+r;dz++)for(let dx=Math.floor(x-r);dx<=x+r;dx++){
        const u=(dx-x)*c+(dz-y)*s,v=((dz-y)*c-(dx-x)*s)/squash;
        const d=(u*u+v*v)/(r*r);
        if(d>1)continue;
        const k=4*((wrap(dz))*n+wrap(dx));
        const value=tone+(x-dx+y-dz)*32/r-84*d*d;
        rgba[k]=byte(value+shift);rgba[k+1]=byte(value);rgba[k+2]=byte(value-shift);
      }
    }
    function wrap(i){return (i+n)%n;}
  }
  return {rgba,n};
}
export function pavingTexture(kind){
  if(!samples.has(kind))samples.set(kind,develop(kind));
  const {rgba,n}=samples.get(kind);
  const map=new T.DataTexture(rgba,n,n);
  map.name='Pavimento · '+kind;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.anisotropy=4;map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
}
