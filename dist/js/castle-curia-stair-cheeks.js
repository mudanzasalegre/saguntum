// Surviving ashlar cheeks of the Curia podium, not the stairs to the east
// plaza. Width inspired by Civera (2010), p. 146; heights and individual
// joints follow the photographs only as an interpretation.
export function appendCuriaCheeks({block,local,yaw,floor,heightAt}){
  const sides=[
    {sign:-1,back:.83,front:2.055,levels:[.16,.33,.495]},
    {sign:1,back:.75,front:2.025,levels:[.155,.31,.445]}
  ];
  for(const [side,{sign,back,front,levels}] of sides.entries()){
    for(const [course,level] of levels.entries()){
      const outer=2.255+(side===1&&course===2?.055:0);
      const width=side===1&&course===2?.705:.89;
      const end=front-(course===2?(side===1?.105:.045):0);
      const joint=back+(end-back)*(course%2?.58:.42);
      for(const [i,[v0,v1]] of [[back,joint-.009],[joint+.009,end]].entries()){
        const p=local(sign*outer,(v0+v1)/2);
        const bottom=course?floor+levels[course-1]+.008:Math.min(heightAt(p.x,p.z)+.025,floor-.06);
        block('curia',p.x,bottom,p.z,width,floor+level-bottom,v1-v0,yaw,960+side*53+course*13+i,'worn-ashlar');
      }
    }
  }
}
