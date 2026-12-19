# Atlas y Simulador · pavimentos después del primer dibujo

En el panorama inicial WebGL2 se solicitaban dos texturas de calle (671.578 y 678.950 bytes en disco) aunque el primer dibujo no tuviera ninguna tesela de calles. Ahora, en el panorama nuevo sin sesión ni selección, las dos solicitudes salen después del primer dibujo. Si una selección o tesela necesita el material antes, se prepara en ese momento; en los tres casos se comparte una sola instancia con la misma máscara y los mismos archivos.

Las visitas abiertas directamente, las sesiones restauradas y el motor nativo mantienen la preparación original. No se retiran atributos de las vías ni se modifica el material, la luz, el detalle, la rasante, la colisión, la conservación de máscaras o el peso total de la descarga de texturas. Este cambio no aplaza los pavimentos patrimoniales independientes.

## Comprobaciones

- Referencia `b58a08606f486671b1ed14d111db13c93299b4ec`. Se sirve la misma carpeta `dist` y sólo se sustituyen dos módulos en B. WebKit WPE, 375 × 664 píxeles CSS, DPR 3, 3D WebGL2 explícito. Se mide el orden relativo a una marca tras el retorno del primer dibujo, no un tiempo de carga. El instrumento lee el lienzo en ese momento: no usar los tiempos absolutos de esta prueba como resultado de rendimiento.
- En ambos panoramas se pasa de 232 a 230 archivos iniciados antes del dibujo. Las dos texturas suman 1.350.528 bytes en disco; los módulos crecen 841 bytes brutos. El saldo local antes de dibujar es de 13.998.253 a 12.648.566 bytes sin instrumentación. Sólo se pide el índice de red antes del dibujo. Después, campanario de Santa María → Teatro → atrás restaura el campanario y se sirven las teselas de calle sin repetir las solicitudes de textura.
- Enlace directo al campanario y plano alternativo en ambos visores. El plano no solicita esas texturas. La carrera selección/tesela/primer dibujo, la restauración de sesión y el guard del motor nativo también se contrastaron mediante seis grupos de pruebas CPU. No se ejecutó WebGPU en dispositivo.
- El primer dibujo del Simulador dio el mismo bitmap; el Atlas muestra el mismo encuadre y siluetas con una diferencia media RGB inferior a 0,1 sobre 255 en este muestreo. Las capturas al volver a Santa María se comprueban visualmente, no píxel a píxel: el momento de la animación puede variar.
- No se midió tiempo en iPhone, transferencia por CDN, FPS o respuesta con cobertura móvil. La prueba sólo respalda que las dos texturas dejan de competir antes del primer dibujo en este estado.

[Resultados](../../research/mobile-atlas/territory-pavement-boot-results.json). Reproducir con `python research/mobile-atlas/test-territory-pavement-boot.py <dist-de-referencia> <dist-candidato> <resultados>`; usar el entorno WebKit documentado por el perfil de apertura. Las consultas quedan en el servidor local de prueba.
