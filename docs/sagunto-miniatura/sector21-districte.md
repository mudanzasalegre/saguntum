# Sector 21 · Plaça del Districte y Hort d’Ais

![Contraste antes y después](sector21-districte-comparacion.webp)

## Calles y plaza: no faltan 47 metros de vía

Las tres discrepancias del [cribado del callejero](sector21-ejes-vs-red.tsv)
suman 46,96 m fuera de la banda de 4 m. Al unir sus extremos con otros dos
registros del mismo vial (11952299 y 11984929), los **cinco ejes forman un
anillo cerrado** de 95,71 m y 369,84 m² en EPSG:25830. La red servida, que
representa líneas de recorrido, cruza ese espacio por el centro y enlaza
Emili Llopis, Conqueridor, Campoamor, Terol y Sant Francesc. No se debe
insertar el anillo como una carretera perimetral.

La [ortofoto ICV 2025 RGBI de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733015,4395840,733115,4395940&WIDTH=666&HEIGHT=666&FORMAT=image/jpeg)
muestra calzada abierta entre los encuentros y el borde de la parroquia.
El [bando municipal de Fallas de 2026](https://aytosagunto.es/es/actualidad/2026-02-25-el-ayuntamiento-de-sagunto-publica-el-bando-municipal-para-las-fallas-2026/)
contrasta los nombres y su continuidad, no la delimitación del firme ni
los permisos habituales de circulación.

## Alcance del ajuste

El Atlas representaba una franja estrecha de adoquín rodeada de terreno ocre;
el Simulador ya mostraba una calzada continua en las tres aproximaciones.
Se corrige sólo el Atlas, con 198,42 m² de firme procedural en el interior
observado de la intersección. El contorno no copia el anillo ICV ni altera
la navegación: 190,92 m² intersectan ese anillo y el resto sigue dentro del
firme visible. Distancia mínima a las huellas territoriales de edificio
del sector, 3,25 m; intersección con ellas, 0 m². El suplemento visual
de 0,22 m permite aparecer sobre el pavimento genérico y su borde
interpretativo; no es una altura medida de la plaza. No se modelan marcas,
coches ni bordillos externos, y no se cambia la cota del terreno.

Se compararon las aproximaciones desde Emili Llopis, Sant Francesc y
Conqueridor, la entrada norte de Hort d’Ais y la toma aérea. WebGL2 en
Simulador y sin errores de página en ambos. 27 pruebas automatizadas de
las correcciones 20 y 21, dos de ellas específicas del contorno del Districte.

## Límites pendientes

- Hort d’Ais: el [BOE de 1994, p. 77](https://www.boe.es/boe/dias/1994/09/27/pdfs/B15868-15975.pdf#page=77)
  y el [BOE de 2012](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2012-13275)
  apoyan la existencia histórica de un paso peatonal entre cuerpos. No
  prueban qué accesos están abiertos hoy. Conservar su traza sin reconstruir
  rampa, dintel o pilares a partir del anuncio cuya foto se indica editada.
- La parroquia de la Mare de Déu del Bon Succés del Districte se localiza
  en 3161602YJ3936A. No es la ermita de Santa Anna y Bon Succés.
  [Fotos de la parroquia](https://commons.wikimedia.org/wiki/Category:Esgl%C3%A9sia_de_la_Mare_de_D%C3%A9u_del_Bon_Succ%C3%A9s_de_Sagunt).
- Doctor Palos 24: 3162604YJ3936A es el inmueble existente, no el del nuevo
  proyecto junto a Lepicentre. [DOGV, junio de 2026](https://dogv.gva.es/datos/2026/06/05/pdf/dogv_2026_10378_es.pdf#page=190).
- Quedan sin cerrar los acabados exteriores y fachadas. El sector 21
  sigue abierto y el 20 en pausa; no se modifica main ni Sites.
