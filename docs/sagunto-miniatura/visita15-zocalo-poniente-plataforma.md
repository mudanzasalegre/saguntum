# Teatro Romano · plataforma baja del zócalo de poniente

El muro occidental no acaba al pie de la torre. Una plataforma prolonga su basamento hacia la plaza. Este cambio la distingue del cuerpo alto del escenario, del balcón trasero y de la escalera exterior del zócalo. Sólo corresponde al **Teatro actual**.

![Antes y después de la plataforma, con el mismo terreno y cámara](../../dist/assets/visitas/theatre/fotos/zocalo-poniente-plataforma-visores.webp)

## Cómo se separaron los volúmenes

- El **alzado oeste y la planta +16,40** de [Grassi y Portaceli, La Casa de la Arquitectura](https://lacasadelaarquitectura.es/recurso/restauracion-y-rehabilitacion-del-teatro-romano/3a26830f-f701-4c15-9cc6-c75f14d29933) distinguen la coronación baja a +1,20 del cuerpo escénico alto y de la rasante inclinada. La escalera y el hueco bajo dibujado están más al sur en el alzado; su estado, cotas y profundidad no se reproducen.
- La [ortofoto verdadera ICV 2025, 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0) sitúa la huella en planta. Se reprodujo el mismo encuadre con [IGN/PNOA 2024](https://www.ign.es/wms/pnoa-historico): el frente de ese apoyo vuelve a verse donde acaba la franja clara, no donde termina el macizo alto. En 2025 parte del frente está en sombra; 2024 tiene una iluminación distinta. Son fuentes de planta, no de altura ni de estado en 2026.
- Para reproducir la comprobación, ventana UTM ETRS89 huso 30 E733393–733529 / N4395380–4395508, centro del modelo E733460,71 / N4395436,09 y giro local 27,06° desde el este hacia cotas de norte decreciente para x positivo. Tras poner ambos vuelos a 8 px/m con el centro en el píxel (409,334), el borde norte se lee en torno a z local −29/−30 m y la anchura del paño bajo en torno a 8 m. La cota exacta, el despiece y la intersección del pie con cada roca no se miden.
- El modelo añade una superficie de **7,90 × 4,85 m**, entre z = −24,25 y −29,10. Empalma en la cota ya usada por la maqueta (+1,05), a 15 cm de la de proyecto. El pie de la fábrica se prolonga bajo la superficie existente: no sustituye el relieve, no mete relleno y no asigna una cota real a la cimentación. Se conserva la torre, el paño alto, la escalera, los vanos y los itinerarios existentes. El pie del añadido actúa como un muro sólido, fuera de las calles y los pasos registrados. No indica que se pueda subir a esta plataforma.

La lámina muestra las mallas reales de la visita, con un muestreo del mismo terreno del Atlas. No contiene píxeles de los alzados, ortofotos o fotos de terceros.

## Comprobaciones y alcance

- `node research/validate-theatre-west-rear-platform.mjs --baseline <checkout previo>`: en las proyecciones Atlas y Simulador se comprobaron 150 puntos de superficie, 36 exteriores sin invasión, 117 puntos de contacto del frente y 36 del empalme con el zócalo. El muestreo de colisión devuelve el muro y deja libres 3.195 puntos en el eje y en los bordes de las calles y sendas registradas, por visor. Terreno, otras mallas del Teatro actual, focos, 16 paradas y geometría anterior a 1990 sin cambios.
- WebKit 26.5 en nube, **Atlas progresivo y Simulador 3D**: aparecen las dos mallas del añadido en el mismo encuadre fijo. Basílicas se recupera tras Actual → Antes de la reforma → Actual. Parada siguiente (Foso) y anterior (Basílicas) funcionan, sin errores ni pérdida de contexto. Atlas clásico y Safari en un teléfono físico no se comprobaron en esta ronda.
- El plano ligero incorpora el contorno nuevo, no una arista ficticia del cuerpo alto. La malla móvil simplificada no se ha sustituido. La lámina y el pie cargan en Atlas ligero y Simulador en plano (WebKit 26.5, iPhone 13 mini emulado, 375 px de contenido, sin abrir contexto WebGL). En Simulador la lámina actual no aparece en «Antes de la reforma» y se recupera Basílicas al volver a «Actual».
- Mejora parcial del bloque **ladera y contactos exteriores actuales**. En el inventario sigue parcial: no mide el enlace con la rasante real en los dos extremos ni la obra ejecutada de 2026. **Actual 77,5/100, previo 72,5/100**, sin modificar esos pesos; el físico en Safari no está verificado por este trabajo.
