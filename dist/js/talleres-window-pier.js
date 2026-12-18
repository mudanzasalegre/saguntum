// The two inner jambs of each lateral window pair form one continuous brick
// pier (APIPS/CONTRAST, Talleres Generales). The dimensions below are the
// existing visual registration of the openings, not a measured facade survey.
export function talleresWindowPier(x,side,z){
 const bottom=2.72,width=1.88,height=6.45,halfSpread=1.18;
 const upper=bottom+height-width/2,lower=bottom-.06;
 // Leave the central brick face 5 mm behind the surrounding brick edge,
 // preventing coplanar faces at the minute overlaps with the existing jambs.
 return [x+side*.37,(lower+upper)/2,z,.13,upper-lower,2*halfSpread-width+.02];
}
