# Sector 21 · Cinco cubiertas entre Doctor Palos y Roma

En las celdas A1/B1 se sustituyen cinco tapas genéricas por unos **1.088 m² de cubierta inclinada** sobre las huellas existentes. En la acera impar, la pieza que da a Doctor Palos 17 y Roma 3/5 rodea el patio con tres cuerpos de cubierta; recupera las dos limatesas exteriores y las limahoyas del encuentro interior. En la manzana de enfrente se recuperan cuatro tramos a dos aguas, dos por crujía, sin unirlos a la fuerza a los cuerpos de las esquinas.

| Parte catastral | Huella en planta | Evidencia de altura |
|---|---:|---|
| 3161601YJ3936A, parte 4 | 543 m² | 386 retornos simples de edificio, diferencias absolutas ≤0,04 m en el 90 % del ajuste; crestas modeladas hasta 65,44 m |
| 3261201YJ3936A, parte 1 | 135 m² | 95 retornos, desnivel modelado 1,65 m |
| 3261201YJ3936A, parte 5 | 140 m² | 95 retornos, desnivel modelado 1,64 m |
| 3261201YJ3936A, parte 6 | 136 m² | 94 retornos, desnivel modelado 1,63 m |
| 3261201YJ3936A, parte 9 | 134 m² | 94 retornos, desnivel modelado 1,65 m |

Los puntos vienen del LiDAR histórico del ICV (2015, hoja 732-4396), clase 6 y retorno único, a más de 0,55 m del perímetro. Las cotas del modelo están en ETRS89/UTM 30N y no se presentan como una medición actual. Las cuatro cubiertas a dos aguas ajustan las dos vertientes con un error absoluto inferior a 0,04 m en el 90 % de los puntos usados en cada una. Son residuos frente a los datos del ajuste, no una estimación de la exactitud actual. Las de las partes 7 y 8 del bloque par quedan sin reconstruir: las cotas interiores muestran niveles locales que no explica una cubierta uniforme.

Se comprobaron la continuidad de las crestas y el patio con [la ortofoto del ICV de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733061,4395918,733139,4395980&WIDTH=780&HEIGHT=620&FORMAT=image/jpeg), [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=&SRS=EPSG:25830&BBOX=733061,4395918,733139,4395980&WIDTH=780&HEIGHT=620&FORMAT=image/jpeg) y [PNOA 2021](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2021&STYLES=&SRS=EPSG:25830&BBOX=733061,4395918,733139,4395980&WIDTH=780&HEIGHT=620&FORMAT=image/jpeg). Se mantuvo el tono existente bajo el material de teja del modelo. No se incorporaron imágenes a las texturas. Las huellas proceden de las piezas catastrales del modelo ([Catastro INSPIRE](https://www.catastro.hacienda.gob.es/webinspire/)); el callejero del ICV distingue las entradas 710610, 703772 y 706467.

En Atlas, la antigua tapa del agregado OSM 845525957 ocultaba los faldones en el bloque par. Solo se recorta donde ya se han dibujado los cuatro cuerpos nuevos: se quitan unos 521 m² de solape de la tapa y se conservan unos 1.520 m² de resto, así como todo su muro, huella y papel en la escena. El Simulador no usa esa tapa agregada. Se mantiene la cota nominal de las plantas y los muros se cierran hasta el perfil nuevo. No se cambian el terreno, las rutas, las huellas ni el Site.

## Pasada a pie y límites

- Desde Doctor Palos se comprobaron los aleros, material de las dos esquinas y el balcón corrido del bloque impar con Street View de agosto de 2022. El avance al punto de Roma 5 volvió a imágenes de junio de 2008. Desde allí se revisaron las dos aceras, los bajos y la vuelta hacia los juzgados: el balcón corrido y el pilar de piedra también estaban presentes entonces. No se usan esas imágenes para extraer medidas, ni se toma la configuración comercial de 2008 como vigente. Es un tramo parcial, no ambas calles completas. Las fachadas quedan intactas en esta tanda.
- El paso sur se mantiene como estaba. La toma oblicua visible y la ortofoto PNOA 2021 ayudan a separar marcas antiguas de dudas de alineación en la foto de 2025, pero no hacen verificables sus bordillos ni confirman todos los trazos actuales.

## Verificación

254 pruebas Node de sector. La comparación del trabajador del Simulador mantiene intactas las otras 3.314 partes y la vista de conjunto. En Atlas y Simulador, tres encuadres con la misma cámara en cada par y sondas verticales en faldones, patio y calzada.

![Comparación en tres encuadres de Atlas y Simulador](sector21-roma-cubiertas-visores.webp)
