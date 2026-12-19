import {sectors,sectorRegions,sectorHash,readSector} from './atlas-sectors.js';
import {sectorIndex} from './sector-index.js';
import {atlasLink} from './atlas-render-policy.js';
import {sectorPhoto,photoCredit,sheetFocus,sheetUrl} from './sector-photo.js';

const keys=Object.keys(sectorIndex);
const cells=keys.map(key=>{
  const [col,row]=key.split('_').map(Number);
  return {key,x:col+11,z:row+29,count:sectorIndex[key][0]};
});
const count=n=>n.toLocaleString('es-ES');
const label=n=>count(n)+' '+(n===1?'pieza':'piezas');
const tileText=key=>{
  const [n,h]=sectorIndex[key]||[0,0];
  return label(n)+' de Catastro'+(h?' · '+count(h)+(h===1?' perfil LiDAR':' perfiles LiDAR'):'');
};
const gridIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>';
const closeIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg>';
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const gallery=Object.entries(sectorRegions).map(([id,title])=>{
  const rows=sectors.filter(s=>s.region===id);
  return '<optgroup label="'+title+'">'+rows.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('')+'</optgroup>';
}).join('');
const template=`
  <header class="sb-head">
    <div><small>SAGUNTUM · Atlas vivo</small><h2 id="sb-title">Sectores</h2></div>
    <button class="sb-dismiss" type="button" aria-label="Cerrar sectores">${closeIcon}</button>
  </header>
  <div class="sb-tabs" role="group" aria-label="Formas de explorar">
    <button data-tab="views" aria-pressed="true">Vistas de detalle</button>
    <button data-tab="grid" aria-pressed="false">${gridIcon} Cuadrícula · ${keys.length}</button>
  </div>
  <section class="sb-views">
    <div class="sb-choices"></div>
    <select class="sb-mobile" aria-label="Vista de detalle">${gallery}</select>
    <div class="sb-card">
      <figure><img alt=""><figcaption>Ortofoto 2025 · ICV · CC BY 4.0</figcaption><span class="sb-north">N</span></figure>
      <div class="sb-copy" aria-live="polite">
        <small></small><h3></h3><p></p><span class="sb-stats"></span>
      </div>
      <div class="sb-actions"><button data-pose="near">De cerca ${arrow}</button><button data-pose="high">Vista aérea</button></div>
    </div>
  </section>
  <section class="sb-grid" hidden>
    <div class="sb-map">
      <canvas width="780" height="880" aria-label="Cuadrícula de sectores con edificios. El norte está arriba. También puedes usar la lista de sectores."></canvas>
      <div><button aria-label="Alejar cuadrícula" data-zoom="out">−</button><button aria-label="Acercar cuadrícula" data-zoom="in">+</button></div>
    </div>
    <div class="sb-grid-copy">
      <small>Territorio · 500 × 500 m</small>
      <h3>Elige una celda</h3>
      <p>Selecciona un punto del mapa o usa la lista. El color más claro indica una mayor densidad de construcciones.</p>
      <select aria-label="Sector de la cuadrícula"></select>
      <div class="sb-grid-stats" aria-live="polite"></div>
      <button class="sb-grid-open">Ver en el Simulador ${arrow}</button>
      <span class="sb-credits">Catastro · PNOA / IGN · ICV</span>
    </div>
  </section>`;

// Map extent from world.json, in 500 m units. Keep the centre of the selected
// cell in view when zooming. A native select offers an equivalent keyboard path.
function initGrid(dialog){
  const canvas=dialog.querySelector('.sb-map canvas'),ctx=canvas.getContext('2d'),
    list=dialog.querySelector('.sb-grid select'),base=new Image(),
    minus=dialog.querySelector('[data-zoom="out"]'),plus=dialog.querySelector('[data-zoom="in"]');
  let chosen,zoom=1,x0=0,z0=0;
  for(const key of keys)list.add(new Option('Sector '+key+' · '+label(sectorIndex[key][0]),key));
  function draw(){
    const cell=cells.find(c=>c.key===chosen);
    if(!cell)return;
    const w=39/zoom,h=44/zoom;
    x0=Math.max(0,Math.min(39-w,cell.x+.5-w/2));z0=Math.max(0,Math.min(44-h,cell.z+.5-h/2));
    ctx.setTransform(20*zoom,0,0,20*zoom,-x0*20*zoom,-z0*20*zoom);
    ctx.fillStyle='#153940';ctx.fillRect(0,0,39,44);
    if(base.naturalWidth){ctx.globalAlpha=.6;ctx.drawImage(base,0,0,39,44);ctx.globalAlpha=1;}
    ctx.fillStyle='#112f4052';ctx.fillRect(0,0,39,44);
    for(const c of cells){
      const n=Math.min(1,Math.log2(1+c.count)/9);
      ctx.fillStyle='rgba('+Math.round(104+n*137)+','+Math.round(176+n*55)+','+Math.round(167+n*17)+',.88)';
      ctx.fillRect(c.x+.06,c.z+.06,.88,.88);
    }
    const {x,z}=cell;
    ctx.fillStyle='#f8b444';ctx.fillRect(x,z,1,1);
    ctx.strokeStyle='#071f24';ctx.lineWidth=.14;ctx.strokeRect(x-.04,z-.04,1.08,1.08);
    ctx.strokeStyle='#fff9ec';ctx.lineWidth=.09;ctx.strokeRect(x-.14,z-.14,1.28,1.28);
    minus.disabled=zoom===1;plus.disabled=zoom===4;
  }
  function choose(key){
    chosen=key;list.value=key;
    dialog.querySelector('.sb-grid-stats').textContent=tileText(key);
    draw();
  }
  list.onchange=()=>choose(list.value);
  minus.onclick=()=>{zoom=Math.max(1,zoom/2);draw();};
  plus.onclick=()=>{zoom=Math.min(4,zoom*2);draw();};
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*39/zoom+x0,z=(e.clientY-r.top)/r.height*44/zoom+z0;
    let distance=1.5,best;
    for(const c of cells){
      const d=Math.hypot(x-c.x-.5,z-c.z-.5);
      if(d<distance){distance=d;best=c.key;}
    }
    if(best)choose(best);
  };
  base.onload=draw;base.src='./assets/territory/map.jpg';
  return {choose,key:()=>chosen};
}

export function sectorBrowser({simulator=false,region=()=>null,beforeOpen=()=>{},repeat=()=>{}}={}){
  const opener=document.getElementById('sectors-button'),dialog=document.createElement('dialog'),hud=document.createElement('section');
  dialog.className='sector-browser';dialog.id='sector-browser';dialog.setAttribute('aria-labelledby','sb-title');
  dialog.innerHTML=template;
  hud.id='sector-strip';hud.hidden=true;hud.setAttribute('aria-label','Vista del sector');
  hud.innerHTML=`
    <div><button class="sb-change" aria-label="Cambiar de sector">${gridIcon}<span><small></small><strong></strong></span></button>
    <button aria-label="Salir del sector" class="sb-exit">${closeIcon}</button></div>
    <div class="sb-cameras"><button data-pose="near">Cerca</button><button data-pose="high">Aérea</button><button class="sb-compare" aria-label="Comparar con la ortofoto del sector">Foto</button><a></a></div>
    <button class="sb-street" hidden><span></span><b></b></button>`;
  const viewer=document.createElement('dialog');
  viewer.className='sector-browser sector-photo';
  viewer.setAttribute('aria-labelledby','sector-photo-name');
  viewer.innerHTML=`<header class="sb-head"><div><small>Ortofoto · Norte arriba</small><h2 id="sector-photo-name"></h2></div>
     <button class="sb-dismiss" type="button" aria-label="Cerrar ortofoto">${closeIcon}</button></header>
     <div class="sheet-viewport"></div><div class="sheet-caption"><span></span><span>${photoCredit}</span></div>`;
  document.body.append(dialog,hud,viewer);
  let current=null,pick=null,grid;
  const compare=hud.querySelector('.sb-compare');
  const street=hud.querySelector('.sb-street');
  street.onclick=()=>go(readSector(sectorHash({...current,west:!current.west},simulator)));
  compare.onclick=()=>{
    if(!current||current.grid)return;
    beforeOpen();
    viewer.querySelector('h2').textContent=current.name;
    const sheet=sheetFocus(current);
    viewer.querySelector('.sheet-caption span').textContent=sheet.width+' × '+sheet.height+' m · El círculo marca el punto de vista';
    const photo=sectorPhoto(current);
    photo.style.setProperty('--sheet-ratio',sheet.width/sheet.height);
    viewer.querySelector('.sheet-viewport').replaceChildren(photo);
    viewer.showModal();
  };
  viewer.querySelector('button').onclick=()=>viewer.close();
  viewer.onkeydown=e=>e.stopPropagation();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close();};
  viewer.onclose=()=>viewer.querySelector('.sheet-viewport').replaceChildren();
  const $=selector=>dialog.querySelector(selector);
  const items=$('.sb-choices'),select=$('.sb-mobile');
  for(const [id,title] of Object.entries(sectorRegions)){
    const group=document.createElement('div'),heading=document.createElement('small');
    heading.textContent=title;group.append(heading);items.append(group);
    for(const view of sectors.filter(s=>s.region===id)){
      const button=document.createElement('button');
      button.dataset.key=view.id;button.textContent=view.name;button.onclick=()=>choose(view);
      group.append(button);
    }
  }
  function choose(view){
    pick=view;select.value=view.id;
    for(const b of items.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.key===view.id));
    const photo=$('.sb-card img');
    photo.alt='Ortofoto de '+view.name;photo.src=sheetUrl(view);
    $('.sb-copy small').textContent=sectorRegions[view.region]+' · '+view.key;
    $('.sb-copy h3').textContent=view.name;$('.sb-copy p').textContent=view.note;
    $('.sb-stats').textContent=sectorIndex[view.key]?tileText(view.key)+' en el sector':'';
  }
  select.onchange=()=>choose(sectors.find(s=>s.id===select.value));
  function tab(name){
    const map=name==='grid';
    for(const b of dialog.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===name));
    $('.sb-views').hidden=map;$('.sb-grid').hidden=!map;
    if(map){
      grid??=initGrid(dialog);
      grid.choose(current?.grid?current.key:sectorIndex[pick.key]?pick.key:'16_1');
    }else{
      const item=items.querySelector('[aria-pressed="true"]');
      if(item)items.scrollTop=item.offsetTop-items.clientHeight*.35;
    }
  }
  function open(){
    beforeOpen();
    const target=current&&!current.grid?current:sectors.find(s=>s.region===region())||sectors[0];
    dialog.showModal();choose(target);tab(current?.grid?'grid':'views');dialog.scrollTop=0;
    opener.setAttribute('aria-expanded','true');
    $('.sb-dismiss').focus({preventScroll:true});
  }
  function go(view,sim=simulator){
    if(dialog.open)dialog.close();
    const hash=sectorHash(view,sim);
    if(location.hash===hash)repeat(view);
    else if(sim!==simulator)location.assign(atlasLink(location.href,'auto',hash));
    else location.hash=hash;
  }
  for(const b of dialog.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
  for(const root of [dialog,hud])for(const b of root.querySelectorAll('[data-pose]')){
    b.onclick=()=>go({...((root===hud)?current:pick),aerial:b.dataset.pose==='high'});
  }
  $('.sb-grid-open').onclick=()=>go(readSector('#simulador/sector/'+grid.key()),true);
  $('.sb-dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.onclose=()=>opener.setAttribute('aria-expanded','false');
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  };
  opener.onclick=hud.querySelector('.sb-change').onclick=open;
  hud.querySelector('.sb-exit').onclick=()=>{location.hash=simulator?'#simulador':'#'+current.region;};
  function sync(view){
    current=view;hud.hidden=!view;document.body.classList.toggle('sector-mode',!!view);
    if(viewer.open)viewer.close();
    if(dialog.open)dialog.close();
    if(!view)return;
    street.hidden=view.id!=='carrer-major';
    const direction=view.west?'Ver los números 45 a 53':'Ver la cuesta de Sant Miquel';
    street.setAttribute('aria-label',direction);
    street.querySelector('span').textContent=direction;
    street.querySelector('b').textContent=view.west?'45–53':'Ermita';
    compare.hidden=!!view.grid;
    hud.querySelector('small').textContent=view.grid?label(view.parts)+' · 500 m':sectorRegions[view.region]+' · '+view.key;
    hud.querySelector('strong').textContent=view.name;
    for(const b of hud.querySelectorAll('[data-pose]'))b.setAttribute('aria-pressed',String((b.dataset.pose==='high')===view.aerial));
    const other=hud.querySelector('a');
    other.textContent=simulator?'Atlas':'Simulador';
    other.href=atlasLink(location.href,'auto',view.grid?'#atlas':sectorHash(view,!simulator));
  }
  return {sync,get active(){return current;},get open(){return dialog.open||viewer.open;}};
}
