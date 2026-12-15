# Visita 16: revisión de la silueta del Castillo de Sagunto

Se ha vuelto a medir el conjunto después de los ajustes del oeste, Dos de Mayo y el Palacio del Gobernador. El [plano](./visita16-auditoria-silueta-mapa.webp) distingue los ajustes ya contrastados, los frentes que merecen una comprobación y el acceso cubierto que aún no se puede reproducir por dentro. La [tabla de resultados](./visita16-auditoria-silueta.csv) permite revisar cada candidato sin tomar una sombra o el tejado de al lado por una muralla.

![Mapa de diagnóstico de la silueta, visita 16](./visita16-auditoria-silueta-mapa.webp)

## Qué se midió

- 271 tramos del contorno cartográfico y 929 cortes transversales. En cada corte se muestrearon 15 posiciones cada 0,5 m, desde 2 m por fuera hasta 5 m por dentro. El cribado compara la franja entre 1 m por fuera y 4 m por dentro.
- Se usaron las mallas nativas de **Atlas y Simulador** del commit `f857608404ec2470618c2f9d0f6db1d8b2d53f4d`. Se separó el cuerpo básico de muros de la coronación visible, que puede incluir pretiles, almenas y modelos especializados. Se excluyeron los suelos y cubiertas al medir la malla de coronación. Se contrastaron 72 consultas por visor con rayos de Three.js: mismas detecciones y diferencia inferior a 0,005 m (redondeo computacional, no precisión de campo).
- Referencia de altura: [modelos de superficie y terreno CNIG de 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/modelos-digitales-elevaciones), cobertura 3, tesela 0668 cuadrante 6-8, en ETRS89/UTM 30N. La superficie puede incluir vegetación, rocas o tejados; que una discrepancia puntúe alta no autoriza a subir un muro.

Dentro del criterio inicial quedaron 145 tramos, unos 1,45 km del contorno. **No es un porcentaje de obra terminada.** Otros 81 merecen revisar la altura (28), la alineación (38) o una banda lateral (15). En 41 la referencia se confunde con el terreno y en 4 la malla muestreada no basta. Los ajustes del mapa se apoyan en sus revisiones previas, no en el color de un filtro automático.

## Qué mirar después

| Frente | Señal que aparece | Comprobación pendiente |
|---|---|---|
| Refectorio, hacia el Palacio del Gobernador | En uno de los tramos, de unos 9 m, la superficie es casi 6 m más alta que la malla y ambas bandas apenas difieren en planta en este cribado. | Separar remate, muro de contención y plataforma con ortofotos y perfiles, antes de modificar nada. |
| Norte de Estudiantes, junto al Centro de Visitantes | Varios máximos quedan desplazados hacia el interior. | Separar muralla, cubierta y obras de fechas distintas. No extrapolar la forma del tejado de 2023 a la reapertura posterior. |
| Ladera de Conejera | El modelo y la superficie difieren mucho en algunos cortes; la banda de contraste toca la ladera arbolada. | Comprobar si el rayo del modelo corta otra estructura y qué parte de la señal corresponde a roca o vegetación. |
| Paso occidental y cubierta sur de San Fernando | La planta y los detalles exteriores ya trabajados no prueban cómo es el interior. | No abrir el paso bajo la cubierta en ninguno de los visores hasta disponer de una sección o foto de obra que se pueda ubicar. |

Este control no cambia la geometría, los recorridos ni el Site público.
