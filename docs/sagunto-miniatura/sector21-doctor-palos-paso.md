# Sector 21 · Paso de Doctor Palos en el cruce de Benifairó

Se ajusta visualmente el tramo del paso transversal a Doctor Palos en **Atlas y Simulador**. Es una corrección local: no se añade una calle, no se mueve el eje de circulación, no se redefine toda la avenida y no se cambia el trazado de peatones ni de vehículos.

## Fuentes y registros

- [ICV 2025, ortofoto RGB de 15 cm de origen](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733200,4395952,733270,4395996&WIDTH=700&HEIGHT=440&FORMAT=image/jpeg) y [PNOA 2024 en el mismo recorte](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=default&SRS=EPSG:25830&BBOX=733200,4395952,733270,4395996&WIDTH=700&HEIGHT=440&FORMAT=image/png). No se usan ortofotos como texturas de la corrección.
- El paso cruza unos **9,1 m** de norte a sur; las barras visibles ocupan unos 4,6–4,9 m de ancho. Nueve se distinguen con claridad. La banda central, más tenue, se detectó en el perfil de contraste de la ortofoto ICV en las filas 208–211 de la solicitud, entre los bordes de las otras bandas; se representa con intensidad menor y extremos aproximados. No se recrean rampas, pintura sobre el bordillo o mobiliario a partir de sombras.
- A E733229,65, esa envolvente llega por el norte unos 8,47 m más allá del centro de la calzada OSM. El Atlas usaba un ancho simétrico de 4,5 m y material genérico en el cruce; en Simulador el eje nominal tiene 5,5 m y la marca aproximada pertenecía al objeto `13656764176`. Ampliar simétricamente todo el eje o clonar la calle sería incorrecto.
- La superficie visual nueva ocupa **373,42 m²** dentro de la calzada, con una transición local en los extremos. Se ajusta al terreno y a la altura de pavimento existente de cada motor. Las marcas se triangulan con la misma rasante y quedan 14 mm por encima para evitar parpadeos, no para elevar el paso. La geometría no acredita nivelación real, material de bordillos, rebajes ni continuidad del tramo fuera del recorte.
- En el Simulador solo se suprime la representación antigua de `13656764176` cuando están la tesela `3_-1`, las dos conexiones asfaltadas `78286154:5/:6` y la marca esperada. El objeto `13656764177` del paso perpendicular del brazo sur de Benifairó se mantiene íntegro. No se cambian datos de la red ni se bloquea el paso a vehículos. El Atlas todavía no representa ese otro paso con su detalle local.

## Verificación

En el Atlas y el Simulador se comprobaron las diez sondas de pintura, su apoyo continuo en la calzada, ambos accesos y seis controles exteriores, incluido el paso perpendicular de Benifairó y el pavimento de Hospital. Se reprodujo el mismo paseo y se añadió una comprobación aérea. No se detectaron errores de página; **126 pruebas de sector aprobadas**. El Simulador cargó `6_-2` y la red `3_-1` con WebGL2; no se ha probado en iPhone ni en WebGPU. El sector 21 sigue abierto; sin cambios en `main` ni en el Site.

![Mismo paseo y comparación del paso en Atlas y Simulador](sector21-doctor-palos-paso-comparacion.webp)

**Paso posterior:** [corrección independiente del brazo sur de Benifairó](sector21-benifairo-paso-sur.md).
