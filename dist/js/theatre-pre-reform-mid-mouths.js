import * as T from '../assets/vendor/three.core.js';

// Almagro AA-013_02/03/09 and photograph, pl. IV (1979).
// X comes from the projected section; z is an approximate reading of
// the two already-modelled heads in plan. No surveyed depth or passage.
export const LEGACY_MID_MOUTHS=Object.freeze([
 {id:'oriente',x:-4.45,z:30.54,clear:.79,head:2.06,side:1},
 {id:'poniente',x:4.81,z:30.04,clear:.94,head:2.10,side:-1}
].map(Object.freeze));

export function createLegacyMidMouths(bedY){
 const group=new T.Group();group.name='Teatro anterior a 1990 · bocas centrales entre las gradas';
 const tuck=.15,depth=.32,columns=['#ada18c','#998c77','#b2a68e','#9f927e','#b9ac92'].map(color=>new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide}));
 const shadow=new T.MeshStandardMaterial({color:'#3c342a',roughness:1,side:T.DoubleSide});
 const joints=new T.MeshStandardMaterial({color:'#817563',roughness:1,side:T.DoubleSide});
 const project=(x,y,z)=>[x,y,z];
 function mesh(positions,material,name){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();
  const o=new T.Mesh(g,material);o.name=name;o.castShadow=true;o.receiveShadow=true;return o;
 }
 function quad(p,a,b,c,d){p.push(...a,...b,...c,...a,...c,...d);}
 for(const s of LEGACY_MID_MOUTHS){
  const o=new T.Group(),r=s.clear/2,spring=s.head-.40,w=.204;
  o.name='Boca central histórica · '+s.id;
  // Bring the visible rim just in front of the generic seating surface.
  // Align the sill with the adjoining historical stair bed, not absolute altitude.
  const radial=Math.hypot(s.x,s.z);o.position.set(s.x,bedY(radial-.18)+.012,s.z-tuck);
  o.rotation.y=Math.atan2(s.x,s.z);o.userData={side:s.id,clear:s.clear,head:s.head,registeredApproximate:true,physicalAccess:false};
  for(const sign of [-1,1]){
   const h=spring/6;
   for(let j=0;j<6;j++){
    const width=w*(.93+.09*Math.sin(j*1.65+sign));
    const jamb=new T.Mesh(new T.BoxGeometry(width,h-.009,depth),columns[(j+3+(sign>0?2:0))%columns.length]);
    jamb.position.set(sign*(r+width*.50),h*(j+.5),depth/2-.032+(j%3)*.008);jamb.castShadow=true;jamb.receiveShadow=true;o.add(jamb);
   }
  }
  const cheek=[];
  for(const sign of [-1,1]){
   quad(cheek,[sign*r,0,0],[sign*r,spring,0],[sign*r,spring,depth],[sign*r,0,depth]);
  }
  quad(cheek,[-r,0,0],[-r,0,depth],[r,0,depth],[r,0,0]);
  o.add(mesh(cheek,joints,'Jambas en sombra, sin paso'));
  const arch=(a,over,z)=>project((r+over)*Math.cos(a),spring+(.40+over)*Math.sin(a),z);
  for(let i=0;i<9;i++){
   const j=i*Math.PI/9+.015,k=(i+1)*Math.PI/9-.015,fl=-.052+.015*Math.sin(i*2.7),d=depth-.015;
   const stones=[];
   for(let t=0;t<3;t++){
    const a=T.MathUtils.lerp(j,k,t/3),b=T.MathUtils.lerp(j,k,(t+1)/3);
    const low=arch(a,0,fl),high=arch(b,0,fl),aa=arch(a,w,fl),bb=arch(b,w,fl);
    quad(stones,low,aa,bb,high);
    quad(stones,aa,arch(a,w,d),arch(b,w,d),bb);
    quad(stones,low,high,arch(b,0,d),arch(a,0,d));
   }
   o.add(mesh(stones,columns[(i+2)%columns.length],'Dovela interpretativa'));
  }
  const dark=new T.Shape();
  dark.moveTo(-r,0);dark.lineTo(r,0);dark.lineTo(r,spring);
  for(let j=1;j<=16;j++){const a=j*Math.PI/16;dark.lineTo(r*Math.cos(a),spring+.40*Math.sin(a));}
  dark.lineTo(-r,0);dark.closePath();
  const backing=new T.Mesh(new T.ShapeGeometry(dark),shadow);backing.position.z=depth-.045;
  backing.name='Fondo neutro; no se recrea una galería interior';backing.receiveShadow=true;o.add(backing);group.add(o);
 }
 return group;
}
