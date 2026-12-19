import {renderStopCompanion,renderStopPhotoCollection} from './castle-panel.js';
import {atlasArea} from './atlas-order.js';
import {project} from './territory-coordinates.js';
import {progressiveRoute,atlasLink,compatibilityUrl} from './atlas-render-policy.js';
import {attachAtlasDiagnostic,noteAtlasFailure} from './atlas-diagnostic.js';
import {sectors,sectorRegions,sectorHash,readSector} from './atlas-sectors.js';
import {sectorPhoto,photoCredit,sheetFocus} from './sector-photo.js';

const folders='./assets/mobile/';
const regions={sagunto:'Sagunto',puerto:'Puerto de Sagunto',coast:'Costa',marjal:'Marjal dels Moros',almarda:'Dunas de Almardà',palancia:'Río Palancia'};
function node(tag,text){const el=document.createElement(tag);if(text)el.textContent=text;return el;}
function link(text,href){const el=node('a',text);el.href=href;return el;}
function button(text,action){const el=node('button',text);el.type='button';el.onclick=action;return el;}
async function getJSON(url,signal){const r=await fetch(url,{signal});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
export async function openMobileAtlas(){

 document.documentElement.className='mobile-atlas';
 const header=node('header'),brand=link('SAGUNTUM','#atlas');brand.append(node('small','ATLAS VIVO'));
 header.append(brand,link('Lugares','#atlas'));const main=node('main'),footer=node('footer');
 const diagnostic=node('div');attachAtlasDiagnostic(diagnostic);
 footer.append(diagnostic,node('small','Cartografía y ortofotografía · IGN / CNIG · PNOA'));
 document.body.replaceChildren(header,main,footer);
 const title=node('h1','Sagunto y su puerto.');main.append(title,node('p','Abriendo el catálogo…'));
 let places,visit=null,life=null,scene=null,model=null,pendingModel='',data=null;
 try{places=await getJSON(folders+'places.json');}
 catch{main.replaceChildren(title,node('p','No se pudo cargar el catálogo.'),button('Reintentar',()=>location.reload()));return;}
 function status(mode,place=null,stop=null,triangles=0){
  window.atlasStatus={ready:true,presentation:'atlas-movil',mode,selected:place,stop,places:places.length,
   graphics:{backend:mode==='3d'?'Canvas 2D · proyección de malla':'Plano',triangleCount:triangles,profile:'móvil'}};
 }
 function stopScene(){scene?.abort();model=null;pendingModel='';}
 function sheetSelector(selected,region){
  const choices=node('select');
  choices.setAttribute('aria-label','Sectores y ortofotos');
  choices.add(new Option('Sectores y ortofotos…',''));
  for(const [id,title] of Object.entries(sectorRegions)){
   if(region&&id!==region)continue;
   const group=node('optgroup');group.label=title;
   for(const view of sectors.filter(s=>s.region===id))group.append(new Option(view.name,view.id));
   choices.append(group);
  }
  choices.value=selected?.id||'';
  choices.onchange=()=>{location.hash=choices.value?'sector/'+choices.value:'atlas';};
  return choices;
 }
 function showSheet(view){
  const {width,height}=sheetFocus(view),credit=node('small',width+' × '+height+' m · Norte arriba · '+photoCredit);
  const open=node('nav');open.className='more';open.setAttribute('aria-label','Abrir sector en tres dimensiones');
  open.append(link('Ver en el Atlas 3D',atlasLink(location.href,'auto',sectorHash(view))),
    link('Abrir el Simulador',atlasLink(location.href,'auto',sectorHash(view,true))));
  main.replaceChildren(link('‹ Todos los lugares','#atlas'),node('small',sectorRegions[view.region]+' · '+view.key),
    node('h1',view.name),sectorPhoto(view),credit,node('p',view.note),sheetSelector(view),open);
  status('ortofoto');window.atlasStatus.sector=view.id;
 }
 const home=(region)=>{
  const list=places.filter(p=>!region||p.region===region);
  const heading=node('h1',regions[region]||'Sagunto y su puerto.');
  const subtitle=node('p',region?'Lugares de este ámbito.':`${places.length} lugares entre el casco histórico, el Puerto y la costa.`);
  const nav=node('nav');nav.className='regions';nav.setAttribute('aria-label','Ámbitos del atlas');
  for(const [key,label] of [['atlas','Todo el territorio'],...Object.entries(regions)]){const a=link(label,'#'+key);if(key===(region||'atlas'))a.setAttribute('aria-current','page');nav.append(a);}
  const search=node('input');search.type='search';search.placeholder='Buscar un lugar';search.setAttribute('aria-label',search.placeholder);
  const items=node('div');items.className='places';
  function filter(){
   items.replaceChildren();let group='';
   const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
   for(const p of list.filter(p=>fold(p.name).includes(fold(search.value)))){
    const next=atlasArea(p).label;if(next!==group){items.append(node('h2',next));group=next;}
    const a=link('', '#'+p.id);a.dataset.place=p.id;a.append(node('span',String(places.indexOf(p)+1).padStart(2,'0')),node('strong',p.name),node('i','›'));items.append(a);
   }
   if(!items.childElementCount)items.append(node('p','Ningún lugar coincide con la búsqueda.'));
  }
  search.oninput=filter;filter();
  const map=node('div');map.className='overview-map';
  // viewBox uses exactly the EPSG:25830 extents used by map.jpg.
  const ns='http://www.w3.org/2000/svg';
  function svgEl(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;}
  const points=list.map(p=>project(...p.coordinate)),xs=points.map(p=>p.x),zs=points.map(p=>p.z);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
  const w=Math.max(r-l,(b-t)*1.65,1300)*1.27,h=w/1.65;
  const svg=svgEl('svg',{viewBox:[(l+r-w)/2,(t+b-h)/2,w,h].join(' '),role:'group','aria-label':'Plano de los lugares'});
  svg.append(svgEl('image',{href:'./assets/territory/map.jpg',x:-5500,y:-14500,width:19500,height:22000,preserveAspectRatio:'none'}));
  list.forEach((p,i)=>{const a=svgEl('a',{href:'#'+p.id,'aria-label':p.name});const label=svgEl('title',{});label.textContent=p.name;a.append(label,svgEl('circle',{cx:points[i].x,cy:points[i].z,r:w*.009,fill:'#ffdc94',stroke:'#263e39','stroke-width':w*.0025}));svg.append(a);});
  map.append(svg);
  main.replaceChildren(heading,subtitle,map,nav,sheetSelector(null,region),search,items,link('Abrir el Simulador',compatibilityUrl(location.href)));status('catalogo');
 };
 let stopSelect,copy,photo,canvas,controls,notice,toggle,modelLink,simLink,pin,sources;
 let mapMode=false;
 function showVisit(p){
  const up=link('‹ Todos los lugares','#atlas'),area=node('small',regions[p.region]),h=node('h1',p.name);
  const stage=node('div');stage.className='model-stage';photo=node('img');photo.alt='Ortofotografía de '+p.name;photo.src=folders+p.id+'.webp';
  canvas=node('canvas');canvas.tabIndex=0;canvas.setAttribute('aria-label','Maqueta de '+p.name+'. Flechas o WASD para moverte. E para subir y Q para bajar. IJKL para mirar, U y O para inclinar, 0 para nivelar.');canvas.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight W A S D E Q I J K L U O 0');pin=node('span');pin.className='map-marker';pin.hidden=true;
  stage.append(photo,canvas,pin);canvas.hidden=true;
  controls=node('div');controls.className='model-tools';
  for(const [label,key] of [['Girar a la izquierda','left'],['Girar a la derecha','right'],['Acercar','in'],['Alejar','out']])controls.append(button(label,()=>model?.action(key)));
  toggle=button('Ver el plano',()=>{mapMode=!mapMode;updateStop();});notice=node('small');
  stopSelect=node('select');stopSelect.id='mobile-stops';
  const label=node('label','Parada de la visita');label.htmlFor=stopSelect.id;
  stopSelect.onchange=()=>{location.hash=p.id+(stopSelect.value?'/'+stopSelect.value:'');};
  copy=node('section');sources=node('details');sources.append(node('summary','Fuentes de la visita'));
  modelLink=link('Abrir el Atlas 3D detallado','#');
  simLink=link('Abrir el Simulador','#');
  const more=node('nav');more.className='more';more.append(modelLink,simLink);
  main.replaceChildren(up,area,h,stage,controls,toggle,notice,label,stopSelect,copy,sources,more);
 }
 function renderStopText(p,s,sheet,compactHash){
  // Finishing the mesh download or switching to the plan should preserve
  // open photos, focus and scroll state while the reader stays on this stop.
  if(copy.dataset.route===compactHash)return;
  copy.dataset.route=compactHash;
  copy.replaceChildren(node('h2',s?.title||'La visita'),node('p',s?.intro||p.description));
  if(typeof s?.narrative==='string'&&s.narrative!==s.intro)copy.append(node('p',s.narrative));
  if(!sheet?.interior&&['interior','section'].includes(s?.detailView))copy.append(node('p',s.detailView==='section'?'El corte de la cámara se abre en el Atlas 3D detallado o en el Simulador. La maqueta ligera solo orienta.':'La sala se puede recorrer en el Atlas 3D detallado o en el Simulador. La maqueta ligera solo orienta.'));
  if(s?.relatedStops || s?.relatedPlaces || s?.gallery) {
   copy.insertAdjacentHTML('beforeend',renderStopCompanion(s,p.id));
   for(const fact of s.facts||[]){const section=node('section');if(fact.title)section.append(node('h3',fact.title));section.append(node('p',fact.text));copy.append(section);}
   if(s.modelNote)copy.append(node('p',s.modelNote));
  }
  if(p.id==='theatre'){
   // The small mesh and ortho are contemporary. Keep the archival comparison
   // separate; do not draw today's stop pin on the historical plan.
   const panel=node('details');panel.dataset.mobileTheatreArchive=s?.id||'';
   const headline=node('summary','Comparar con el Teatro anterior a la reforma de 1990');
   panel.append(headline);copy.prepend(panel);
   panel.addEventListener('toggle',()=>{
    if(!panel.open||panel.childElementCount>1)return;
    const figure=node('figure'),plan=node('img');figure.className='visit-artifact-photo';
    plan.src='./assets/data/theatre-pre-reform-plan.svg';plan.alt='Planta interpretativa del graderío, el escenario de hormigón de 1970 y el antiguo museo';
    figure.append(plan,node('figcaption','Conjunto anterior a las obras de 1990. La maqueta móvil y su ortofoto muestran el Teatro actual; este plano no representa un itinerario a pie.'));
    panel.append(figure);
    const zone=s??data.stops.find(x=>x.id==='teatro-conjunto');
    if(zone?.historicalGallery)panel.insertAdjacentHTML('beforeend',renderStopPhotoCollection(zone.historicalGallery,{summaryLabel:'Imágenes y fuentes · '+zone.title}));
    else panel.append(node('p','Sin álbum anterior a la reforma específico para esta parada. El plano corresponde al conjunto.'));
   });
  }
 }
 function updateStop(){
  if(!visit||!data)return;
  const p=visit,route=progressiveRoute(location.hash),s=data.stops.find(s=>s.id===route.stop);
  const view=p.sheetViews?.[s?.id],coordinate=view?.coordinate||s?.coordinate;
  const point=coordinate?project(...coordinate):null;
  const sheetId=p.sheetByStop?.[s?.id]||s?.id;
  const sheet=p.sheets?.[sheetId];
  const anchor=project(...(sheet?.coordinate||p.coordinate)),radius=sheet?.radius||p.radius;
  const compactHash='#'+p.id+(s?'/'+s.id:'');
  const high=new URL(atlasLink(location.href,'auto',compactHash));high.searchParams.set('atlas3d','completo');
  modelLink.href=high.href;simLink.href=compatibilityUrl(high.href);
  stopSelect.value=s?.id||'';
  renderStopText(p,s,sheet,compactHash);
  const historical=p.id==='circo'&&(s?.recommendedMode==='historical'||s?.id==='circo-historica'||s?.mode==='historical');
  const key=sheet?p.id+'-'+sheetId:p.id+(historical?'-historica':'');
  const asset=folders+key+'.mesh',sheetPhoto=folders+(sheet?key:p.id)+'.webp';
  photo.alt=sheet?.interior?'Planta interpretativa de '+sheet.label:'Ortofotografía de '+p.name;
  if(photo.getAttribute('src')!==sheetPhoto)photo.src=sheetPhoto;
  notice.textContent=mapMode?(sheet?.interior?'Planta interpretativa · '+sheet.label:'Ortofotografía actual · PNOA'):sheet?.interior?'Interior en corte · '+sheet.label:historical?'Maqueta simplificada · reconstrucción histórica':'Maqueta simplificada · WASD para moverte · IJKL para mirar · U/O para inclinar · 0 para nivelar';
  toggle.textContent=mapMode?'Ver la maqueta móvil':'Ver el plano';
  canvas.hidden=mapMode||!model;photo.hidden=!canvas.hidden;controls.hidden=canvas.hidden;
  pin.hidden=true;
  if(mapMode){
   if(point&&radius){pin.style.left=(50+50*(point.x-anchor.x)/radius)+'%';pin.style.top=(50+50*(point.z-anchor.z)/radius)+'%';pin.hidden=false;}
   stopScene();status('2d',p.id,s?.id);return;
  }
  if(pendingModel===key){model?.select(point,!!sheet,!!view?.detail,p.exteriorViews?.[s?.id||'conjunto']);status(model?'3d':'cargando',p.id,s?.id,model?.triangles);return;}
  stopScene();pendingModel=key;scene=new AbortController();const {signal}=scene;
  canvas.hidden=true;photo.hidden=false;controls.hidden=true;status('cargando',p.id,s?.id);
  import('./mobile-model.js').then(m=>m.drawMobileModel(canvas,photo,asset,anchor,signal,controls,sheet)).then(view=>{
   if(signal.aborted||!view)return;model=view;updateStop();
  }).catch(err=>{if(signal.aborted)return;noteAtlasFailure('maqueta móvil',err);mapMode=true;updateStop();notice.textContent='La maqueta no se ha podido abrir. Puedes seguir la visita en el plano.';});
 }
 async function render(){
  if(/^#simulador(?:\/|$)/.test(location.hash)){location.reload();return;}
  const parsed=progressiveRoute(location.hash);
  const p=places.find(p=>p.id===parsed.id);
  if(visit&&visit===p){updateStop();return;}
  life?.abort();stopScene();visit=p;data=null;window.scrollTo(0,0);
  const sheet=readSector(location.hash);
  if(sheet){showSheet(sheet);return;}
  // Regional links for the three landscape overviews keep their established place aliases.
  if(!p){home(parsed.region);return;}
  life=new AbortController();const {signal}=life;
  showVisit(p);mapMode=new URL(location.href).searchParams.get('vista')==='plano';
  try{
   const guide=await getJSON('./'+p.guide,signal);if(signal.aborted)return;data=guide;
   stopSelect.append(new Option('Vista de conjunto',''),...guide.stops.map(s=>new Option(s.title,s.id)));
   for(const source of guide.sources||[]){const url=typeof source==='string'?source:source.url;if(/^https?:\/\//i.test(url||''))sources.append(link(source.title||source.label||new URL(url).hostname,url));}
   sources.hidden=sources.childElementCount===1;updateStop();
  }catch(e){if(!signal.aborted){notice.textContent='No se pudo cargar la guía.';stopSelect.disabled=true;copy.replaceChildren(button('Reintentar',()=>{visit=null;render();}));modelLink.href=atlasLink(location.href,'safe');simLink.href=compatibilityUrl(location.href);}}
 }
 window.addEventListener('hashchange',render);window.addEventListener('pagehide',e=>{if(!e.persisted){life?.abort();stopScene();}},{once:true});
 render();
}
