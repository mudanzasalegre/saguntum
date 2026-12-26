// Aqüeducte — cadastral body RC3259023 P3 only.
// CNIG MDS 2023 50 cm supports a two-slope section; cached PNOA
// confirms the separate roof body and original outline. This is a fitted
// visible surface, not a measured facade or a claim about present-day finishes.
// Keep the original eave datum and both existing floors/openings when the
// fitted east-west front eave agrees with that datum.
const ID='cat-3259023YJ3935G_part3-0';
const fine=[[3102.4,-674.4],[3103,-677.9],[3097,-678.2],[3094.1,-678.3],[3093.9,-678.3],[3092.8,-670.2],[3101.7,-669.9]];
const coarse=[[3101.5,-670],[3103,-678],[3094,-678.5],[3093,-670]];
const baseX=3097.9,baseZ=-674.1,peak=70.21971167133907;
const nx=-0.044204835569670815,nz=0.9990224884917548,baseC=0.0748617492565629,gradient=0.28674685391022214;
const same=(a,b)=>Math.abs(a-b)<.00001;
export function aqueducteRoof3259023({id,mode,height,rings,usage,levels,fabric,profile,x,z,groundHigh,floor,stockTop,coarseFacade,coarseTint,roofColor,styleFamily}){
  if(id!==ID||height!==7||rings.length!==1||profile!=null||
    ![x,z,groundHigh,floor,stockTop].every(Number.isFinite))return null;
  const aerial=mode==='aerial',expected=aerial?coarse:fine;
  if(mode!=='street'&&!aerial||rings[0].length!==expected.length||
    !expected.every((p,i)=>p.every((v,k)=>v===rings[0][i][k])))return null;
  if(aerial){
    if(usage!==0||coarseFacade!==8||coarseTint!==10919572||
      !same(x,3098)||!same(z,-674.25)||!same(floor,63)||!same(groundHigh,63.1)||!same(stockTop,70))return null;
  }else if(usage!=='residential'||levels!==2||roofColor!=='#a69e94'||styleFamily!==0||
    fabric?.[0]!==ID||fabric[1]!=='s/c/s/s/s/f/s'||fabric[2]?.[0]!==5||fabric[2][1]!==.5||
    fabric[3]!==null||fabric[4]!==1910||fabric[5]!=='m5654ce'||
    !same(x,baseX)||!same(z,baseZ)||!same(floor,62.06)||!same(groundHigh,63.115)||!same(stockTop,69.06))return null;
  const ridge=baseC-(x-baseX)*nx-(z-baseZ)*nz,shape=[nx,nz,ridge,gradient];
  const at=p=>peak-Math.abs((p[0]-x)*nx+(p[1]-z)*nz-ridge)*gradient;
  if(Math.min(...expected.map(at))<=groundHigh+.5)return null;
  if(!aerial&&(Math.abs(at(fine[5])-stockTop)>.035||Math.abs(at(fine[6])-stockTop)>.035))return null;
  return {peak,profile:shape,eaves:aerial?null:stockTop};
}
