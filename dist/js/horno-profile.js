// Geometric anchors shared by the distant representation and the v22
// detailed constructor (BOE-A-2024-9526 and the architects' section).
// Registration of the profiles is interpretive, not a measured point cloud.
export const HORNO_FRAME={coordinate:[-.2203074,39.6542918],yaw:5*Math.PI/6};
export const HORNO_METRICS={totalHeight:64.20,interiorHeight:24.5,hearthDiameter:5.5,foundationDiameter:31,foundationHeight:5.6,coolingBoxes:315,coolingRows:21,tuyeres:12,bridgeLevels:[42,51],usefulVolume:458,source:'BOE-A-2024-9526, anexo I, 3.2',survey:false};
export const HORNO_SECTION_PROFILE=[
 {y:1.65,innerRadius:2.75,outerRadius:3.88},
 {y:5.52,innerRadius:2.75,outerRadius:3.88},
 {y:7.92,innerRadius:2.96,outerRadius:4.14},
 {y:10.48,innerRadius:3.46,outerRadius:4.65},
 {y:23.30,innerRadius:1.99,outerRadius:3.16},
 {y:26.15,innerRadius:1.63,outerRadius:2.78}
];
export const HORNO_TOWER={
 x:4.75,z:3.85,bottom:25.5,top:51.1,levels:[28.4,32.8,38.8,42,47.7,51]
};
export const HORNO_SKIP={
 start:[-24.65,.25,0],end:[-1.55,32.8,0],width:3.8,topChordOffset:2.05
};
export const HORNO_BLEEDERS={
 z:[-2.0,2.0],bottom:50.85,joint:54.3,cap:61.65,radius:.82,top:HORNO_METRICS.totalHeight
};
