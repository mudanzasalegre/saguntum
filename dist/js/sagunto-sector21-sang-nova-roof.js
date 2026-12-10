// One retained body between Sang Nova and Isabel Cuello, sector E5.
// ICV 2015: six building returns at 73.11–73.28 m; the two interior
// single returns give a robust reference near 73.15 m. The recent
// orthophotos confirm the visible body, not present-day surveyed heights.
const PART='cat-3657301YJ3935H_part2-0';
const center=[3471.729,-574.894];
const identity=(x,z)=>({x,z});
export function sangNovaRoof(id,x,z,groundHigh,projectUtm=identity){
 if(id!==PART||![x,z,groundHigh].every(Number.isFinite)||groundHigh<60||groundHigh>65)return null;
 const c=projectUtm(...center);
 if(![c.x,c.z].every(Number.isFinite)||Math.hypot(x-c.x,z-c.z)>.65)return null;
 return 73.15;
}
