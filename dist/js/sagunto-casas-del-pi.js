// Display-only residual of OSM 1425386115 after subtraction of the local
// cadastral union. Raw street, parcel and collision geometry are unchanged.
const PI7_RESIDUAL=[
 [-.2828838,39.6797975],[-.2829169,39.6798068],[-.2829024,39.6798374],
 [-.2828952,39.6798532],[-.2829065,39.6798283],[-.282877,39.6798199],
 [-.2828769299,39.6798200562],[-.2828399069,39.6798096195],[-.2828402,39.679809],
 [-.2828312809,39.679807176],[-.2828289,39.6798065],[-.2828290952,39.6798060022],
 [-.2828317,39.6798065],[-.2828741,39.6798189],[-.2828838,39.6797975],
];
export function piVisualFootprint(b){
 return String(b.id)==='1425386115'?{...b,coordinates:PI7_RESIDUAL,holes:[],roofShape:'flat'}:b;
}
export function creuPavement(road,latitude){
 const id=String(road.osmId??road.id).replace(/^way\//,'').split(':')[0];
 return id==='163061719'&&latitude>=39.68017&&latitude<=39.68086;
}
