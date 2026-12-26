// Load, update, inspect and release the public proximity street group.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {h,out,root} from './inventario.mjs';
import {project} from './malla-calles.mjs';
import {canvasTestContext} from '../canvas-test-context.mjs';
const app=new URL('dist/',root);
globalThis.matchMedia=()=>({matches:false});
globalThis.OffscreenCanvas=class{
  constructor(width,height){this.width=width;this.height=height;}
  getContext(){return canvasTestContext();}
};
globalThis.document={baseURI:app.href,createElement:()=>new OffscreenCanvas(1,1),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
globalThis.createImageBitmap=async src=>({width:src.width||2048,height:src.height||1024,close(){}});
globalThis.fetch=async input=>{
  const u=new URL(String(input),app);

  assert(u.href.startsWith(app.href),'Solo ficheros locales');
  try{return new Response(await readFile(u));}catch(e){
    if(e.code!=='ENOENT')throw e;
    return new Response('',{status:404});
  }
};
const [{avenues},{atlasToUtm},T]=await Promise.all([
  import('../../dist/js/avenue-stream.js'),import('../../dist/js/sagunto-urban-extension.js'),import('three')
]);
const result=[];
for(const compact of [false,true])for(const atlas of [false,true]){
  const projection={axisX:{value:new T.Vector3()},axisZ:{value:new T.Vector3()},mask:{value:null}};
  const parent=new T.Group();
  const projectUtm=atlas?project:(x,z)=>({x,z}),toUtm=atlas?atlasToUtm:(x,z)=>({x,z});
  const heightAt=(x,z)=>{const a=toUtm(x,z);return h(a.x,a.z);};
  const region=avenues({parent,projection,compact,heightAt,projectUtm,toUtm,atlas});
  for(const [x,z] of [[8582.74,108.65],[7899.50,732.70],[4080,-1520],[10520,-5040]]){
    const p=projectUtm(x,z);
    for(let i=0;i<180;i++){
      region.update(p.x,p.z,1.63,.02);
      if(region.stats.ready&&region.stats.tiles>0)break;
      await delay(2);
    }
    const {triangles,tiles,errors,ready,placements}=region.stats;
    assert(tiles>=1&&tiles<=9&&ready&&errors===0,JSON.stringify(region.stats));
    assert(triangles>0);
    if(!atlas&&x===8582.74){
      const vx=(8589.02+8566.33)/2,vz=(105.99+160.39)/2,y=h(vx,vz);
      assert(region.collides(vx,vz,.28,y+.26));
      assert(!region.collides(vx,vz,.28,y+4.4));
      assert(!region.collides(vx-1.10,vz,.25,h(vx-1.10,vz)+.26));
    }
    result.push({x,z,compact,atlas,tiles,triangles,placements});
  }
  region.update(0,0,500,0);
  assert(!region.stats.ready&&region.stats.tiles===0);
  region.dispose();
  assert.equal(parent.children.length,0);
}
console.table(result);
