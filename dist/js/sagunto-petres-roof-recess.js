// Confirmed recessed inner pieces near Petrés/Segart (sector 20).
// The ICV 1 m building-only surface is historical: these are conservative
// display heights, not current surveys. Keep the cadastral rings and all
// neighbouring parts. See docs/sagunto-miniatura/sector20-petres-cubiertas.md.
const recess=new Map([
 ['cat-2960401YJ3926B_part1-0',6.6],
 ['cat-2960401YJ3926B_part22-0',6.2],
 ['cat-2860603YJ3926B_part11-0',5.7],
]);
export function petresRoofHeight(id){
 return recess.get(id);
}
