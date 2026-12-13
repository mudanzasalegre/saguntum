import * as T from '../../../vendor/three.module.js';

// Aranegui, Hernández, López Piñol, Ítaca 1, table pp. 54–55.
// Values are published horizontal sample means, not certified current extents.
export const PROFILES=Object.freeze([
 Object.freeze({id:14,x:-3.35,width:.964,depth:.780,bossed:true,margin:true,bond:'trabado',shape:'corto'}),
 Object.freeze({id:8,x:0,width:1.250,depth:5.980,bossed:true,margin:false,bond:'adosado',shape:'largo'}),
 Object.freeze({id:19,x:3.35,width:.970,depth:.896,bossed:false,margin:false,bond:'trabado',shape:'corto'})
]);
export const SHOWN_HEIGHT=1.80; // Four illustrative courses, not as-built heights.
const seed=(a,b,c)=>{const n=Math.sin(a*179.01+b*127.14+c*61.03)*43758.5453;return n-Math.floor(n);};
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.98});
const box=(g,m,x,y,z,w,h,d)=>{
 if(Math.min(w,h,d)<=0)return;
 const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);
 q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;g.add(q);return q;
};
const tapered=(g,m,w,y0,y1,z0,zLow,zHigh)=>{
 const a=[-w/2,y0,z0],b=[w/2,y0,z0],c=[w/2,y0,zLow],d=[-w/2,y0,zLow];
 const e=[-w/2,y1,z0],f=[w/2,y1,z0],h=[w/2,y1,zHigh],j=[-w/2,y1,zHigh];
 const pos=[],q=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d);
 q(a,b,c,d);q(e,j,h,f);q(a,e,f,b);q(b,f,h,c);q(d,c,h,j);q(a,d,j,e);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,m);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
};
export function buildButtressExamples(){
 const group=new T.Group();
 const bands=['#a9987f','#c4b197','#baab91','#b3a896','#b6a48b','#a59882'].map(mat);
 const joint=mat('#85765f'),mortar=mat('#93836e'),planInk=mat('#ebe1bb'),keel=mat('#d8c6a9');
 for(const p of PROFILES){
  const element=new T.Group(),part=new T.Group(),wall=new T.Group();
  element.name='Muestra '+p.id;part.name='Contrafuerte '+p.id;wall.name='Tramo de muro esquemático';element.position.x=p.x;
  element.userData={...p,publishedHorizontal:true,heightMeasured:false,registeredOnTerrain:false};
  part.userData={id:p.id,physicalAccess:false};
  element.add(part,wall);group.add(element);
  box(wall,mortar,0,SHOWN_HEIGHT/2,-.34,2.52,SHOWN_HEIGHT,.69);
  for(let row=0;row<4;row++){
   const h=.45-.018;
   for(let col=0;col<5;col++){
    const u=-1.24+col*.498+(row%2?.13:0),v=Math.min(1.25,u+.46);
    if(u>=v)continue;
    box(wall,bands[(row*7+col*13)%6],(u+v)/2,.45*(row+.5),-.025,v-u,h,.092+seed(row,col,2)*.028);
   }
  }
  for(let row=0;row<4;row++){
   const bottom=.45*row,span=p.shape==='largo'?p.depth-row*.56:p.depth;
   const near=p.bond==='trabado'?-.075:.027;
   const face=p.bossed?span-.045:span;
   if(p.shape==='largo'){
    const taper=.56,split=span-taper-.12;
    tapered(part,joint,p.width,bottom,bottom+.45,near,span-.009,span-taper-.009);
    const n=Math.ceil(split/.86);
    for(let i=0;i<n;i++){
     const a=near+(split-near)*i/n,b=near+(split-near)*(i+1)/n;
     box(part,bands[(row+i*3)%6],0,bottom+.225,(a+b)/2,p.width,.421,b-a-.017);
    }
    // The front retreats on one continuous oblique plane, not a staircase.
    tapered(part,bands[(row+1)%6],p.width*.96,bottom,bottom+.432,split,span,span-.432/.45*taper);
   }else if(p.bossed){
    box(part,joint,0,bottom+.225,(near+face)/2,p.width,.45,face-near);
    box(part,bands[(row+1)%6],0,bottom+.227,face-.016,p.width,.428,.035);
    const width=p.width-(p.margin?.156:.072),rowNudge=(seed(row,p.id,4)-.5)*.035;
    box(part,bands[(row+2)%6],rowNudge,bottom+.229,span-.028,width,.345,.056);
    if(p.margin)for(const sg of [-1,1])box(part,keel,sg*(p.width/2-.043),bottom+.225,face+.003,.078,.426,.022);
   }else{
    box(part,joint,0,bottom+.225,(near+face)/2,p.width,.45,face-near);
    // Flat to the leading plane, but not a perfectly smooth modern block.
    box(part,bands[(row+3)%6],0,bottom+.223,span-.015,p.width*.986,.420,.030);
   }
  }
  // 1 m scale in the studio, not an archaeological feature.
  box(element,planInk,-.65,.018,p.depth+.40,1.0,.030,.05);
 }
 return group;
}
