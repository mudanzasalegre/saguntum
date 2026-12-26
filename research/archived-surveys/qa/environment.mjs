// Real Three.js CPU buffers. Image loading is disabled, as the tests examine
// geometry, material attributes and placement rather than GPU appearance.
import {baselineModule,T,assert,js,doc,territory,bytes,height,local,draw,report} from './world.mjs';
globalThis.matchMedia=()=>({matches:false});
T.TextureLoader.prototype.load=()=>new T.Texture();
const {project,insideRing}=await js('territory-coordinates');
const summary={};
function close(a,b,epsilon=.0001){assert(Math.abs(a-b)<epsilon,'difference '+a+' / '+b);}
function transform(g,i=0){
  const m=new T.Matrix4(),v=new T.Vector3(),s=new T.Vector3();
  g.getMatrixAt(i,m);m.decompose(v,new T.Quaternion(),s);
  return {x:v.x,y:v.y,z:v.z,s,m};
}
function down(root,x,z,y){
  const ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,-1,0));
  return ray.intersectObjects(Array.isArray(root)?root:[root],true);
}
function instances(host,x,z,r=.001){
  const found=[];
  host.traverse(q=>{
    if(!q.isInstancedMesh||!q.visible)return;
    for(let i=0;i<q.count;i++){
      const m=q.instanceMatrix.array;
      if(Math.hypot(m[16*i+12]-x,m[16*i+14]-z)<r)found.push({q,...transform(q,i)});
    }
  });
  return found;
}

{
  const {createCanopy}=await js('territory-canopy'),scene=new T.Scene();
  const api=createCanopy(scene,height,{isReplaced:()=>false,ownsVegetation:()=>false,walkSurface:()=>null});
  await api.ready;
  assert.equal(api.stats.source,58628);assert.equal(api.stats.excluded,357);
  assert.equal(api.stats.localInterpretive,5);
  const review=[];
  for(const [x,z] of [[3113.75,-983.75],[3154,-981.25],[8295.75,1300.75],[3006.25,-916.25]]){
    for(const range of [60,220]){
      api.update({x,z},range,2,true);
      const points=instances(scene,x,z);
      if(x===3006.25){
        assert.equal(points.length,range<130?2:1);
        for(const row of points){
          close(row.s.y*4.55,6);close(row.s.x*2.55,3.3);
        }
      }else assert.equal(points.length,0);
      review.push({x,z,range,copies:points.length});
    }
  }
  assert.equal(bytes('territory/canopy/crowns.bin')[43489*7+4],5);
  summary.canopy={...api.stats,review};

  const {build}=await (await js('territory-props')).streetFurniture();
  const item={id:6865910155,kind:'tree',x:3466.54,z:-957.90};
  function garden(o){
    const g=new T.Group();let solid;
    const update=build(g,[o],[],[],height,null,(...values)=>solid=values);
    update(o.x,o.z,2,'first');
    const near=instances(g,o.x,o.z);
    update(o.x+160,o.z,2,'next');
    return {near,far:instances(g,o.x,o.z),solid};
  }
  const small=garden(item),control=garden({...item,id:item.id+1});
  assert.equal(small.solid[3],control.solid[3]);assert(small.solid[3]>1);
  assert.equal(small.near.length,3);assert.equal(small.far.length,1);
  for(const v of [...small.near,...small.far]){
    if(v.y>48.01){close(v.s.x,.38*2.2);close(v.s.z,.38*1.80);}
    else{close(v.s.x,.38);close(v.s.y,.56);close(v.s.z,.38);}
  }
  summary.garden={scale:small.near[0].s.toArray(),solid:small.solid[3]};
}

{
  const layout=doc('data/glorieta-layout.json'),args={layout,project,heightAt:height};
  const {createGlorietaSquare}=await js('glorieta-square');
  const old=(await baselineModule('glorieta-square')).createGlorietaSquare(args);
  const live=createGlorietaSquare(args);
  live.group.updateMatrixWorld(true);
  const a=old.vegetation.children,b=live.vegetation.children;
  assert.equal(b.length,a.length+1);assert.equal(b.at(-1).count,60);
  assert.equal(b[0].count,a[0].count+5);assert(b.at(-1).castShadow&&b.at(-1).receiveShadow);
  const leaf=b.at(-1).geometry.attributes.position;
  for(let i=0;i<leaf.count;i+=3){
    const points=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(leaf,i+j));
    assert(new T.Triangle(...points).getArea()>1e-6);
  }
  // Existing vertical corrections are fixed controls. All horizontal
  // dimensions and every non-target instance remain unchanged.
  let scaled=0;
  for(let j=1;j<a.length;j++){
    assert.equal(a[j].count,b[j].count);
    for(let i=0;i<a[j].count;i++){
      const q=transform(a[j],i),r=transform(b[j],i);
      assert.equal(q.x,r.x);assert.equal(q.z,r.z);assert.equal(q.s.x,r.s.x);assert.equal(q.s.z,r.s.z);
      if(q.y!==r.y){
        close(r.y-48.15,(q.y-48.15)*2);
        close(r.s.y,2*q.s.y);scaled++;
      }else assert.deepEqual(q.m.elements,r.m.elements);
    }
  }
  assert.equal(scaled,26);
  for(let j=0;j<a[0].count-5;j++)assert.deepEqual(transform(a[0],j).m.elements,transform(b[0],j).m.elements);
  const sections=[];
  for(const [i,f] of [[17,1.63],[53,1.48],[58,2]]){
    const item=layout.trees[i],{x,z}=project(...item.point);
    const stems=instances(b[0],x,z).filter(p=>p.s.x>.33);
    assert.equal(stems.length,2);
    const low=stems[0],high=stems[1];
    close(low.y-low.s.y/2,48.15);
    close(low.y+low.s.y/2,high.y-high.s.y/2);
    close(low.s.y*f,low.s.y+high.s.y);
    sections.push({i,extension:high.s.y,factor:f});
  }
  const tips=[];
  for(let i=b[0].count-4;i<b[0].count;i++){
    const {x,y,z,s}=transform(b[0],i),ground=down(live.group.children.filter(q=>q!==live.vegetation),x,z,70);
    assert.equal(ground.length,1);assert(ground[0].object.name.includes('granito'));
    const delta=y-s.y/2-ground[0].point.y;
    assert(Math.abs(delta)<.00001);
    const fronds=instances(b.at(-1),x,z);
    assert.equal(fronds.length,15);
    for(const v of fronds)close(v.y,y+s.y/2);
    tips.push({x,z,height:s.y,contact:delta});
  }
  const changed=structuredClone(layout);changed.anchors['acceso-sur'][0]+=.001;
  assert.equal(createGlorietaSquare({...args,layout:changed}).vegetation.children.length,a.length);
  live.setNight(true);live.setWater(false);live.update(10);
  summary.glorieta={scaled,sections,tips,fronds:60};
}

{
  const contextData=doc('data/barrio-context.json.gz');
  const {independenciaContext}=await js('barrio-independencia');
  const corrected=independenciaContext(contextData);
  assert.equal(independenciaContext(corrected),corrected);
  assert.equal(contextData.benches.length,4);assert.deepEqual(corrected.benches,contextData.benches.slice(1));
  assert.deepEqual(corrected.stats,{...contextData.stats,benches:3});
  const old=(await baselineModule('barrio-context')).createBarrioContext({contextData});
  const {createBarrioContext}=await js('barrio-context');
  const live=createBarrioContext({contextData});
  const name=k=>'Barrio · entorno · '+k;
  const mesh=(site,k)=>site.group.getObjectByName(name(k));
  assert.equal(live.stats.benches,3);assert.equal(live.stats.meshes,old.stats.meshes+1);
  assert.equal(old.stats.triangles-live.stats.triangles,132);
  assert.deepEqual(live.qa.groundSamples,old.qa.groundSamples);
  assert.deepEqual(live.qa.buildingParts,old.qa.buildingParts);
  assert.deepEqual(live.qa.trees,old.qa.trees);
  const iron=mesh(live,'tree-grate');
  assert.equal(iron.geometry.attributes.position.count,48);assert.equal(iron.userData.barrioTreeGrate,19);
  assert(!iron.castShadow&&iron.receiveShadow&&iron.material.metalness>0);
  assert.equal(iron.parent,mesh(live,'earth').parent);
  const original=mesh(old,'earth').geometry.attributes,rest=mesh(live,'earth').geometry.attributes;
  const pit=iron.geometry.attributes;
  const ix=original.position.array.findIndex((v,i)=>i%3===0&&v===pit.position.getX(0)&&
    original.position.array[i+2]===pit.position.getZ(0)&&original.position.array.slice(i,i+144).every((a,j)=>a===pit.position.array[j]))/3;
  assert(ix>=0);
  for(const [k,attr] of Object.entries(original)){
    const a=ix*attr.itemSize,b=(ix+48)*attr.itemSize;
    assert.deepEqual(rest[k].array.slice(0,a),attr.array.slice(0,a));
    assert.deepEqual(rest[k].array.slice(a),attr.array.slice(b));
    if(k==='position'||k==='normal')assert.deepEqual(pit[k].array,attr.array.slice(a,b));
  }
  const p=mesh(live,'paving').geometry.attributes,q=mesh(old,'paving').geometry.attributes;
  for(const k of ['position','normal','uv'])assert.deepEqual(p[k].array,q[k].array);
  const tone=new T.Color('#afa497'),previous=new T.Color('#c2ae9f');
  let tinted=0;
  for(let i=0;i<p.color.count;i++)if(p.color.getX(i)!==q.color.getX(i)){
    for(const [n,ch] of [['X','r'],['Y','g'],['Z','b']]){
      close(p.color['get'+n](i)/q.color['get'+n](i),tone[ch]/previous[ch],.000001);
    }
    tinted++;
  }
  assert.equal(tinted,contextData.pavementMesh.groups.find(p=>p.component==='barrio-plaza').indices.length);
  old.group.traverse(g=>{
    if(!g.isMesh||['earth','paving','garden-steel','garden-wood'].some(k=>g.name===name(k)))return;
    const same=live.group.getObjectByName(g.name);
    for(const [key,attr] of Object.entries(g.geometry.attributes))assert.deepEqual(same.geometry.attributes[key].array,attr.array);
  });
  const map=iron.material.map;
  let disposed=0;map.addEventListener('dispose',()=>disposed++);
  live.setReadingMode('periods');assert.equal(iron.material.map,null);
  live.setReadingMode('materials');assert.equal(iron.material.map,map);
  const size=live.ownedResources.textures.length;
  for(const y of [5,4,0]){
    live.bindGround(()=>y);
    assert.equal(live.ownedResources.textures.length,size);
    assert.equal(mesh(live,'tree-grate').material.map,map);
    assert.equal(mesh(live,'tree-grate').geometry.attributes.position.count,48);
  }
  summary.barrio={triangles:live.stats.triangles,benchReduction:132,plazaVertices:tinted,pitTriangles:16,meshes:live.stats.meshes};
  live.dispose();live.dispose();old.dispose();assert.equal(disposed,1);
  assert.equal(live.ownedResources.textures.length,0);
  const control=structuredClone(contextData);
  control.treePits.find(p=>p.id==='barrio-tree-19-pit').id+='-other';control.benches[0].yaw+=1;
  const intact=createBarrioContext({contextData:control});
  assert(!mesh(intact,'tree-grate'));assert.equal(intact.stats.benches,4);intact.dispose();
}
report('pruebas-entorno.json',summary);
console.log('Canopy, Chabret, Glorieta and Barrio CPU checks passed');
