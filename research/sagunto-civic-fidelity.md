# Sagunto: banco de comparación visual del cierre sur de Plaça Major

Trabajo local sobre una copia de Atlas y Simulación, sin cambios en el Site publicado. Compara los frentes contiguos 7–8 y 9, la junta del soportal y su retorno hacia Sagrari. Es un tramo continuo de control, no un muestreo válido para dar por acabado todo el núcleo. El resto de Sagunto se amplía con el mismo protocolo, no multiplicando por defecto el número de ventanas ni la decoración de este tramo.

## Referencias

| Referencia | Qué permite comprobar | Qué no prueba |
| --- | --- | --- |
| [Vista conjunta de Plaça Major](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_de_Sagunt,_Pa%C3%ADs_Valenci%C3%A0.JPG), Joanbanjo, 2011, CC BY-SA 3.0 | Dos ejes sobre cada galería; balcones independientes en 7–8; barandilla inferior corrida en 9; azotea blanca y teja contigua; relación visual con el campanario. | Acabado exacto en 2026, nivelación métrica, usos o coches actuales. |
| [Detalle de soportal](https://commons.wikimedia.org/wiki/File:Sagunt._Pla%C3%A7a_Major._Soportals.JPG), Enrique Íñiguez Rodríguez, 2009, CC BY-SA 3.0 | Relación entre balcón, vigas y soporte en la fachada que muestra. Útil como comparación de detalle, no como receta para todos los soportales. | No trasladar el capitel o la distribución de ese detalle a los frentes 7–8 y 9 sin vincularlo a una dirección. |
| [Referencias documentadas del cierre sur](./plaza-mayor-south-front.md) | Identidad, eje del frente, continuidad del paso y respaldo fotográfico posterior. | Las dimensiones interpretadas no son un levantamiento. |
| [Cronista Chabret](https://commons.wikimedia.org/wiki/File:Sagunt,_pla%C3%A7a_del_cronista_Chabret.JPG), Joanbanjo, 2011, CC BY-SA 3.0 | Segunda zona: alternancia de bandas de vidrio, ladrillo y márgenes pétreos; fondo de manzana a distintas alturas. | No identifica el estado de comercios ni ocultaciones detrás del arbolado. No forma parte de este primer tramo. |
| [Plan Especial del conjunto histórico](https://www.sagunto.es/es/ayuntamiento/areas-y-servicios/archivo-municipal/documentos-digitalizados/plan-especial-proteccion-del-conjunto-historico-artistico/) | Catálogo municipal de edificios ordinarios además de equipamientos y monumentos. | Una propuesta o imagen histórica no sustituye la observación actual de la calle. |

Las fotos son referencias externas. No se incluyen ni se proyectan sobre la malla. Si se usa la herramienta de rectificación más adelante, registrar parcela y cara, esquinas visibles, fecha, autor y licencia; no rectificar vigas, soportes ni balcones como si fueran parte de un único plano.

## Comparación repetible

En dos terminales, desde el checkout:

```powershell
py -m http.server 8467 --bind 127.0.0.1 --directory dist

# En la otra terminal
py -m pip install playwright
py -m playwright install chromium
py research/compare-sagunto-civic.py --out comparativa-civica
```

Permite indicar `--chromium` si ya se dispone de un ejecutable local. Activar `--software` solo en equipos sin GPU; los resultados no acreditan el rendimiento de una GPU real. La prueba abre el simulador real en WebGL2; no usa una escena sustitutiva. Conserva tres cámaras (calle, alero y retorno), campo visual, tamaño, perfil y hora, y exige carga del modelo de Plaza Mayor, una cámara próxima a la esperada y ausencia de errores de geometría patrimonial declarados por la aplicación. Repetir después del cambio en otro directorio de salida para conservar el antes. Revisar que cada captura muestre el tramo y que no lo oculte el terreno o un volumen vecino; la prueba por sí sola no acredita fidelidad. Comparar ritmo de huecos y materiales a nivel de calle, singularidad de los dos remates en alero y continuidad física en el retorno. No trasladar mejoras a Unreal ni publicar por el hecho de pasar estos controles.

El control sin GPU `node research/test-plaza-santa-maria-ensemble.mjs` prueba la coexistencia de ambas visitas, sus paradas, piezas que no se duplican y continuidad del suelo. No sustituye una inspección visual.

## Antes de extenderlo

1. **Calle.** Los cuatro vanos deben quedar abiertos y el apoyo común no duplicarse. Comprobar dos ejes en ambos frentes, la barandilla corrida solo abajo en el nº 9 y el fondo de galería separado de la línea de pilares.
2. **Alero.** Distinguir el faldón de teja de 7–8 y el pretil de azotea en 9. El faldón posterior y los encuentros ocultos siguen sin detalle medido. No usar la ortofoto para inferir por sí sola el número de huecos.
3. **Retorno.** Comprobar continuidad del suelo y los cuatro primeros encuentros visibles al pasar de la plaza a Sagrari. Si falta una fotografía de un lateral ordinario, anotar la cara pendiente y no clonar el frente principal.
4. **Siguiente tramo.** Mantener el frente completo y su esquina en el mismo lote de trabajo; agrupar por huellas catastrales y registrar qué se ve en foto y qué sigue siendo una aproximación. Cronista Chabret requiere su propia asignación de fachadas; no aplicar allí el patrón de los soportales.

Al evaluar el fotorrealismo de la ciudad, separar presencia cartográfica, geometría comprobada y materiales fotográficos. En la auditoría anterior solo 51 de 11.431 partes de edificios tenían un perfil de cubierta aceptado: el resto no puede recibir la etiqueta de tejado medido aunque tenga color estimado desde la ortofoto.

## Registro de contraste inicial

Para inspección privada se rectificó la parte alta del paño del nº 9 usando la transformación proyectiva de `geospatial/facade_evidence.py`. En el original de 3664 × 2748, con orientación EXIF aplicada, el cuadrilátero de contraste en píxeles es `[[1320,1255],[1895,1260],[1906,1656],[1302,1652]]` (superior izquierda, superior derecha, inferior derecha, inferior izquierda). Solo sirve para observar el eje de cada hueco y el distinto recorrido de las barandillas. La imagen incluye guirnaldas, cables, sombras y elementos en relieve que quedarían mal horneados como material. No se asignó a una malla ni se añadió al repositorio. La lista vigente del empaquetador de texturas admite CC BY-SA 4.0, pero no 3.0; el recorte de contraste no modifica esa política.

La primera captura WebGL2/SwiftShader del simulador confirma que el conjunto está montado, pero resulta demasiado uniforme: el nº 9 usa el mismo lenguaje de revoco que el resto y el contraste de sus franjas laterales y marcos se pierde. La candidata conserva las huellas, la cubierta y el paso cubierto; diferencia el blanco moderado, añade bandas de revoco de poco relieve y desplaza los dos ejes del nº 9 a las fracciones aproximadas 0,255 y 0,715 del frente, sin copiar el encuadre ni las sombras de la foto. El nº 7–8 no cambia. El ajuste no rehace el retorno ni atribuye a toda la manzana una fecha de inspección reciente.

La prueba geométrica de la candidata pasa 32 comprobaciones (32 paradas de las dos visitas, 128 partes de contexto y ocho cuerpos genéricos sustituidos). Se rehizo el paquete compacto de Plaça Major conservando su radio editorial de 53 m. Sin validación en GPU física ni en Unreal.

Se revisó el antes/después de la cámara de calle en WebGL2 por software (1080 × 720, mismos ejes, hora y encuadre). El ajuste se aprecia en la franja y los huecos del nº 9; el recorte de control de la fachada contigua 7–8 no cambió píxel a píxel. Las cámaras de alero y retorno forman parte del protocolo, pero no se certificaron en esta ronda. No se toca el Site, GitHub ni Unreal.
