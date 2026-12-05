// The B4 hillside platform is not an apartment building. Ground references
// support a light mineral face and a muted roof, not procedural dwelling bays.
const EXTERIOR=Object.freeze({wall:'#d4cdb9',roof:'#aba598'});
export function saguntoB4Exterior(id){
 return id==='osm-733198264'?EXTERIOR:null;
}
