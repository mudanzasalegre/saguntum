// Independent layer readiness. Every slot starts with its own semantic fallback.
export async function loadArchitectureLayers(layers,{compact,load,fallback,configure,onUpdate=()=>{}}){
  const state={};
  for(const [name,slot] of Object.entries(layers)){
    slot.value=fallback(name);state[name]={status:'pending',resolution:null};
  }
  onUpdate(state);
  await Promise.all(Object.entries(layers).map(async([name,slot])=>{
    for(const small of [compact,!compact]){
      try{
        const tex=await load(name,small);configure(name,tex,small);
        const old=slot.value;slot.value=tex;old?.dispose?.();
        state[name]={status:'loaded',resolution:small?'compact':'full'};
        onUpdate(state);return;
      }catch(error){state[name]={status:'pending',resolution:null,error:String(error)};}
    }
    state[name]={...state[name],status:'fallback'};onUpdate(state);
  }));
  return state;
}
