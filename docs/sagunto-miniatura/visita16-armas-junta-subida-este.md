# Castillo · Armas: junta exterior de la subida oriental

![La esquina entre los tramos 183 y 184 en dos ortofotos y el resultado del sondeo digital](visita16-armas-junta-subida-este.webp)

En el vértice entre **183 y 184** (E733635,10 / N4395315,05, ETRS89 zona 30), la fábrica presenta un giro exterior continuo tanto en la [ortofoto ICV/PNOA 2015](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2015-pnoa-de-la-provincia-de-castellon-y-valencia-en-rgb-y-25-cm-de-resolucion) como en la [ortofoto verdadera ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), aunque cambia la sombra. No es el [giro bajo 180 ya corregido](visita16-armas-giro-junta-exterior.md) ni un nuevo diseño de la [subida 184](visita16-armas-arista-subida-este.md).

El candidato une únicamente las secciones finales de los dos paños ya dibujados: **cuatro triángulos**, unos **0,524 m²** de proyección en la coronación de la costura, con el nivel de ambos remates a **136,72 m en la maqueta**. La cara se une desde el pie más alto de las dos secciones (sus pies difieren 0,51–0,52 m en los dos bancos CPU); no prolonga la unión por debajo ni mueve ningún vértice preexistente. No se toca el suelo, el perfil de coronación, los huecos ni las otras juntas.

- **Malla:** antes, 45 de 45 controles verticales sobre el interior del triángulo no tocaban fábrica; después, los 45 encuentran la junta en cada uno de los dos bancos CPU (muestreador del Atlas clásico y territorial común al Atlas progresivo y al Simulador). Los 35 rayos oblicuos exteriores en cada banco topan con la nueva cara de 0,70 a 1,01 m antes, en vez de ver el paño interior. Todas las otras mallas de fábrica conservan el mismo hash y la unión 180 mantiene su registro.
- **Circulación:** las rejillas de pavimento y superficie pública son idénticas. Los 625 controles de suelo en 12 × 12 m conservan su altura y ninguno cae sobre esas superficies de visita. El extractor de colisión territorial añade seis segmentos sólo en la cara del remate; las 61.699 barreras anteriores no cambian. Dos de los 625 controles de la ladera exterior cambian de libre a bloqueado dentro de esa esquina, fuera del recorrido dibujado. No se abre un paso ni se certifica acceso físico.
- **Cota real sin resolver:** en el límite hacia 184 hay un retorno clase 6 a 137,46 m del ICV 2009, a 0,29 m en planta y 0,12 m en vertical de un retorno clase 5 del ICV 2015. Ambos quedan a unos 0,75 m del borde 184, así que no identifican una coronación de 183. Tampoco se utiliza como altura del remate el valor de 133,22 m del antiguo [barrido MDS 2023](visita16-auditoria-silueta-20261216-0550.csv). La junta sólo corrige la continuidad digital demostrada; no adjudica altura de campo, materiales o época.

Lámina ICV y PNOA (IGN/SCNE), CC BY 4.0, recorte y anotación propios. El esquema inferior corresponde a las sondas de la malla, no a una fotografía ni a un render del navegador.

## Comparativa en los dos visores

![La costura antes y después en Atlas progresivo y Simulador](visita16-armas-junta-subida-este-visores.webp)

Cuatro sesiones WebGL2 A/B en WebKit WPE, con dos encuadres reproducidos por sesión y detección de 0 → 4 triángulos en la costura, más dos pruebas de plano. Se comprobó el salto Puerta de Almenara → Foro → Puerta de Almenara en los dos visores. [Registros y posiciones de cámara](visita16-armas-junta-subida-este-prueba.json). No son pruebas en el Atlas clásico, WebGPU ni Safari físico.
