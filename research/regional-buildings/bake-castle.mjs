// Bake the Atlas' own castle in its local frame for distant views. The
// individually authored visits and the lightweight mobile guide are unchanged.
// Run against dist/ on localhost with Playwright and meshoptimizer 0.25.0.
import {chromium} from 'playwright';
import {MeshoptSimplifier as simplify} from 'meshoptimizer';
import {gzipSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';

const base=new URL(process.argv[2]||'http://127.0.0.1:8000/');
if(!['localhost','127.0.0.1'].includes(base.hostname))throw Error('Use a local dist/ server.');
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-gpu','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  page.on('pageerror',e=>console.error(e.message));
  // These references exist only in the build page, never at run time.
  await page.route('**/js/app.js*',async route=>{
    const response=await route.fetch();
    const body=await response.text()+'\nwindow.forBake=()=>({T:THREE,root:monuments.castle,anchor:points.castle});';
    await route.fulfill({response,body});
  });
  await page.goto(new URL('#castle',base).href,{timeout:150000,waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.atlasStatus?.ready&&window.atlasStatus?.graphics?.triangleCount&&window.forBake,null,{timeout:240000});
  await page.evaluate(()=>{
    const {T,root,anchor}=window.forBake();
    const vertices=[],corners=[],palette=[],seen=new Map(),plain=new T.Color(),instance=new T.Matrix4(),v=new T.Vector3(),m=new T.Matrix4();
    function point(pos,i){
      v.fromBufferAttribute(pos,i).applyMatrix4(m);
      const x=Math.round(v.x*40),y=Math.round(v.y*40),z=Math.round(v.z*40);
      if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>32767)throw Error('Outside the local frame');
      const key=x*4294967296+y*65536+z;
      if(seen.has(key))return seen.get(key);
      const id=vertices.length/3;seen.set(key,id);vertices.push(x,y,z);
      return id;
    }
    root.updateWorldMatrix(true,true);
    root.traverseVisible(mesh=>{
      if(!mesh.isMesh||!mesh.geometry.attributes.position||mesh.isSkinnedMesh)return;
      const g=mesh.geometry,{position,color}=g.attributes,index=g.index?.array;
      const materials=[].concat(mesh.material);
      const groups=g.groups.length&&Array.isArray(mesh.material)?g.groups:[{start:0,count:index?.length||position.count,materialIndex:0}];
      for(let j=0;j<(mesh.isInstancedMesh?mesh.count:1);j++){
        m.copy(mesh.matrixWorld);
        if(mesh.isInstancedMesh){mesh.getMatrixAt(j,instance);m.multiply(instance);}
        for(const group of groups){
          const mat=materials[group.materialIndex]||materials[0];
          if(!mat?.visible||mat.opacity<.45||!mat.color)continue;
          for(let k=group.start;k<group.start+group.count;k+=3){
            const i=index?index[k]:k,a=point(position,i),b=point(position,index?index[k+1]:k+1),c=point(position,index?index[k+2]:k+2);
            if(a===b||b===c||a===c)continue;
            plain.copy(mat.color);
            if(mat.vertexColors&&color)plain.multiply(new T.Color().fromBufferAttribute(color,i));
            if(mesh.isInstancedMesh&&mesh.instanceColor)plain.multiply(new T.Color().fromBufferAttribute(mesh.instanceColor,j));
            const tone=plain.getHex();
            for(const p of [a,b,c])palette[p]??=tone;
            corners.push(a,b,c);
          }
        }
      }
    });
    if(!corners.length)throw Error('Empty model');
    window.baked={vertices,corners,palette,anchor:anchor.toArray()};
  });
  const result={};
  for(const name of ['vertices','corners','palette','anchor']){
    const n=await page.evaluate(name=>window.baked[name].length,name),values=[];
    for(let i=0;i<n;i+=150000){
      const chunk=await page.evaluate(([key,offset])=>window.baked[key].slice(offset,offset+150000),[name,i]);
      for(const entry of chunk)values.push(entry);
    }
    result[name]=values;
  }
  await page.close();
  const {vertices,corners,palette,anchor}=result;
  console.log('Source',vertices.length/3,'vertices,',corners.length/3,'triangles. Marker',anchor);
  await simplify.ready;
  const target=30000*3,positions=Float32Array.from(vertices,v=>v/40);
  let [faces]=simplify.simplify(Uint32Array.from(corners),positions,3,target,1,['Permissive']);
  if(faces.length>target*1.1)[faces]=simplify.simplifySloppy(faces,positions,3,null,target,1);
  const links=new Map(),xyz=[],triangles=Buffer.alloc(faces.length*3);
  for(let i=0;i<faces.length;i+=3){
    for(let j=0;j<3;j++){
      const vertex=faces[i+j];
      if(!links.has(vertex)){
        links.set(vertex,xyz.length/3);
        xyz.push(vertices[3*vertex],vertices[3*vertex+1],vertices[3*vertex+2]);
      }
      triangles.writeUInt16LE(links.get(vertex),3*i+2*j);
    }
    triangles.writeUIntBE(palette[faces[i]],3*i+6,3);
  }
  const header=Buffer.alloc(24);
  header.write('SAG1');header.writeUInt32LE(links.size,4);header.writeUInt32LE(faces.length/3,8);
  anchor.forEach((v,i)=>header.writeFloatLE(v,12+i*4));
  const coords=Buffer.alloc(xyz.length*2);
  xyz.forEach((v,i)=>coords.writeInt16LE(v,2*i));
  const packed=gzipSync(Buffer.concat([header,coords,triangles]),{level:9});
  console.log('Overview',links.size,'vertices,',faces.length/3,'triangles,',packed.length,'bytes');
  if(faces.length<30000||packed.length>380000)throw Error('Check the simplification settings');
  writeFileSync('dist/assets/territory/atlas-relief/castle-overview.bin',packed);
}finally{await browser.close();}
