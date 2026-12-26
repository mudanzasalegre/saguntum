// Production worker inputs, rebuilt offline using the two application frames.
import {h,assets,out,root,read} from './inventario.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const app=new URL('dist/',root);
const js=key=>import(key==='avenue-surface'&&process.argv.includes('--candidato')?
  new URL('candidato/avenue-surface.mjs',out):new URL('js/'+key+'.js',app));
const [{utmToAtlas},{atlasToUtm},{pavingBoundary},{drawAvenueTile},{registerBasins},api]=await Promise.all([
  js('territory-coordinates'),js('sagunto-urban-extension'),js('avenue-joins'),js('avenue-surface'),
  js('courtyard-water'),js('ciudad-calles')
]);
export const {cityStreets,mergeCityStreets}=api;
export const file=(region,local=process.argv.includes('--local'))=>new URL((local?'vias/':'ciudad/')+'calles-'+region+'.bin',local?out:assets);
export const base=region=>read(new URL('streets/'+region+'.bin',assets));
export const project=(x,z)=>{const [lon,lat]=utmToAtlas(x,z);return {x:(lon+.278)*(111320*Math.cos(39.679*Math.PI/180)),z:(39.679-lat)*111320};};
const metric=(x,z)=>({x,z});
const fromClassic=(x,z)=>{const p=atlasToUtm(x,z);return h(p.x,p.z);};

export function tile(plan,key,{atlas=false,compact=false,region='puerto',cells,onlyPatch=false,source,legacy=false}={}){
  const [i,j]=key.split('_').map(Number),size=160,x=i*size,z=j*size;
  const steps=compact?50:64,resolution=compact?320:480,grid=new Float32Array((steps+5)**2);
  const heightAt=source||(atlas?fromClassic:h),projectUtm=atlas?project:metric;
  const o=projectUtm(x,z),dx=projectUtm(x+size,z),dz=projectUtm(x,z+size);
  const xx=(dx.x-o.x)/size,xz=(dx.z-o.z)/size,zx=(dz.x-o.x)/size,zz=(dz.z-o.z)/size;
  const frame=[o.x,o.z,xx,xz,zx,zz];
  for(let b=-2;b<=steps+2;b++)for(let a=-2;a<=steps+2;a++){
    const u=size*a/steps,v=size*b/steps;
    grid[(b+2)*(steps+5)+a+2]=heightAt(o.x+xx*u+zx*v,o.z+xz*u+zz*v);
  }
  const [surfaces,,water]=plan.tiles[key];
  const basins=onlyPatch?[]:registerBasins(water,x,z,projectUtm,heightAt);
  const ties=pavingBoundary(plan.seams?.[key],size,frame,heightAt,region==='sagunto'?.102:.034);
  const banks=!onlyPatch&&x<4172&&x+size>2741&&z<-811&&z+size>-1244?plan.river:null;
  const batter=x<9840&&x+size>9530&&z<550&&z+size>-88?plan.batter:null;
  const cityFirst=legacy?undefined:onlyPatch?0:plan.cityFirst?.[key];
  const result=drawAvenueTile({size,basins,ties,banks,batter,grid,steps,frame,cells:cells||surfaces,cityFirst,edges:!onlyPatch&&plan.cityEdges?.[key],layers:plan.layers,
    resolution,atlas,base:atlas?.166:.206,origin:[x,z]});
  return {...result,frame,resolution,scale:Math.abs(xx*zz-zx*xz)};
}
