// A shared choice in this tab follows a walk across the two 3D documents.
// Reading an untouched Atlas must not change the simulator's default hour.
const key='saguntum-light-v1';
const modes={noche:'night',dia:'day',atardecer:'golden'};
export function sharedLight(){
 let value;
 try{
  const explicit=new URL(location.href).searchParams.get('luz');
  if(Object.hasOwn(modes,explicit)){
    const mode=modes[explicit];
    try{sessionStorage.setItem(key,mode);}catch{}
    return mode;
  }
  value=sessionStorage.getItem(key);
 }catch{}
 return Object.values(modes).includes(value)?value:null;
}
export function rememberLight(mode){
 try{
   if(Object.values(modes).includes(mode))sessionStorage.setItem(key,mode);
   else sessionStorage.removeItem(key);
 }catch{}
 try{
   const url=new URL(location.href);
   if(!url.searchParams.has('luz'))return;
   const name=Object.keys(modes).find(k=>modes[k]===mode);
   if(name)url.searchParams.set('luz',name);
   else url.searchParams.delete('luz');
   if(url.href===location.href)return;
   history.replaceState(history.state,'',url);
   // Links to the other viewer may already have been expanded to full
   // URLs when the current visit was selected. Keep their stop and profile.
   for(const a of document.querySelectorAll('a[href*="luz="]')){
     const to=new URL(a.href,url);
     if(to.origin!==url.origin||to.pathname!==url.pathname||!to.searchParams.has('luz'))continue;
     if(name)to.searchParams.set('luz',name);
     else to.searchParams.delete('luz');
     a.href=to.href;
   }
 }catch{}
}
export function pressLight(button,active){
 button?.classList.toggle('selected',active);
 button?.setAttribute('aria-pressed',String(active));
}
