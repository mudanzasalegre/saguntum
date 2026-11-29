// The short side stays stable in landscape. Tablets retain their editorial Atlas.
export function isPhone({touch,shortSide}){
 return touch && shortSide>0 && shortSide<600;
}
export function phoneScreen(){
 return isPhone({touch:navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches,
  shortSide:Math.min(screen.width||innerWidth,screen.height||innerHeight,Math.max(innerWidth,innerHeight))});
}
const guard='saguntum-phone-explicit-render-v57';
export function mobileAtlasUrl(href){
 const url=new URL(href);
 url.searchParams.delete('atlas3d');url.searchParams.delete('recuperar');url.searchParams.set('vista','movil');
 return url.href;
}
export function forgetPhoneAttempt(){try{sessionStorage.removeItem(guard);}catch{}}
export function useMobileAtlas(){
 const url=new URL(location.href),view=url.searchParams.get('vista');
 if(/^#simulador(?:\/|$)/.test(url.hash))return false;
 if(view==='movil')return true;
 if(!phoneScreen())return false;
 const mode=url.searchParams.get('atlas3d');
 if(view==='plano'||!['completo','seguro','progresivo'].includes(mode))return true;
 // Keep the marker for the lifetime of an explicitly requested heavy document.
 // A process kill can bypass pagehide and every JS/WebGL error handler.
 try{
  const previous=JSON.parse(sessionStorage.getItem(guard));
  if(previous?.mode===mode && Date.now()-previous.time<86400000){
   history.replaceState(history.state,'',mobileAtlasUrl(location.href));return true;
  }
  sessionStorage.setItem(guard,JSON.stringify({mode,time:Date.now()}));
 }catch{}
 return false;
}
