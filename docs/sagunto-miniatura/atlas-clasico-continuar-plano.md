# Atlas clásico · continuar en una ficha en plano

Al abrir CEACV en el plano clásico hay un aviso con «Continuar con el atlas en 2D». El aviso es deliberado. El error estaba después del clic: se cerraba el aviso pero se abría el Catálogo encima de la ficha de paisaje ya seleccionada. En un móvil emulado, el Catálogo recibía los clics destinados a la galería.

El botón ahora conserva la ficha ya abierta. El foco vuelve a un control de la ficha; si está plegada, vuelve a «Mostrar información» sin abrirla. Vista general conserva el Catálogo y las visitas guiadas conservan su propio foco. «Reintentar vista 3D» y «Atlas 3D compatible» conservan sus acciones. No cambia el enrutador ni se suprime el aviso inicial.

Siete [pruebas](../../research/mobile-atlas/classic-plan-continue-webkit-qa.json) en WebKit 375 × 664 táctil: CEACV por toque y teclado (imagen cargada), CEACV con ficha plegada, Santa María guiada, vista general y los dos destinos de recuperación conservando CEACV. En estos dos últimos se comprobó la URL solicitada sin arrancar el motor 3D. No es una prueba de Safari físico, ni un arreglo de WebGL sin soporte.
