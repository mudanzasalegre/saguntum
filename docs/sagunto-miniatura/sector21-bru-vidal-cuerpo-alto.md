# Sector 21 · Cuerpo alto de Cronista Bru i Vidal

Se recupera en el Atlas la parte 2 de `3661313YJ3936B`, un cuerpo superior de unos 9,29 m² junto a la parte 3 [ya restaurada](sector21-bru-vidal-teruel.md). No se rellena toda la cubierta ni se añade un edificio a la parcela vecina. En el Simulador la parte 2 ya figura una vez en `6_-2`, al oeste de E733500; el cuerpo principal sigue entero a través del límite con el 22. No se modifican la cota de entrada, la huella, la calle ni la navegación.

## Por qué es una pieza distinta

- En el [recorte de ICV 2025, 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733473,4395963,733512,4395991&WIDTH=260&HEIGHT=187&FORMAT=image/jpeg) y el [correspondiente de PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=&SRS=EPSG:25830&BBOX=733473,4395963,733512,4395991&WIDTH=260&HEIGHT=187&FORMAT=image/jpeg), aparece la pieza elevada rojiza dentro del entrante del terrado principal. Su proyección varía con la toma; no se mueve la huella para calcar el borde de la imagen. Se conserva el material del modelo hasta poder contrastar cubierta y acabado actuales con más detalle.
- En la [nube histórica](sector21-cubiertas-retornos-2015.md), la parte 2 aporta cuatro retornos interiores a 59,91–60,14 m (12,56–12,81 m sobre el terreno de 2015). En la parte 3, 33 retornos con retiro interior de 0,75 m quedan entre 57,56 y 58,05 m. Apoya dos niveles desde 2015, no una cota certificada hoy. El Atlas conserva la entrada de cuatro plantas (12 m estimados), y el Simulador 12,2 m estimados.
- Las partes 2 y 3 comparten 8,62 m de borde en la proyección UTM de Atlas, sin superficie solapada. La intersección de la 2 con la máscara de la otra finca `3661312YJ3936B` parte 8 es de 0,0052 m² (≈0,056 %). Solo se acepta ese contacto, con su identificador y ambas huellas exactas. No se habilitan parte 1, parte 4 ni otros volúmenes pendientes.

## Segundo lote para evitar el bloqueo: Santo Tomás, C4

Se contrastó un solo recorte para ambos casos, [ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733267,4395598,733304,4395692&WIDTH=247&HEIGHT=627&FORMAT=image/jpeg) y [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=&SRS=EPSG:25830&BBOX=733267,4395598,733304,4395692&WIDTH=247&HEIGHT=627&FORMAT=image/jpeg), con los anillos reales y los puntos de 2015 colocados sobre la misma planta.

- **3458302 parte 2:** 15 retornos de edificio (11 con retiro de 0,75 m); los 11 tienen mediana ortométrica 63,97 m. Hay superficies claras pequeñas y sombras en las dos ortofotos, no un borde completo que permita cerrar inequívocamente los 18,75 m². Con `3458303` parte 1 solo toca un vértice, sin solape. No cerrar tampoco ese caso de suelo/vegetación.
- **3458208 parte 1:** al sur, dentro de la parte pendiente, las franjas cada 2 m en N4395622–4395628 conservan una banda de 67,76–68,55 m, similar a la parte 2 recuperada. A partir de N4395628 hay cotas de 64,56–70,42 m; los altos se acercan a la parte 3 recuperada. Las ortofotos distinguen varias superficies y una franja clara, no una losa uniforme. Falta delimitar la junta, el tipo de transición y el papel de la zona baja. No se aplica una sola cota ni se modifica la parcela.

## Validación

[Vista aérea antes/después, calle y comparación con el Simulador](sector21-bru-vidal-cuerpo-alto.webp). Las 141 pruebas de sectores 20 y 21 incluyen contacto exacto, rechazo de anillos modificados, partes vecinas no habilitadas y ausencia de pieza duplicada en `7_-2`. La revisión visual es local en WebGL2; no es una prueba de móvil físico ni de Unreal. En el conjunto de 64 casos quedan **36 recuperados, uno ya representado y 27 pendientes**. No cierra el sector.
