# Castillo · Armas–Almenara: costuras del retorno alto hacia el rellano

![El vértice 186 sobre los dos vuelos, aquí separado del giro bajo](visita16-armas-almenara-paso-v186.webp)

**Diagnóstico previo a la corrección.** Base `b11d0f01c98cfd7c5cac14f803dd96fe7a5a071d`. Se excluyó el vértice 184 (unión 183→184) de esta prueba; es otra esquina.

La [ortofoto ICV/PNOA 2015](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2015-pnoa-de-la-provincia-de-castellon-y-valencia-en-rgb-y-25-cm-de-resolucion) y la [ortofoto verdadera ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) muestran que la coronación gira sin un corte visible entre los paños 185 y 186, en **E733641,22/N4395329,84**, pese a sus sombras diferentes. Las ortos separan esa arista del rellano interior. No dan su altura ni garantizan qué material queda debajo del encuentro.

| Vértice del perímetro | Resultado del control con dos muestreadores de terreno |
| --- | --- |
| 181, 185 y 187 | El triángulo entre las secciones cae por el lado interior en 45 de 45 controles. No es una fachada exterior que haya que cerrar. |
| 182 y 183 | Giros de aproximadamente 0,5° y 0,1° (área comprobada 0,006 y 0,001 m²). Las sondas puntuales allí no prueban una pérdida de volumen legible. |
| **186** | Cambio de propietario entre el constructor general y la cortina sur de Almenara; giro de **98°**. El triángulo exterior es de **0,393 m²**. **26 de 45** rayos verticales no tocan fábrica y los 19 restantes encuentran otra cara **aprox. 9,2 m más abajo**. Los dos remates existentes ya coinciden (146,030 y 146,029 m digitales); los pies divergen **0,99–1,06 m**. |
| 188–190 | Triángulos exteriores menores de 0,06 m² en cambios de 3,1 a 10,7°. No se proponen cambios de perfil ni una misma pieza para todos. |

En cada giro se leyeron los extremos de las secciones que emiten cada constructor con los datos del paquete exacto y los sondeos verticales dentro de su triángulo; se separa el exterior comprobando el lado del perímetro. Las cotas descritas son **impactos y parámetros del modelo**, no medidas de campo. Se usaron dos bancos CPU, territorio común a Atlas progresivo y Simulador y aproximación con muestreador del Atlas clásico. El diagnóstico no se hizo con una captura de navegador.

La traza cartográfica interior 180732342 se acerca a **12,2 m** del vértice 186; la exterior 1419384285, a **6,0 m**. Son separaciones en planta respecto a los ejes existentes, no distancias de seguridad ni validación de tránsito. En 53,69 m de la curva interior, 137 controles separados por aproximadamente 40 cm dieron 134 lecturas en el raster de paso y 135 impactos directos en su malla. Los tres centros vacíos en el raster sí tocan el firme en un rayo directo; los dos sin impacto directo conservan el terreno de base. La mayor variación consecutiva en altura baja de **0,18 m** con el raster a **0,096 m** al contrastar la malla de paso y el terreno de base. No se acredita un escalón construido en el rellano. Esta lectura del firme es independiente del cierre de la costura y no requiere editar el recorrido.

Lámina ICV y PNOA (IGN/SCNE), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recorte y anotación propios. La línea de color es la del perímetro digital.

## Cierre de la costura, separado del giro 184

Sobre la base `86bcda5b`, cuatro triángulos conectan exclusivamente el final del paño 185 y el comienzo del paño 186. Unen ambos remates sin subirlos ni desplazar los paños. La cara termina en el pie más alto ya dibujado y no prolonga ni recalza la fábrica en la ladera. No añade paso o plataforma.

- **Malla:** pasan 45 de 45 controles verticales y 35 de 35 exteriores en ambos bancos CPU. Los impactos oblicuos quedan entre 0,15 y 0,96 m por delante de la cara que se veía a través de la costura. Son diferencias de la malla, no del castillo real. Las 450 mallas previas de fábrica conservan el mismo hash; se conservan también las juntas 180 y 184.
- **Circulación:** misma altura y misma decisión de colisión en **1.142** sondas por banco, distribuidas sobre las cuatro trazas cartográficas próximas (180732342, 1419384285, 1419384288 y 82897967). El pavimento y la superficie pública conservan su huella y alturas. Seis nuevas secciones de colisión corresponden únicamente a la nueva cara; no cambian las anteriores. En una cuadrícula local de 2.401 puntos, tres puntos de la ladera exterior inmediata pasan de libres a bloqueados, fuera de las trazas y pavimentos.
- **Alcance de prueba:** constructor compartido nativo del Atlas progresivo y Simulador, con su marco cartográfico y extracción CPU de colisión. Segundo control CPU con alturas aproximadas del Atlas clásico. Sin medición del espesor o la corona de fábrica.

## Comparativa en los dos visores

![Antes y después de la junta exterior en Armas y Almenara](visita16-armas-almenara-paso-v186-visores.webp)

Cuatro sesiones WebGL2 A/B en WebKit WPE, con dos encuadres reproducidos por sesión y detección de 0 → 4 triángulos en la costura, más dos pruebas de plano. Se comprobó el salto Puerta de Almenara → Foro → Puerta de Almenara en los dos visores. [Registros y posiciones de cámara](visita16-armas-almenara-paso-v186-prueba.json). No son pruebas en el Atlas clásico, WebGPU ni Safari físico.
