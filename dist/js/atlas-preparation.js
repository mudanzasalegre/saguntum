// A single detachable drawing. The renderer and its resource ownership stay
// with the current visit until the navigation queue explicitly takes this one.
export function nextOutsideGroup(order,from,hasVisit){
 return order.slice(from).find(id=>!hasVisit(id));
}

// Remember only the most recent completed manual choice from each place.
// A repeat visit can then prepare that exit without storing a browsing history.
export function manualChoices(){
 const next=new Map();
 function record(from,to){
  if(from!==to)next.set(from,to);
 }
 function choose(from,available){
  const place=next.get(from);
  if(place&&available(place))return place;
 }
 return {record,choose};
}

// A visitor may zoom towards a label without ever starting a tour. Only
// prepare a clear, stable target. Never move the camera or select that site.
export function mapHint({sites,target,range,hasDetail}){
 if(range<=140||range>460)return;
 let first,dist=Infinity,second=Infinity;
 for(const site of sites){
  const d=Math.hypot(site.x-target.x,site.z-target.z);
  if(d<dist){second=dist;first=site;dist=d;}
  else if(d<second)second=d;
 }
 if(first&&dist<=Math.min(first.radius??48,range*.16)&&second-dist>12&&
    first.id!=='castle'&&!hasDetail(first.id))return first.id;
}

export function canPrepare({memory,threads,connection,safe,mode}){
 return !safe&&mode!=='eco'&&(!memory||memory>2)&&(!threads||threads>2)&&
  !connection?.saveData&&!/2g/.test(connection?.effectiveType||'');
}

// A second tap can retire the incomplete drawing before attachment. WebKit
// can take a full frame to return to a task. Space out further checkpoints
// in that case, keeping the foreground build ahead of speculative work.
export function manualDrawing(needed){
 const discarded=new Error('Superseded visit');
 let slice=performance.now(),budget=90;
 async function checkpoint(){
  if(!needed())throw discarded;
  const before=performance.now();
  if(before-slice<budget)return;
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
  else await new Promise(resolve=>setTimeout(resolve,0));
  if(!needed())throw discarded;
  slice=performance.now();
  budget=slice-before>8?145:65;
 }
 return {foreground:true,checkpoint,discarded};
}

export function visitPreparation({draw,idle,release,mark=()=>{}}){
 let slot,serial=Promise.resolve(),hits=0,resumed=0,cancelled=0,failures=0;
 function cancel(){
  const job=slot;
  if(!job)return;
  slot=null;
  if(job.started)mark(false);
  job.cancelled=true;
  cancelled++;
  job.wake?.();
  if(job.result)release(job.result);
  job.result=null;
 }

 function schedule(target,delay=900){
  if(slot?.target===target)return;
  cancel();
  if(!target)return;
  const job=slot={target,phase:'waiting',ready:false};
  const earliest=performance.now()+delay;
  let slice=-Infinity;
  // Wake immediately on cancellation or promotion, including in a hidden
  // document where neither animation frames nor idle callbacks are reliable.
  function wait(ms){
   return new Promise(resolve=>{
    let timer,id;
    job.wake=()=>{
     clearTimeout(timer);
     if(id!=null)globalThis.cancelIdleCallback?.(id);
     job.wake=null;
     resolve();
    };
    if(ms===0&&globalThis.requestIdleCallback)id=requestIdleCallback(job.wake,{timeout:16});
    else timer=setTimeout(job.wake,ms);
   });
  }
  job.checkpoint=async phase=>{
   if(phase)job.phase=phase;
   if(job.claimed&&!job.cancelled&&performance.now()-slice>=60){
    await wait(1);
    slice=performance.now();
   }else if(!job.claimed&&!job.cancelled&&performance.now()-slice>=12){
    do{
     const remaining=earliest-performance.now();
     await wait(remaining>0?Math.ceil(remaining):idle()?0:160);
    }while(!job.claimed&&!job.cancelled&&!idle());
    slice=performance.now();
   }
   if(job.cancelled)throw new Error('Cancelled preparation');
  };
  // Serialise even cancellation so that a rapid sweep across the catalogue
  // cannot start several terrain builders or texture decoders at once.
  job.done=serial=serial.then(async()=>{
   try{
    await job.checkpoint();
    job.started=true;mark(true);
    const result=await draw(target,job);
    if(job.cancelled){release(result);return;}
    job.result=result;
    job.ready=true;job.phase='ready';
   }catch(error){
    if(!job.cancelled){
     failures++;
     console.warn('Preparación anticipada',target,error);
     if(slot===job){mark(false);slot=null;}
    }
   }
  });
 }
 async function take(target){
  const job=slot;
  if(!job||job.target!==target||!job.started){cancel();return;}
  const complete=job.ready;
  job.claimed=true;
  job.wake?.();
  await job.done;
  if(slot!==job)return;
  slot=null;
  mark(false);
  if(complete)hits++;else resumed++;
  const drawing=job.result;
  job.result=null;
  return drawing;
 }
 return {schedule,cancel,take,get busy(){return !!slot?.started&&!slot.ready&&!slot.claimed;},
  status:()=>({target:slot?.target??null,ready:!!slot?.ready,phase:slot?.phase??null,hits,resumed,cancelled,failures})};
}
