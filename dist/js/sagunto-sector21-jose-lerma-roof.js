// José Lerma, RC 3259013 P2 only. The 2023 CNIG same-cell roof fit,
// ICV 2025 orthophoto and dated August 2022 street context support a
// gabled cap and two visible levels. Postal number is not verified.
// Existing generic two-bay facade is retained; observed three upper/lower
// bays require separately anchored placement and are not reconstructed here.
const ID='cat-3259013YJ3935N_part2-0';
const fine=[[3118.9,-713.9],[3117.7,-714.1],[3116.7,-706.3],[3116.4,-704.2],
 [3117.1,-704.1],[3121.7,-703.4],[3121.9,-703.3],[3122.4,-706.1],[3123.4,-706],
 [3125.3,-705.7],[3126.1,-710.7],[3126.4,-712.8],[3125.6,-712.9]];
const coarse=[[3126.5,-713],[3117.5,-714],[3116.5,-704],[3122,-703.5],[3122.5,-706],[3125.5,-705.5]];
const peak=65.34062003399067,nx=-.1574494979744602,nz=.9875270404336229,
 gradient=.33435941807734837,baseX=3121.4,baseZ=-708.7,baseC=1.1057698805866554;
export function joseLermaRoof({id,mode,rings,height,levels,usage,fabric,profile,x,z,groundHigh,floor,stockTop,coarseFacade,coarseTint}){
 if(id!==ID||Math.abs(height-7.6)>1e-8||rings.length!==1||profile!=null||
  !Number.isFinite(groundHigh)||!Number.isFinite(floor))return null;
 const aerial=mode==='aerial',expected=aerial?coarse:fine;
 if(mode!=='street'&&!aerial||rings[0].length!==expected.length||
  !expected.every((p,i)=>p.every((v,k)=>v===rings[0][i][k])))return null;
 if(aerial){
  if(usage!==0||coarseFacade!==32||coarseTint!==11971736||Math.abs(x-3121.5)>.001||
   Math.abs(z+708.75)>.001||Math.abs(floor-58.25)>.015||
   Math.abs(groundHigh-58.575)>.015||Math.abs(stockTop-65.85)>.015)return null;
 }else if(usage!=='residential'||levels!==2||fabric?.[0]!==ID||
  fabric[1]!=='f/s/s/s/s/s/s/s/s/s/s/f/f'||fabric[2]?.[0]!==12||fabric[2][1]!==.625||
  fabric[3]!==null||fabric[4]!==1995||fabric[5]!=='d553446ddedcd'||
  Math.abs(x-baseX)>.001||Math.abs(z-baseZ)>.001||Math.abs(floor-57.64)>.015||
  Math.abs(groundHigh-58.59)>.015||Math.abs(stockTop-65.24)>.015)return null;
 const crest=baseC-(x-baseX)*nx-(z-baseZ)*nz,shape=[nx,nz,crest,gradient];
 const at=p=>peak-Math.abs((p[0]-x)*nx+(p[1]-z)*nz-crest)*gradient;
 if(Math.min(...expected.map(at))<=groundHigh+.5)return null;
 // Front e12 eave controls storey height, without changing bay centres.
 const eave=aerial?null:(at(expected[12])+at(expected[0]))*.5;
 if(!aerial&&(eave-floor<5.55||eave-floor>5.85||Math.abs(at(expected[12])-at(expected[0]))>.11))return null;
 return {peak,profile:shape,eave,storeys:2};
}
