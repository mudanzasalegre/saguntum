# Referencia de sectores

Desde la revisión 99 la interfaz pública del Atlas y del Simulador prescinde del visor de sectores. Estos archivos conservan la versión de la revisión 98 para comparar encuadres y fuentes durante el modelado. Las rutas de importación corresponden a su ubicación original. El directorio queda fuera de `dist` y de la caché web.

La división geográfica y las fichas catastrales siguen siendo fuentes para el trabajo de campo y el análisis del viario. La entrada de compatibilidad transforma los enlaces antiguos en rutas del Atlas, respeta la parada registrada cuando existe y conserva el Simulador cuando procede. El botón junto al título del minimapa abre o pliega su tarjeta. El control de ampliación sigue siendo independiente.

`node research/mobile-atlas/sector-visits.mjs http://127.0.0.1:8000/ chromium mobile all` comprueba la ausencia del panel y de sus descargas, las rutas antiguas y el uso de la tarjeta al recargar la página. Admite también `tablet`, `desktop`, `landscape`, `short` y `small`. El script `legacy-ui.mjs` documenta únicamente la interfaz retirada.
