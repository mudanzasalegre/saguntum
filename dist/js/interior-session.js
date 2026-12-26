// Lightweight entry point. The interior only uses the current renderer while
// the dialog is open. The exterior visit, selection and camera stay in memory.
const documents={
 juderia:{name:'Ermita de la Magdalena',button:'Interior de la Magdalena',note:'Recreación interpretativa de la capilla'},
 calvario:{name:'Ermita de la Soledad',button:'Interior de la Soledad',note:'Recreación del interior de marzo de 2022'}
};

export function roomSession(onOpen){
 let active=null,source=null,spot='',button=null,sequence=0;
 function close(){
  sequence++;
  if(button)button.removeAttribute('aria-busy');
  if(!active)return;
  const previous=active;
  active=null;
  previous.dispose();
 }
 function action(place,stop,proposal){
  const doc=documents[place],at=place+'/'+(stop||'');
  const next=doc&&proposal&&!proposal.signal.aborted?proposal:null;
  if(spot!==at||source?.signal!==next?.signal){
   close();
   if(source)source.signal.removeEventListener('abort',close);
   spot=at;source=next;
   if(source)source.signal.addEventListener('abort',close,{once:true});
  }
  if(!source){
   button?.remove();
   return null;
  }
  if(!button){
   button=document.createElement('button');
   button.type='button';
   button.className='visit-room-entry';
   button.setAttribute('aria-haspopup','dialog');
   button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V10a8 8 0 0 1 16 0v11M2 21h20M8 21V10a4 4 0 0 1 8 0v11M10 15h.8"/></svg><span></span>';
  }
  if(button.lastChild.textContent!==doc.button)button.lastChild.textContent=doc.button;
  button.onclick=async()=>{
   if(!source||source.signal.aborted||active||button.hasAttribute('aria-busy'))return;
   const epoch=++sequence;
   button.setAttribute('aria-busy','true');
   try{
    const {openRoom}=await import('./interior-room.js');
    if(epoch!==sequence||!source||source.signal.aborted||!button.isConnected)return;
    const group=source.instantiate();
    if(!group)return;
    onOpen?.();
    active=openRoom({group,doc,settings:source.settings,state:source.state,button,close});
   }catch(error){
    if(epoch===sequence){
     console.warn('Interior de la visita',error);
     button.lastChild.textContent='Reintentar vista interior';
    }
   }finally{
    if(epoch===sequence)button.removeAttribute('aria-busy');
   }
  };
  return button;
 }
 function draw(renderer,now){
  if(!active)return false;
  try{active.draw(renderer,now);return true;}
  catch(error){console.warn('Vista interior',error);close();return false;}
 }
 return {action,draw,close};
}
