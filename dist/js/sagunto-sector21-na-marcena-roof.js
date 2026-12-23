// Na Marcena 32, cadastral body P3 only. Shared absolute CNIG 2023
// orthometric ridge; ICV 2025 confirms the roof outline, and PEP III p76 /
// July 2018 panorama corroborate two visible floors and the entrance layout.
// The fit is interpretative, not a measured facade or a present-day survey.
const ID='cat-3258921YJ3935G_part3-0';
const fine=[[3165.8,-666.9],[3158,-668.1],[3157.3,-662.3],[3165.1,-661.2]];
const coarse=[[3166,-667],[3158,-668],[3157.5,-662.5],[3165,-661]];
const peak=69.04349547,nx=.9988250489223036,nz=.048461548111443424,
  gradient=.3166856662110462,baseX=3161.55,baseZ=-664.65,baseC=-.26063639140188927;
export function naMarcena32Roof({id,mode,rings,height,levels,usage,fabric,profile,x,z,groundHigh,floor,stockTop,coarseFacade,coarseTint}){
  if(id!==ID||height!==7||rings.length!==1||profile!=null||
    !Number.isFinite(groundHigh)||!Number.isFinite(floor))return null;
  const aerial=mode==='aerial',expected=aerial?coarse:fine;
  if(mode!=='street'&&!aerial||rings[0].length!==4||!expected.every((p,i)=>p.every((v,k)=>v===rings[0][i][k])))return null;
  if(aerial){
    if(usage!==0||coarseFacade!==8||coarseTint!==11775392||Math.abs(x-3161.75)>.001||
      Math.abs(z+664.5)>.001||Math.abs(floor-62.60)>.015||Math.abs(groundHigh-62.75)>.015||Math.abs(stockTop-69.60)>.015)return null;
  }else if(usage!=='residential'||levels!==2||fabric?.[0]!==ID||fabric[1]!=='s/s/s/f'||
    fabric[2]?.[0]!==3||fabric[2][1]!==.5||fabric[3]!==null||fabric[4]!==1889||fabric[5]!=='edc5'||
    Math.abs(x-baseX)>.001||Math.abs(z-baseZ)>.001||Math.abs(floor-62.64)>.015||
    Math.abs(groundHigh-62.72)>.015||Math.abs(stockTop-69.64)>.015)return null;
  const crest=baseC-(x-baseX)*nx-(z-baseZ)*nz,shape=[nx,nz,crest,gradient];
  const at=p=>peak-Math.abs((p[0]-x)*nx+(p[1]-z)*nz-crest)*gradient;
  if(Math.min(...expected.map(at))<=groundHigh+.5)return null; // no clamped fit
  // Eave average on the documented east frontage; preserve both floors.
  const eave=(at(expected[0])+at(expected[3]))*.5;
  if(!aerial&&(eave-floor<4.9||eave-floor>5.3))return null;
  return {peak,profile:shape,eave,storeys:2};
}
