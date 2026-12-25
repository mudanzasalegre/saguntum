# SAGUNTUM · Visita 01 · Santa María — estudio Blender v14
25 de diciembre de 2026. Candidato de estudio editable para el Atlas y el Simulador, todavía no integrado ni publicado.

## Cómo abrirlo
Abra el archivo **Saguntum-SantaMaria-Blender.blend** (Blender 4.3.2). Tiene tres escenas:
1. Original v95, conservado con 185 mallas y sus vértices/índices de origen. 
2. Exterior georreferenciado: nueva cubierta central, terrazas, linternas, seis puentes de agua, portadas y campanario conservados, uniones de la nueva malla y materiales. Incluye entorno, escalinatas, plazas y caserío original. 
3. Interior documentado: mallas de origen con apariencia refinada de sillería, alabastro y luz de lectura. No se ha movido la arquitectura interior original porque falta un levantamiento transversal registrado al exterior; es una interpretación separada, no una sección métrica físicamente certificada.

El origen ETRS89/UTM30N (EPSG:25830) está en frame.json: E 733354.536 m, N 4395673.325 m, H 59.323 m. Blender X este, Y norte, Z arriba; glTF X este, Y arriba y -Z norte.

## Medición y validación
- 6.391 retornos únicos directos PNOA 2023 clase 6, 6.312 impactos emparejados de cubierta. Error cuadrático medio (RMS, no error máximo): cubierta completa 4,414 → 1,459 m; central (2.619 rayos) 2,567 → 0,185 m; oeste (902) 6,850 → 0,919 m. Lateral (2.730) 4,784 → 2,068 m, todavía con discrepancias locales de estructuras elevadas y retornos mezclados. No confundir error de ajuste con precisión del levantamiento.
- Central: cuatro planos ajustados con 1.902 muestras de entrenamiento y 476 reservadas: en estas últimas RMS 2,575 → 0,155 m. La envolvente superior conserva la torre de altura documentada 58 m; LiDAR aéreo disperso en coronación no es levantamiento de su remate. 
- Dos centros de linterna ajustados con 26 y 19 retornos altos respectivamente, RMS 0,156 / 0,245 m en las superficies de ajuste. No se presume la exactitud de los adornos superiores ni la forma de sus interiores. Las seis líneas superiores de puentes se ajustaron a 14–19 retornos cada una; RMS 0,020–0,054 m en la línea observada, no medición de arcos o bases.
- La geometría de 38 objetos de contexto exterior y de las 185 mallas de la escena interior permanece idéntica a origen. Las colecciones de original y estudios se conservan; 34 imágenes utilizadas están empaquetadas en el .blend.
- Se corrigió una junta de malla que antes dejaba ver el cimiento a través del tejado. Prueba exacta de cámara inspect-crack-v14.py; no es una adición histórica.
- GLB exterior 96 mallas/145.386 triángulos; interior 147/284.813. Reimportadas: 9.600 rayos por modelo, cero diferencias de máscara, límites idénticos y diferencias de impacto cero en los rayos comparables. Los modelos no incluyen caserío ni suelo externo (para evitar duplicar propietarios territoriales). La iluminación Blender no se exporta como levantamiento; los materiales estándar glTF son candidatos, aún no certificados visualmente en los visores.
- Ensayo LOD2 exterior: 59.478 triángulos (59,1% menos); 21.600 rayos, ocho cambios de máscara, mediana y P95 de distancia cero y límites iguales. Solo para vista lejana, no para pasos, colisión ni detalle. GLB bruto 22,89 MB exterior, 42,19 MB interior y 10,61 MB LOD2; el codificador Draco no está disponible en este entorno. No integrar por suma de archivos al Site de 256 MiB: probar carga por distancia, reemplazo de activos, compatibilidad y presupuesto real antes.
- No se ha cambiado el Site, main, navegación, datos de visita, accesos, capas históricas ni pasos. Los dos recorridos planificados y no ejecutados de Castell–Mossèn Gaspar Batalla y San Ramón–Amalia Danés–Cavallers–Armengol no se incorporan.

## Fuentes de contraste
1. CNIG/IGN PNOA LiDAR vuelo 2023, tile PNOA_2023_VAL_733-4396_H30_NPC02.LAZ, ETRS89. Descargas oficiales https://centrodedescargas.cnig.es/ y https://pnoa.ign.es/ ; datos licenciados CC BY 4.0, ver lidar-source.json. MDT/MDS de 50 cm para contraste vertical; retornos de edificio directos para el ajuste. Los archivos tabulados incluyen los puntos exactos y el origen.
2. ICV ortofoto verdadera 2025, RGBI de 15 cm: https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion ; WMS https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities . Distinguir ortofoto verdadera del desplazamiento de cubierta por relieve en el fondo PNOA contextual. Ortofoto contextual © PNOA/IGN CC BY 4.0.
3. Juan Gomis Gómez-Ygual, planta y sección reproducidas en Arturo Zaragozá Catalán, *Arquitectura gótica valenciana, siglos XIII–XV* (Generalitat Valenciana, 2000), p. 74 impresa / 76 PDF: https://s7c2544f157bee7c3.jimcontent.com/download/version/1585397517/module/11331708594/name/2000._Arquitectura_Gotica_Valenciana.pdf#page=76 . La sección transversal no se registra de modo inequívoco a la crujía medida. No se copia ni se incorpora la lámina como textura.
4. Valentín Cabrera Fombuena, *La iglesia parroquial de Santa María de Sagunto*, ARSE 22 (1987), planta p. 32: https://www.centroarqueologicosaguntino.es/uploads/descargas/295_23_La_Iglesia_parroquial_de_Santa_Maria_de_Sagunto_22.pdf . Historial de intervención de Gomis (1988), placas de alabastro, contrastado con https://studylib.es/doc/4522500/iglesia-parroquial-de-santa-maria-de-sagunto. ; reseña municipal https://aytosagunto.es/es/actualidad/el-pleno-aprueba-solicitar-la-restauracion-de-la-torre-de-santa-maria/ .
5. Fotografías de Joanbanjo (2011) archivo Wikimedia: https://commons.wikimedia.org/wiki/File:Església_de_santa_Maria_de_Sagunt,_vista_cap_a_l%27altar.JPG y https://commons.wikimedia.org/wiki/File:Absis_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG . Galería de 2026 (tomas EXIF 18-04-2024): https://www.recorriendoeuropa.es/2026/09/iglesia-de-santa-maria-sagunto-valencia.html . Fotos de portadas occidental/Mediodía/Evangelio, interior, ábside, claustro urbano, campanar y reloj en la fototeca existente de Saguntum. Ninguna foto de referencia se calcó/copió como textura de edificio; el alabastro y las texturas de piedra y teja son procedurales.
6. Ayuntamiento de Sagunto, iglesia arciprestal: https://www.sagunto.es/va/ajuntament/arees-i-serveis/cultura-i-educacio/campus-obert-a-la-ciutadania/xiuxiueig/esglesia-arxiprestal-de-santa-maria/ . Plan especial municipal y desclasificación de conexiones no ejecutadas, BOP 2023/16433, pp. 2–3: https://aytosagunto.es/media/wndkfoai/bop21dic-2023_16433_-es.pdf#page=2 y planos https://aytosagunto.es/media/myqf1knd/resolucion_n_6366_05092022_tramite_art_523_trlotup_admision_tramite_apertura_consultas.pdf#page=6 .
7. Repositorio original https://github.com/mudanzasalegre/saguntum/tree/8f3331a2c1fa3fd70c91f26eaa95915ad69834fd/docs/sagunto-miniatura ; en particular visita01-santa-maria-auditoria-integral.md, visita01-mediodia-seccion-gomis.md, visita01-mediodia-continuidad-longitudinal.md, visita01-poniente-cubiertas-y-contrafuerte.md, visita01-santa-maria-linternas-pies.md, visita01-santa-maria-alabastro.md y visita01-santa-maria-levantamiento-ega2026.md. La fuente de datos exacta del modelo v95 se conserva en native-ensemble.json.

## Cómo interpretar las incertidumbres
La corrección exterior es un modelo visual georreferenciado y cuantificado, no un levantamiento arquitectónico completo. No se puede afirmar exactitud absoluta de molduras, ornamentación, espesores, parapetos, deformaciones o cotas de bóvedas sin la sección métrica registrada. El levantamiento UPV de 2026 documenta 268 estaciones; falta acceso autorizado a la sección/transversal que permitiría armonizar exterior e interior. No se inventan alturas internas ni recorridos. 

## Archivo y huellas SHA256
```json
{
  "exports/santa-maria-exterior-candidato-v14.glb": {
    "bytes": 22891784,
    "sha256": "999c0ff8046db87b572f5def4134bba2a938f8426843f385ca0c780b00e71d62"
  },
  "exports/santa-maria-interior-candidato-v14.glb": {
    "bytes": 42187560,
    "sha256": "e35b096b7a73f6daace707346e3041f2829278e228c48b26b0cee4e694c73c94"
  },
  "exports/santa-maria-exterior-lod2-ensayo-v14.glb": {
    "bytes": 10606164,
    "sha256": "7a6fa64e9e21d43e16ef3fdb679d4a116ac3c0b5ba494500c65eacaae5602d57"
  },
  "externally-delivered-master": {
    "filename": "Saguntum-SantaMaria-Blender.blend",
    "bytes": 52216397,
    "sha256": "5e4e2afd833333cbd66386556fb6a128324386d988e7bf1fa9a1864cf8442c13"
  }
}
```
