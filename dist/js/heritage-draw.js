import {MeshStandardMaterial,Object3D} from 'three';
import {groundEffectsOf} from './territory-ground-effects.js';

// Keep Three r180's original draw order. A panel and its surround can
// intentionally write the same depth at the last pixel of a reveal.
const originals=new WeakMap();
export function originalOrder(a,b){
 return a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||
  (originals.get(a.object)??a.material.id)-(originals.get(b.object)??b.material.id)||
  a.z-b.z||a.id-b.id;
}

// A stop can recolour any individual part. Keep all those material instances
// and their ownership intact. Only reuse WebGL state during a synchronous draw
// when the shader, section, maps, tints and fixed pipeline are identical.
function identical(a,b){
 return a.visible===b.visible&&a.opacity===b.opacity&&a.color.equals(b.color)&&a.emissive.equals(b.emissive)&&
  a.emissiveIntensity===b.emissiveIntensity&&a.map===b.map&&a.bumpMap===b.bumpMap&&a.normalMap===b.normalMap&&
  a.roughnessMap===b.roughnessMap&&a.roughness===b.roughness&&a.metalness===b.metalness&&
  a.normalScale.equals(b.normalScale)&&a.bumpScale===b.bumpScale&&
  a.blendColor.equals(b.blendColor)&&a.envMapRotation.equals(b.envMapRotation);
}
function fixed(a,b){
 for(const prop of Object.keys(a)){
  if(a[prop]===b[prop])continue;
  if(prop==='blendColor'||prop==='envMapRotation')continue;
  if(['id','uuid','name','color','emissive','normalScale','version','onBeforeCompile','customProgramCacheKey','_listeners'].includes(prop))continue;
  if((prop==='userData'||prop==='defines')&&Object.keys(a[prop]).length===0&&Object.keys(b[prop]).length===0)continue;
  if(prop==='defines'&&JSON.stringify(a[prop])===JSON.stringify(b[prop]))continue;
  return false;
 }
 return true;
}
export function shareDrawMaterials(root){
 const banks=new Map(),swaps=[];
 root.traverse(o=>{
  const m=o.material;
  if(!o.isMesh||m?.constructor!==MeshStandardMaterial||m.transparent||m.clippingPlanes||
   o.onBeforeRender!==Object3D.prototype.onBeforeRender||m.onBeforeRender!==MeshStandardMaterial.prototype.onBeforeRender)return;
  const fx=groundEffectsOf(m),section=fx?.section;
  if(!section||Object.keys(fx).some(k=>!['grain','roofLighting','section'].includes(k)))return;
  const signature=m.customProgramCacheKey();
  // Only the built-in shader with the three reviewed hooks is eligible.
  if(!signature.endsWith('-territorial-excavation'))return;
  const base=signature.replace(/-territorial-excavation$/,'').replace(/-(heritage-grain|atlas-roof-shadow)$/,'');
  if(base!==MeshStandardMaterial.prototype.onBeforeCompile.toString())return;
  const key=[o.userData.materialKind,fx.grain?.index,signature,m.map?.id,m.vertexColors,m.side,m.color.r].join('/');
  let bank=banks.get(key);
  if(!bank)banks.set(key,bank=[]);
  const old=bank.find(row=>row.fx.section.participates===section.participates&&
   row.fx.section.enabled===section.enabled&&row.fx.grain?.uniforms===fx.grain?.uniforms&&
   row.fx.roofLighting===fx.roofLighting&&identical(m,row.m)&&fixed(m,row.m));
  if(!old)bank.push({m,fx});
  else if(old.m!==m)swaps.push({o,m,match:old.m,v:m.version,w:old.m.version,active:false});
 });
 banks.clear();
 return {
  size:swaps.length,
  begin(){
   for(const row of swaps){
    const {o,m,match}=row;
    if(o.material!==m||m.version!==row.v||match.version!==row.w||!identical(m,match))continue;
    row.active=true;originals.set(o,m.id);o.material=match;
   }
  },
  end(){
   for(const row of swaps)if(row.active){row.o.material=row.m;originals.delete(row.o);row.active=false;}
  }
 };
}
