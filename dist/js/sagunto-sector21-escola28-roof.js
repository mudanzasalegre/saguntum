// D5: the secondary body at l’Escola 28. Seven single building returns
// from the ICV 2015 flight cluster between 78.23 and 78.27 m. The 2025
// orthophoto confirms the outline, not the current surveyed elevation.
export const ESCOLA28_UPPER_PART='cat-3457102YJ3935E_part2-0';
const plane={peak:78.25,at:()=>78.25};
const atlas=[[-0.2795346,39.6775931],[-0.2795738,39.6775966],
 [-0.2795714,39.6776224],[-0.2795227,39.6776185]];
const tile=[[3323.9,-515.1],[3322.1,-515.2],[3320.3,-515.4],[3319.7,-515.4],
 [3319.6,-512.6],[3322.9,-512.3]];

export function escola28Roof(id,rings,groundHigh,atlasProject=null){
 if(id!==ESCOLA28_UPPER_PART||!Number.isFinite(groundHigh)||
    plane.peak-groundHigh<.5||plane.peak-groundHigh>17||rings?.length!==1)return null;
 const reference=atlasProject?atlas.map(ll=>{const p=atlasProject(...ll);return [p.x,p.z];}):tile;
 const [ring]=rings,n=reference.length,tolerance=atlasProject ? .001 : .025;
 const within=(a,b)=>a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])<tolerance;
 if(ring?.length!==n)return null;
 const offset=ring.findIndex(q=>within(reference[0],q));
 return offset>=0&&[1,-1].some(winding=>reference.every((p,i)=>within(p,ring[(offset+i*winding+n)%n])))?plane:null;
}
