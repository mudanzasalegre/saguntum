// The physical outline still belongs to the city. Where the detailed scene is
// hidden, keep just the mapped canopy and supports, never a residential tower.
const huts=new Map([
 ['1134646161',{key:'era',corners:4,name:'Observatori de l’Era',height:3.18}],
 ['1134646146',{key:'senillar',corners:5,name:'Observatori del Senillar',height:3.90}],
 ['1134646154',{key:'fotges',corners:4,name:'Observatori de les Fotges',height:2.16}]
]);

export function shelterFor(b,ring,surface){
 const hut=huts.get(String(b.id));
 return hut&&b.kind==='roof'&&b.tags?.building==='roof'&&b.tags.layer==='1'&&ring.length===hut.corners&&
   surface>6&&surface<22 ? hut : null;
}

export function shelterFrame(p,hut,groundAt,tri,quad){
 const cx=p.reduce((a,v)=>a+v.x,0)/p.length,cz=p.reduce((a,v)=>a+v.z,0)/p.length;
 const top=groundAt(cx,cz)+hut.height,centre=[cx,top,cz],edge=top-.145;
 const corner=(pt,y)=>[pt.x,y,pt.z];
 for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length];
   tri(centre,corner(a,top),corner(b,top),'#805744');
   quad(corner(a,edge),corner(b,edge),corner(b,top),corner(a,top),'#5a4031');
   const x=cx+(a.x-cx)*.87,z=cz+(a.z-cz)*.87,base=groundAt(x,z)-.12;
   const post=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>({x:x+u*.068,z:z+v*.068}));
   for(let j=0;j<4;j++){
     const l=post[j],r=post[(j+1)%4];
     quad(corner(l,base),corner(r,base),corner(r,top),corner(l,top),'#675038');
   }
 }
}
