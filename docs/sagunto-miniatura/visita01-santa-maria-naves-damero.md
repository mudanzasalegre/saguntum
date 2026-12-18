# Santa María · damero de las naves
**Visita 01 · parada «Tres naves y pilares octogonales»**

![Comparativa esquemática de los materiales del pavimento](./visita01-santa-maria-naves-damero-esquema.webp)

El [panorama interior de Martín Gómez, noviembre de 2023](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICllruQNA&viewpoint=39.6791374,-0.2790167&heading=278&pitch=6) enseña el contraste entre baldosas claras y oscuras de las naves, orientadas en diagonal, y la banda oscura junto al corredor lateral. Se puede girar para contrastar relación con los pilares y bancos. No se integra ninguna imagen de Google en el paquete.

El [levantamiento UPV de 2026](./visita01-santa-maria-levantamiento-ega2026.md) confirma el damero en planta y en una toma independiente desde la cabecera. La figura publicada no permite medir la tesela ni fijar el paso al presbiterio. No se incorpora ninguna imagen del levantamiento.

Se cambia el material gris uniforme del suelo ya modelado por un damero original generado con pequeñas variaciones de tono. La escala y el límite de la banda son interpretativos, no un levantamiento de baldosa por baldosa. No se aplica el dibujo a zonas cerradas ni se modifica el acabado separado del presbiterio. No se cambian geometría, recorrido, cota, peldaños, aperturas, bancos ni focos.

`node research/test-santa-maria-nave-damero.mjs`: 3.552 teselas procedimentales de ocho tonalidades, orientación verificable, seis rayos sobre el mismo suelo (+0,12 en el marco local), 133 mallas intactas, mismo suelo visible con/sin corte, mismo plano y cámaras. La lámina muestra el material, no una captura tomada dentro del visor.

## Verificación en los visores

![Antes y después del damero desde dentro en Atlas progresivo y Simulador](./visita01-santa-maria-naves-damero-visores.webp)

Capturas WebGL2 de la parada 8 desde su cámara interior de 70° en Atlas progresivo y Simulador (WebKit WPE, 1.030 × 690). En cada visor se espera a que termine el viaje de cámara antes de capturar; la misma posición y campo visual se usan al abrir y cerrar el corte. No se certifica Safari en iPhone físico ni Atlas clásico.
