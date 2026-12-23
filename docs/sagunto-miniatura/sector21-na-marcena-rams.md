# Sector 21 · fachada de Na Marcena 13 y cubierta del carrer dels Rams

Base `f477ae5ef8946d32fca93b9f6cfb95b89e5881c2` de la rama sagunto-miniatura-recopilacion. Se conservan las correcciones anteriores de Sagunto y Puerto; no se publica el Site desde esta revisión.

## Na Marcena 13 (RC3359101YJ3935N)

El [PEPCHAS de 1998, p. 18](https://aytosagunto.es/media/gdbcpgez/04-95pl_listado_general_opt.pdf#page=18) identifica el inmueble de la manzana 33591, parcela 1. Dos observaciones a pie de calle de julio de 2018, [frente completo](https://www.google.com/maps/@?api=1&map_action=pano&pano=2wN6sGDbOb0beUWtyD_dSw&heading=110&pitch=6&fov=90) y [otro ángulo](https://www.google.com/maps/@?api=1&map_action=pano&pano=SsK5E0Dz-I8jfjglQxA3sA&heading=70&pitch=7&fov=90) permiten distinguir las dos partes.

- P2: puerta de madera cerrada con arco de medio punto, zócalo de piedra, dos huecos inferiores, tres contraventanas intermedias y dos franjas superiores. Se sustituye el patrón genérico de balcones y cierres.
- P4: hueco inferior y reja saliente sobre un vano retranqueado, sin abrir un acceso ni habilitar interior. La geometría alta existente y el tejado de ambos cuerpos se conservan; la terraza superior de P4 no está resuelta.
- Las proporciones y colores son interpretativos, no medición de carpintería ni confirmación de pintura en 2026. No se copian imágenes de Street View.

## Carrer dels Rams (RC3558240YJ3935G, P1)

[CNIG MDS 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296) y [MDT 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986), hoja 0668-6-8 COB3, vuelo 2023, alturas ortométricas, SCNE CC BY 4.0. Ortofoto archivada PNOA confirma una cubierta esencialmente plana; no hay foto de fachada actual legible ni número de portal verificado. La [modificación PEPCHAS 2022, p. 10](https://aytosagunto.es/media/ovcnnjrz/resolucion_9186_14122022_614057h_modificacion_puntual_pepchas.pdf#page=10) sólo contextualiza la manzana.

54 celdas LiDAR centrales (más de 1,5 m del contorno) dan mediana de 76,2408 m; el modelo ajusta la superficie a 76,24 m. Error RMS sobre esas mismas celdas: cerca 1,402→0,021 m, distancia 1,117→0,021 m, editorial Classic 1,732→0,021 m, sin interpretar los puntos de borde inciertos como un peto real. Se conservan las dos plantas, aleros, huecos, contacto con suelo y malla inferior. El remate cercano de +0,34 m es la convención previa, no una medición. No se añade tercera planta, pavimento, navegación ni detalle de fachada.

## Verificación de ámbito

CPU con las coordenadas y geometría reales: 3319 filas cercanas, 134 detalladas, sólo tres cuerpos modificados. Aerial: de 6301 filas sólo cambia la cubierta Rams, las dos siluetas de Na Marcena permanecen idénticas. Overview: 1991/1991 exactas. El paquete Puerto conserva las 2732 filas cercanas, 171 detalladas y 6106 lejanas (incluidas las tres cubiertas de la revisión anterior). Classic: 21 edificios en el conjunto local; cada cambio coincide con la versión independiente, −36/+820 triángulos, sin degeneraciones. Las instancias de detalle cercanas sólo retiran los accesorios genéricos destinados a ser reemplazados en Na Marcena, no se modifica otra fachada. No hay nuevas calles certificadas ni nuevas asociaciones panorámicas. 

## Resultado real de los visores progresivos
16 vistas cercanas correctas, dos poses por ubicación y versión en Atlas y Simulador; cuatro secuencias de alejamiento/retorno sobre todo sector 6_-2. Coinciden los recuentos de índices y cotas con CPU, tres filas activas tanto lejos como después del retorno, y el plano 2D es idéntico en cada visor. [Comparativa](sector21-na-marcena-rams-visores.webp) · [Registro](sector21-na-marcena-rams-qa.json). El render WebGL2 en la nube no prueba WebGPU ni Safari físico.

### Visor editorial completo
Se intentó abrir por separado la versión base y la candidata con el modo seguro editorial en el navegador de pruebas de la nube. Ambas cerraron el contexto antes de alcanzar el estado listo (mismo error de Playwright, sin error JavaScript observado). No se atribuye al cambio ni se declara validación visual editorial. Las pruebas CPU de Classic con geometría real y las pruebas efectivas de Atlas progresivo y Simulador sí pasan. La validación editorial real y la del dispositivo físico quedan como condiciones de publicación.
