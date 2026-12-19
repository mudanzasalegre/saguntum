# Castillo, Ciudadela · La torre del Telégrafo no tiene cubierta

Comparación digital exacta sobre `f4a21df6d48708f893e5ea0b2d5645ee1b205528`. La intervención propuesta afecta a Atlas progresivo/compatible y Simulador, que comparten `createHeritage`. El arreglo cambia únicamente el dibujo al montar la visita nativa en los dos visores territoriales. No altera el modelo nativo, el Atlas clásico ni la web pública.

## Qué se comprobó

El [inventario del IPCE, L2_32, p. 233](https://www.cultura.gob.es/planes-nacionales/dam/jcr%3Aacb2cbc4-d388-4f43-86c7-353b0aa89a45/telegrafia-optica-esp.pdf#page=233) identifica el cuerpo de planta 5,7 × 5,7 m. Los [vuelos ICV 2020/2025 y su registro](https://github.com/mudanzasalegre/saguntum/blob/f4a21df/docs/sagunto-miniatura/visita16-telegrafo-orientacion.md) distinguen el interior **sin cubierta** y la orientación de planta, y el modelo cercano ya lo reproduce. Las [fotos exteriores enlazadas](https://github.com/mudanzasalegre/saguntum/blob/f4a21df/docs/sagunto-miniatura/visita16-telegrafo-zocalo-sur.md) confirman el cuerpo y el apoyo; no miden cotas o puertas.

La capa de edificios genérica conserva `osm-733224013` en la tesela 6_-1 y en el paquete aéreo Sagunto. Ambas geometrías tienen una tapa plana de edificio ordinario; el centro de referencia de la torre de la visita está en **E733117,90 / N4395355,38**. En el modelo genérico del sector la tapa da **171,74 m**, y en la capa aérea **171,80 m**; en el interior vacío de la visita el primer impacto vertical da en el suelo a **170,77 m**. La corona irregular de 5,8 m + cap es otra geometría y no se cambia. En una cuadrícula interior de 121 rayos se alcanza el suelo nativo en los 121; la tapa queda más de 0,80 m por encima en 105 rayos del sector y 107 del aéreo. El constructor nativo no excluye ese ID o contorno. Los resultados son alturas digitales, no mediciones de 2026.

## Parche mínimo e integración

Al instalar la torre nativa con `telegrafo.roof===false`, excluir **sólo su dibujo genérico** mediante el conjunto visual existente. No suprime la huella de colisión, no añade hueco, techo, planta, paso, acceso, profundidad ni cota; al descargar el modelo del Castillo vuelve la caja distante de reserva como antes. El ID normalizado cubre las variantes osm-, way/ y sin prefijo y no otros edificios. Se conserva el cuerpo y el circuito antiguo en la vista lejana. Sin datos externos nuevos ni cambios de navegación.

La toma sureste permite distinguir el fondo bajo la coronación; en el ángulo noroeste también se ve cómo la caja genérica sobresalía por debajo del zócalo de la torre. Lo que desaparece es esa segunda representación, no la base del modelo patrimonial.

## Verificación reproducible

- `research/mobile-atlas/audit-telegrafo-duplicado.mjs`: lee las teselas y constructores reales; la salida de referencia contiene alturas y 121 rayos.
- `research/mobile-atlas/check-telegrafo-duplicado.mjs`: ejecutar con `BOTH=1 node research/mobile-atlas/check-telegrafo-duplicado.mjs <copia-candidata> <copia-base-del-SHA-f4a21df>`. Ambas copias deben incluir el árbol exacto de dist y el cargador Three de pruebas. Comprueba escritorios y móviles, visibilidad antes, durante y después y que la huella no cambia.
- [Comparativa con las mismas cámaras](./visita16-telegrafo-sin-cubierta-visores.webp) y `research/mobile-atlas/telegrafo-webkit-qa.json`: 6/6 sesiones WebKit emulado (Atlas progresivo y Simulador, antes/después WebGL2 y Lectura en plano). Al desactivar Patrimonio salieron imágenes idénticas byte a byte; al salir a la vista general se libera la exclusión. No es una prueba de Safari físico, WebGPU ni acceso presencial.
