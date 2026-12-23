// Bon Succés, two independent cadastral roof bodies only.
// CNIG MDS 2023 50 cm, interior buffered cells, and cached PNOA roof imagery
// support two transverse crests. Preserve both original facade bands, the
// existing footprint, and the original appearance of the lower walls.
const bodies={
  "cat-3259433YJ3935G_part2-0": {
    "near": [
      [
        3107.7,
        -752.7
      ],
      [
        3106.8,
        -757.3
      ],
      [
        3105.9,
        -761.6
      ],
      [
        3102.2,
        -761.3
      ],
      [
        3100.5,
        -761.2
      ],
      [
        3101.2,
        -752.3
      ]
    ],
    "far": [
      [
        3107.5,
        -752.5
      ],
      [
        3106,
        -761.5
      ],
      [
        3100.5,
        -761
      ],
      [
        3101,
        -752.5
      ]
    ],
    "height": 6,
    "levels": 2,
    "roofColor": "#a79d92",
    "style": 0,
    "fabric": [
      "cat-3259433YJ3935G_part2-0",
      "s/s/c/s/s/f",
      [
        5,
        0.625
      ],
      null,
      1920,
      "mdccdm"
    ],
    "nearCoords": [
      3104.1,
      -756.95,
      52.08000000000001,
      52.52500000000001,
      58.08000000000001
    ],
    "farCoords": [
      3104,
      -757,
      52.125,
      52.525000000000006,
      58.125
    ],
    "farType": [
      0,
      8,
      10984850
    ],
    "fit": [
      0.06872747197946136,
      0.9976354718008539,
      0.4947189794151099,
      0.30115580138011455,
      60.34393131126349
    ],
    "front": 5
  },
  "cat-3259434YJ3935G_part2-0": {
    "near": [
      [
        3101.2,
        -752.3
      ],
      [
        3100.5,
        -761.2
      ],
      [
        3097.8,
        -761.2
      ],
      [
        3094.7,
        -761.2
      ],
      [
        3090.6,
        -761.3
      ],
      [
        3090.4,
        -760.1
      ],
      [
        3089.5,
        -752.3
      ]
    ],
    "far": [
      [
        3101,
        -752.5
      ],
      [
        3100.5,
        -761
      ],
      [
        3090.5,
        -761.5
      ],
      [
        3089.5,
        -752.5
      ]
    ],
    "height": 6,
    "levels": 2,
    "roofColor": "#b2ac9c",
    "style": 0,
    "fabric": [
      "cat-3259434YJ3935G_part2-0",
      "s/s/c/s/s/s/f",
      [
        6,
        0.583
      ],
      null,
      1920,
      "dklkllk"
    ],
    "nearCoords": [
      3095.35,
      -756.8,
      52.52500000000001,
      52.900000000000006,
      58.52500000000001
    ],
    "farCoords": [
      3095.25,
      -757,
      52.75,
      52.900000000000006,
      58.75
    ],
    "farType": [
      0,
      8,
      11709596
    ],
    "fit": [
      -0.036256190147559667,
      0.9993425282034103,
      0.3231672362915967,
      0.35018933341633046,
      60.71756796072975
    ],
    "front": 6
  }
};
const same=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<.00001;
const vector=(a,b)=>a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function bonSuccesMeasuredRoof({id,mode,height,rings,usage,levels,fabric,profile,x,z,groundHigh,floor,stockTop,coarseFacade,coarseTint,roofColor,styleFamily}){
  const cfg=Object.hasOwn(bodies,id)?bodies[id]:null;
  if(!cfg||height!==cfg.height||rings.length!==1||profile!=null)return null;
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
  if(Math.min(...expected.map(at))<=stockTop+.1)return null;
  // Both fitted front eaves are above the existing wall-band datum.
  // Leave the datum and two original stories untouched: no new openings.
  return {peak,profile:[nx,nz,crest,gradient],eaves:stockTop,storeys:cfg.levels};
}
