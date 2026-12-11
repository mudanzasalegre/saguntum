// Links between documented stops. Route by known slugs, never by a free-form URL.
const slug=/^[a-z][a-z0-9-]*$/;
const html=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function stopRelatedPlaces(stop,{mode='atlas',isKnown=()=>true}={}){
 const links=Array.isArray(stop?.relatedPlaces)?stop.relatedPlaces:[];
 const seen=new Set(),rows=[];
 for(const link of links){
  if(typeof link?.place!=='string'||typeof link?.stop!=='string'||typeof link?.label!=='string'||
     !slug.test(link.place)||!slug.test(link.stop)||!link.label.trim()||!isKnown(link.place,link.stop))continue;
  const path=link.place+'/'+link.stop;
  if(seen.has(path))continue;
  seen.add(path);rows.push({href:'#'+(mode==='simulator'?'simulador/':'')+path,label:link.label.trim(),note:typeof link.note==='string'?link.note.trim():''});
 }
 return rows;
}
export function renderStopRelatedPlaces(stop,options){
 const links=stopRelatedPlaces(stop,options);
 if(!links.length)return '';
 return '<nav class="visit-stop-links visit-related-places" aria-label="Continuar en otro lugar">'+links.map(link=>
   '<p><a href="'+html(link.href)+'">'+html(link.label)+'</a>'+(link.note?'<br><small>'+html(link.note)+'</small>':'')+'</p>'
 ).join('')+'</nav>';
}
