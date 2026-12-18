// Grassi–Portaceli, planta +2.90; current photographs towards both aditus.
// Reconcile the existing apron and the two passage floors in the present
// model. The relative heights and strips below are its mesh coordinates,
// not a new archaeological survey or a claim that either access is open.
export const ADITUS_PAVEMENT=Object.freeze({
 centerX:24.4,z:-.8,length:25.8,width:3.8,centerY:-.02,thickness:.23
});
export const ADITUS_APRON_JOIN=Object.freeze({
 apronEnd:11,apronY:.08,proedriaOuter:11.15,
 stageLandingZ:Object.freeze([-2.18,-.66]),
 insideX:ADITUS_PAVEMENT.centerX-ADITUS_PAVEMENT.length/2,
 passageY:ADITUS_PAVEMENT.centerY+ADITUS_PAVEMENT.thickness/2,
 physicalAccess:false
});
export function appendAditusApronJoin(batch,key,sign){
 if(sign!==-1&&sign!==1)throw new RangeError('Aditus side must be −1 or 1');
 const G=ADITUS_APRON_JOIN,P=ADITUS_PAVEMENT,points=[];
 const low=P.z-P.width/2,high=P.z+P.width/2;
 function strip(z0,z1,x0,x1){
  const A=[sign*x0,G.apronY,z0],B=[sign*x1,G.apronY,z1];
  const C=[sign*G.insideX,G.passageY,z1],D=[sign*G.insideX,G.passageY,z0];
  points.push(...(sign>0?[...A,...B,...C,...A,...C,...D]:[...A,...C,...B,...A,...D,...C]));
 }
 // The two stage stairs already have pads here. Keep their stones,
 // sill-height and projected faces rather than burying them under a slab.
 strip(low,G.stageLandingZ[0],G.apronEnd,G.apronEnd);
 strip(G.stageLandingZ[1],0,G.apronEnd,G.apronEnd);
 // Slip a short hidden lip under the faceted proedria wall. All visible
 // tops stay outside the stone ring, and no new volume fills the side.
 const wall=z=>Math.sqrt(G.proedriaOuter**2-z*z)-.015;
 for(let i=0;i<8;i++){
  const a=high*i/8,b=high*(i+1)/8;
  strip(a,b,wall(a),wall(b));
 }
 batch.raw(key,points);
 return {side:sign>0?'east':'west',triangles:points.length/9,
  drawnAs:'visual floor join only',physicalAccess:false};
}
