import * as T from '../assets/vendor/three.core.js';

// The 1977 ICV orthophoto gives a geographic tie for the historic state;
// the sheet's printed height 86.10 m is the relative reconstruction's
// orchestra datum. Its 1978 levelling is not a present topographic survey.
export const PRE_REFORM_CONTROL=Object.freeze({
 center:Object.freeze([-.277976444994,39.676875026571]),
 eastAxisPoint:Object.freeze([-.277568078408,39.676701399983]),
 centerUtm:Object.freeze([733459.00,4395436.62]),
 historicalOrchestraM:86.10,xPaperIncreasesWest:true
});
export function registerPreReformTheatre(historicalGroup,project,baseY=PRE_REFORM_CONTROL.historicalOrchestraM){
 const c=project(...PRE_REFORM_CONTROL.center),e=project(...PRE_REFORM_CONTROL.eastAxisPoint);
 const dx=e.x-c.x,dz=e.z-c.z;
 if(![c.x,c.z,dx,dz,baseY].every(Number.isFinite)||Math.hypot(dx,dz)<1e-8)throw Error('Historical theatre registration requires a finite metric frame.');
 const g=new T.Group();
 g.name='Teatro anterior a la reforma de 1990 · alineado con ICV 1977';
 g.position.set(c.x,baseY,c.z);g.rotation.y=-Math.atan2(dz,dx);
 // The printed historic view looks the other way across the site. Keep a
 // reflected Object3D transform, not baked, so winding and normals remain
 // correct in both Three renderers.
 const sheetFrame=new T.Group();sheetFrame.scale.x=-1;sheetFrame.add(historicalGroup);g.add(sheetFrame);
 g.userData.historicalEra='before-1990';
 g.userData.registration=PRE_REFORM_CONTROL;
 return g;
}
