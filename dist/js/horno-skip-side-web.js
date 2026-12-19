// Source drawings and the 2015 photo justify the direction of the central
// side members, not a new survey, count, or spacing. Keep the existing chord
// lines, lower nodes, end panels, supports, and the separate modern guides.
export function hornoSkipSideWeb(start,end,offset,z){
 const run=end[0]-start[0],rise=end[1]-start[1],shift=offset/rise;
 const lower=j=>{const t=j/11;return [start[0]+run*t,start[1]+rise*t,z];};
 const upper=j=>{
  const t=j/11-(j>=3&&j<=8?shift:0);
  return [start[0]+run*t,start[1]+rise*t+offset,z];
 };
 return Array.from({length:11},(_,j)=>[lower(j),upper(j+1),upper(j)]);
}
