// Light railing of the upper scenic gallery (+8.30 in the project datum).
// Preserve the span and top line of the existing model, not a safety survey.
export function appendScenicGalleryUpperRail(batch,key){
  const x0=-22,x1=22,y=8.3,z=-15.80;
  const panels=28,bars=10,step=(x1-x0)/panels;
  batch.box(key,0,y+.93,z,44,.045,.045);
  batch.box(key,0,y+.058,z,44,.030,.037,0,.98);
  for(let i=0;i<=panels;i++)
    batch.box(key,x0+i*step,y+.46,z,.044,.92,.039,0,.98);
  for(let i=0;i<panels;i++)for(let j=1;j<=bars;j++)
    batch.box(key,x0+(i+j/(bars+1))*step,y+.494,z,.014,.844,.017,0,.96);
}
