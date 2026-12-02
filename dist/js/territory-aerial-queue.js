// Treat the skyline and supplemental geographic packages independently.
// The legacy overview is only a replacement for the skyline, not the city.
export async function beginAerialLayers({enabled,load,legacy,wait,status,report=()=>{},closed=()=>false}){
 async function retry(name){
  for(let attempt=0;attempt<2&&!closed();attempt++){
   try{await load(name);return !closed();}
   catch(error){
    if(closed())return false;
    if(attempt===1){status.failures.push(name);report(name,error);}
    else await wait(180);
   }
  }
  return false;
 }
 async function startLegacy(){
  if(!legacy||closed())return false;
  try{
   await legacy();
   if(closed())return false;
   status.fallback=true;return true;
  }catch(error){
   if(!closed()){status.failures.push('overview');report('overview',error);}
   return false;
  }
 }
 if(!enabled){
  await startLegacy();
  if(!closed())status.settled=true;
  return {completion:Promise.resolve()};
 }
 if(!await retry('skyline'))await startLegacy();
 const completion=(async()=>{
  for(const name of ['sagunto','puerto','municipio']){
   if(closed())return;
   await wait(100);
   await retry(name);
  }
  if(!closed()){status.complete=status.failures.length===0;status.settled=true;}
 })();
 return {completion};
}
