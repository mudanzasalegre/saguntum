// Production-only test fixtures. No download, GPU, private paths or GIS cache.
import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {root,out,assets,read} from './inventario.mjs';
export const app=new URL('dist/',root);
export const src=name=>new URL('js/'+name+'.js',app);
export const js=name=>import(src(name).href);
export const pack=new URL('ciudad/cubiertas.bin',assets);
export const data=read(pack);

function reserved(){
  const manual=new Set(),visit=new Set(),previous=new Set();
  function collect(uri,set){
    for(const [,base] of readFileSync(uri,'utf8').matchAll(/(?<![A-Z0-9])(?:cat-)?([A-Z0-9]{14}_part\d+-\d+)/g))
      set.add('cat-'+base);
  }
  const code=new URL('js/',app);
  for(const name of readdirSync(code)){
    if(name.startsWith('ciudad-')||name==='atlas-packed.js'||!name.endsWith('.js'))continue;
    collect(new URL(name,code),manual);
  }
  const docs=new URL('assets/data/',app);
  for(const name of readdirSync(docs)){
    if(!/(-(context|catalog|plan)|^archaeology-.*|^glorieta-buildings|^landmarks|^port-(garden|industrial|workers)|^coast-(grau|pier))\.json(.gz)?$/.test(name))continue;
    const uri=new URL(name,docs);
    if(name.endsWith('.gz')){
      for(const [,base] of JSON.stringify(read(uri)).matchAll(/(?<![A-Z0-9])(?:cat-)?([A-Z0-9]{14}_part\d+-\d+)/g))
        visit.add('cat-'+base);
    }else collect(uri,visit);
  }
  const fabric=new URL('building-fabric/',assets);
  for(const name of readdirSync(fabric)){
    if(!name.endsWith('.bin'))continue;
    for(const rows of Object.values(read(new URL(name,fabric)))){
      for(const row of rows)if(row?.[3]!=null)previous.add(row[0]);
    }
  }
  const historical=new Set(read(new URL('reservas-historicas.json',import.meta.url)).ids);
  return {manual,visit,previous,historical};
}
export const protect=reserved();
export function record(name,body){
  if(!process.argv.includes('--guardar'))return;
  mkdirSync(out,{recursive:true});
  writeFileSync(new URL(name,out),JSON.stringify(body,null,2));
}
