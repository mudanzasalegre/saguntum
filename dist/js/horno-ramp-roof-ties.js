// A single localized reading of the diagonals visible below the covered
// passage in the Apollonio and Sánchez photographs. Not an as-built tie schedule.
export const HORNO_RAMP_TIE_STYLE=Object.freeze({width:.018,depth:.016,color:'#687371',sideClearance:.05});
export function hornoRampRoofTies(point,rampY,head,width,ribs){
 if(!Number.isInteger(ribs)||ribs<4||!(head>2&&width>2))return [];
 const from=(ribs-3)/ribs,to=(ribs-2)/ribs,edge=width/2-HORNO_RAMP_TIE_STYLE.sideClearance;
 const at=(t,u,drop)=>{const p=point(t,u);return [p.x,rampY(t)+head-drop,p.z];};
 return [[at(from,-edge,.036),at(to,edge,.036)],[at(from,edge,.045),at(to,-edge,.045)]];
}
