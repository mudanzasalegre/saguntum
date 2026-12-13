// Arse 44 (2010), pp. 146–147, and the photographed rise at the front of
// the podium. The two fragments are not equally complete. The 0.60 m base
// and 0.50 m shaft diameters are recorded; broken outlines are interpretations.
const TAU=Math.PI*2;
const pieces=Object.freeze([
  {side:'oeste',u:-2.42,v:-.45,seat:.205,profile:[[.265,0],[.30,.038],[.279,.086],[.254,.113],[.264,.162],[.251,.195],[.243,.291]],fluted:true,nick:1.75},
  {side:'este',u:2.42,v:-.45,seat:.205,profile:[[.271,0],[.30,.038],[.302,.075],[.267,.101],[.253,.138],[.290,.169],[.284,.207],[.247,.233]],fluted:false,nick:.95}
]);
export function appendCuriaBaseFragments({batch,key,block,local,yaw,landing,full,fragments}){
  for(const [index,s] of pieces.entries()){
    const p=local(s.u,s.v),count=full?40:20,positions=[];
    // The stone beneath each piece belongs to the existing low fabric, not
    // an invented square classical plinth. Keep the two existing centres.
    block('curia',p.x,landing-.018,p.z,index?.68:.72,s.seat+.010,.68,yaw,1045+index*11,'forum-stone');
    const point=(k,i)=>{
      const [radius,y]=s.profile[k],a=(i%count)*TAU/count;
      const sector=Math.max(0,Math.cos(a-s.nick)),loss=.035*sector**14;
      const broken=k===s.profile.length-1,rowsFluted=s.fluted&&y>.163;
      const flutes=rowsFluted?.021*(1-Math.cos(14*a))*.5:0;
      const r=radius*(.984+.050*Math.cos(3*a+.4+index)+.03*Math.sin(7*a+.8))-loss-flutes;
      const h=y+(broken?(.013*Math.sin(2*a+.7)+.008*Math.cos(a*7))-.028*sector**10:.004*Math.sin(3*a+k*.6));
      return [p.x+Math.cos(a+yaw)*r,landing+s.seat+h,p.z+Math.sin(a+yaw)*r];
    };
    for(let k=1;k<s.profile.length;k++)for(let i=0;i<count;i++){
      const a=point(k-1,i),b=point(k-1,i+1),c=point(k,i+1),d=point(k,i);
      positions.push(...a,...d,...c,...a,...c,...b);
    }
    const last=s.profile.length-1,[,top]=s.profile[last];
    for(let i=0;i<count;i++)positions.push(p.x,landing+s.seat+top-.012,p.z,...point(last,i+1),...point(last,i));
    batch.raw(key('curia','worn-ashlar'),positions,index?1.015:.96);
    fragments.push({id:'curia-basa-'+s.side,type:s.fluted?'fractured-moulded-base-with-short-fluting':'low-moulded-fragment',x:p.x,z:p.z,bottom:landing,top:landing+s.seat+top+.023,plinth:false,fullColumn:false,placement:'existing photographic-plan-alignment estimate'});
  }
}
