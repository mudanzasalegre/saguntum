# Ciudadela · suelo interior del retorno norte

El paso alto hacia Dos de Mayo discurre junto a un lienzo que separa dos niveles. El terreno del lado interior se mantiene relativamente alto, mientras que al otro lado cae hacia la ladera. La maqueta desdibujaba esta separación y hundía el terreno demasiado pronto antes de llegar al muro.

La corrección se limita al lateral interior entre E 733113 y E 733125 (ETRS89 / UTM 30N). Sigue el muro y se apaga antes del quiebro, en vez de rellenar un punto aislado. No se levantan muros, no se prolonga la explanada, no se mueve el camino y no se abre ningún paso.

## Referencias

En tres tramos consecutivos de 4 m, las medianas de los retornos de LiDAR ICV 2015 clasificados como suelo son **165,41, 165,13 y 165,03 m por dentro** y **158,54, 157,83 y 157,90 m por fuera**. Son 6/5/6 pulsos distintos en la franja interior y 7/8/6 en la exterior (clave de origen y tiempo GPS). Se trata de dos franjas de análisis, no de cotas de proyecto ni de una medición de altura de la muralla. Más allá del quiebro cambia la alineación y no se sigue esa misma cota.

El [vuelo ICV 2025 de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), la [ortofoto PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y el [contraste de superficies del LiDAR 2023](visita16-oeste-lidar-2023.md) permiten distinguir las dos superficies. Los vuelos no permiten localizar un peldaño ni certificar condiciones de accesibilidad física.

## Comprobación en Atlas y Simulador

Se contrastaron 35 perfiles (665 posiciones) en el modelo de partida y 308 posiciones por visor en la corrección. En los controles del firme, de fábrica y del exterior no se detectó una variación mayor de 6 mm. En las 42 posiciones de comprobación interior sin firme ni fábrica, con retorno de suelo próximo y sin mezcla marcada de cotas, el error cuadrático medio pasa de **0,68 a 0,37 m en Atlas** y de **1,05 a 0,67 m en el Simulador**. Es una comprobación del lateral, no una estimación de la exactitud de todas las murallas.

Atlas en WebKit emulado de 375 px y en su plano alternativo; Simulador de escritorio. No se ha probado teléfono físico ni se ha actualizado el Site público.

[Antes y después a igual cámara y corte comparado](visita16-ciudadela-retorno-norte-suelo-continuo-visores.webp) · [Controles del lateral](visita16-ciudadela-retorno-norte-suelo-continuo.csv) · [Ajuste previo de la salida del rellano](visita16-ciudadela-salida-rellano.md).
