# Santa María — V17 (estudio Blender, todavía no integrado)

Se continúa desde V16. La capilla inmediatamente hacia la cabecera desde la portada norte está localizada en el modelo por el umbral y ventanal: las imágenes de Joanbanjo (2011) y Recorriendo Europa (fotografías abril 2024) permiten identificar su crucería visible. El tomo II de Juan Carlos Navarro Fajardo (pp. 219–220 impresas) documenta el perfil moldurado y encuentro con la clave de una capilla del lado del Evangelio; no asigna inequívocamente esa lámina a este recinto ni publica escala métrica. Por tanto el candidato mejora la lectura visual de **dos diagonales existentes**, no certifica el perfil real, altura, sección o atribución histórica exacta.

La geometría fuente empleaba 48 segmentos de sección hexagonal (1152 triángulos). Se conserva la trayectoria de cada segmento y se sustituye únicamente por dos nervios continuos con una moldura original y tono de piedra gris interpretativo. Radio máximo 0,1244 m frente al anterior 0,13 m. El perímetro, la clave, las bóvedas, portadas, ventanas, mobiliario, pavimentos, entorno y otras capillas no se modifican. Se retiraron únicamente las caras antiguas identificadas (geometría fuente 56, filas 25632–26783). Las 41.376 caras restantes conservan exactamente coordenadas, color y UV, con variación máxima 0,000672 en la normal reconstruida. 618 mallas ajenas al cambio conservan sus huellas geométricas; las escenas original y exterior están intactas.

Referencias:
- [Joanbanjo, fotografía de la capilla lateral (Wikimedia Commons)](https://commons.wikimedia.org/wiki/File:Capella_lateral_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG).
- [Recorriendo Europa, visita a Santa María](https://www.recorriendoeuropa.es/2026/09/iglesia-de-santa-maria-sagunto-valencia.html).
- [Navarro Fajardo, tomo II (repositorio institucional UV)](https://roderic.uv.es/server/api/core/bitstreams/cfd258e3-ed37-4532-ab45-f0d08f39bc78/content), PDF 185–186. No se distribuyen láminas ni se copian sus trazas.

Las cuatro cubiertas del entorno ajustadas en V15–V16 (168 retornos directos, error RMS individual final 0,009–0,037 m) no certifican el resto de los edificios ni sus fachadas. Conservados los límites documentales de la sección interior/exterior. Para completar integración será preciso revisar otros edificios, acabados y vistas calle a calle; validar exportaciones separadas y LOD; probar ambos motores sin duplicaciones ni regresiones.

## Entorno y comprobación visual


Continuación de V14, sin sustituir el monumento ni introducir cambios en el Site. Se contrastaron 44 subcuerpos de 16 parcelas catastrales del entorno inmediato mediante retornos directos LiDAR clase 6 y rayos verticales sobre el modelo real de Blender (7.025 puntos con propietario único). Las dos correcciones siguientes conservan la huella, las aberturas inferiores y los demás edificios.

| Cuerpo | Muestras | Error RMS anterior | Error RMS V15 |
|---|---:|---:|---:|
| 3458305YJ3935G, parte 2 (trasera Tarongers) | 45 | 2,704 m | 0,012 m |
| 3558248YJ3935G, parte 5 (entorno Sagrari) | 80 | 1,441 m | 0,037 m |

Se rectifican únicamente la cubierta y el remate de los muros coincidentes con los bordes exactos de parcela. Se revisó la comparación visual con la misma cámara en ambas versiones. El resto de los 6.900 rayos no presentó cambios de altura ni propietario. No implica certificación topográfica ni fidelidad de los huecos superiores o revestimientos; esos datos requieren referencias propias, visuales y contemporáneas.


V16: 3458306YJ3935G parte 2 y 3558207YJ3935G parte 3, 21+22 muestras; RMS 1,101→0,028 y 1,861→0,009 m respectivamente. Cuerpo 3558208YJ3935G parte 2 retenido por conflicto con 26 vértices de piedra.

[Comparativa V15](visita01-santa-maria-v15-entorno.webp) · [Comparativa V16](visita01-santa-maria-v16-entorno.webp) · [Nervios antes/después](visita01-santa-maria-v17-nervios.webp) · [QA detallado](visita01-santa-maria-blender-v17-qa.json).

Siguiente contexto: ficha oficial del [PEPCHAS, tomo III, PDF 187](https://aytosagunto.es/media/vdtfmsam/04-95pl_tomoiii_opt.pdf#page=187), Mossèn Gaspar Batalla 4, RC3558209YJ3935H; fotografía histórica y planta de 9,50 m de ancho de frente. [Street View septiembre 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=jx0OXTEnfdysFZvFELm_Ew&heading=148&pitch=18): fachada clara, dos balcones de hierro y puertas de madera, huecos superiores diferentes. La altura del cuerpo central tiene desviación considerable frente al LiDAR; mantener los cuerpos sin modificar hasta conciliar cotas de cubierta, huecos y finca vecina. No se copia ni calca la panorámica.
