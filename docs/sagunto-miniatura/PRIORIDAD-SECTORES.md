# Núcleo de Sagunto: primera tanda de 12 sectores

Orden de trabajo: **20, 21, 22, 23, 27, 28, 29, 14, 15, 16, 17 y 11**. La numeración se conserva de oeste a este y de norte a sur. Con la cuadrícula original, número = `1 + (columna − 4) + 6 × (fila + 5)`. El mapa incluye ambas riberas; Puerto y litoral quedan fuera. Este fichero acompaña futuras revisiones locales de Atlas y Simulador; no implica cambios en main ni en el Site.

| N.º mapa | ID de cuadrícula | Entradas de partes Atlas | Entradas de red | Estado |
|---:|:---:|---:|---:|---|
| 20 | `5_-2` | 822 | 176 | En revisión: [Santa Anna, Plaça del Pi y bordes](#sector-20--santa-anna-y-ladera) |
| 21 | `6_-2` | 3319 | 337 | Inventariado; Plaça Major n.º 9 trabajado de forma puntual; revisar el borde de Plaça del Pi desde el 20 |
| 22 | `7_-2` | 3329 | 296 | En revisión: [Camí Reial, 88–118](cami-reial-39588.md) |
| 23 | `8_-2` | 407 | 159 | Inventariado |
| 27 | `6_-1` | 83 | 154 | Inventariado |
| 28 | `7_-1` | 1011 | 267 | Inventariado; actuación puntual en Sendra |
| 29 | `8_-1` | 178 | 207 | Inventariado; actuaciones puntuales en la estación, andenes y pasarela |
| 14 | `5_-3` | 223 | 213 | Inventariado |
| 15 | `6_-3` | 980 | 125 | Inventariado; actuación puntual en el Trinquet |
| 16 | `7_-3` | 86 | 198 | Inventariado |
| 17 | `8_-3` | 37 | 144 | Inventariado |
| 11 | `8_-4` | 47 | 56 | Inventariado; actuación puntual en la Alquería de l’Aigua Fresca |

Base: [partes](inventario-partes.tsv) y [red](inventario-red.tsv) de la rama. Son entradas de inventario, no edificios físicos únicos, ni número de calles o puentes. **Avance de cierre: 0/12.** Los cambios puntuales no cierran una cuadrícula. Para cerrarla en esta iteración: identificar y recorrer todos los subtramos de la cuadrícula, también sin nombre, cotejar la base contra ICV/Catastro y foto real, aplicar solo cambios fundamentados, comprobar Atlas y Simulador a pie y desde arriba, y dejar visibles las lagunas que no se puedan verificar. Distinguir cubierta, frente, patio, medianera, rasante e infraestructura; no extrapolar atributos por contigüidad.

## Sector 20 · Santa Anna y ladera

**Sector de 500 m**: E 732500–733000, N 4395500–4396000 (ETRS89 / UTM 30N). [Ficha previa del convento](santa-anna-placa-del-pi.md). Consulta oficial [Callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana): WFS `https://terramapas.icv.gva.es/0901_Viarias`, `Callejero.Calles` y `Callejero.Portales`, BBOX `732500,4395500,733000,4396000,EPSG:25830`, salida GPKG. Intersección exacta: 80 ejes con longitud positiva dentro del sector, 20 rótulos distintos, 360 registros de portal. No se presupone que los 96 registros adicionales de la red Atlas sean omisiones o duplicados del callejero: su segmentación es diferente e incluye 33 trazos de tipo sendero, 21 peatonales tipo footway y 8 escaleras.

**Ortofoto del sector entero revisada**: [ICV 2025, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `https://terramapas.icv.gva.es/0202_2025PVAL0015`, capa `2025PVAL0015_RGB`, mismo recorte sin el CRS final, 1800 × 1800. Se distinguen huerta y trazas del cauce al NO, corredor diagonal y glorieta, manzanas de Gilet/Crist Rei con terrazas y cubiertas inclinadas intercaladas, jardín y patios del convento en el borde este, y una ladera sur con senderos y una plataforma rectangular que no aparece como calle. No dibujar volúmenes o cotas por su sombra, ni considerar vacías las celdas que no tienen ejes ICV.

### Cuadrícula de campo de 100 m

Columnas A–E de oeste a este y filas 1–5 de norte a sur. Cada par es `ejes ICV con longitud positiva / portales`. Los ejes que atraviesan varias celdas se repiten en esta tabla.

| Norte a sur | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|
| 1 | 0 / 0 | 0 / 0 | 3 / 0 | 9 / 5 | 7 / 40 |
| 2 | 0 / 0 | 5 / 0 | 8 / 17 | 9 / 17 | 7 / 33 |
| 3 | 0 / 0 | 14 / 41 | 12 / 41 | 13 / 73 | 16 / 43 |
| 4 | 0 / 0 | 0 / 0 | 0 / 0 | 4 / 14 | 6 / 35 |
| 5 | 0 / 0 | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 0 |

- **B3–D3:** recorrer las fachadas de Gilet y Crist Rei por ambas aceras; enlazar D2 por Emili Llopis, Hort del Marqués y Petrés. Separar las terrazas de azotea de los tejados de teja que comparten manzana. La ortofoto no distingue los huecos de fachada.
- **E2–E4:** Creu de Santa Anna y Dos de Maig (E2), entrada y ala del convento, Plaça del Pi y Hort d'Ais (E3), salida hacia Aqüeducte y Pare Maresme (E4). Ver el entorno completo, no sustituir la plaza por una pieza aislada.
- **A/B y filas 4–5:** contrastar caminos, pendientes y bancales (sin atribuir función a la plataforma por la imagen sola). Verificar el único portal ICV de B5 antes de inferir que existe un camino omitido.

### Contraste a pie y continuidad 20 → 21

Fotos originales de Joanbanjo, 9 abril 2018, CC BY-SA 4.0, inspeccionadas como referencia, sin copiar al repositorio:
- [Creu de Santa Anna](https://commons.wikimedia.org/wiki/File:Carrer_de_la_Creu_de_santa_Anna%2C_Sagunt.jpg): la foto contiene las dos alineaciones, distintos zócalos y vuelos, balcones puntuales, aceras estrechas y la escalera al fondo. Mantener el cambio de rasante y distinguir cuerpos en lugar de aplicar una fachada continua de catálogo. No acredita pavimento o instalaciones en 2026.
- [Casa de Santa Anna](https://commons.wikimedia.org/wiki/File:Casa_al_carrer_de_santa_Anna%2C_Sagunt.jpg) y [cruce del Bon Succés](https://commons.wikimedia.org/wiki/File:Carrers_i_ermita_del_Bon_Succ%C3%A9s_de_Sagunt.jpg): la barandilla, la composición de huecos y el remate de la cubierta permiten reconocer la misma casa blanca en ambas fotos. La segunda añade la forma estrecha del encuentro y el volumen ocre de la ermita. Usarlas como pareja para replantear el cruce al pasar al sector contiguo, sin copiar vehículos ni afirmar un portal que no se ha identificado.
- [Torre de Santa Anna, señal](https://commons.wikimedia.org/wiki/File:Panell_informatiu_de_la_torre_de_santa_Anna%2C_Sagunt.jpg): confirma la denominación y la vista de relación con el casco; no proporciona un alzado completo.

En los portales 3–8 de Plaça del Pi que se anotaron en un recorte anterior de ambos sectores, solo el **3** cae dentro de esta cuadrícula: E 732987,67, N 4395784,09, dentro de `cat-3160227YJ3935G_part2-0`. La pieza OSM `1425386115` queda al este del límite (E 733017,93–733032,90), en el **21**. En geometría proyectada tiene unos 94,8 m², con 78,2 m² de intersección con `cat-3159901YJ3935G_part1-0` y otros 7,0 m² con la parte 2. Revisar duplicación visual y alturas en ambos motores antes de suprimirla; las intersecciones parciales no autorizan un borrado.

**Pendiente de cierre:** fotos recientes de fachadas corrientes y rasantes, cruces sin registro ICV, geometría respaldada por el contraste, y validación visual Atlas/Simulador. La prioridad por cuadrícula no corta las edificaciones ni las calles en el límite: los elementos que continúan se comprueban en el sector vecino.
