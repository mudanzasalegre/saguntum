// Material contrast read in the western elevation of the Torre de la Moneda.
// Colour is interpretive, never a catalogue of the actual blocks or quarries.
const varying=(row,index)=>{
 const a=Math.sin((row+2)*31.83+(index+19)*19.49)*17321.21;
 return a-Math.floor(a);
};
export function shadeMonedaStone(batch,key,row,index,draw){
 const start=batch.parts.get(key)?.c.length??0;
 draw();
 const colours=batch.parts.get(key)?.c;if(!colours)return;
 const rate=varying(row,index);
 const [r,g,b]=rate<.26?[1.12,.96,.80]:rate<.59?[.94,.985,1.055]:[1.015,1.00,.97];
 for(let i=start;i<colours.length;i+=3){colours[i]*=r;colours[i+1]*=g;colours[i+2]*=b;}
}
