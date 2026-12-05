// Documented low roof pieces in sector 20 (Petrés/Segart and Emili Llopis).
// The ICV 1 m building-only surface is historical: these are conservative
// display heights, not current surveys. Keep the cadastral rings and all
// neighbouring parts. See both roofing records in docs/sagunto-miniatura.
const recess=new Map([
 ['cat-2960401YJ3926B_part1-0',6.6],
 ['cat-2960401YJ3926B_part22-0',6.2],
 ['cat-2860603YJ3926B_part11-0',5.7],
 // A separate low roof between no. 5 and the higher corner body.
 // ICV: 17 true interior cells, 3.42–4.11 m; retain the adjacent part 2.
 ['cat-3059402YJ3936A_part1-0',3.9],
]);
export function petresRoofHeight(id){
 return recess.get(id);
}
