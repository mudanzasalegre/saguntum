# Alto Horno n.º 2 · uniones visibles del pantalón de gases

**Visita 22, parada 15.** Antes de reunirse en una Y, cada uno de los dos ramales oblicuos visibles desde el noreste tiene un reborde alrededor del tubo. No son las bridas de las válvulas verticales ni un conducto nuevo. En `5d4c48b` los ramales eran lisos en estos dos puntos. La mejora representa sólo los dos rebordes legibles, sobre el eje ya existente. La sección de los rebordes, el espesor y la posición son proporcionales, no medidos en obra. No se inventan los pernos ni se extrapola al otro pantalón.

## Referencias

- [Foto 05 de 19Tarrestnom65](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_05.jpg), 2 de junio de 2023, permite distinguir los rebordes y separarlos de la plataforma alta que se ve detrás. La [foto 07 del mismo autor](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_07.jpg), desde el otro encuadre, confirma la posición relativa a las rodillas y a la reunión de los tubos.
- En el [reportaje de los arquitectos y Mariela Apollonio](https://lacasadelaarquitectura.es/recurso/restauracion-del-alto-horno-numero-2/309b8639-4a25-47c3-8bb1-0a6c1b5f182e) se ve una unión en primer término bajo el codo alto, distinta de los anillos cerca de las plataformas. Las fotos se enlazan, no se usan como texturas.

Píxeles EXIF orientados para repetir la lectura de la rodilla → inicio de la reunión (proyección ortogonal del centro del reborde en esa recta). Izquierda/derecha se refieren a la imagen, no al sentido del gas.

| Foto y ramal | Rodilla | Hacia la reunión | Reborde | Fracción proyectada |
|---|---:|---:|---:|---:|
| 05 izquierda | (1324, 1073) | (1455, 947) | (1408, 1006) | 0,589 |
| 05 derecha | (1677, 1107) | (1548, 959) | (1592, 1032) | 0,572 |
| 07 izquierda | (830, 959) | (940, 848) | (895, 896) | 0,579 |
| 07 derecha | (1107, 976) | (1021, 850) | (1054, 912) | 0,542 |

Los centros se leyeron a mano, no son una medida 3D del emplazamiento. Se usa una fracción gráfica común sobre el tramo diagonal ya modelado. El par visible es el más próximo en las vistas del noreste (donde también se reconocen la fachada norte y el costado este del pabellón); por eso sólo se modifica el plano local `z=+2`.

## Alcance y prueba

El [control CPU](../../research/validation-v22/check-horno-gas-fork-collars.mjs) compara la malla nativa con la del worker, sin navegador. El ajuste suma 384 triángulos al lote existente. 24/24 rayos comprueban presencia y unión con los tubos; 48/48 fuera de esos dos rebordes quedan libres y otros 24/24 en el pantalón opuesto no detectan nada añadido. Se conservan 90 lotes nativos y 114 del worker, y los vértices preexistentes del lote ajustado. No se cambia el eje, el diámetro nominal, los codos, la altura, las plataformas, las rutas o las colisiones.

Encuadre para revisión en la parada 15: objetivo local `[0,49.26,2]`, desde `[6.7,51.2,15]` y `[-7,45.3,16]` en el mismo sistema local del horno. Repetir cámara y luz en ambas versiones. No se ha certificado el detalle en Safari físico.

Sincronizar sólo ese tramo: `python3 research/validation-v22/sync-horno-gas-fork-collars-worker.py`. Luego `node research/validation-v22/check-horno-gas-fork-collars.mjs . 5d4c48b80eb9791869a2809c91ee928f64e83fb8` (Node 24 y canvas CPU del entorno).

[Antes y después](./visita22-horno-uniones-pantalon-gases-visores.webp) desde dos cámaras fijas. Seis sesiones WebKit: dos pares WebGL2 en Atlas progresivo y Simulador y dos lecturas en plano verificando el paso de gases al puente inferior. Ambos encuadres muestran segmentos distintos del mismo par de rebordes; el resto del recorrido no cambia.
