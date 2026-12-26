// Compare the actual beach draw calls in both map frames.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {h,out,root,read} from './inventario.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const app=process.argv.includes('--local')?new URL('candidato/',out):new URL('dist/',root);
const js=name=>import(new URL('js/'+name+'.js',app));
const [{prepareLonja,lonjaGrade},{beachfront},{utmToAtlas},{atlasToUtm}]=await Promise.all([
  js('ciudad-litoral'),js('puerto-playa'),js('territory-coordinates'),js('sagunto-urban-extension')
]);
globalThis.fetch=async input=>{
  const u=new URL(String(input),app);assert(u.href.startsWith(app.href));
  return new Response(readFileSync(u));
};
const classic=(x,z)=>{const [lon,lat]=utmToAtlas(x,z);return {x:(lon+.278)*(111320*Math.cos(39.679*Math.PI/180)),z:(39.679-lat)*111320};};
const stats=[];
for(const corrected of [false,true]){
  if(corrected)assert(await prepareLonja());
  for(const atlas of [false,true])for(const compact of [false,true]){
    const grade=corrected?lonjaGrade(h):h;
    const projectUtm=atlas?classic:(x,z)=>({x,z});
    const heightAt=atlas?(x,z)=>{const a=atlasToUtm(x,z);return grade(a.x,a.z);}:grade;
    const {group,stats:row}=beachfront({projectUtm,heightAt,sandHeight:heightAt,compact});
    for(const obj of group.children)if(obj.isMesh)
      for(const field of Object.values(obj.geometry.attributes))assert(field.array.every(Number.isFinite));
    const key=(atlas?2:0)+(compact?1:0);
    if(corrected){
      const stock=stats[key];assert.ok(row.grasses>stock.grasses);
      assert.equal(row.meshes,stock.meshes);assert.equal(row.posts,stock.posts);
      assert.equal(row.shades,stock.shades);assert.equal(row.courts,stock.courts);
      assert.equal(row.rocks,stock.rocks);assert.equal(row.rails,stock.rails);
    }
    stats.push({atlas,compact,corrected,...row});
  }
}
console.table(stats.map(({atlas,compact,corrected,triangles,grasses,meshes})=>({atlas,compact,corrected,triangles,grasses,meshes})));
