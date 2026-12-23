// José Lerma 13, RC 3259009 P2 only. CNIG 2023 absolute ridge fit,
// independently contrasted with the PNOA roof crop and two August 2022
// frontage views. The official CartoCiudad address locates the entrance;
// its offset from the stock bay centre is a separate facade study.
// Preserve both generic levels and existing horizontal opening layout here.
const ID='cat-3259009YJ3935G_part2-0';
const fine=[[3091.5,-718],[3084.7,-719],[3084.3,-710.4],[3084.1,-706.9],[3090.6,-705.9]];
const coarse=[[3091.5,-718],[3084.5,-719],[3084,-707],[3090.5,-706]];
const peak=64.96383050933163,nx=-.18840053841565807,nz=.9820922752596571,
 gradient=.3519179314876933,baseX=3087.8,baseZ=-712.45,baseC=-1.7383006596096653;
export function joseLerma13Roof({id,mode,rings,height,levels,usage,fabric,profile,x,z,groundHigh,floor,stockTop,coarseFacade,coarseTint}){
 if(id!==ID||height!==7||rings.length!==1||profile!=null||
  ![x,z,groundHigh,floor,stockTop].every(Number.isFinite))return null;
 const aerial=mode==='aerial',expected=aerial?coarse:fine;
 if(mode!=='street'&&!aerial||rings[0].length!==expected.length||
  !expected.every((p,i)=>p.every((v,k)=>v===rings[0][i][k])))return null;
 if(aerial){
  if(usage!==0||coarseFacade!==24||coarseTint!==11314069||Math.abs(x-3087.75)>.001||
   Math.abs(z+712.5)>.001||Math.abs(floor-57.8)>.015||
   Math.abs(groundHigh-57.875)>.015||Math.abs(stockTop-64.8)>.015)return null;
 }else if(usage!=='residential'||levels!==2||fabric?.[0]!==ID||
  fabric[1]!=='f/s/s/c/s'||fabric[2]?.[0]!==0||fabric[2][1]!==.625||
  fabric[3]!==null||fabric[4]!==1952||fabric[5]!=='ee4c5'||
  Math.abs(x-baseX)>.001||Math.abs(z-baseZ)>.001||Math.abs(floor-57.26)>.015||
  Math.abs(groundHigh-57.885)>.015||Math.abs(stockTop-64.26)>.015)return null;
 const crest=baseC-(x-baseX)*nx-(z-baseZ)*nz,shape=[nx,nz,crest,gradient];
 const at=p=>peak-Math.abs((p[0]-x)*nx+(p[1]-z)*nz-crest)*gradient;
 if(Math.min(...expected.map(at))<=groundHigh+.5)return null;
 // Front e0 eave controls storey height; do not move the stock portal or
 // infer new facade cuts from a location point or historical photograph.
 const eave=aerial?null:(at(expected[0])+at(expected[1]))*.5;
 if(!aerial&&(eave-floor<6.0||eave-floor>6.4||Math.abs(at(expected[0])-at(expected[1]))>.14))return null;
 return {peak,profile:shape,eave,storeys:2};
}
