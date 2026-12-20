import {streetHouse} from './street-house.js';
import {sign} from './street-building.js';

// The three 2024 towers replace a single parent in the August municipal file.
// The two eastern towers and both western blocks are newer WFS registrations.
// The repeated corners project alternately, rather than forming solid columns.
export const nogueraParts=new Set(Array.from({length:24},(_,i)=>'cat-8345901YJ3984N_part'+(i+1)+'-0'));
export const galianoLots=[
  {id:'allegro',origin:[8107.13,601.42],bearing:.3103,bounds:[-27,-36.94,78.6,32.06],name:'Alcalà Galiano · Allegro'},
  {id:'primera',origin:[8205.65,654.60],bearing:.3103,bounds:[-20.4,-58.36,74.82,11.38],name:'Alcalà Galiano · Noguera I'},
  {id:'segunda',origin:[8388.20,713.13],bearing:.3103,bounds:[-17.63,-57.93,36.37,10.96],name:'Alcalà Galiano · Noguera II'}
];
const white=0xf5f2e8, pale=0xe6e1d7, sand=0xc6b7a3, iron=0x535555, ink=0x48494c,
  line=0x959b99, plants=0x708849, tile=0xd4cbb9;

function noguera(b,x,z,late,seed){
  const {box,wall,pv,compact}=b;
  const span=late?11.60:11.87,depth=5.39,pitch=3.082,top=8*pitch;
  const tint=[0xe6e5de,0xd1d3d1,0xc0caca];
  // Continuous bronze band behind the projecting white concrete.
  box(x,top/2-.62,z,span*2,top+1.24,2*depth,ink);
  box(x+.56,top/2,z-6.675,3.012,top-.12,3.34,pale);
  for(const s of [-1,1]){
    const long=wall(x,z+s*depth,s,0),end=wall(x+s*span,z,0,-s);
    for(let n=0;n<8;n++){
      const y=n*pitch,phase=(n+seed+(s<0?1:0))%2;
      const c=phase?1:-1;
      long.bar(0,y+.53,.04,span*2+.08,1.38,.21,white);
      end.bar(0,y+.53,.063,depth*2+.073,1.38,.19,white);
      for(let j=0;j<9;j++){
        const u=(j-4)*2.595;
        if(s<0&&Math.abs(u)<2)continue;
        const terrace=Math.abs(u)>7.7;
        long.pane(u,y+(terrace?1.69:2.017),.029,terrace?2.19:1.425,terrace?2.26:1.413,
          9+(n*7+j*3+seed+(s>0?1:0))%8,tint[(j+n+seed)%3]);
      }
      for(const u of [-3.35,0,3.35]){
        end.pane(u,y+1.855,.029,u===0?1.24:2.42,u===0?1.57:1.971,11+((seed+n+Math.sign(u)*2+8)%5));
      }
      const wing=late?3.16:3.09,reach=2.945;
      // The wings are real floor slabs. Cut the corners back on the
      // shorter faces to allow a view through both sides of each terrace.
      const offset=span-4.36;
      const u=c*(offset+wing*.5),wide=8.72+wing;
      long.bar(u,y+.066,reach*.5+.07,wide,.262,reach+.18,pale);
      long.bar(u,y+.391,reach+.145,wide,.68,.161,white);
      long.bar(u-c*wide*.5,y+.604,reach*.5,.144,1.203,reach+.14,white);
      long.rail(u,y+.677,reach+.138,wide-.16,.51);
      const side=c===1?end:wall(x-s*span,z,0,s);
      const mid=-c*(depth-1.955);
      side.bar(mid,y+.053,wing*.5,3.91,.236,wing,pale);
      side.bar(mid-c*(reach+.177)*.5,y+.362,wing-.029,3.946+reach,.623,.173,white);
      side.rail(mid-c*reach*.5,y+.622,wing-.037,3.86+reach,.567);
      side.bar(-c*(depth-3.892),y+.583,wing*.5,.145,1.164,wing,white);
      // A recessed second corner leaves open air between the returns.
      if(n!==7){
        const opposite=-c*(span-4.41);
        long.bar(opposite,y+.055,.65,8.79,.235,1.477,pale);
        long.bar(opposite,y+.568,1.332,8.79,1.428,.165,white);
        long.bar(-c*(span-8.74),y+.492,.65,.16,1.221,1.32,white);
      }
    }
    const crown=late?7.22:8.84;
    long.bar(0,top+.085,.038,span*2+.38,.34,.29,pale);
    long.bar(0,top+.58,.052,span*2+.31,.967,.199,white);
    end.bar(0,top+.483,.067,depth*2+.33,1.14,.198,white);
    if(!compact){
      const pent=wall(x,z+s*4.68,s,0);
      for(let j=-2;j<=2;j++)pent.pane(j*2.52,top+1.44,.023,1.94,1.82,13+(j+3)%4);
    }
    box(x,top+2.613,z+s*4.703,crown*2+.254,.48,.227,white);
  }
  const cap=late?7.22:8.84;
  box(x,top+.046,z,span*2,.24,10.89,tile);
  box(x,top+1.381,z,cap*2,2.638,9.36,pale);
  box(x,top+2.72,z,cap*2+.31,.23,9.6,white);
  box(x+.56,top+1.607,z-5.708,2.928,3.295,5.27,pale);
  if(!late)box(x+.57,top+3.32,z-3.22,2.912,3.37,9.77,0xc8c6ba);
  box(x+.51,top+(late?3.307:5.058),z-(late?5.708:3.22),3.12,.16,late?5.43:10,white);
  // Light wells and plant racks are visible from the aerial camera.
  for(const s of [-1,1]){
    box(x+s*(cap-2.234),top+2.924,z-.21,2.57,.22,6.51,0xb3b4ad);
    if(!compact)for(let k=-1;k<=1;k++)box(x+s*(cap-2.234),top+3.172,z-.21+k*1.827,1.38,.442,1.18,0x939699);
  }
  if(!compact)pv(x-.99,top+2.843,z+2.28,2,2,.81);
}

function allegro(b,x,z,half,turn){
  const {box,wall,pv,compact}=b;
  const pitch=3.13,h=pitch*8,white=0xe8e5de;
  const slab=turn?(u,y,v,w,t,d,c)=>box(x-v,y,z+u,d,t,w,c):(u,y,v,w,t,d,c)=>box(x+u,y,z+v,w,t,d,c);
  slab(0,h/2-.61,0,2*half-6.79,h+1.22,12.42,white);
  for(const s of [-1,1]){
    const f=turn?wall(x-s*6.21,z,0,s):wall(x,z+s*6.21,s,0);
    const end=turn?wall(x,z+s*(half-3.394),s,0):wall(x+s*(half-3.394),z,0,-s);
    const w=half-3.49;
    const nx=turn?5:4;
    for(let n=0;n<8;n++){
      const y=n*pitch;
      for(let i=0;i<nx;i++){
        const width=2*w/nx,u=width*(i+.5-nx*.5),terrace=i===0||i===nx-1||n%3!==0;
        const pos=i===0?-.75:i===nx-1?.75:0;
        for(const v of [-1,1]){
          f.pane(u+v*width*.226,y+1.592,.024,v===1?2.46:1.36,v===1?2.292:1.508,
            9+(n*3+7*i+(v>0?1:0)+(s<0?3:0))%8);
        }
        if(!terrace)continue;
        const wing=width-.279+Math.abs(pos)*2,proj=i===0||i===nx-1?2.94:2.12;
        f.bar(u+pos,y+.023,proj*.5,wing,.258,proj,white);
        f.rail(u+pos,y+.111,proj-.021,wing,1.047);
        f.bar(u+pos+(i%2?1:-1)*(wing/2-.15),y+1.557,proj*.43,.216,2.902,proj*.888,white);
        if(n===7)f.bar(u+pos,h-.127,proj*.46,wing,.23,proj*.924,sand);
      }
      for(const u of [-3.37,-1.35,1.35,3.37])end.pane(u,y+1.737,.024,1.33,1.593,9+(n*3+Math.ceil(u)+9)%8);
      end.bar(0,y+.34,.113,12.56,.31,.29,pale);
    }
    f.bar(0,h+.514,-.06,w*2+.16,1.06,.21,white);
    for(const u of [-w*.58,w*.58]){
      f.bar(u,h+1.338,-2.638,w*.68,2.66,4.27,white);
      f.pane(u,h+1.478,-.483,2.13,1.975,14);
    }
    f.bar(0,h+1.22,-5.51,w*1.86,2.995,5.38,pale);
    for(const v of [-1,1])slab(v*(half-2.32),h*.5,4.89*s,2.31,h,2.44,white);
  }
  slab(0,h+.058,0,2*half-6.64,.173,12.5,line);
  slab(0,h+2.878,0,2*half-8.75,.373,8.09,pale);
  if(!compact){
    pv(x,h+3.133,z,turn?6:14,turn?8:3);
    for(const v of [-1,1])slab(v*half*.503,h+3.568,0,2.7,.98,3.284,line);
  }
}

function edge(b,x,z,u,v,door=false){
  const {L,bar,plane}=b.wall((x+u)/2,(z+v)/2,u-x,v-z);
  bar(0,-.116,0,L,2.01,.196,pale);
  bar(0,.928,0,L,.126,.25,white);
  const k=Math.round(L/4.2);
  for(let i=0;i<=k;i++)bar((i/k-.5)*L,1.352,0,.137,1.2,.159,iron);
  if(!b.compact){
    for(let i=0;i<9;i++)bar(0,1.024+i*.112,0,L,.075,.075,iron);
  }else bar(0,1.467,0,L,.927,.084,0x5b6262);
  if(door){
    const u=L*.275;
    bar(u,1.235,.27,6.43,2.745,.739,white);
    bar(u,1.097,.661,5.72,2.308,.115,ink);
    for(let i=0;i<9;i++)plane(u,.124+i*.256,.729,5.681,.019,line);
    bar(u,2.582,.976,6.7,.201,1.63,pale);
    bar(u+3.44,1.26,.21,1.14,2.81,.948,0x8a877e);
  }
}

function gardens(b,site){
  const [a,k,r,f]=site.bounds,{box,pool}=b;
  box((a+r)/2,-.54,(k+f)/2,r-a,1.117,f-k,0x8c975d);
  edge(b,a,f,r,f,true);
  edge(b,r,k,a,k);
  edge(b,a,k,a,f);
  edge(b,r,f,r,k);
  const first=site.id==='primera';
  if(first){
    box(50,.078,-2.5,35,.10,14.25,tile);
    box(51,.091,-16.24,30,.14,7.8,plants);
    box(26.4,.051,-24.12,4,.083,70,pale);
    pool(50.74,.146,-2.64,24.94,7.95);
    pool(68.46,.146,-2.66,2.966,7.96);
    box(11.62,1.269,9.49,14.23,2.741,2.24,white);
    box(13.68,1.159,10.63,9.15,2.334,.16,ink);
    sign(b.face,'NOGUERA',13.84,1.537,10.727,3.053,.325,pale);
  }else if(site.id==='segunda'){
    box(29.35,.067,-1.54,12,.123,22,tile);
    pool(29.85,.137,-1.54,7.953,15.954);
    box(32.58,1.494,-38.3,7.21,3.043,14.211,pale);
    box(32.58,3.11,-38.3,7.39,.223,14.387,sand);
    box(-14.97,1.307,-20.4,5.04,2.94,4.59,pale);
    box(3.43,.092,-18.68,41.28,.152,2.7,tile);
    for(const s of [-1,1])box(s*13.4,.5,9.668,5.97,.851,1.083,plants);
  }else{
    box(43.06,.072,20.097,24,.141,15.01,tile);
    pool(46.015,.159,20.11,12.97,9.476);
    pool(34.976,.159,20.11,2.955,9.47);
    box(66.95,1.369,26.91,15.63,3.181,9.607,white);
    box(66.95,2.981,26.91,15.84,.22,9.817,sand);
    box(22.5,.098,20.18,7.03,.115,10.27,0xd7b784);
    box(19.34,.058,-1.62,4.082,.127,65,tile);
  }
}

export function buildGaliano(options,site){
  const b=streetHouse(options,site);
  gardens(b,site);
  b.section('patios');
  if(site.id==='allegro'){
    allegro(b,0,0,25.2,true);
    allegro(b,46.16,-16.46,20.12,false);
  }else{
    const late=site.id==='segunda';
    noguera(b,0,0,late,1);
    noguera(b,late?10.21:-.09,-36.90,late,2);
    if(!late)noguera(b,51.86,-36.91,false,3);
  }
  b.section('bloques');
  return b.finish();
}
