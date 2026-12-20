// The editorial data is independent of Three. Start it alongside the
// rendering modules. No speculative plan or out-of-region street context.
import {loadAtlasVisitRegistry} from './territory-heritage-catalog.js';
import {loadAtlasStartup} from './atlas-context-loader.js';
import {boundedMap} from './atlas-render-policy.js';
import {readAtlasDocument} from './atlas-runtime-json.js';

export async function readOpening(phone,load){
 const {inventories,entries}=await loadAtlasVisitRegistry();
 const regionFiles=['regional',inventories.landmarks,...inventories.archaeology,...inventories.port,...inventories.coast,'landscape-regions',...inventories.landscapes,'landscape-territory','atlas-data-summary','historic-context'];
 const visitFiles=['castle-visit','theatre-visit','theatre-plan','santa-maria-visit','santa-maria-plan','santa-maria-context','plaza-mayor-visit','plaza-mayor-plan','plaza-mayor-context','juderia-visit','juderia-plan','juderia-context','calvario-visit','calvario-plan','calvario-context','berenguer-visit','berenguer-plan','berenguer-context','sangre-visit','sangre-plan','sangre-context','salvador-visit','salvador-plan','salvador-context','museo-visit','museo-plan','museo-context','portic-visit','portic-plan','portic-context','domus-visit','domus-plan','domus-context','circo-visit','circo-plan','circo-context','necropolis-visit','necropolis-plan','necropolis-context','horno-visit','horno-plan','horno-context','talleres-visit','talleres-plan','talleres-context','museo-industrial-visit','museo-industrial-plan','museo-industrial-context','gerencia-visit','gerencia-plan','gerencia-context','casino-visit','casino-plan','casino-context','begona-visit','begona-plan','begona-context','economato-visit','economato-plan','economato-context','barrio-visit','barrio-plan','barrio-context','sanatorio-visit','sanatorio-plan','sanatorio-context','pantalan-paseo-visit','pantalan-paseo-plan','pantalan-maritimo-visit','pantalan-maritimo-plan','pantalan-context','grau-visit','grau-plan','grau-context',inventories.forumPlaza,'forum-plaza-visit','forum-plaza-plan','forum-plaza-context'];
 const files=[...regionFiles,...visitFiles];
 const square=[inventories.glorieta,'glorieta-history','glorieta-visit','glorieta-layout','glorieta-buildings'];
 const loaded=await loadAtlasStartup([...files,...square],load,{deferPlans:phone});
 const plaza=loaded.splice(files.length);
 return {inventories,entries,files,loaded,square:plaza};
}

let preview;
export function beginOpening(phone,concurrency){
 if(preview)return;
 const promise=readOpening(phone,names=>boundedMap(names,concurrency,readAtlasDocument));
 preview={phone,promise};
 promise.catch(()=>{if(preview?.promise===promise)preview=null;});
}

export function takeOpening(phone,load){
 const staged=preview;
 preview=null;
 return staged?.phone===phone?staged.promise:readOpening(phone,load);
}
