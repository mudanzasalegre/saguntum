// Recessed wood in the long wall toward the plaza. The 2021 photograph and
// 2023 panorama show a single transverse bar over the existing iron grille.
// The existing openings supply all lengths; this does not count new windows.
export const ANTIQUARIUM_WINDOW_TIMBER=Object.freeze({
 key:'gallery-window-timber',color:'#9b6e49',repeat:Object.freeze([1.5,2])
});

export function appendAntiquariumWindowTimber(box,u,w,sill,top){
 const kind=ANTIQUARIUM_WINDOW_TIMBER.key;
 const rail=.057,slender=.054,depth=.064,side=(w-slender)/2;
 const h=top-sill,mid=sill+.48*h,v=.238;
 for(const sign of [-1,1])box(kind,u+sign*side,(sill+top)/2,v,slender,h,depth,.97);
 for(const y of [sill+rail/2,mid,top-rail/2])box(kind,u,y,v,w-2*slender,rail,depth,1);
}
