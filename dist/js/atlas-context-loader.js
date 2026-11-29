export const atlasContextFiles=Object.freeze({"sagunto":["santa-maria-context","plaza-mayor-context","juderia-context","calvario-context","berenguer-context","sangre-context","salvador-context","museo-context","portic-context","domus-context","circo-context","necropolis-context","forum-plaza-context"],"puerto":["horno-context","talleres-context","museo-industrial-context","gerencia-context","casino-context","begona-context","economato-context","barrio-context","sanatorio-context"],"coast":["pantalan-context","grau-context"]});
export const deferredContextNames=new Set(Object.values(atlasContextFiles).flat());
export async function loadAtlasStartup(files,load,{deferPlans=false}={}){
 const eager=files.filter(name=>!deferredContextNames.has(name)&&!(deferPlans&&name.endsWith('-plan'))),values=await load(eager);
 if(values.length!==eager.length)throw Error('Incomplete Atlas metadata');
 const byName=new Map(eager.map((name,i)=>[name,values[i]]));return files.map(name=>byName.get(name));
}
export async function loadRegionContexts(region,load,allowed){
 const names=(atlasContextFiles[region]||[]).filter(name=>!allowed||allowed.has(name)),values=await load(names);
 if(values.length!==names.length)throw Error('Incomplete region context: '+region);
 return Object.fromEntries(names.map((name,i)=>[name,values[i]]));
}
