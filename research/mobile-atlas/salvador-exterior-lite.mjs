// The Canvas 2D preview is an exterior orientation model. Do not feed the
// detailed roof tiles, joists or railings to the general-purpose simplifier:
// they dominate vertex selection and can erase broad architectural planes.
export function salvadorExteriorLite(T,site){
 if(!site?.group?.isObject3D||!site.visit?.qa?.frame)throw Error('Missing Salvador visit geometry');
 const out=new T.Group(),source=site.group,{frame,nave}=site.visit.qa;
 source.updateWorldMatrix(true,true);
 const shell=new Set([
  'fachada|warmstone','muros-nave|lime','puerta|wood','ventanal|glass',
  'torre|blueStone','imposta-torre|trim','terraza-torre|paving',
  'contrafuertes|blueStone','comunion-exterior|lime','comunion-cornisa|trim',
  'cubierta-comunion|tiles','comunion-zocalo|stone','remate-cupula|trim','remate-cupula|metal',
  'abside|blueStone','cubierta-abside|tiles','capilla-bautismal|lime','cubierta-bautismo|tiles',
  'sacristia|lime','cubierta-sacristia|paving','anexo-bajo|lime','cubierta-anexo|paving',
 ]);
 let matches=0,dome=null;
 source.traverseVisible(mesh=>{
  if(!mesh.isMesh)return;
  const {component,materialKind}=mesh.userData;
  if(component==='cupula-exterior'&&materialKind==='communionGlaze'){
   dome=new T.Box3().setFromObject(mesh);return;
  }
  if(!shell.has(component+'|'+materialKind))return;
  const copy=new T.Mesh(mesh.geometry,mesh.material);
  copy.matrix.copy(mesh.matrixWorld);copy.matrixAutoUpdate=false;
  if(component==='remate-cupula')copy.userData.mobileKeep=true;
  out.add(copy);matches++;
 });
 if(matches<16||!dome||dome.isEmpty())throw Error('Incomplete Salvador exterior envelope');
 const material=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
 const point=(u,y,v)=>[frame.x+u*Math.cos(frame.yaw)+v*Math.sin(frame.yaw),y,frame.z-u*Math.sin(frame.yaw)+v*Math.cos(frame.yaw)];
 const ridgeX=(nave.innerMax+nave.innerMin)/2,roofHalf=7.025;
 const front=nave.front-.175,back=nave.back+.175,verts=[];
 for(const sign of [-1,1]){
  const a=point(ridgeX+sign*roofHalf,nave.eaveY,front),b=point(ridgeX+sign*roofHalf,nave.eaveY,back);
  const c=point(ridgeX,nave.ridgeY-.15,back),d=point(ridgeX,nave.ridgeY-.15,front);
  if(sign===1)verts.push(...a,...c,...b,...a,...d,...c);
  else verts.push(...a,...b,...c,...a,...c,...d);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 const roof=new T.Mesh(g,material('#8f7e6a'));
 roof.matrix.copy(source.matrixWorld);roof.matrixAutoUpdate=false;roof.userData.mobileKeep=true;out.add(roof);
 const size=dome.getSize(new T.Vector3()),center=dome.getCenter(new T.Vector3());
 const cap=new T.Mesh(new T.SphereGeometry((size.x+size.z)/4,12,5,0,Math.PI*2,0,Math.PI/2),material('#344c73'));
 cap.position.set(center.x,dome.min.y,center.z);cap.userData.mobileKeep=true;
 out.add(cap);
 return out;
}
