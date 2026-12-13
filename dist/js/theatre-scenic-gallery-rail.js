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

// The two lower rail runs visible against the brickwork in the Malagamba
// and Portaceli photographs. The +5.60 plan keeps the central gap.
// Module thickness and number per bay are approximate, not a safety survey.
export function appendScenicGalleryLowerRail(batch,key,x0,x1,y,z){
  const n=12,step=(x1-x0)/n,c=(x0+x1)/2;
  batch.box(key,c,y+.93,z,x1-x0,.045,.045);
  batch.box(key,c,y+.074,z,x1-x0,.027,.029,0,.98);
  for(let i=0;i<=n;i++){
    const x=x0+i*step;
    batch.box(key,x,y+.462,z,.041,.924,.040,0,.98);
    batch.box(key,x,y+.012,z,.076,.024,.075,0,.98);
  }
  for(let i=0;i<n;i++)for(let j=1;j<=10;j++)
    batch.box(key,x0+(i+j/11)*step,y+.503,z,.014,.85,.017,0,.95);
}
