// Mestre Granados, one cadastral roof body RC3259402 P2.
// CNIG MDS 2023 50 cm and cached PNOA roof imagery support the transverse
// crest. A14-point footprint and the packed aerial notch are preserved.
// These are exterior fitted roof surfaces, not surveyed façade dimensions.
const ID='cat-3259402YJ3935G_part2-0';
const cfg={
  "near": [
    [
      3050.6,
      -776
    ],
    [
      3050.8,
      -778.5
    ],
    [
      3050.8,
      -779.6
    ],
    [
      3053.8,
      -779.4
    ],
    [
      3053.6,
      -778.2
    ],
    [
      3053.4,
      -775.8
    ],
    [
      3055.5,
      -775.6
    ],
    [
      3055.6,
      -776.6
    ],
    [
      3056.4,
      -786.5
    ],
    [
      3048.9,
      -787.1
    ],
    [
      3048.4,
      -783.4
    ],
    [
      3048,
      -780.4
    ],
    [
      3047.4,
      -776.4
    ],
    [
      3048.4,
      -776.3
    ]
  ],
  "far": [
    [
      3050.5,
      -776
    ],
    [
      3051,
      -779.5
    ],
    [
      3054,
      -779.5
    ],
    [
      3053.5,
      -776
    ],
    [
      3055.5,
      -775.5
    ],
    [
      3056.5,
      -786.5
    ],
    [
      3049,
      -787
    ],
    [
      3047.5,
      -776.5
    ]
  ],
  "height": 6,
  "levels": 2,
  "roofColor": "#b4a693",
  "style": 0,
  "fabric": [
    "cat-3259402YJ3935G_part2-0",
    "c/s/s/s/c/s/s/s/f/s/s/s/c/s",
    [
      8,
      0.625
    ],
    null,
    1926,
    "lll4bmdedeedtu"
  ],
  "nearCoords": [
    3051.9,
    -781.35,
    50.559999999999995,
    50.915,
    56.559999999999995
  ],
  "farCoords": [
    3052,
    -781.25,
    50.7,
    50.925000000000004,
    56.7
  ],
  "farType": [
    0,
    8,
    11839123
  ],
  "fit": [
    -0.09335308910914086,
    0.9956330653176304,
    -1.383916249662676,
    0.4361280910200783,
    58.08320195231111
  ],
  "front": 8
};
const same=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<.00001;
const vector=(a,b)=>a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function mestreGranados3259402Roof({id,mode,height,rings,usage,levels,fabric,profile,x,z,groundHigh,floor,stockTop,coarseFacade,coarseTint,roofColor,styleFamily}){
  if(id!==ID||height!==cfg.height||rings.length!==1||profile!=null)return null;
  const aerial=mode==='aerial',expected=aerial?cfg.far:cfg.near,coords=aerial?cfg.farCoords:cfg.nearCoords;
  if((mode!=='street'&&!aerial)||rings[0].length!==expected.length||
    !expected.every((p,i)=>p.every((v,k)=>v===rings[0][i][k]))||
    !vector([x,z,floor,groundHigh,stockTop],coords))return null;
  if(aerial){
    if(usage!==cfg.farType[0]||coarseFacade!==cfg.farType[1]||coarseTint!==cfg.farType[2])return null;
  }else if(usage!=='residential'||levels!==cfg.levels||roofColor!==cfg.roofColor||styleFamily!==cfg.style||
    fabric?.[0]!==id||fabric[1]!==cfg.fabric[1]||fabric[2]?.[0]!==cfg.fabric[2][0]||
    fabric[2][1]!==cfg.fabric[2][1]||fabric[3]!==null||fabric[4]!==cfg.fabric[4]||fabric[5]!==cfg.fabric[5])return null;
  const [nx,nz,baseC,gradient,peak]=cfg.fit;
  const crest=baseC-(x-cfg.nearCoords[0])*nx-(z-cfg.nearCoords[1])*nz;
  const at=p=>peak-Math.abs((p[0]-x)*nx+(p[1]-z)*nz-crest)*gradient;
  if(Math.min(...expected.map(at))<=groundHigh+.5)return null;
  // Actual front eave minimum 56.267; existing upper reveal tops 56.056
  // and conservative Near band head 56.17 are below the physical roof.
  // Keep the nominal two-storey bands and no change to lower openings.
  if(!aerial&&(Math.min(at(expected[cfg.front]),at(expected[(cfg.front+1)%expected.length]))<56.25||
    Math.abs(at(expected[cfg.front])-at(expected[(cfg.front+1)%expected.length]))>.06))return null;
  return {peak,profile:[nx,nz,crest,gradient],eaves:stockTop,storeys:cfg.levels};
}
