// The folded control always stays inside its card so the tour, the reading
// layout and the immersive view can still choose when to hide the whole map.
export function minimapToggle(card,toggle,onShow,scope='atlas'){
 const storageKey='saguntum:minimap:'+scope;
 let folded=false;
 try{folded=localStorage.getItem(storageKey)==='folded';}catch{}
 function set(fold,save=true){
  folded=fold;
  card.classList.toggle('map-folded',folded);
  toggle.setAttribute('aria-expanded',String(!folded));
  const label=folded?'Mostrar minimapa':'Minimizar minimapa';
  toggle.setAttribute('aria-label',label);
  toggle.title=label;
  if(save){
   try{
    if(folded)localStorage.setItem(storageKey,'folded');
    else localStorage.removeItem(storageKey);
   }catch{}
   if(!folded)onShow?.();
  }
 }
 set(folded,false);
 toggle.hidden=false;
 toggle.onclick=()=>set(!folded);
 return {show(){if(folded)set(false);},reset(){set(false,false);toggle.hidden=true;}};
}
