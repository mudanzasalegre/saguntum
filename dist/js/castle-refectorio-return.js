// South return of Torre de la Moneda. The plan is intentionally unchanged.
// Approximate cap profile checked from the Burchell 2017 frame and the
// restored fabric photographed in Papeles del Partal (2014, p. 199).
export function buildRefectorioReturn({axis,towerY,ground,cutBottom,block,key,qa}){
 const L=axis.length,knuckle=L*.87;
 const top=u=>towerY-1.74-.94*u/L;
 const low=ground(axis.point(L,0))+3.25;
 const segments=Math.max(2,Math.ceil(knuckle/1.94)),width=.85;
 for(let i=0;i<segments;i++){
  const a=knuckle*i/segments,b=knuckle*(i+1)/segments;
  const maxY=(_,u)=>top(u);
  block(axis,a,b,-width,width,cutBottom,(_,u)=>maxY(null,u)-.19,key('refectorio-retorno','east-masonry'),.90+(i%3)*.035,.18);
  // A low irregular crest, not a row of crenels: keep the outline continuous
  // but avoid a bright, perfectly sharp modern line across the old face.
  const stone=key('refectorio-retorno','gate-stone');
  const chunks=Math.ceil((b-a)/.68);
  for(let j=0;j<chunks;j++){
   const l=a+(b-a)*j/chunks,r=a+(b-a)*(j+1)/chunks;
   const uneven=.032*Math.sin(i*3.1+j*2.7);
   block(axis,l,r,-width,width,(_,u)=>top(u)-.207,(_,u)=>top(u)+uneven,stone,.83+.14*((i+j)%3)/2);
  }
 }
 // The final low section still joins the south curtain at the previous
 // endpoint height. The abrupt change is approximate, not a surveyed step.
 block(axis,knuckle,L,-width,width,cutBottom,(_,u)=>low+.13*(L-u)/(L-knuckle),key('refectorio-retorno','east-masonry'),.93,.18);
 qa.refectorioReturn={length:L,breakFraction:.87,levels:[top(0),top(knuckle),low],width:1.70,reference:'Burchell 2017; Partal 2014 p.199; unchanged cartography'};
}
