# Creu de Santa Anna, Plaça del Pi y enlace hacia Petrés

Continuación de [Santa Anna en los dos visores](sector20-santa-anna-simulador.md). Comparación de manzanas contiguas del sector 20 y su borde inmediato con el 21; no es cierre de cuadrícula.

![Corredor al este y oeste de Santa Anna: ejes y partes de una planta](sector20-manzanas-creu-pi-icv.jpg)

## Qué se comprobó

- [Ortofoto ICV 2025 de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY. WMS `0202_2025PVAL0015`, capa RGB, recorte E 732650–733020 / N 4395700–4396010 para el corredor y E 732875–733035 / N 4395660–4395810 para Pi. Se distinguen las cubiertas continuas de los edificios más altos al este del Pi, cuerpos y terrazas menores en los frentes al sur de Llopis y patios interiores en las manzanas Llopis–Hort del Marqués. Las sombras del edificio alto al sur del nº 7 invaden el tejado de la parcela: esa diagonal no justifica una cumbrera nueva.
- [Callejero del ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana): **93 registros públicos de portal**, no edificios ni fachadas acreditadas. Emili Llopis 22, Creu 21, Hort del Marqués 19, Dos de Mayo 17, Pi 8 y Petrés 6. El cruce reutiliza `audit_street_fronts.py`, BBOX `732650 4395700 733040 4396010`, exportaciones WFS de sector 20 y del entorno de la plaza, y `--check-way 1425386115`.
- En la [vista desde Creu de Santa Anna publicada el 12/11/2019](https://es.wikiloc.com/rutas-senderismo/sagunto-43483325) se ven una franja de rodadura gris lisa y aceras estrechas delimitadas. En el vuelo ICV 2025 se mantienen la banda central más oscura y los márgenes claros; no se ha verificado el material del subsuelo ni el acabado de cada acera en diciembre de 2026.
- [Casa de Emili Llopis, Joanbanjo, 09/04/2018](https://commons.wikimedia.org/wiki/File:Casa_al_carrer_de_n%27Emili_Llopis,_Sagunt.jpg): la foto permite leer la placa y distinguir un frente bajo, dos rejillas y alero cerámico. No se asigna a una parcela sin identificar la esquina. [Carrer del Mur de Santa Anna](https://commons.wikimedia.org/wiki/File:Carrer_del_Mur_de_Santa_Anna,_Sagunt.jpg) es otra calle: no trasladar sus escalones ni pavimento a Creu.

## Qué cambia en el Atlas

1. **Pi nº 7.** El recorte de contraste anterior quedaba corto al este. La unión completa de las huellas Catastro cubre **86,88 de 94,78 m²** del polígono suplementario [OSM 1425386115](https://www.openstreetmap.org/way/1425386115), dejando **7,90 m²** en el perímetro. Se quita el volumen duplicado de la representación del Atlas y se retiene el trozo conectado de **7,88 m²** al fondo, sin consolidarlo como pabellón medido. No se tocan las dos partes catastrales del inmueble ni la cartografía o colisiones de origen. El Simulador ya trae las dos piezas catastrales y no el bulto OSM: no se le añade un volumen sin evidencia.
2. **Creu.** El tramo largo del eje `163061719` pasa de piedra beige repetida a un acabado gris liso separado de los bordes. Se mantienen los bordillos, trazado, anchura, relieve y acceso. Ni se reproduce el desgaste de la foto ni se copia la imagen al modelo. El cambio no se extrapola al resto de la plaza.

Las cubiertas y patios no se redibujan por color solamente; faltan fotografías de varios frentes residenciales y evidencia de altura/pendiente para los tejados dudosos.

## Comprobación local

![Antes y después en Atlas: calzada de Creu y borde de cubierta en Pi](sector20-manzanas-creu-pi-render.jpg)

Tres cámaras fijas por visor: frente residencial, vista oblicua de cubiertas y eje de Creu hacia Pi. Atlas y Simulador WebGL2 sin errores de página. En Atlas, el cambio de calzada se concentra en el eje fotografiado y el cambio de cubierta en el perímetro del volumen duplicado; el resto de la manzana no se remapea. El Simulador ya mostraba una calzada oscura en ese tramo y conserva sus dos piezas catastrales del nº 7. Aún faltan aceras más definidas y acabados específicos por frente. No es una prueba de navegación ni de móviles. Diez pruebas de regresión pasan.
