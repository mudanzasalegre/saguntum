# Teatro actual · las dos bancadas altas no son simétricas

Las cuatro filas que coronan la cávea formaban dos bancadas de la misma longitud en la maqueta. Los extremos de las bancadas aparecen más lejos de la abertura central en dos ortofotos y son diferentes entre sí. Esta corrección alarga los dos extremos exteriores, no rediseña el graderío.

![Comparación geométrica del remate, con los extremos marcados](visita15-remate-dos-bancadas.webp)

## Contraste y lectura

- [ICV, ortofoto rápida Valencia 2025 RGB, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-rapida-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), capa `2025PVAL0015_RGB_ORa`, y [IGN, WMS Histórico PNOA](https://www.ign.es/wms/pnoa-historico?service=WMS&amp;request=GetCapabilities), capa `PNOA2024`. En la segunda hay menos sombra sobre el hueco; en la primera se separan mejor las huellas en los extremos. Se leen cuatro líneas de peldaños por encima de la banda de apoyo, no el límite de sombra ni la extensión del graderío inmediatamente inferior.
- Para repetir la comparación: petición WMS `EPSG:25830`, `BBOX=733393,4395380,733529,4395508`, `1020×960`; centro ya existente del modelo `(733460,71; 4395436,09)` y giro `27,06°` en la cuadrícula UTM tras compensar `1,74°` de convergencia. Se leyó una banda polar entre radios locales de 31–42,8 m. Los extremos exteriores quedan aproximadamente en **41–43°** y **124–126°**, en las coordenadas angulares de `theatre.js`. Se usan 42° y 124°; no se presupone que todo sea topografía métrica.
- La [foto elevada de Duccio Malagamba en La Casa de la Arquitectura, «6F Aérea»](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/3a/3a26/3a26830f-f701-4c15-9cc6-c75f14d29933/32594fa4-e00c-4627-ada6-83ccc1108d2e.jpg) confirma la relación entre filas claras, muro curvo y barandilla; la [ficha de la rehabilitación](https://lacasadelaarquitectura.es/recurso/restauracion-y-rehabilitacion-del-teatro-romano/3a26830f-f701-4c15-9cc6-c75f14d29933#docs) acredita el origen. El plano +16,40 sirvió para orientar la lectura; sus líneas no se trasladaron como prueba de lo ejecutado.

## Cambio y control

| Tramo en el sistema del modelo | Antes | Ahora | Longitud añadida en el borde (R = 38,65 m) |
| --- | --- | --- | --- |
| Primer tramo | 64,8°–87,48° | 42°–87,48° | ≈15,4 m |
| Segundo tramo | 92,52°–115,2° | 92,52°–124° | ≈5,9 m |

Se conserva la abertura axial existente. Tampoco cambian radios, cotas, filas, línea del muro inferior, posición de las cámaras ni accesos. La coronación de la cara ahora acompaña el alcance de cada bancada y se mantiene el espaciamiento de los segmentos de malla para que la extensión no haga un polígono visiblemente más tosco. El plano de recurso mantiene el resto de sus geometrías y actualiza sólo esos dos polígonos.

`node research/validate-theatre-upper-seating.mjs` comprueba en ambas proyecciones las cuatro filas anteriores, las extendidas, las caras exteriores, la abertura y los límites sin peldaños: **180 rayos por visor**. Con `--baseline /ruta/al/checkout` se verificó contra `09020118131d97fde39e783f4a786ababb102084` que son iguales la geometría fuera del pórtico, la malla anterior a 1990, los 16 encuadres, los huecos documentados y 91 muestras del terreno por visor.

La imagen es un render geométrico local con la misma cámara en ambas variantes; no es una foto real del monumento ni una captura de Safari. No se incluyen las ortofotos ni las fotos de autor.

La opción de plano con ortofoto del Atlas móvil ya muestra la longitud real y no se modifica. Su malla Canvas simplificada (`theatre.mesh`) es un recurso distinto: una reconstrucción de prueba dentro de 850 triángulos no conservó la superficie de este remate con suficiente fidelidad para sustituir la versión existente. Tampoco se verificó Safari en un dispositivo físico.
