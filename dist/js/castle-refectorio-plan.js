// OSM wall 82898193 supplies the wall feet. The higher cap in the oblique
// ortho is displaced towards the camera and is unsuitable as a foundation.
export const refectorioWall = [
 [-.2780262,39.6759438],[-.2780270,39.6759109],[-.2782977,39.6758889],
 [-.2783692,39.6758838],[-.2785117,39.6757461],[-.2785652,39.6757194]
];
export const towerNeck=[[-.2785652,39.6757194],[-.2785597,39.6756708]];
export const towerReturn=[towerNeck[1],[-.2785090,39.6755345]];
export const towerFocus=[-.278610,39.675688];
export const centralBounds=[
 [-.27872,39.67580],[-.27853,39.67599],[-.27798,39.676035],[-.27787,39.67597],
 [-.27791,39.67558],[-.27838,39.67540],[-.27872,39.67546],[-.27876,39.67566]
];
// Visible low edges and disconnected scatter are read from PNOA. No closed
// room or stratigraphic date can be inferred from these pale traces alone.
export const centralTraces=[
 [[-.2783081,39.6758508],[-.2782989,39.6758180],[-.2781306,39.6758357]],
 [[-.2784833,39.6757274],[-.2783710,39.6757478],[-.2783241,39.6757567]],
 [[-.2782875,39.6757629],[-.2781913,39.6757745]],
 [[-.2787524,39.6757407],[-.2786917,39.6758055],[-.2786528,39.6758393]]
];
export const navePlan=[
 [-.2781942,39.6757759],[-.2780150,39.6758183],[-.2780000,39.6757684],
 [-.2780567,39.6757563],[-.2779987,39.6755949],[-.2780537,39.6755903],
 [-.2780695,39.6756269],[-.2781315,39.6755974]
];
export const centralFeatures=[
 {id:'torre-moneda',kind:'tower',coordinates:towerFocus,radiusM:3,period:'medieval'},
 {id:'refectorio-lienzo',kind:'trace',coordinates:refectorioWall.slice(1),closed:false},
 {id:'refectorio-retorno',kind:'trace',coordinates:towerReturn,closed:false},
 {id:'refectorio-nave',kind:'building',coordinates:navePlan},
 ...centralTraces.map((coordinates,i)=>({id:'refectorio-vestigio-'+i,kind:'trace',coordinates,closed:false}))
];

export const southCurtain=[
 [-.2785208,39.6755326],[-.278509,39.6755345],[-.2784054,39.675551],[-.2783718,39.6755606],
 [-.2782684,39.6755837],[-.2781935,39.6755997],[-.2781234,39.6755831],[-.2779987,39.6755949]
];
const southernSegments=new Set(southCurtain.slice(1).map((b,i)=>southCurtain[i].join(',')+'>'+b.join(',')));
export const isRefectorioPerimeter=(a,b)=>southernSegments.has(a.join(',')+'>'+b.join(','));
centralFeatures.push({id:'refectorio-sur',kind:'trace',coordinates:southCurtain,closed:false});
