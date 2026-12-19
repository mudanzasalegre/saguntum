# Atlas y Simulador: monumentos reconocibles a cualquier distancia

La panorámica muestra el tejido urbano antes de construir todas las visitas. Un bloque catastral de altura aproximada no sirve como sustituto visual de un monumento reconocible. El detalle completo tampoco debe competir con el arranque en un móvil.

## Punto de partida

`node research/inventory-territory-overviews.mjs .` lee el catálogo y ejecuta los constructores ligeros sin navegador ni WebGL. La referencia de partida (623c6a9) tiene **37 visitas, 34 modelos territoriales distintos y tres grupos con silueta lejana**: Castillo, Alto Horno y Pantalán. Se ven asociados a cuatro visitas porque los recorridos terrestre y marítimo comparten modelo. Esa asociación no certifica que todo lo representado en las dos visitas esté resuelto. El script conserva el orden y señala los alias de modelos; no confunde el modelo de Berenguer con la visita del muro de Diana ni Plaza Major con Santa María.

En el iPhone 13 mini real, el Atlas progresivo carga el 3D. A unos 510 m se ven los bloques genéricos de los monumentos. Al acercarse a Santa María (unos 100 m), se construye la iglesia y los vecinos no se detallan. La ventana de detalle tiene un solo modelo residente en móvil; mantener este límite protege la memoria. El fallo de arranque del Atlas clásico sigue siendo un diagnóstico separado.

## Cómo extenderlo

1. **Primera tanda: Santa María, Casa dels Berenguer y Teatro Romano.** Registrar geometría ligera directamente en la huella ya comprobada. Las formas que deben sobrevivir en pantalla son el campanario y la cubierta de Santa María, los cuerpos de Berenguer y la cávea con el edificio escénico del Teatro. El Teatro antiguo sólo se muestra al elegir esa fase. No excavar terreno ni adelantar interiores desde la panorámica.
2. **Cobertura de las 37 visitas.** Mantener un registro compartido por ambos visores, con un responsable por huella y variantes cuando distintas visitas compartan modelo. Añadir siluetas por grupos: casco de Sagunto, Puerto industrial, costa y paisajes. Los yacimientos bajo rasante y los paisajes no necesitan un edificio inventado: pueden representarse por una entrada, un perímetro documentado, la forma del cauce o la ribera y los hitos visibles. No sustituir huellas ni alzados sin evidencia.
3. **Detalle por escala aparente.** Priorizar lo que ocupa pantalla y el destino seleccionado; anticipar la dirección del movimiento dentro de un presupuesto. Usar umbrales distintos al acercar y alejar para no alternar niveles cerca del límite. Conservar la silueta hasta que el nivel siguiente esté montado; al liberar el detalle recuperar la silueta en la misma transición. Evitar dobles mallas, destellos, huecos y cambios que alteren colisión o navegación. El tejido urbano seguirá este sistema por sectores; el inventario fiel de cada casa es otro trabajo.
4. **Reducir el tiempo hasta que se vea y se pueda mover.** Medir el arranque en frío antes y después con el mismo dispositivo y una red comparable. El código de arranque actual espera 39 JSON editoriales distintos (2.823.658 bytes brutos al medir la rama, no tamaño transferido). Teatro y Castillo suman alrededor de 1,07 MB bruto. Separar un índice mínimo de lugares y paradas de las guías completas y galerías, y priorizar terreno visible más la visita elegida. Conservar enlaces profundos, navegación lineal, cambios de época y modo plano. No esperar atlas, PNG o texturas de interiores para mostrar una panorámica.

## Cuándo aceptar un lote

- Capturas A/B con la misma cámara desde 510 m y unos 100 m, y llegada/alejamiento alrededor del objeto. Comprobar Atlas progresivo y Simulador, con retrato móvil y escritorio. Safari físico y WebKit emulado se registran por separado.
- Verificar la huella exacta reemplazada, las casas vecinas y la malla de terreno. Probar entrada, cambio de parada, vuelta, plano, y estado actual/histórico donde exista.
- Registrar peticiones, bytes transferidos, primer fotograma, posibilidad de navegar, triángulos visibles y tiempo de los fotogramas durante el movimiento. Aceptar una silueta legible sin nuevos modelos completos durante la panorámica, y sin ampliar a ciegas el presupuesto residente. No confundir la reducción en el archivo con una medición de fluidez real.
- Extender el registro sólo con evidencia y pruebas. El recuento de visitas con silueta propia se mantiene separado de las que comparten modelo y de la calidad fotográfica del entorno.
