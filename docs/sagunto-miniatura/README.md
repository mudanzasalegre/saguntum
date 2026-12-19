# Sagunto en miniatura — inventario y primera entrega de reconstrucción

**Objetivo:** una maqueta digital continua del núcleo de Sagunto actual. Vista aérea reconocible por su relieve, río, cubiertas y manzanas; a pie, calles enteras con esquinas y transiciones creíbles, no sólo un monumento rodeado de relleno. Puerto, litoral y sus visitas quedan intactos.

**Qué está hecho en esta entrega:** delimitación en seis sectores de trabajo, auditoría reproducible de los datos existentes y lista de capturas y comprobaciones. No se han añadido mallas, fotos de fachada ni visitas al sitio publicado. «Sector» designa un ámbito de producción, no un barrio administrativo.

## Base cotejada y huecos medidos

Las visitas 20 y 21 cuentan con una [revisión de Sant Cristòfol y la Alquería del Agua Fresca](../sagunto-norte/README.md) con alzados, cartografía, imágenes de la maqueta y pruebas de las siluetas.

Se midió la rama de continuidad, commit `cd3191a1f51a02a76d70f12970c2a6188551c002`. En el Site v70 coinciden byte a byte el paquete aéreo `sagunto.bin` y los módulos `territory-building-aerial.js` y `sagunto-roof-photography.js`. El commit interno de Sites v70 (`4c31028f…`) no se resuelve desde el repositorio público, así que las tres coincidencias no prueban equivalencia de todo `dist/`.

| Zona de trabajo | Partes en el detalle | Partes en las capas aéreas | Perfiles de cubierta aceptados en building-fabric |
| --- | ---: | ---: | ---: |
| Ladera oeste y Sant Cristòfol | 260 | 149 | 1 |
| Palancia norte, Trinquet y Aigua Fresca | 1.436 | 766 | 3 |
| Calvari, ladera del Castell y oeste del casco | 1.141 | 652 | 1 |
| Plaça Major, casco central y Glorieta | 3.319 | 1.867 | 8 |
| Ensanche, Circo, Pòrtic y ribera sur oriental | 3.769 | 2.143 | 16 |
| Salvador, estación y accesos sur y este | 1.506 | 961 | 22 |
| **Total de la cuadrícula (36 teselas de 500 m)** | **11.431** | **6.538** | **51** |

Los totales cuentan **partes**, no edificios ni fachadas. Las capas aéreas seleccionan piezas según la distancia; no se exige que igualen el inventario a pie. El total aéreo de esta tabla suma las partes de todas las capas **dentro de este recorte**; no es el contador de 6.301 del paquete `sagunto.bin` completo. Hay 6.735 alturas con procedencia LiDAR, 4.659 estimadas por plantas y 37 de otras procedencias. Hay color de cubierta en 10.606 partes: **color no es forma medida**. De doce celdas de red de 1 km que tocan el recorte, nueve tienen un paquete de márgenes y aceras. Es presencia de datos, no continuidad peatonal comprobada. El informe localiza doce trazas de puente cruzando el eje del Palancia (incluidas ramas paralelas de carretera y dos vías férreas); no son doce puentes independientes ni demuestra que haya tableros, pilas o estribos modelados. Revisar también pasos sin etiqueta de puente o fuera de ese eje.

## Cómo construir la siguiente versión visible

1. **Maqueta aérea completa.** Mantener el parcelario de todo el recorte con las alturas y los patios; comparar nueva superficie LiDAR y ortofoto con la existente. Separar tejados de terrazas, volúmenes pequeños y patios; revisar cubierta por cubierta en los hitos y por manzana en el caserío. Los planos de faldón sin evidencia deben quedar como inferidos. Comparar desde cámaras fijas a altura de tejado, media altura y vista general. Usar material estable para ladrillo, revoco, teja y azotea; no proyectar trama aérea sobre paredes.
2. **Recorridos conectados, no adornos aislados.** Dos pruebas de principio a fin: Plaça Major → Autonomía → Glorieta → corredor Circo/Pòrtic; y ribera sur → un cruce verificado → ribera norte → Trinquet → enlace hacia Aigua Fresca. Conectar estación y ladera de Sant Cristòfol como recorridos propios. Para cada tramo, inventariar ambos lados, medianeras, esquinas y bajos visibles, pavimento, bordillos, escalones, mobiliario y arbolado. Registrar si una manzana es transitable y si sus frentes están documentados: son cosas distintas.
3. **Puentes y discontinuidades antes de añadir detalle ornamental.** Agrupar las trazas paralelas por estructura y comparar con ortofoto y fotos desde ambas riberas. Distinguir acceso, tablero, pilas o arco, pretiles y su encuentro con el terreno. Reproducir la cota de paso: no pegar el tablero al relieve ni habilitar el ferrocarril para caminar. El Pont del Cronista Emilio Llueca es un cruce identificable en la capa actual; verificar su geometría y los demás in situ o con fuentes. No prometer accesibilidad en rutas aún no contrastadas.
4. **Equipamientos que dan escala.** Cruzar el directorio educativo con Catastro por dirección y huella: por ejemplo, CEIP Cronista Chabret y CEIP Villar Palasí como candidatos de inventario, no interiores ni recintos accesibles. Para conventos, separar fábrica conservada, transformaciones y documentación histórica (la ficha PARES de la Trinitat no documenta por sí sola el estado actual). Aplicar el mismo criterio a la estación y a las ermitas, sin inventar interiores. No publicar caras, matrículas, datos de estudiantes ni imágenes de recintos privados.
5. **Tres visitas nuevas y un posible nodo de estación.** Trinquet (exterior, acceso y cancha sólo con documentación), Aigua Fresca (estado actual de torre, masía, aljibe, muralla y espacio intramuros; no confundir con el plan especial) y Sant Cristòfol (acceso, exterior, cubierta e integración con el relieve). Estación con exteriores, accesos y andenes visibles según evidencia. Mantener los slugs previos de todos los hitos y la portada. Las visitas nuevas se añaden al grupo de Sagunto sin renombrar rutas antiguas.

La primera entrega **visible** debería cubrir a la vez el corredor cívico y un cruce completo hacia el norte, con la mejora aérea aplicada en toda la cuadrícula seleccionada. El portal del Almudín sirve para calibrar las fotos, no para declarar que el corredor está reconstruido.

## Fuentes de adquisición y registro de fidelidad

- Terreno y cubierta: [PNOA ortofoto](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad), [servicios LiDAR](https://pnoa.ign.es/pnoa-lidar/visualizadores-y-servicios-web), [Catastro INSPIRE](https://www.catastro.hacienda.gob.es/webinspire/). Fijar edición, fechas, teselas, CRS, resolución y atribución por producto; no describir como descargada una cobertura sólo localizada en el catálogo.
- Imágenes de calle: ficha ilustrada por edificio, foto propia autorizada o Commons con licencia verificada **por archivo**. [Portal del Almudín, Joanbanjo, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File%3APortalada_de_l%27Almodi_de_Sagunt%2C_pla%C3%A7a_Major.jpg) es candidato para el paño del portal, no todo el edificio. Revisar actualidad, perspectiva y medidas antes de rectificar. No exportar imágenes de Street View como textura. No reaprovechar fotos de un expediente sólo por ser de acceso público.
- Fuentes locales: [catálogo municipal del Trinquet](https://aytosagunto.es/media/yovjnllo/cat%C3%A1logo-de-instalaciones-deoprtivas.pdf#page=11), [plan de Aigua Fresca, fichas y planos](https://www.sagunto.es/media/dbhfzjgf/resolucion_n_10215_de_10112025_2258025x_tramite_de_consultas_-_segra_1076863.pdf#page=98), [mapa de Sant Cristòfol](https://aytosagunto.es/media/zjjjupjm/eiao_firmado.pdf#page=61), [fotos candidatas de la ermita](https://commons.wikimedia.org/wiki/Category:Ermita_de_Sant_Crist%C3%B2fol_de_Sagunt), [Adif, estación Sagunt](https://www.adif.es/w/65200-sagunt), [centros educativos municipales](https://aytosagunto.es/es/ayuntamiento/areas-y-servicios/cultura-y-educacion/educacion/centros-educativos/), [PARES, convento de la Trinitat](https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/7549).
- En cada parte o paño: ID estable, fuente de geometría, origen de altura/cubierta, material, fuente/fecha/licencia de foto cuando exista y estado **cartográfico / inferido / documentado / texturizado / validado por motor**. No contar como fotorrealista una textura genérica, ni un paño rectificado que aún no se ha visto en el motor. Preservar el acabado anterior al faltar una imagen o fallar una descarga. Para geometría especial, enmascarar sólo las piezas sustituidas y no la manzana completa.
- Usar el [rectificador de evidencias](../../research/geospatial/README.md) existente, una sola vez por foto. Compartir IDs, coordenadas, hashes y evidencias entre Atlas, Simulador y Unreal; los materiales y niveles de detalle sí pueden diferir. El catálogo del piloto incluía el Almudín, soportales 7–8/9 y ambos frentes del Ayuntamiento; no hay autorización ni medidas que permitan dar los cinco paños por listos.

## Integración y verificación

- **Sites:** trabajar sobre la fuente de la versión desplegada en el mismo proyecto. Cotejar su árbol con la rama antes de aplicar cambios. La v70 registra 268.247.040 bytes de archivo: frente a la referencia histórica del proyecto de 256 MiB quedan 188.416 bytes. No añadir texturas pesadas al paquete de arranque. Medir límite real del candidato; versionar activos con carga por tesela y perfiles móvil/escritorio. Sólo subir a la URL pública un candidato probado; conservar identidad, portada, visitas y el fallback a plano. Comprobar Atlas y simulador desde las mismas cámaras en WebGL2 y WebGPU real cuando disponible, además de WebKit móvil e iPhone físico.
- **Unreal:** conservar el instalador 1.2.2 como comparación, comprobar primero qué revisión usa el plan, actualizar el intercambio geográfico con revisión fija e importar en un candidato, no sobre el ensamblado que ya funciona. Probar reapertura de mapas, asignaciones de materiales por slot y bordes entre caserío y visitas con el ejecutable portable. La comprobación de archivos no sustituye la comparación de cámaras en Windows.
- **Criterio visual:** sucesión continua de manzanas, diferencia entre fachadas de calle y medianeras, tejados sin teñido negro sistemático, transición sin saltos de terreno ni duplicados y dos cruces visualmente conectados a sus accesos. Guardar capturas comparables, versión y motor; registrar aparte cada defecto en vez de contar sólo fotos o polígonos.

```bash
python research/geospatial/audit_sagunto_core.py
python -m unittest discover -s research/geospatial -p test_audit_sagunto_core.py -v
```

[Informe por tesela y cruces candidatos](cobertura-baseline.json) · [Plan de sectores y visitas](../../research/geospatial/sagunto-core-zones.json) · [Continuidad urbana anterior](../CONTINUIDAD_URBANA_SAGUNTO.md)

## Primer candidato visible: tres visitas del norte

Tras levantar el inventario se añadieron `#trinquet-municipal` (19), `#ermita-sant-cristofol` (20) y `#alqueria-aigua-fresca` (21), con 10 paradas, planos y maquetas exteriores. El Puerto conserva sus nueve visitas y pasa a 22–30; costa y paisajes, 31–37. No cambian los enlaces ni la numeración interna de las visitas existentes. Estación, colegios y conventos permanecen en el plan de investigación.

El relieve editorial extiende el recorte mediante las cotas IGN y la imagen PNOA ya empaquetadas en el simulador, conservando el muestreo original en el centro y fundiendo las elevaciones en sus bordes. Se reutilizan las mismas escenas en el Atlas, el simulador y las maquetas ligeras. La zona ampliada no equivale todavía a una reconstrucción continua de todas sus calles. Modelo inicial: huella y cubierta interpretada del Trinquet, huella y envolvente de la ermita, torre, masía orientativa y trazado municipal de la muralla. El aljibe cuenta con una parada documental, no con interior modelado. No se afirma que estos recintos estén abiertos al público.

Pruebas: `node research/test-atlas-order.mjs`, `node research/mobile-atlas/validate-north-visits.mjs`, las cuatro comprobaciones geoespaciales y la regresión del Ayuntamiento. Validación directa en modo plano con una parada de cada visita. El navegador conectado no daba WebGL 2; una validación de GPU física y del ejecutable de Unreal no forma parte de este candidato. Los hashes verificaron que el árbol completo `dist/` original de GitHub y el proyecto Sites v70 son iguales, no sólo los tres archivos muestreados inicialmente.
