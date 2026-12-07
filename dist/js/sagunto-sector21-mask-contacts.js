// Measured Atlas rounding contacts only, not a sector-wide mask tolerance.
// Every recorded vertex on both outlines must still match. See the sector 21 audit.
const contacts=Object.freeze({
 "cat-3458208YJ3935G_part3-0":{
  part:[[-0.2799214,39.6786931],[-0.279921,39.6787369],[-0.2799003,39.6787438],[-0.2799005,39.6787556],[-0.2798546,39.6787563],[-0.2798382,39.6786911]],
  mask:[[-0.2798598,39.6785997],[-0.2798632,39.678668],[-0.2798259,39.6786671],[-0.2798304,39.6786909],[-0.2798382,39.6786911],[-0.2798438,39.6787133],[-0.2798035,39.6787221],[-0.2798027,39.6787407],[-0.2797699,39.6787386],[-0.2797737,39.6786584],[-0.2796938,39.6785927],[-0.2795587,39.6785932],[-0.2795196,39.6785882],[-0.2795239,39.6785445],[-0.2795569,39.6785433],[-0.2795576,39.6785257],[-0.2796567,39.6785254],[-0.2796574,39.6785455],[-0.2796894,39.6785448],[-0.2796911,39.6785253],[-0.2797544,39.678525],[-0.2797528,39.6785703],[-0.2797808,39.6785953],[-0.2798068,39.678575],[-0.2798341,39.6785972]]
 },
 "cat-3461608YJ3936A_part2-0":{
  part:[[-0.279194,39.6811132],[-0.2792881,39.68117],[-0.2791665,39.6812781],[-0.2790832,39.6812277],[-0.2791038,39.6812063],[-0.2791493,39.6812332],[-0.2791606,39.6812227],[-0.279177,39.6812328],[-0.2791944,39.6812171],[-0.2791311,39.6811782]],
  mask:[[-0.2790688,39.6810373],[-0.279194,39.6811132],[-0.2790832,39.6812277],[-0.2791665,39.6812781],[-0.2791272,39.6813135],[-0.2789742,39.681219],[-0.2790035,39.6811805],[-0.2789549,39.6811543],[-0.2789987,39.6810957],[-0.2790181,39.6811054],[-0.2790304,39.6810891],[-0.279011,39.6810796],[-0.2790264,39.6810594],[-0.2790451,39.6810678]]
 }
});
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const matches=(actual,expected,project)=>{
 const points=actual.length>1&&distance(actual[0],actual.at(-1))<.001?actual.slice(0,-1):actual;
 const n=points.length;
 if(n!==expected.length)return false;
 const vertices=expected.map(ll=>project(...ll));
 const start=points.findIndex(q=>distance(vertices[0],q)<.001);
 return start!==-1&&[1,-1].some(direction=>vertices.every((v,i)=>distance(v,points[(start+direction*i+n)%n])<.001));
};
export function isSector21MeasuredContact(id,buildingRing,heritageRing,project){
 if(!Object.hasOwn(contacts,id))return false;
 const record=contacts[id];
 return matches(buildingRing,record.part,project)&&matches(heritageRing,record.mask,project);
}
