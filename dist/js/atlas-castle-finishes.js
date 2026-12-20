// Constructing the castle depends on the final ground. Its stonework, lime,
// timber and other procedural finishes are independent of the survey.
export function prepareCastleFinishes(){
 let worker,finishes,done;
 const ready=new Promise(resolve=>{done=resolve;});
 const close=()=>{worker?.terminate();worker=null;done();};
 try{
  worker=new Worker(new URL('./castle-finish-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{if(data instanceof Map)finishes=data;close();};
  worker.onerror=event=>{event.preventDefault();close();};
  worker.onmessageerror=close;
 }catch{close();}
 // Never stall the route waiting for a worker. Missing finishes use the
 // synchronous generator inside createCastleTexture, including on file URLs.
 const take=()=>{close();return finishes;};
 // The streamed city can keep drawing the previous representation while
 // its textures arrive, even on a direct jump to the entrance. Bound the
 // wait so a stalled worker cannot strand the visit.
 take.wait=async(maximum=1850)=>{
  if(worker){
   let timer;
   await Promise.race([ready,new Promise(resolve=>{timer=setTimeout(resolve,maximum);})]);
   clearTimeout(timer);
  }
  return take();
 };
 return take;
}
