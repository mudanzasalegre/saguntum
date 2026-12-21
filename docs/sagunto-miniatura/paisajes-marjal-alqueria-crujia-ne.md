# Alqueria dels Frares · la copia que sobresalía de la cubierta nordeste

En el Atlas progresivo y el Simulador se veía un resalte rectangular sobre el tejado de la crujía nordeste. Era parte del volumen genérico catastral, no de la cubierta modelada para la visita. El cambio oculta sólo ese dibujo mientras está visible la crujía detallada. La cubierta queda continua en la comparación, sin hueco ni geometría nueva. Cuando aún no ha cargado la visita, se apaga Patrimonio o se descarga el modelo, la reserva vuelve a dibujarse.

![Comparación norte: desaparece el resalte añadido por la copia catastral; la vista sur permanece idéntica.](paisajes-marjal-alqueria-crujia-ne-visores.webp)

La huella de `cat-002000100YJ39A_part2-0`, en el sector `9_8`, ocupa unos **61,46 m²**. Al contrastarla por CPU a 5 cm, toda cae dentro del ala nordeste ya modelada y ninguna muestra ocupa el patio. La [ortofoto ICV de 2025, 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) y la [vista aérea oblicua publicada en 2022](https://static.eldiario.es/clip/e62e7168-f48e-4666-8bd0-78cf53f56fed_16-9-aspect-ratio_default_0.jpg) ayudan a distinguir el ala, el patio y las cubiertas del conjunto. La lámina utiliza sólo capturas del proyecto. No se corrigen las pendientes ni se atribuyen al modelo medidas de un levantamiento.

**Qué se conserva.** La parte catastral 3 queda intacta: desde algunas vistas sí aporta superficies que no están sustituidas por la crujía. También quedan intactos la reserva suroeste previa, el resto de vecinos, el relieve, el entorno de la Alqueria y la colisión del edificio. No se abre ninguna puerta ni se deduce un acceso físico nuevo. Tampoco se modifica el Atlas clásico.

**Comprobación dirigida.** Sobre el corte base `fa192deb` pasaron ocho sesiones WebKit/WebGL 2 de escritorio: original/candidato en 3D y en plano de los dos visores. El plano mantuvo CEACV → l’Era → CEACV. En 3D se comprobaron el primer dibujo antes de montar, la llegada de la crujía, el control Patrimonio apagado/encendido y la reserva tras salir y volver. Los cinco puntos de colisión conservaron el mismo resultado. En el encuadre norte cambian **3.331 píxeles** por encima de 12 niveles RGB, todos dentro de la zona de la cubierta; el encuadre sur es idéntico píxel a píxel. Las capturas son de dos cámaras de diagnóstico, no nuevos encuadres de la visita. La prueba no acredita Safari en un dispositivo físico ni una comprobación general de toda la aplicación.

[Recibo de la comprobación dirigida](paisajes-marjal-alqueria-crujia-ne-prueba.json).

### Comprobación conjunta

El mismo paquete pasó seis sesiones de regresión en WebKit emulado con perfil móvil: Atlas y Simulador en 2D y 3D, con vuelta del Teatro histórico a su estado actual. No es una prueba de Safari en un dispositivo físico ni de WebGPU.
