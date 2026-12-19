// Constructing the castle depends on the final ground. Its stonework, lime,
// timber and other procedural finishes are independent of the survey.
export function prepareCastleFinishes(){
 let worker,finishes;
 const close=()=>{worker?.terminate();worker=null;};
 try{
  worker=new Worker(new URL('./castle-finish-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{if(data instanceof Map)finishes=data;close();};
  worker.onerror=event=>{event.preventDefault();close();};
  worker.onmessageerror=close;
 }catch{close();}
 // Never stall the route waiting for a worker. Missing finishes use the
 // synchronous generator inside createCastleTexture, including on file URLs.
 return ()=>{close();return finishes;};
}
