import * as T from 'three';

// These originals are small solid fittings. A type has one draw call
// irrespective of the number of nearby buildings using it.
function prototype(draw){
  const pos=[],rgb=[],tint=new T.Color();
  function add(g,x,y,z,colour){
    tint.set(colour);
    const p=g.attributes.position,index=g.index;
    for(let i=0,n=index?index.count:p.count;i<n;i++){
      const k=index?index.getX(i):i;
      pos.push(p.getX(k)+x,p.getY(k)+y,p.getZ(k)+z);
      rgb.push(tint.r,tint.g,tint.b);
    }
    g.dispose();
  }
  function box(x,y,z,w,h,d,c){add(new T.BoxGeometry(w,h,d),x,y,z,c);}
  function beam(a,b,r,c,segments=5){
    const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
    const g=new T.CylinderGeometry(r,r,d.length(),segments,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
    v.lerp(new T.Vector3(...b),.5);add(g,v.x,v.y,v.z,c);
  }
  function face(p,q,r,c){
    pos.push(...p,...q,...r);
    tint.set(c);
    for(let i=0;i<3;i++)rgb.push(tint.r,tint.g,tint.b);
  }
  draw({box,beam,add,face});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(Uint8Array.from(rgb,v=>Math.round(v*255)),3,true));
  g.computeVertexNormals();
  const normals=Int8Array.from(g.attributes.normal.array,n=>Math.round(127*n));
  g.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true));
  return g;
}

function fern({add,box,face,beam}){
  // Bar clips support the trough from below. The base is the upper rail.
  for(const s of [-1,1]){
    box(s*.202,-.094,0,.026,.228,.039,'#353f3b');
    box(s*.202,-.198,.113,.028,.027,.265,'#353f3b');
    box(s*.202,-.144,.234,.026,.098,.025,'#353f3b');
  }
  box(0,-.116,.132,.583,.142,.162,'#a85e42');
  box(0,-.034,.132,.631,.051,.21,'#c78153');
  box(0,-.005,.132,.568,.02,.162,'#564431');
  for(let i=0;i<64;i++){
    const a=2.399963*i,c=Math.sin(a),s=Math.cos(a);
    const x=(i%7-3)*.079,z=.125+.07*s;
    const h=(.123+.052*Math.sin(i*.914))*(i%3===0?1.54:1);
    const long=i%4===0;
    const u=x+c*.102,v=z+(long?.134:.097*s);
    const start=[x,-.01,z],lt=[u-.051*s,h,v+.051*c],rt=[u+.051*s,h,v-.051*c];
    const end=[u+.061*c,long?-.213+.075*s:h+.067*s,v+(long?.086:.08*s)];
    const colour=['#476430','#678644','#617836','#72954a','#507643'][i%5];
    face(start,lt,rt,colour);face(lt,rt,end,colour);
    if(i%6===1){
      beam(start,[u,h+.063,v],.006,'#506c3b',3);
      add(new T.IcosahedronGeometry(.043,0).scale(1.25,1,1),u,h+.079,v,i%12===1?'#cf403f':'#e47465');
    }
  }
}

function grille({box,beam},diamonds){
  const c=diamonds?'#436253':'#393f3e';
  for(const i of [-1,1]){
    box(i*.488,0,0,.024,1,.041,c);
    box(0,i*.478,0,.994,.031,.044,c);
  }
  if(diamonds){
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const x=-.36+i*.24,y=-.309+j*.309;
      for(const s of [-1,1]){
        beam([x-.12,y,0],[x,y+s*.155,0],.0079,c,4);
        beam([x,y+s*.155,0],[x+.12,y,0],.0079,c,4);
      }
    }
  }else{
    for(let i=-4;i<=4;i++)box(i*.098,0,0,.012,.943,.017,c);
    for(const y of [-.359,.254])box(0,y,-.009,.99,.019,.027,c);
  }
}

function condenser({box,add,beam}){
  const casework='#dddcd1',fan='#697475';
  box(0,0,.191,.837,.511,.304,casework);
  for(const s of [-1,1]){
    box(s*.276,-.269,.174,.046,.039,.368,'#636d6f');
    box(s*.276,-.178,.026,.046,.357,.053,'#636d6f');
    beam([s*.276,-.293,.33],[s*.276,-.432,.027],.018,'#747f7e');
  }
  add(new T.CylinderGeometry(.206,.206,.014,16).rotateX(Math.PI/2),-.116,0,.349,fan);
  for(let i=-5;i<=5;i++){
    const radius=Math.sqrt(.205**2-(i*.035)**2);
    box(-.116,i*.035,.362,radius*2,.011,.012,casework);
  }
  box(.236,.114,.348,.142,.051,.012,'#8e9d99');
  box(.106,0,.348,.006,.476,.018,'#afa89f');
  for(let i=0;i<5;i++)box(.25,-.089-.022*i,.349,.165,.009,.009,'#9b9f96');
}

function cables({beam,box}){
  const c='#44423c';
  for(let i=0;i<3;i++){
    const sag=(a)=>[a-.5,-(i*.035+.084*(1+i*.36)*Math.sin(Math.PI*a)),.011*i];
    for(let j=0;j<4;j++)beam(sag(j/4),sag((j+1)/4),.011,c,4);
  }
  box(-.484,-.056,0,.016,.147,.072,'#746c5d');
}

function elbow({beam}){
  const c='#4a524c';
  for(const s of [-1,1]){
    beam([s*.39,.006,0],[s*.39,-.366,0],.021,c);
    beam([s*.39,-.346,0],[s*.39,.007,.69],.023,c);
    for(let j=0;j<5;j++){
      const v=t=>[s*.39,-.102+.077*Math.sin(t),.27+.102*Math.cos(t)];
      beam(v(j*1.257),v((j+1)*1.257),.011,c);
    }
  }
}

// Measured in fractions of the existing opening. All details face out on
// local +Z, including on rings whose coordinate order is reversed.
function carriage({box,beam,add},green=false){
  const wood=green?'#536251':'#885638',rail=green?'#3c4c46':'#68402d';
  const frame=green?'#617461':'#976343',patina=green?'#334740':'#6a422c';
  box(0,0,-.013,1,1,.041,rail);
  for(const a of [-.248,.248]){
    for(let i=0;i<8;i++){
      const x=a+(i-3.5)*.0612;
      box(x,0,.012,.059,.976,.019,i%3?wood:frame);
    }
    for(const y of [-.354,0,.354]){
      box(a,y,.029,.439,.052,.025,rail);
      box(a,y+.017,.044,.439,.006,.014,frame);
    }
    for(const x of [a-.221,a+.221])box(x,0,.037,.036,.981,.037,patina);
    for(const y of [-.37,.338]){
      const x=a*1.53;
      box(x,y,.063,.151,.02,.032,'#383835');
      for(const s of [-1,0,1])box(x+.054*s,y,.083,.012,.012,.014,'#62645b');
    }
    const grip=a*.274;
    box(grip,-.031,.066,.056,.091,.022,'#695137');
    add(new T.TorusGeometry(.031,.006,4,10),grip,-.058,.096,'#ae8545');
    for(const y of [-.45,-.427])beam([a-.225,y,.036],[a+.225,y,.036],.008,rail,4);
  }
}
function garage({box,face}){
  const steel='#667276',edge='#8b9190',enamel='#c5c6bf';
  box(0,0,0,1,1,.044,steel);
  for(let i=-16;i<=16;i++){
    const x=i*.0293;
    const a=[x-.0145,-.476,.023],b=[x+.0145,-.476,.023],c=[x-.0145,.459,.023],d=[x+.0145,.459,.023];
    const e=[x,-.476,.048],f=[x,.459,.048];
    face(a,e,f,enamel);face(a,f,c,enamel);face(e,b,d,i%3?'#a6aca9':'#a0a9a7');face(e,d,f,edge);
  }
  for(const x of [-.488,.488])box(x,0,.034,.027,1,.066,edge);
  for(const y of [-.464,.439])box(0,y,.041,1,.048,.053,steel);
  box(.24,-.078,.044,.255,.769,.052,edge);
  box(.24,-.074,.076,.226,.718,.034,'#a5aca9');
  for(let i=0;i<7;i++)box(.24,.236-.016*i,.098,.171,.007,.012,'#657073');
  box(.314,-.117,.106,.024,.052,.023,steel);
  box(.299,-.106,.13,.057,.011,.036,'#545555');
}

const parts={
  stable:['Portones de dos hojas',m=>carriage(m),43],greenDoor:['Carpintería lacada',m=>carriage(m,true),24],
  garage:['Portones acanalados con postigo',garage,46],
  flower:['Maceteros de barro y geranios',fern,113],ice:['Condensadores de fachada',condenser,74],
  grid:['Rejas de ventana',m=>grille(m,false),114],lozenge:['Rejas de rombos',m=>grille(m,true),59],
  line:['Acometidas de fachada',cables,175],knee:['Ménsulas de balcones',elbow,94]
};
export function smallFittings(group,compact){
  const pools=new Map(),obj=new T.Object3D();
  const root=new T.Group();root.name='Herrería, herrajes y plantas de balcón';group.add(root);
  let material;
  function place(id,x,y,z,yaw,w=1,h=1,d=1){
    let mesh=pools.get(id);
    if(!mesh){
      const [name,draw,limit]=parts[id];
      material??=new T.MeshStandardMaterial({roughness:.773,vertexColors:true,side:T.DoubleSide});
      mesh=new T.InstancedMesh(prototype(draw),material,compact?Math.ceil(limit*.52):limit);
      mesh.name=name;mesh.count=0;mesh.receiveShadow=true;mesh.castShadow=!compact&&id==='flower';
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      pools.set(id,mesh);root.add(mesh);
    }
    if(mesh.count>=mesh.instanceMatrix.count)return;
    obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);
    obj.scale.set(w,h,d);obj.updateMatrix();mesh.setMatrixAt(mesh.count++,obj.matrix);
  }
  function reset(){
    for(const mesh of pools.values())mesh.count=0;
  }
  function flush(){
    for(const mesh of pools.values()){
      mesh.visible=mesh.count!==0;
      if(mesh.visible){
        const m=mesh.instanceMatrix;
        m.clearUpdateRanges();m.addUpdateRange(0,mesh.count*16);m.needsUpdate=true;
      }
    }
  }
  return {place,root,reset,flush};
}
