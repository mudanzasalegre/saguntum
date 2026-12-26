import {renderStopRelatedPlaces} from './visit-related-places.js';

// Data-driven, source-backed visitor notebook. All navigation remains virtual.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = value => { try { const u = new URL(value); return /^https?:$/.test(u.protocol) ? u.href : '#'; } catch { return '#'; } };
const certainty = value => ({documented:'Documentado',verified:'Documentado',cartographic:'Cartografía',approximate:'Localización aproximada',interpretive:'Interpretación',disputed:'En discusión',mixed:'Varias épocas'}[value] || value || 'Documentado');

export const visitPeriodLabel = value => ({iberian:'Época ibérica',andalusi:'Época andalusí',roman:'Época romana',medieval:'Edad Media',modern:'Edad Moderna y siglo XIX',contemporary:'Época contemporánea',mixed:'Varias épocas',interpretation:'Lectura interpretativa',ancient:'Antigüedad',unknown:'Cronología no determinada'}[value] || value || 'Varias épocas');

export const castlePeriodLabel = visitPeriodLabel;
export const CASTLE_OVERVIEW_ALBUM = "Vistas y grabados del Castillo";

// Additive extension: the Antiquarium and other legacy galleries keep
// their own renderer. New collections can mix photographers and dates.
export function renderStopPhotoCollection(gallery, {summaryLabel} = {}) {
  const cleanPhoto = p => typeof p?.src === 'string' &&
    /^\.\/assets\/visitas\/[a-z0-9-]+\/fotos\/[a-z0-9-]+\.webp$/.test(p.src) &&
    Number.isInteger(p.width) && p.width > 0 && p.width <= 2400 &&
    Number.isInteger(p.height) && p.height > 0 && p.height <= 2400 &&
    typeof p.alt === 'string' && p.alt.trim() &&
    typeof p.author === 'string' && p.author.trim() &&
    Boolean(p.dateLabel && p.caption && safeUrl(p.url) !== '#' &&
      (p.kind === 'diagram' || (p.license && safeUrl(p.licenseUrl) !== '#')));
  const studyPath=gallery?.interiorStudy;
  const foroLleoneres=studyPath==='./assets/visitas/castle/modelos/foro-lleoneres.html';
  const theatreLateral=studyPath==='./assets/visitas/theatre/modelos/paso-lateral-2011.html';
  const theatreAulaeum=studyPath==='./assets/visitas/theatre/modelos/aulaeum-excavacion.html';
  const almenaraInterior=studyPath==='./assets/visitas/castle/modelos/almenara-interior-2007.html';
  const dosMayoAlmacen=studyPath==='./assets/visitas/castle/modelos/dos-mayo-almacen-interior.html';
  const almenaraVasos=studyPath==='./assets/visitas/castle/modelos/almenara-vasos-camino.html';
  const studyText=foroLleoneres ? 'Corte, planta y una vista interior de las cuatro salas documentadas al sur del Foro. No señala una entrada actual ni reconstruye los baños hipotéticos.' : almenaraVasos ? 'Vaso en la roca y caja revestida a la misma escala horizontal. Sin situar un nuevo hueco ni abrir un paso.' : dosMayoAlmacen ? 'Dos miradas a las bóvedas fotografiadas: revoco y piedra, y un paño con dos huecos y restos azules. Sin recorrido presencial.' : theatreAulaeum ? 'Dos miradas al foso excavado: la serie de celdas y su fábrica, sin abrir una ruta bajo el escenario.' : theatreLateral ? 'Dos miradas virtuales a una galería fotografiada en 2011. No es un itinerario practicable.' : almenaraInterior ? 'Estancia fotografiada en 2007: revoco y vano bajo. Sin planta medida ni acceso desde el mapa.'
    : studyPath==='./assets/visitas/castle/modelos/nou-pilars.html'
    ? 'Vista de conjunto y encuadre bajo el arco, sin abrir el depósito en el mapa.'
    : studyPath==='./assets/visitas/castle/modelos/cisterna-sur-foro.html'
      ? 'Planta, interior y corte transversal de las dos galerías, sin abrir el depósito en el mapa.'
      : studyPath==='./assets/visitas/castle/modelos/cisterna-norte-foro.html'
        ? 'Cavidad, revoco y rebosadero oriental de la cisterna pequeña, sin abrir el depósito en el mapa.'
        : studyPath==='./assets/visitas/castle/modelos/centro-visitantes-sala.html'
          ? 'Vista interior y corte de un fragmento documentado en 2013; no es un acceso desde el mapa.'
          : studyPath==='./assets/visitas/castle/modelos/horno-ciudadela.html'
            ? 'Cuatro encuadres: frente, boca y repisa, arco y arranques laterales. No reconstruye la cámara oculta ni abre un acceso.'
            : studyPath==='./assets/visitas/castle/modelos/basilica-puerta-oeste.html'
              ? 'Alzado, vista oblicua y la curva desaparecida a trazos. Sin sótanos reconstruidos ni acceso desde el mapa.' : '';
  const studyTitle=foroLleoneres ? 'Explorar las salas abovedadas del Foro en 3D' : almenaraVasos ? 'Comparar los dos depósitos de Almenara en 3D' : dosMayoAlmacen ? 'Mirar las bóvedas de Dos de Mayo desde dentro' : theatreAulaeum ? 'Ver los pozos del telón en 3D' : theatreLateral ? 'Mirar el paso lateral desde dentro en 3D' : almenaraInterior ? 'Ver el interior de Almenara fotografiado en 2007'
    : studyPath==='./assets/visitas/castle/modelos/centro-visitantes-sala.html' ? 'Abrir el estudio 3D del Centro de Visitantes'
    : studyPath==='./assets/visitas/castle/modelos/horno-ciudadela.html' ? 'Abrir el estudio 3D del horno'
    : studyPath==='./assets/visitas/castle/modelos/basilica-puerta-oeste.html' ? 'Ver la puerta occidental en 3D' : 'Abrir el estudio 3D de la cisterna';
  const study=studyText?'<p class="visit-interior-study"><a href="'+esc(studyPath)+'" target="_blank" rel="noopener noreferrer">'+studyTitle+' <span aria-hidden="true">↗</span></a><br>'+studyText+'</p>':'';
  const studyLaterPath='./assets/visitas/castle/modelos/centro-visitantes-sala-2025.html';
  const studyLater=gallery?.interiorStudyLater===studyLaterPath
    ? '<p class="visit-interior-study"><a href="'+esc(studyLaterPath)+'" target="_blank" rel="noopener noreferrer">Explorar la sala de exposiciones en 2025 <span aria-hidden="true">↗</span></a><br>Dos vistas desde el módulo ocre y las vitrinas; antes de la renovación de la cubierta.</p>' : '';
  const courtyardStudy=gallery?.exteriorStudy==='./assets/visitas/theatre/modelos/anteplaza-museo-preobra.html';
  const buttressStudy=gallery?.exteriorStudy==='./assets/visitas/castle/modelos/contrafuertes-foro.html';
  const accessPavingStudy=gallery?.exteriorStudy==='./assets/visitas/theatre/modelos/acceso-castell-adoquin.html';
  const walkwayStudy=gallery?.exteriorStudy==='./assets/visitas/castle/modelos/estudiantes-pasarela-2025.html';
  const exteriorPath=walkwayStudy||courtyardStudy||buttressStudy||accessPavingStudy||gallery?.exteriorStudy==='./assets/visitas/castle/modelos/san-fernando-senales.html' ? gallery.exteriorStudy : null;
  const exteriorStudy=exteriorPath?'<p class="visit-interior-study"><a href="'+esc(exteriorPath)+'" target="_blank" rel="noopener noreferrer">'+(walkwayStudy?'Mirar la pasarela de Estudiantes en 3D':courtyardStudy?'Ver la anteplaza del antiguo museo en 3D':buttressStudy?'Comparar tres contrafuertes del Foro en 3D' :accessPavingStudy?'Explorar el adoquinado de la subida en 3D':'Comparar las dos señales en 3D')+' <span aria-hidden="true">↗</span></a><br>'+(walkwayStudy?'Rejilla y baranda documentadas en 2025, sin señalar paso ni cota actual.':courtyardStudy?'Lectura de la foto publicada en 1984, sin fijar cotas ni recorrido.':buttressStudy?'Tres muestras a la misma escala. Anchuras y profundidades de la tabla; alzados esquemáticos sin colocar en el mapa.' :accessPavingStudy?'Abanicos, franja recta y borde. Muestra no georreferenciada.':'Placa de 2018 y señal fotografiada en 2025. Sin fijar ubicación ni tamaño.')+'</p>':'';

  const constructiveStudies={
    './assets/visitas/horno/modelos/pabellon-audiovisual.html':['Ver el pabellón audiovisual por dentro','Tres encuadres de la sala documentada en 2023 y 2025: graderío, dos huecos laterales, celosía y proyector. Sin medidas ni acceso desde la escena.'],
    './assets/visitas/santa-maria/modelos/sants-de-la-pedra.html':['Ver el retablo de los Santos de la Piedra en 3D','Tres encuadres de la capilla fotografiada: dos cuerpos con columnas salomónicas, nicho y frontón. Sin medidas ni itinerario presencial.'],
    './assets/visitas/castle/modelos/puente-levadizo-archivo.html':['Comparar el antiguo puente levadizo con Almenara','Dos vistas volumétricas contrastadas con la fotografía 86. No recrean la ruta actual ni el movimiento del puente.'],
    './assets/visitas/castle/modelos/dos-mayo-senales.html':['Ver las dos señales de Dos de Mayo en 3D','El panel interpretativo a un lado de la gravilla y la placa baja al otro. Estudio local, sin cotas ni acceso añadido.'],
    './assets/visitas/castle/modelos/curia-tres-contrafuertes.html':['Ver los tres contrafuertes bajo la Curia','Dos vistas para seguir los apoyos y su relación con las salas. Sin ruta o remate añadido.'],
    './assets/visitas/castle/modelos/almenara-escalera-baja.html':['Ver en 3D la escalera baja junto al arco','Lectura de los peldaños visibles en 2014. Sin medidas ni acceso comprobado.'],
    './assets/visitas/castle/modelos/gobernador-lienzo-sur.html':['Distinguir el Palacio del Gobernador de Armas','El lienzo meridional contra la roca y el recinto abierto de la fotografía de 2019.'],
    './assets/visitas/castle/modelos/armas-lienzo-sur.html':['Mirar el frente sur de la plaza de Armas','Coronación, faja clara y roca vistas desde la ladera. No es un levantamiento ni un paso.'],
    './assets/visitas/theatre/modelos/escena-eje-abierto-2026.html':['Comparar el vano central en 2019 y 2026','Dos disposiciones fotografiadas del Teatro actual, sin simular el mecanismo.'],
    './assets/visitas/castle/modelos/almenara-lienzo-armas.html':['Mirar el lienzo de Almenara desde Armas','Roca, paño claro, fábrica alta y remate con vano cuadrado. Estudio sin medidas ni recorrido.'],
    './assets/visitas/castle/modelos/foro-refuerzo-noroeste.html':['Ver en 3D el refuerzo de la esquina del Foro','Cuatro resaltes bajos y el giro del muro alto. Es un estudio local, no una cota ni un paso.'],
    './assets/visitas/castle/modelos/foro-ladera-restos-racons.html':['Ver en 3D los muros bajos de la ladera','Dos alineaciones y el paño del fondo. Sin medidas, función ni acceso comprobados.'],
    './assets/visitas/castle/modelos/tres-castellets-portillo.html':['Ver el portillo de Tres Castellets en 3D','El hueco oriental y el remate escalonado de la foto. Estudio local, sin acceso ni coordenada comprobada.'],
    './assets/visitas/theatre/modelos/teatro-fotograma-1988.html':['Orientarse en el fotograma de 1988','Tres referencias para comparar la maqueta con la toma de septiembre: museo, tarima y cávea.'],
    './assets/visitas/castle/modelos/tres-pouets-muralla.html':['Ver la esquina de Els Tres Pouets en 3D','Dos caras del tramo ibérico fotografiado en 2019. Estudio local, sin reconstruir lo que no se ve.'],
    './assets/visitas/castle/modelos/estudiantes-llavaner.html':['Explorar el Llavaner bajo las losas en 3D','Corte y cubierta del Llavaner, con el brocal y la cubeta. No es la Fonda ni se abre un paso en el mapa.'],
    './assets/visitas/castle/modelos/estudiantes-cisterna-central.html':['Leer en 3D las medidas de la cisterna central','Caja de referencia de 4,12 por 2,02 m y 3,10 m de profundidad conservada. Sin cubierta ni acceso reconstruidos.'],
    './assets/visitas/castle/modelos/estudiantes-cisterna-fonda.html':['Explorar la cisterna fonda de Estudiantes en 3D','Corte y bóveda documentados. Es un depósito distinto del Llavaner; no se abre un acceso.'],
    './assets/visitas/theatre/modelos/museo-huella-interior.html':['Ver cómo se organizaba el antiguo museo','La cubierta y el patio documentados se comparan con el vestíbulo y la galería descritos en el archivo. No es una planta de salas.'],
    './assets/visitas/theatre/modelos/cierre-vial-preobra.html':['Ver en 3D la verja y el muro junto al vial','Vistas del cierre anterior a la reforma. Sin cotas ni recorrido.'],
    './assets/visitas/castle/modelos/telegrafo-ciudadela-linea.html':['Abrir el mapa de la línea del telégrafo','Rumbos a Almenara y a la posición propuesta de Puig. No es un recorrido ni un mapa de visibilidad.'],
    './assets/visitas/castle/modelos/foro-pino-graderio-2021.html':['Ver el graderío bajo el pino en 3D','Mirador intermedio de 2021: piedra recuperada junto a las traviesas de madera.'],
    './assets/visitas/castle/modelos/foro-huellas-simancas.html':['Explorar dos huellas de la excavación de Plaza de Armas','Planta y relieve gráfico: la forma circular D y el sector O del plano histórico.'],
    './assets/visitas/castle/modelos/foro-templete-bronces.html':['Explorar el templete de los bronces en 3D','Base documentada con dos ambientes. Se conserva la distinción con el templo de la plaza de Armas.'],
    './assets/visitas/castle/modelos/foro-mirador-alto-2021.html':['Ver el mirador alto de 2021 en 3D','El metro de voladizo, el canto de acero y el rellano junto a la subida.'],
    './assets/visitas/castle/modelos/foro-z01-traviesas.html':['Explorar la escalera exterior del Foro en 3D','Tramo, barandilla y corte del apoyo. Medidas del proyecto, no de la obra terminada.'],
    './assets/visitas/theatre/modelos/postcenio-perfil38.html':['Ver las tres fábricas del postcenio en 3D','Perfil de 80 cm con una vista frontal y otra oblicua; posición exacta no confirmada.'],
    './assets/visitas/theatre/modelos/ima-cavea-seccion-1996.html':['Comparar dos gradas medidas en 3D','Perfiles P200 y P100, con un detalle separado de la losa y su apoyo.'],
    './assets/visitas/theatre/modelos/malla-azul-graderio.html':['Ver la malla azul del graderío en 3D','Hebras que asoman entre las piedras y un corte de lectura, sin localizar la junta en el graderío.'],
    './assets/visitas/theatre/modelos/reja-tipo-c-1978.html':['Comparar la reja de 1978 con la foto de 2020','Aspas abajo y radios arriba. Una comparación del motivo, no una fecha de instalación.'],
    './assets/visitas/theatre/modelos/galeria-malla-2026.html':['Mirar la galería, la red y la luz en 3D','Tres encuadres de la galería fotografiada en 2026. Puedes ocultar la red para leer la bóveda; no es un recorrido.'],
    './assets/visitas/castle/modelos/ciudadela-almacen-interior.html':['Ver un almacén de la Ciudadela por dentro','La bóveda revocada, el testero y una pieza aislada. No se identifica una de las dos puertas ni se abre un paso.'],
    './assets/visitas/castle/modelos/dos-mayo-cisterna-roca.html':['Ver la cisterna de Dos de Mayo excavada en la roca','Medidas del inventario, capa de cal y corte sin fondo. No se sitúa la boca en el mapa.']
  };
  const constructiveStudy=[gallery?.curiaSupportsStudy,gallery?.cornerStudy,gallery?.hillsideStudy,gallery?.historicalPlanStudy,gallery?.archaeologicalStudy,gallery?.constructiveStudyLater,gallery?.constructiveStudyIntermediate,gallery?.constructiveStudy]
    .filter((path,i,paths)=>typeof path==='string'&&paths.indexOf(path)===i&&Object.hasOwn(constructiveStudies,path))
    .map(path=>'<p class="visit-interior-study"><a href="'+esc(path)+'" target="_blank" rel="noopener noreferrer">'+constructiveStudies[path][0]+' <span aria-hidden="true">↗</span></a><br>'+constructiveStudies[path][1]+'</p>').join('');
  const hydraulicPath='./assets/visitas/castle/modelos/tres-pouets.html';
  const hydraulicContext=gallery?.hydraulicContextStudy===hydraulicPath?'<p class="visit-interior-study"><a href="'+esc(hydraulicPath)+'" target="_blank" rel="noopener noreferrer">Explorar la cisterna de Tres Pouets</a><br>Un depósito con dos bocas y balsa de decantación en el entorno suroeste. El corte no sitúa un acceso.</p>':'';
  const herculesWaterPath='./assets/visitas/castle/modelos/ciudadela-cisternas-hercules.html';
  const herculesWater=gallery?.herculesWaterStudy===herculesWaterPath?'<p class="visit-interior-study"><a href="'+esc(herculesWaterPath)+'" target="_blank" rel="noopener noreferrer">Comparar las tres cisternas de la Torre de Hércules en 3D</a><br>El fondo, el arranque en roca y los restos de piedra trabajada. Sin abrir un acceso.</p>':'';
  const photos = Array.isArray(gallery?.photos) ? gallery.photos.filter(cleanPhoto) : [];
  const links = Array.isArray(gallery?.archiveLinks) ? gallery.archiveLinks.filter(item => item?.label && safeUrl(item.url) !== '#') : [];
  if (!photos.length && !links.length && !study && !studyLater && !exteriorStudy && !constructiveStudy && !hydraulicContext && !herculesWater) return '';
  const external=(label,url)=>'<a href="' + esc(safeUrl(url)) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
  const photo = item => '<figure class="visit-diagram visit-artifact-photo"><a href="' + esc(item.src) +
    '" target="_blank" rel="noopener noreferrer" aria-label="' + esc('Ampliar. ' + item.alt) +
    '"><img loading="lazy" decoding="async" src="' + esc(item.src) + '" width="' + item.width + '" height="' + item.height +
    '" alt="' + esc(item.alt) + '"></a><figcaption><strong>' + esc(item.dateLabel) + ' · ' + esc(item.author) + '</strong><br>' +
    esc(item.caption) + '<br>' + (item.kind === 'diagram' ? external('Consultar la fuente del esquema',item.url) :
    external('Ver original',item.url) + ' · ' + external(item.license,item.licenseUrl)) +
    (item.adaptation ? ' · ' + esc(item.adaptation) : '') + '</figcaption></figure>';
  const group=(title,rows)=>rows.length ? '<h3>' + title + '</h3>' + rows.map(photo).join('') : '';
  const diagrams=photos.filter(p=>p.kind==='diagram');
  const engravings=photos.filter(p=>p.kind==='engraving');
  const title=summaryLabel||(diagrams.length||engravings.length?'Imágenes de esta parada':'Fotografías de esta parada');
  return '<details class="visit-artifact-gallery visit-photo-collection"><summary><strong>'+esc(title)+'</strong>' +
    (photos.length ? ' · ' + photos.length : '') + '</summary>' +
    study + studyLater + exteriorStudy + constructiveStudy + hydraulicContext + herculesWater + group('Esquemas',diagrams) + group('Vistas documentales',photos.filter(p=>!['archive','diagram','engraving'].includes(p.kind))) +
    group('Fotografía de archivo',photos.filter(p=>p.kind==='archive')) + group('Grabados de archivo',engravings) +
    (links.length ? '<h3>Más imágenes en sus archivos</h3><ul>' + links.map(item=>'<li>' + external(item.label,item.url) +
      (item.note ? ' · ' + esc(item.note) : '') + '</li>').join('') + '</ul>' : '') + '</details>';
}


// The older model has no walking route. Expose its stop evidence without
// selecting a current-day stop or loading all of the images at once.
export function renderTheatreHistoricalAlbums(stops,{selectedId=null,open=false}={}){
  const options=stops.filter(s=>s.id!=='teatro-conjunto' &&
    (s.historicalGallery?.photos?.length || s.historicalGallery?.archiveLinks?.length ||
      s.historicalGallery?.exteriorStudy || s.historicalGallery?.constructiveStudy));
  if(!options.length)return '';
  const current=options.find(s=>s.id===selectedId);
  let gallery=current?renderStopPhotoCollection(current.historicalGallery,{summaryLabel:'Imágenes y fuentes de esta zona'}):'';
  if(open)gallery=gallery.replace(/^<details\b/,'<details open');
  return '<div class="castle-route-note" data-theatre-archive-area><label>Archivo por zona<br>' +
    '<select data-theatre-archive-select style="max-width:100%"><option value="">Elige una zona</option>' +
    options.map(s=>'<option value="'+esc(s.id)+'"'+(s===current?' selected':'')+'>'+esc(s.title)+'</option>').join('') +
    '</select></label><div data-theatre-archive-result>'+gallery+'</div></div>';
}
export function changeTheatreHistoricalAlbum(event,stops){
  const select=event.target;
  if(!select.matches?.('[data-theatre-archive-select]'))return;
  const host=select.closest('[data-theatre-archive-area]')?.querySelector('[data-theatre-archive-result]');
  if(!host)return;
  const stop=stops.find(s=>s.id===select.value && s.id!=='teatro-conjunto');
  host.innerHTML=renderStopPhotoCollection(stop?.historicalGallery,{summaryLabel:'Imágenes y fuentes de esta zona'});
  if(host.firstElementChild)host.firstElementChild.open=true;
}

// Real hash links also work in the low-memory mobile reader and when opened in a new tab.
export function renderStopCompanion(stop, monumentId = 'castle') {
  if (!stop?.relatedStops && !stop?.relatedPlaces && !stop?.gallery) return '';
  const links = (stop.relatedStops || []).filter(link => /^[a-z][a-z0-9-]*$/.test(link.id));
  const localNav = links.length ? '<nav class="visit-stop-links" aria-label="Recorrer el Antiquarium">' +
    links.map(link => '<a data-castle-stop="' + esc(link.id) + '" href="#' + esc(monumentId) + '/' + esc(link.id) + '">' + esc(link.label) + '</a>').join('') + '</nav>' : '';
  const nav=localNav+renderStopRelatedPlaces(stop);
  const gallery = stop.gallery;
  if (gallery?.variant === 'phototheque-v1') return nav + renderStopPhotoCollection(gallery);
  const archive = monumentId === 'castle' ? renderStopPhotoCollection({archiveLinks:gallery?.archiveLinks}) : '';
  if (!gallery?.photos?.length) return nav + archive;
  const external = (label, url) => '<a href="' + esc(safeUrl(url)) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
  const photo = item => '<figure class="visit-diagram visit-artifact-photo"><a href="' + esc(item.src) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc('Ampliar. ' + item.alt) + '"><img loading="lazy" decoding="async" src="' + esc(item.src) +
    '" width="' + esc(item.width) + '" height="' + esc(item.height) + '" alt="' + esc(item.alt) + '"></a><figcaption>' + esc(item.caption) +
    ' ' + external(item.sourceLabel || 'Original en Commons', item.url) + '</figcaption></figure>';
  const [first, ...others] = gallery.photos;
  return nav + '<section class="visit-artifact-gallery"><h3>' + esc(gallery.title) + '</h3>' + photo(first) +
    (others.length ? '<details><summary>' + esc(gallery.moreLabel || 'Ver más fotografías') + '</summary>' + others.map(photo).join('') + '</details>' : '') +
    (gallery.credit ? '<p class="visit-photo-credit">' + esc(gallery.credit) + '</p></section>' :
    '<p class="visit-photo-credit">' + esc(gallery.creditPrefix || 'Fotografías de') + ' ' + external(gallery.author, gallery.authorUrl) + ' · ' +
    external(gallery.license, gallery.licenseUrl) + '. ' + esc(gallery.adaptation || 'Copias reducidas en WebP.') + '</p></section>') + archive;
}

export function createCastleVisit(options) {
  return createMonumentVisit({...options, monumentId:'castle', monumentLabel:'CASTILLO DE SAGUNTO'});
}

export function createMonumentVisit({element, data, monumentId='castle', monumentLabel='CASTILLO DE SAGUNTO', onSelect, onNear, onMap, onReading, onSource, onSection, onPresentation, onEraFocus}) {
  const scope = /^[a-z][a-z0-9-]*$/.test(monumentId) ? monumentId : 'castle';
  const isCastle = scope === 'castle', storageKey = 'saguntum.' + scope + '.visited.v1';
  const regionsLabel = data.regionsLabel || (isCastle ? 'recintos' : 'ámbitos');
  const overviewLabel = data.overviewButtonLabel || (isCastle ? 'Recintos' : 'Ámbitos');
  const mapLabel = data.mapButtonLabel || (isCastle ? 'Plano del castillo' : 'Plano del teatro');
  const readingLabel = data.readingModeLabel || (isCastle ? 'Leer las épocas' : 'Leer las capas');
  const readingNote = data.readingModeNote || (isCastle ? 'Lectura de estructuras identificadas; los lienzos de cronología mixta conservan un color propio.' : 'Lectura de los componentes identificados: restos antiguos, restituciones contemporáneas y partes de atribución mixta.');
  const timelineNote = data.timelineIntroduction || (isCastle ? 'Las épocas explican las transformaciones del cerro. La maqueta interpreta el conjunto conservado.' : 'La cronología relaciona el teatro romano, sus transformaciones y las intervenciones contemporáneas. La maqueta interpreta el conjunto conservado.');
  const tabId = id => scope + '-tab-' + id, contentId = scope + '-tab-content';
  const stops = data.stops || [], regions = data.regions || [], sources = new Map((data.sources || []).map(s => [s.id, s]));
  let tab = 'visit', active = false, selected = null, preparing = false, ready = false, readingMode = 'materials', near = false, sectionOpen = false, complete = false, presentationMode = 'current';
  let archiveZone=null, archiveZoneOpen=false;
  const presentationModes = (data.presentationModes || []).filter(mode => ['current','historical'].includes(mode.id));
  const visited = new Set(), validIds = new Set(stops.map(s => s.id));
  let roomAction=null;
  function attachRoom(){
    if(!roomAction||!active||tab!=='visit')return;
    const body=element.querySelector('#'+contentId);
    if(body&&body.firstChild!==roomAction)body.prepend(roomAction);
  }
  try { for (const id of JSON.parse(localStorage.getItem(storageKey) || '[]')) if (validIds.has(id)) visited.add(id); } catch {}
  const persist = () => { try { localStorage.setItem(storageKey, JSON.stringify([...visited])); } catch {} };
  const sourceLink = id => {
    const source = sources.get(id); if (!source) return '';
    return '<a class="castle-source" href="' + esc(safeUrl(source.url)) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(source.title) + '</strong><span>' + esc([source.author, source.year, source.locator].filter(Boolean).join(' · ')) + '</span></a>';
  };
  const sourceIds = item => [...new Set([...(item.sourceIds || []), ...(item.facts || []).flatMap(f => f.sourceIds || [])])];
  function sourceButtons(ids = []) {
    return ids.filter(id => sources.has(id)).map((id, i) => '<button class="castle-cite" data-castle-source="' + esc(id) + '" aria-label="Consultar fuente: ' + esc(sources.get(id).title) + '">Fuente' + (ids.length > 1 ? ' ' + (i + 1) : '') + '</button>').join('');
  }
  function stopButton(stop, i) {
    return '<button class="castle-stop-button" data-castle-stop="' + esc(stop.id) + '" aria-pressed="' + (stop.id === selected) + '"><span class="castle-stop-number">' + (i + 1) + '</span><span>' + esc(stop.title) + '</span>' + (visited.has(stop.id) ? '<span class="castle-visited" aria-label="Visitada">✓</span>' : '') + '</button>';
  }
  function circusComparison() {
    if (scope !== 'circo') return '';
    const historical = presentationMode === 'historical';
    return '<aside class="castle-look"><h3>' + (historical ? 'La puerta conserva el vínculo con la ciudad.' : 'Esta puerta pertenecía a un circo completo.') + '</h3><p>' +
      (historical ? 'Estás viendo la planta histórica con sus seis paradas. Puedes regresar al recinto conservado y a sus catorce paradas en cualquier momento.' : 'Amplía la visita a la arena, la spina, las gradas y las salidas. La vista histórica retira temporalmente la ciudad que ocupa su huella y distingue las restituciones de los restos conservados.') +
      '</p><button class="primary-button" data-castle-stop="' + (historical ? 'circo-conjunto' : 'circo-historica') + '">' + (historical ? 'Volver a la puerta actual' : 'Ver el circo completo') + '</button></aside>';
  }
  function overview() {
    const featured=data.featuredRoute;
    const routeLink=featured&&stops.some(stop=>stop.id===featured.firstStop)?'<button class="secondary-button" data-castle-stop="'+esc(featured.firstStop)+'">'+esc(featured.label)+'</button>':'';
    const general = stops.filter(s => !regions.some(r => r.id === s.regionId));
    // Historical evidence belongs to the overview as well as the first stop.
    // Opening the album must not visit a stop or move the camera.
    const overviewAlbum = scope === 'theatre' && presentationMode === 'historical'
      ? renderStopPhotoCollection(stops.find(s => s.id === 'teatro-conjunto')?.historicalGallery, {
          summaryLabel: 'Imágenes del Teatro antes de la reforma'
        }) + renderTheatreHistoricalAlbums(stops,{selectedId:archiveZone,open:archiveZoneOpen}) : scope === 'castle'
      ? renderStopPhotoCollection(stops.find(s => s.id === 'conjunto')?.gallery, {summaryLabel: CASTLE_OVERVIEW_ALBUM}) : '';
    return '<div class="castle-overview"><div class="castle-visit-actions"><button class="primary-button" data-castle-start>Iniciar visita</button><button class="secondary-button" data-castle-map>' + esc(mapLabel) + '</button>'+routeLink+'</div><p>' + esc(data.introduction) + '</p>' + overviewAlbum + '<div class="castle-stats"><div><strong>' + regions.length + '</strong><span>' + esc(regionsLabel) + '</span></div><div><strong>' + stops.length + '</strong><span>paradas</span></div><div><strong>' + visited.size + '/' + stops.length + '</strong><span>exploradas</span></div></div>' +
      (complete ? '<p class="castle-complete" role="status">Has llegado al final de la visita. Puedes volver a cualquier parada o consultar la cronología.</p>' : '') +
      '<p class="castle-route-note">Elige una parada o avanza a tu ritmo. Los saltos de cámara forman una visita virtual.</p></div>' +
      (general.length ? '<div class="castle-stop-list">' + general.map(s => stopButton(s, stops.indexOf(s))).join('') + '</div>' : '') +
      '<div class="castle-recinto-list">' + regions.map(region => {
        const list = stops.filter(s => s.regionId === region.id);
        return '<details class="castle-recinto-card"><summary><span>' + esc(region.name) + '</span><small>' + list.length + (list.length === 1 ? ' parada' : ' paradas') + '</small></summary><p>' + esc(region.summary) + '</p><div class="castle-stop-list">' + list.map(s => stopButton(s, stops.indexOf(s))).join('') + '</div></details>';
      }).join('') + '</div>';
  }
  function current() {
    const stop = stops.find(s => s.id === selected); if (!stop) return overview();
    const index = stops.indexOf(stop), region = regions.find(r => r.id === stop.regionId);
    const facts = stop.facts || [], cited = sourceIds(stop);
    const progress=stop.stationNumber?'Estación '+stop.stationNumber+' de '+region.stopIds.length:'Parada '+(index+1)+' de '+stops.length;
    return '<article class="castle-current"><div class="castle-progress"><span>' + progress + '</span><span>' + visited.size + (visited.size === 1 ? ' explorada' : ' exploradas') + '</span></div><div class="castle-visit-actions"><button class="secondary-button" data-castle-prev' + (index === 0 || stop.stationNumber === 1 ? ' disabled' : '') + '>Anterior</button><button class="text-button" data-castle-overview>' + esc(overviewLabel) + '</button><button class="primary-button small" data-castle-next>' + (index === stops.length - 1 ? 'Terminar' : 'Siguiente') + '</button></div>' +
      '<p class="castle-stop-kicker">' + esc([region?.name, visitPeriodLabel(stop.period)].filter(Boolean).join(' · ')) + '</p><h2 class="castle-stop-title" tabindex="-1">' + esc(stop.title) + '</h2><p class="castle-stop-intro">' + esc(stop.intro) + '</p>' +
      '<div class="castle-visit-actions"><button class="secondary-button" data-castle-near aria-pressed="' + near + '"' + (!ready ? ' disabled title="La vista tridimensional requiere WebGL"' : '') + '>' + (near ? esc(stop.farLabel||'Ver el conjunto') : esc(stop.nearLabel||'Acercar al detalle')) + '</button><button class="text-button" data-castle-map>Situar en el plano</button></div>' +
      (scope === 'theatre' && presentationMode === 'historical' ? renderStopPhotoCollection(stop.historicalGallery) : renderStopCompanion(stop, scope)) +
      '<div class="castle-facts">' + facts.map(f => '<section class="castle-fact">' + (f.title ? '<h3>' + esc(f.title) + '</h3>' : '') + '<p>' + esc(f.text) + '</p><div class="castle-fact-meta"><span class="castle-evidence-badge">' + esc(certainty(f.confidence)) + '</span>' + sourceButtons(f.sourceIds) + '</div></section>').join('') + '</div>' +
      (stop.diagram ? '<figure class="visit-diagram"><img alt="'+esc(stop.diagram.alt)+'" src="'+esc(stop.diagram.src)+'"></figure>' : '') +
      (stop.lookFor ? '<aside class="castle-look"><h3>Fíjate en</h3><p>' + esc(stop.lookFor) + '</p></aside>' : '') +
      (stop.modelNote ? '<details class="castle-model-note"><summary>Cómo se representa en la maqueta</summary><p>' + esc(stop.modelNote) + '</p></details>' : '') +
      '<details class="castle-sources"><summary>Fuentes de esta parada · ' + cited.length + '</summary>' + cited.map(sourceLink).join('') + '</details>' +
      '<div class="castle-visit-actions castle-next-bottom"><button class="primary-button" data-castle-next>' + (index === stops.length - 1 ? 'Terminar visita' : 'Continuar la visita') + '</button></div></article>';
  }
  function chronology() {
    return '<section><p class="castle-route-note">' + esc(timelineNote) + '</p><ol class="castle-timeline">' + (data.timeline || []).map(item => '<li class="castle-timeline-item"><time>' + esc(item.date) + '</time><h3>' + esc(item.title) + '</h3><p>' + esc(item.text) + '</p><div class="castle-fact-meta">' + sourceButtons(item.sourceIds) + '</div>' + (item.stopId && validIds.has(item.stopId) ? '<button class="text-button" data-castle-stop="' + esc(item.stopId) + '">Explorar este lugar</button>' : '') + '</li>').join('') + '</ol></section>';
  }
  function documents() {
    return '<section class="castle-sources"><h2 class="castle-stop-title">Leer las evidencias.</h2><p>Documentación del conjunto, estudios de su arquitectura y fuentes históricas utilizadas en la visita.</p><div class="castle-methodology">' + (data.methodology || []).map(text => '<p>' + esc(typeof text === 'string' ? text : text.text) + '</p>').join('') + '</div>' + [...sources.keys()].map(sourceLink).join('') + '</section>';
  }
  function render() {
    element.hidden = !active; if (!active) return;
    const oldScroll = element.parentElement?.parentElement?.scrollTop || 0;
    const priorAlbum=element.querySelector('[data-theatre-archive-result] > details');
    if(presentationMode==='historical'&&priorAlbum)archiveZoneOpen=priorAlbum.open;
    const mode = presentationModes.find(m => m.id === presentationMode);
    const periodOnly = scope === 'theatre' && presentationMode === 'historical';
    const fallback = !ready && mode && /^\.\/assets\/data\/[a-z0-9-]+\.svg$/.test(mode.fallbackFigure || '') ?
      '<figure class="visit-era-plan" style="margin:0 0 .65rem"><img style="display:block;width:100%;height:auto" src="' + esc(mode.fallbackFigure) + '" alt="' + esc(mode.fallbackAlt) +
      '"><figcaption class="castle-route-note">Esquema documental. El plano pequeño del recorrido corresponde al estado actual.</figcaption></figure>' : '';

    const modeArchive = periodOnly && Array.isArray(mode?.archiveLinks) ? mode.archiveLinks.filter(item=>item?.label && safeUrl(item.url)!=='#') : [];
    const museumViews = periodOnly && ready && typeof onEraFocus === 'function' && mode?.viewpoints?.length ?
      '<div class="coast-modes" role="group" aria-label="Vistas del Teatro anterior a la reforma">' + mode.viewpoints.map(f=>'<button type="button" data-era-focus="' + esc(f.id) + '">' + esc(f.label) + '</button>').join('') + '</div>' : '';
    const sectionFallback = !ready && periodOnly && /^\.\/assets\/data\/[a-z0-9-]+\.svg$/.test(mode?.sectionFigure || '') ?
      '<figure class="visit-era-plan" style="margin:0 0 .65rem"><img style="display:block;width:100%;height:auto" src="' + esc(mode.sectionFigure) + '" alt="' + esc(mode.sectionAlt) +
      '"><figcaption class="castle-route-note">Corte D: tres huecos en sección, no una ruta por las galerías.</figcaption></figure>' : '';
    const drainFigure = !ready && periodOnly && /^\.\/assets\/data\/[a-z0-9-]+\.svg$/.test(mode?.drainFigure||'') ?
      '<details class="castle-route-note"><summary>Planta de las cloacas · Almagro 1979</summary><figure class="visit-era-plan" style="margin:.45rem 0"><img loading="lazy" style="display:block;width:100%;height:auto" src="'+esc(mode.drainFigure)+'" alt="Esquema de las cloacas central y oriental y la salida al postcenio"><figcaption>Trazado en planta, sin reconstruir cotas ni túneles.</figcaption></figure></details>' : '';
    const historicPhotos = modeArchive.length ? '<details class="castle-route-note"><summary>Fotos y planos del Teatro antes de las obras</summary><ul>' + modeArchive.map(item=>'<li><a href="' + esc(safeUrl(item.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(item.label) + '</a></li>').join('') + '</ul></details>' : '';
    element.innerHTML = (presentationModes.length && typeof onPresentation === 'function' ? '<div class="visit-presentation"><div class="coast-modes" role="group" aria-label="' + esc(data.presentationAriaLabel || 'Época del pantalán') + '">' + presentationModes.map(mode => '<button data-visit-presentation="' + esc(mode.id) + '" aria-pressed="' + (mode.id === presentationMode) + '">' + esc(mode.label) + '</button>').join('') + '</div><p class="castle-route-note" role="status">' + esc(mode?.note || '') + '</p>' + fallback + sectionFallback + drainFigure + museumViews + historicPhotos + '</div>' : '') +
      '<div class="castle-tabs" role="tablist" aria-label="' + esc(data.visitAriaLabel || 'Explorar ' + monumentLabel.toLocaleLowerCase('es')) + '">' + [['visit','Recorrido'],['timeline','Cronología'],['sources','Fuentes']].map(([id, label]) => '<button class="castle-tab" role="tab" id="' + tabId(id) + '" aria-controls="' + contentId + '" aria-selected="' + (tab === id) + '" tabindex="' + (tab === id ? 0 : -1) + '" data-castle-tab="' + id + '">' + label + '</button>').join('') + '</div>' +
      (periodOnly ? '<p class="castle-route-note">La vista histórica no usa las cámaras interiores de hoy. Al volver a Actual se recupera la parada que tenías abierta. El desmontaje de cubierta y tarima y la lectura de capas siguen en Actual.</p>' : '<div class="castle-reading-modes" role="group" aria-label="Lectura de la maqueta"><button data-castle-reading="materials" aria-pressed="' + (readingMode === 'materials') + '">' + esc(data.materialsModeLabel || 'Piedra y materiales') + '</button><button data-castle-reading="periods" aria-pressed="' + (readingMode === 'periods') + '">' + esc(readingLabel)  + '</button></div>') +
      (!periodOnly && !isCastle && tab === 'visit' && (selected || data.sectionOnOverview) && typeof onSection === 'function' ? '<div class="castle-section-control"><button class="secondary-button" data-visit-section aria-pressed="' + sectionOpen + '"' + (!ready ? ' disabled title="El desmontaje requiere WebGL"' : '') + '>' + esc(sectionOpen ? (data.sectionCloseLabel || 'Cerrar sección') : (data.sectionOpenLabel || 'Abrir sección')) + '</button><p class="castle-route-note">' + esc(data.sectionInstructions || 'Retira la cubierta y el tablado actuales para leer el subsuelo escénico.') + '</p>' + (sectionOpen ? '<p class="castle-route-note" role="status">' + esc(data.sectionNote || 'El subsuelo se muestra mediante un esquema basado en los elementos documentados. Su conservación no permite una restitución literal completa.') + '</p>' : '') + '</div>' : '') +
      (!periodOnly && readingMode === 'periods' ? '<div class="castle-legend">' + (data.readingLegend || []).map(item => '<span data-period="' + esc(item.id) + '"' + (!isCastle && /^#[0-9a-f]{6}$/i.test(item.color || '') ? ' style="--period-color:' + item.color + '"' : '') + (item.note ? ' title="' + esc(item.note) + '"' : '') + '>' + esc(item.label) + '</span>').join('') + '<p>' + esc(readingNote) + '</p></div>' : '') +
      '<div id="' + contentId + '" role="tabpanel" aria-labelledby="' + tabId(tab) + '">' + (tab === 'timeline' ? chronology() : tab === 'sources' ? documents() : circusComparison() + (selected ? current() : overview())) + '</div>' +
      (!ready && !preparing ? '<p class="castle-route-note castle-map-only">Estás explorando la documentación y el plano. Las vistas de la maqueta requieren WebGL.</p>' : '') +
      ((data.relatedVisits || []).length ? '<nav class="related-visits" aria-label="Lugares del conjunto">' + data.relatedVisits.filter(item => /^[a-z][a-z0-9-]*$/.test(item.id)).map(item => '<a href="#' + esc(item.id) + '">' + esc(item.label) + '</a>').join('') + '</nav>' : '');
    attachRoom();
    if (element.parentElement?.parentElement) element.parentElement.parentElement.scrollTop = oldScroll;
  }
  function revealContent() {
    const scroller = element.closest('#editorial'), anchor = element.querySelector('#' + contentId), tabs = element.querySelector('.castle-tabs');
    if (!scroller || !anchor) return;
    // Both the return controls and the tabs stick above the first line.
    // Read their resolved inset, including the narrower mobile header.
    const sticky = tabs && getComputedStyle(tabs);
    const inset = sticky?.position === 'sticky' ?
      (parseFloat(sticky.top) || 0) + (parseFloat(getComputedStyle(scroller).paddingTop) || 0) : 0;
    scroller.scrollTop = Math.max(0, scroller.scrollTop + anchor.getBoundingClientRect().top - scroller.getBoundingClientRect().top - (tabs?.getBoundingClientRect().height || 44) - Math.max(16, inset + 4));
  }
  function choose(id) { if (validIds.has(id)) { tab = 'visit'; complete = false; onSelect(id); } }
  if(scope==='theatre')element.addEventListener('change',event=>{
    if(!event.target.matches?.('[data-theatre-archive-select]'))return;
    archiveZone=validIds.has(event.target.value)?event.target.value:null;
    archiveZoneOpen=!!archiveZone;
    changeTheatreHistoricalAlbum(event,stops);
  });
  element.addEventListener('click', event => {
    const eraFocus=event.target.closest('button[data-era-focus]');
    if(eraFocus){onEraFocus?.(eraFocus.dataset.eraFocus);return;}
    const internal = event.target.closest('a[data-castle-stop]');
    if (internal && element.contains(internal) && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      choose(internal.dataset.castleStop);
      return;
    }
    const button = event.target.closest('button'); if (!button || button.disabled || !element.contains(button)) return;
    if (button.dataset.castleTab) { tab = button.dataset.castleTab; render(); revealContent(); element.querySelector('#' + tabId(tab))?.focus(); }
    else if (button.dataset.castleStop) choose(button.dataset.castleStop);
    else if (button.hasAttribute('data-castle-start')) choose(stops[0]?.id);
    else if (button.hasAttribute('data-castle-overview')) { tab = 'visit'; onSelect(null); }
    else if (button.hasAttribute('data-castle-prev')) choose(stops[Math.max(0, stops.findIndex(s => s.id === selected) - 1)]?.id);
    else if (button.hasAttribute('data-castle-next')) { const index = stops.findIndex(s => s.id === selected); if (index >= stops.length - 1) { complete = true; onSelect(null); } else choose(stops[index + 1]?.id); }
    else if (button.hasAttribute('data-castle-map')) onMap();
    else if (button.hasAttribute('data-castle-near')) onNear();
    else if (button.dataset.castleReading) onReading(button.dataset.castleReading);
    else if (button.dataset.visitPresentation && typeof onPresentation === 'function') onPresentation(button.dataset.visitPresentation);
    else if (button.hasAttribute('data-visit-section') && typeof onSection === 'function') onSection(!sectionOpen);
    else if (button.dataset.castleSource) onSource(sources.get(button.dataset.castleSource));
  });
  element.addEventListener('keydown', event => {
    if (!event.target.matches('[role="tab"]') || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault(); const ids = ['visit','timeline','sources'], index = ids.indexOf(tab);
    tab = event.key === 'Home' ? ids[0] : event.key === 'End' ? ids[2] : ids[(index + (event.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length];
    render(); revealContent(); element.querySelector('#' + tabId(tab))?.focus();
  });
  return {
    setRoomAction(button){
      if(button!==roomAction)roomAction?.remove();
      roomAction=button;attachRoom();
    },
    setState(next) {
      const changed = selected !== next.stopId;
      if(scope==='theatre'&&presentationMode!==next.presentationMode){
        archiveZone=next.presentationMode==='historical'?next.archiveStopId:null;
        archiveZoneOpen=false;
      }
      preparing = !!next.preparing; active = !!next.active; selected = validIds.has(next.stopId) ? next.stopId : null; ready = !!next.ready; readingMode = next.readingMode || 'materials'; near = !!next.near; sectionOpen = !!next.sectionOpen; presentationMode = next.presentationMode === 'historical' ? 'historical' : 'current';
      if (selected) { visited.add(selected); persist(); }
      if (changed) tab = 'visit';
      render();
      if (selected && changed) requestAnimationFrame(revealContent);
    },
    start() { choose(stops[0]?.id); },
    showSources() { tab = 'sources'; render(); revealContent(); },
    getState() { return {tab, selected, visited: [...visited], total: stops.length, active, complete, sectionOpen, presentationMode}; },
    sourceContent(source) {
      if (!source) return '';
      return '<p class="eyebrow">' + esc(isCastle ? 'CUADERNO DEL CASTILLO' : 'CUADERNO · ' + monumentLabel) + '</p><h2>' + esc(source.title) + '</h2><p>' + esc([source.author, source.year].filter(Boolean).join(' · ')) + '</p>' +
        (source.locator ? '<p><strong>Referencia:</strong> ' + esc(source.locator) + '</p>' : '') +
        (source.note ? '<p>' + esc(source.note) + '</p>' : '') +
        '<a class="primary-button" href="' + esc(safeUrl(source.url)) + '" target="_blank" rel="noopener noreferrer">Abrir la fuente original</a>';
    }
  };
}
