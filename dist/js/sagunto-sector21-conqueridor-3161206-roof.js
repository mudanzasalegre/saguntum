// Conqueridor, cadastral body RC3161206 P2 only.
// CNIG MDS 2023 50 cm and an independent PNOA roof view show a continuous
// longitudinal crest and two slopes. These are fitted exterior roof surfaces,
// not a measured facade or a claim about present-day finishes.
// Keep the original three facade bands and their exact opening envelopes;
// the physical eave is supplied by the fitted roof skin and outerHeights.
const ID='cat-3161206YJ3936A_part2-0';
const fine=[[3053.4,-919.5],[3044.8,-919.8],[3044.5,-915.2],[3044.2,-909],[3044,-904.9],[3052.6,-904.7]];
const coarse=[[3053.5,-919.5],[3045,-920],[3044,-905],[3052.5,-904.5]];
const baseX=3048.7,baseZ=-912.25,peak=60.292322455309765;
const nx=-0.9992880232478578,nz=-0.037728591192738074,baseC=0.21990940462691708,gradient=0.3672348509178973;
const same=(a,b)=>Math.abs(a-b)<.00001;
export function conqueridor3161206Roof({id,mode,height,rings,usage,levels,fabric,profile,x,z,groundHigh,floor,stockTop,coarseFacade,coarseTint,roofColor,styleFamily}){
  if(id!==ID||height!==10||rings.length!==1||profile!=null||
    ![x,z,groundHigh,floor,stockTop].every(Number.isFinite))return null;
  const aerial=mode==='aerial',expected=aerial?coarse:fine;
  if(mode!=='street'&&!aerial||rings[0].length!==expected.length||
    !expected.every((p,i)=>p.every((v,k)=>v===rings[0][i][k])))return null;
  if(aerial){
    if(usage!==0||coarseFacade!==24||coarseTint!==12299162||
      !same(x,3048.75)||!same(z,-912.25)||!same(floor,49)||!same(groundHigh,49)||!same(stockTop,59))return null;
  }else if(usage!=='residential'||levels!==3||roofColor!=='#bbab9a'||styleFamily!==1||
    fabric?.[0]!==ID||fabric[1]!=='s/c/s/c/s/f'||fabric[2]?.[0]!==5||fabric[2][1]!==.562||
    fabric[3]!==null||fabric[4]!==1956||fabric[5]!=='e3346l'||
    !same(x,baseX)||!same(z,baseZ)||!same(floor,49)||!same(groundHigh,49)||!same(stockTop,59))return null;
  const ridge=baseC-(x-baseX)*nx-(z-baseZ)*nz,shape=[nx,nz,ridge,gradient];
  const at=p=>peak-Math.abs((p[0]-x)*nx+(p[1]-z)*nz-ridge)*gradient;
  if(Math.min(...expected.map(at))<=groundHigh+.5)return null;
  // The documented three-storey footprint uses a nominal band datum of 59.
  // The exact stock upper recess head is 58.323; require physical roof
  // clearance above it at both tips of the street-facing edge.
  if(!aerial&&(Math.min(at(fine[5]),at(fine[0]))<58.55||Math.abs(at(fine[5])-at(fine[0]))>.11))return null;
  return {peak,profile:shape,eaves:aerial?null:stockTop,storeys:3};
}

// The generic near-detail admission test uses a conservative .87-band cap.
// On this exact three-storey body the original emitted top-floor pieces
// reach at most 58.439 m (stock CPU fixture), below the new minimum physical
// front eave 58.587 m. Use a still-conservative .85-band envelope for this
// face only; actual topAtBay remains the hard physical clearance test.
export function conqueridor3161206UpperHead(r,edge,level){
  if(r.id!==ID||r.classic||edge!==5||level!==2||r.style!==1||r.year!==1956||
    !same(r.floor,49)||!same(r.eaves,59)||!same(r.storey,10/3)||!same(r.roof,peak)||
    r.seed!==502||r.spacing!==3.42||r.rings?.length!==1||r.rings[0].length!==fine.length||
    !fine.every((p,i)=>p.every((v,k)=>v===r.rings[0][i][k]))||
    r.edgeKinds?.join('/')!=='sss/c/ss/c/sss/ffpf'||
    r.outerEdges?.join(',')!=='false,false,false,false,false,true'||
    r.outerGround?.length!==6||![49,48.9,48.9,49,49,49].every((v,i)=>same(r.outerGround[i],v))||
    r.outerHeights?.length!==6||
    !fine.every((p,i)=>same(r.outerHeights[i],
      peak-Math.abs((p[0]-baseX)*nx+(p[1]-baseZ)*nz-baseC)*gradient))||
    r.facadeVisualCeiling!==undefined||r.facadeFloors!==undefined||r.noPortalFrame!==undefined)return null;
  return r.floor+(level+.85)*r.storey;
}
