// The entrance pair seen from the foso, left interpretive panel and right
// two-post marker. ICV 2025 and independent ground views bound the approach,
// not the centimetric positions or typography. Nothing obstructs the path.
const signs=[
 {id:'dos-mayo-panel-llegada',point:[-.2824066983,39.6766126205],width:.79,height:1.55,around:-.22},
 {id:'dos-mayo-placa-llegada',point:[-.2823930039,39.6766407664],width:.65,height:1.14,around:.05},
];
const crossFrom=[-.2825195487,39.6766660706],crossTo=[-.2823998511,39.6766266935];
export function buildDosMayoEntrySigns({batch,keyFor,project,heightAt,qa,detail='full'}){
 const a=project(...crossFrom),b=project(...crossTo),along=Math.atan2(b.z-a.z,b.x-a.x);
 if(![a.x,a.z,b.x,b.z,along].every(Number.isFinite)||Math.hypot(b.x-a.x,b.z-a.z)<3)return;
 const items=[];
 for(const [index,s] of signs.entries()){
  const p=project(...s.point),yaw=Math.PI/2-along+s.around,y=heightAt(p.x,p.z);
  if(![p.x,p.z,y].every(Number.isFinite))continue;
  const C=Math.cos(yaw),S=Math.sin(yaw);
  const position=(u,v)=>[p.x+C*u+S*v,p.z-S*u+C*v];
  const add=(kind,u,v,z,w,h,d,shade=1)=>{
   const [px,pz]=position(u,v);
   batch.box(keyFor('dos-mayo',s.id,'modern',kind),px,y+z,pz,w,h,d,yaw,shade);
  };
  if(index===0){
   add('sign-cream',0,0,(s.height-.20)/2,s.width,s.height+.20,.095,.85);
   add('sign-cream',0,.048,1.05,.72,.95,.012,.98);
   add('sign-blue',0,.054,1.42,.70,.14,.012,.62);
   add('sign-blue',0,.052,.23,.70,.14,.010,.77);
   if(detail==='full'){
    for(let i=0;i<8;i++){
     const v=1.285-i*.033;
     add('iron',-.173,.059,v,.228,.008,.003,.89);
     add('iron',.167,.059,v,.224,.008,.003,.89);
    }
    add('rubble',-.075,.059,.67,.40,.23,.003,.83);
    add('rubble',.19,.059,.43,.20,.09,.003,.92);
   }
  }else{
   for(const u of [-.244,.244]){
    const [px,pz]=position(u,0),foot=Math.min(y,heightAt(px,pz))-.18;
    const h=y+.995-foot;
    batch.box(keyFor('dos-mayo',s.id,'modern','metal'),px,foot+h*.5,pz,.047,h,.047,yaw,.83);
   }
   add('sign-cream',0,.027,.91,s.width,.46,.046,.99);
   add('sign-blue',0,.052,1.115,.60,.045,.009,1.03);
   add('sign-blue',0,.052,.715,.60,.055,.009,1.03);
   if(detail==='full')for(const [v,w] of [[.979,.23],[.928,.34],[.862,.31],[.82,.33]])
    add('sign-blue',0,.053,v,w,.019,.009,.73);
  }
  items.push({id:s.id,coordinate:s.point,ground:[p.x,y,p.z],yaw,width:s.width,height:s.height,interpretive:true,nonNavigable:true});
 }
 qa.dosMayoEntrySigns=items;
}
