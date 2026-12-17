# Dos de Mayo · Por qué se ven dos bandas en el camino

Mirando hacia la Ciudadela desde el oeste, el firme de gravilla y la banda genérica del mapa no coinciden en todo el recorrido. Desde arriba se confunden con el terreno; a ras de suelo, la segunda banda puede parecer otro camino que corta la gravilla. La pregunta no es dónde abrir un paso, sino **qué representación del camino debe verse en el modelo actual**.

![Cuatro vuelos con el mismo recorte y la comparación de los dos trazados dibujados](visita16-dos-mayo-recorrido-dos-bandas.webp)

## Cómo separar las referencias

- [Toniagustí, vista hacia la torre del telégrafo](https://s2.wklcdn.com/image_203/6119967/199636727/122628917.jpg): se distingue el camino de tierra, el paramento largo a la izquierda y el montículo a la derecha. La [ficha de su ruta](https://es.wikiloc.com/rutas-senderismo/sagunto-visita-interior-y-exterior-del-castillo-de-sagunto-199636701) indica recorrido en diciembre de 2020 y publicación el 29 de enero de 2025; no hay EXIF que feche esa toma individual. La [vista elevada en sentido opuesto](https://s1.wklcdn.com/image_203/6119967/199636727/122628916.jpg) muestra el foso seco, el bastión y el interior de la plaza, no una sección métrica del camino.
- [SANTINEBOT, ruta publicada en septiembre de 2026](https://es.wikiloc.com/rutas-senderismo/sagunto-historico-casco-viejo-senda-ibera-castillo-y-teatro-romano-285934052): la [foto desde poniente](https://s0.wklcdn.com/image_78/2344234/285934068/165344544.700x525.jpg) vuelve a situar la torre y el montículo y muestra el [encuentro en Y y la gravilla](visita16-dos-mayo-gravilla-ramal.md). Su encuadre no coincide con el de la foto antigua. Se enlazan las fotos sin incorporarlas al repositorio.
- Los vuelos PNOA de 2018, 2021 y 2024 muestran la estructura y marcas de paso anteriores, pero no permiten distinguir de forma concluyente la grava con el mismo acabado y contorno de la [ortofoto ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion). No se usa un cambio de tono para fechar las obras. [Recortes del servicio histórico PNOA](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y del [servicio ICV](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities): E732955–733156 / N4395320–4395460, ETRS89 / UTM 30N. Créditos a IGN–CNIG e ICV / Generalitat Valenciana, CC BY 4.0. El recorte no es una textura nueva del modelo.

## Qué muestra la prueba

La capa de red del Simulador lleva una banda genérica para el [camino OSM 180732348](https://www.openstreetmap.org/way/180732348). Cuatro tramos consecutivos de su pieza 180732348:2 suman **89,52 m de eje cartográfico**: en los puntos muestreados cada 12,5 cm, el eje queda hasta a 1,26 m del eje de la gravilla modelada. Más al oeste y al este varios tramos se alejan más. Eso demuestra cercanía en planta, no que la banda oscura visible proceda de esa capa.

![Vista a pie desde poniente, con la capa de calles activa y oculta](visita16-dos-mayo-recorrido-diagnostico.webp)

En esta primera prueba la banda oscura pareció persistir al ocultar las calles. [La comprobación posterior por puntos de pantalla](visita16-dos-mayo-gravilla-banda-duplicada.md) encontró el motivo: el visor volvía a mostrar el grupo en cada fotograma. Al aislar el objeto que realmente interceptaba los rayos, desapareció la cinta. La vista de arriba se conserva como registro del primer ensayo, no como prueba de que el origen fuera otro material.
