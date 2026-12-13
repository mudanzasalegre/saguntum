// Upper gallery, left of the central axis when seen from the seating.
// Repeated marks are interpreted from ground photographs, not a tracing
// or identification of the material, date or purpose of the real panel.
export const FRONS_PANEL=Object.freeze({
  x:-12.40,y:11.77,z:-17.990,width:2.79,height:3.64,columns:11,rows:14
});
export function appendScenicPatternPanel(batch,key){
  const f=FRONS_PANEL,border=.051,base=[],rim=[],groove=[],pot=[],muted=[];
  const lowX=f.x-f.width/2,highX=f.x+f.width/2,lowY=f.y-f.height/2,highY=f.y+f.height/2;
  const outer=f.z+.012,edge=f.z+.026,marks=f.z+.020,beads=f.z+.032;
  const quad=(p,ax,ay,bx,by,z)=>p.push(ax,ay,z,bx,ay,z,bx,by,z,ax,ay,z,bx,by,z,ax,by,z);
  const lens=(p,x,y,angle,l,w,z)=>{
    const a=Math.cos(angle),b=Math.sin(angle),u=(s,t)=>[x+a*s-b*t,y+b*s+a*t,z];
    const q=[u(-l,0),u(-.16*l,-w),u(l,0),u(.16*l,w)];
    p.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]);
  };
  quad(base,lowX,lowY,highX,highY,outer);
  quad(rim,lowX,lowY,highX,lowY+border,edge);
  quad(rim,lowX,highY-border,highX,highY,edge);
  quad(rim,lowX,lowY+border,lowX+border,highY-border,edge);
  quad(rim,highX-border,lowY+border,highX,highY-border,edge);
  const dx=(f.width-2*border)/f.columns,dy=(f.height-2*border)/f.rows;
  for(let i=0;i<f.columns;i++)for(let j=0;j<f.rows;j++){
    const x=lowX+border+dx*(i+.5),y=lowY+border+dy*(j+.5);
    // Four alternating impressed marks around a small central lozenge.
    // Leave the substrate closed; these are neither vents nor lost openings.
    const d=Math.min(dx,dy),rot=Math.PI/4+(i%2===0?.025:-.025);
    for(let k=0;k<4;k++){
      const a=rot+Math.PI*k*.5;
      const p=((i*43+j*17+k*13)%31)<8?muted:groove;
      lens(p,x+Math.cos(a)*d*.26,y+Math.sin(a)*d*.26,a,d*.151,d*.055,marks);
    }
    lens(pot,x,y,Math.PI/4,d*.105,d*.091,beads);
    if(i<f.columns-1&&j<f.rows-1){
      lens(muted,x+dx/2,y+dy/2,0,d*.05,d*.048,marks);
    }
  }
  batch.raw(key,base,.82);
  batch.raw(key,rim,.97);
  batch.raw(key,groove,.43);
  batch.raw(key,pot,1.05);
  batch.raw(key,muted,.62);
  return {...f,face:'stage-facing',backingClosed:true,patternInterpretive:true};
}
