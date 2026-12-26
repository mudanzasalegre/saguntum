import {registerHooks} from 'node:module';
// Read the local base even after the proposed extensions have been connected.
export function sinEntorno03(){
 registerHooks({load(url,options,next){
 const value=next(url,options);
 if(!url.endsWith('/juderia-context.js'))return value;
 return {...value,source:Buffer.from(value.source).toString('utf8').replace('completarJuderia(contextData,ground,batchFor);','').replace('tapiasJuderia(contextData,ground,batches);','').replace('perfilarJuderia(contextData,id,b,ground);','')};
 }});
}
