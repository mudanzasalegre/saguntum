// Libertad 28 P3: qualitative finish observed in 2008/2017/2022.
// Entirely separate from the measured roof. Only two exact public/context
// edges, guarded by the caller's existing exact Libertad 28 gable identity.
// The orange former party wall is exposed by the adjacent demolition;
// surface below the retaining screen is not measured. No new openings,
// mapped textures, signs, or dimensions. Colours are illustrative.
const front=[[8411.9,1383.6],[8416.6,1386.6]],side=[[8416.6,1386.6],[8421.5,1379]];
const near=(a,b)=>a?.length===2&&Number.isFinite(a[0])&&Number.isFinite(a[1])&&Math.hypot(a[0]-b[0],a[1]-b[1])<=.20;
const edge=(a,b,r)=>near(a,r[0])&&near(b,r[1])||near(a,r[1])&&near(b,r[0]);
export function libertad28WallTint(a,b){
 return edge(a,b,front)?"#cbb98b":edge(a,b,side)?"#c18a48":null;
}
