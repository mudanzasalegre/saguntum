// A pale line of irregular blocks is visible just below the main crest
// when the screen is seen from Plaza de Armas. Do not copy it to the west
// face, complete its lateral ends or level the documented irregular crest.
const draw = (i,s) => {
 const q=Math.sin(i*31.219+s*91.378)*16381.191;
 return q-Math.floor(q);
};
export function appendSanFernandoScreenCourse(pier,{start,end,depth,top}){
 let u=start,i=0;
 while(u<end-.19){
  const maxEnd=Math.min(end,u+.30+.48*draw(i,1));
  const joint=.011+.017*draw(i,2),chip=draw(i,3);
  const height=.14+.095*draw(i,4),offset=.045+.054*draw(i,5);
  // One thin exterior face on the existing solid backing. Stagger block
  // heights but keep each face strictly below the original top.
  const exposed=.012+.027*draw(i,6);
  pier(u+joint/2,maxEnd-joint/2,depth-.006,depth+exposed,top-offset-height,top-offset,'worn-ashlar',.71+chip*.23);
  u=maxEnd;i++;
 }
}
