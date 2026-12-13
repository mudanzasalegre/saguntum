// The two plaza photographs show rounded clay noses beyond the timber,
// not a continuous square line. Preserve roof pitch, depth and tile axes.
export function appendAntiquariumEaveTiles({beam,solid,left,right,length,edge,roofY,depth,rounded=true}){
  const count=Math.ceil(length/.24),half=.093/2,profile=[[-1,0],[-1,.014],[-.71,.050],[0,.065],[.71,.050],[1,.014],[1,0]];
  const front=edge-.035;
  for(let i=0;i<count;i++){
    const u=left+(right-left)*(i/count),d=depth(u),end=roofY(d)+.175,top=roofY(edge)+.175,tint=.87+(i%5)*.035;
    if(!rounded){
      beam('tile',[u,top,front],[u,end,d],.093,.065,tint);
      continue;
    }
    const at=v=>top+(end-top)*(v-front)/(d-front);
    const joint=Math.min(front+.49,d-.02);
    // Retain the former rectangular runs beyond their visible noses.
    beam('tile',[u,at(joint),joint],[u,end,d],.093,.065,tint);
    const folded=[[front,0],[joint,1]].flatMap(([v,flat])=>
      profile.map(([x,y],j)=>[u+x*half,at(v)-.065+(j===0||j===profile.length-1?0:y+(.065-y)*flat),v]));
    const n=profile.length,faces=[profile.map((_,j)=>j)];
    for(let section=0;section<1;section++)for(let j=0;j<n-1;j++){
      // The rectangular rear edge is collinear at its top. Adjacent strip
      // triangles are still nondegenerate, and the buried underside is omitted.
      const k=section*n+j;faces.push([k,k+1,k+n+1,k+n]);
    }
    solid('tile',folded,faces,tint);
  }
  return count;
}
