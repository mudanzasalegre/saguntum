# Fototeca por paradas · piloto de Santa María de Sagunt

En el Atlas, abre la visita de Santa María y selecciona una parada y despliega **Fotografías de esta parada**. Separa las vistas documentales de las de archivo. El panel no mueve la cámara, no cambia el recorrido y conserva las fuentes y la cronología. Las imágenes se cargan bajo demanda y la ficha funciona también en el lector móvil.

La fototeca de Santa María incluye 17 imágenes únicas ligadas a sus 16 paradas. Por ejemplo, **Conjunto** pone una ortofoto del ICV de 2025 junto a una vista de Sagunto de J. Laurent fechada en 1870. El capítulo de **Bóvedas** usa una vista a pie desde dentro; el de **Escalinata** muestra las inscripciones de los sillares reutilizados, no una foto genérica del templo.

En la ampliación se incorporaron también fotos de la Plaça Major, Cavallers, gárgolas y contrafuertes, campanario, esfera del reloj, Sagrari y Casa dels Berenguer. La esfera se distingue del mecanismo antiguo recuperado por el Ayuntamiento: este último se consulta en su fuente de 2026. La imagen de Qoan (2009) registra un momento de la plaza, no sus condiciones actuales.

## Criterio editorial y licencias

- Cada archivo integrado lleva texto alternativo, fecha de toma o intervalo conocido, autor, pie referido al lugar exacto, enlace a la ficha original y licencia. No se reetiqueta como reciente una foto de 2011. Las fotos de Joanbanjo mantienen CC BY-SA 3.0; la fotografía de Laurent está en dominio público y la ortofoto se atribuye al Institut Cartogràfic Valencià, conforme al catálogo CC BY.
- La ficha de Luis Lladó (1920–1936, CSIC, ATN/LLL/0031/2061) y las imágenes de una galería publicada en 2026 se enlazan, sin incorporar sus imágenes al repositorio. Fecha de publicación y fecha de toma no se confunden.
- No se añaden fotos a una parada si no se ha verificado qué lugar muestran ni si su licencia permite insertarlas. Las galerías anteriores del Atlas conservan su propio diseño y datos. Los cambios de fototeca no afectan a las mallas ni publican el Site.

## Cómo continuar

La propiedad `gallery` de cada parada admite `variant: "phototheque-v1"`, `photos` con metadatos individuales y `archiveLinks` para referencias externas sin permiso de copia. Los archivos WebP viven en `dist/assets/visitas/<monumento>/fotos/`. El código compartido sirve a Atlas detallado y lector móvil. Las imágenes de una parada no se precargan al abrir otra.

Al añadir cobertura, priorizar una vista reciente y una foto de archivo si ambas existen y corresponden al sitio. En arqueología, la foto es evidencia de un momento o resto material, nunca de una recreación hipotética.
