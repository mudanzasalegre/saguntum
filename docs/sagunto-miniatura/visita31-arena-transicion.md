# Paseo del Pantalán · Franja de arena antes de la escollera

Los vuelos del ICV de [2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG:4326&BBOX=-0.21255,39.65320,-0.20880,39.65582&WIDTH=1400&HEIGHT=1270&STYLES=&FORMAT=image/jpeg&LAYERS=2024CVAL0025_RGB) y [2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG:4326&BBOX=-0.21255,39.65320,-0.20880,39.65582&WIDTH=1400&HEIGHT=1270&STYLES=&FORMAT=image/jpeg&LAYERS=2025PVAL0015_RGB) muestran arena continua después de la calistenia. El recorte se compara con el quiebro del pavimento y el comienzo de los bloques persistentes, no con la línea variable del agua. Las fotos aéreas no prueban una pasarela ni un acceso peatonal.

Se retiran 36 rocas generadas por la maqueta de una franja anterior al dique. El terreno, el agua, el tablero, los cierres y el comienzo de la escollera se conservan. La etapa de la Cinta y el recorrido marítimo no cambian.

![Antes y después en Atlas y Simulador](visita31-arena-transicion-visores.webp)

**La colisión local sí cambia.** En una rejilla de 24.321 nodos por constructor, 931 posiciones dejan de estar bloqueadas por las rocas retiradas. Se puede recorrer más arena desde la playa que ya estaba abierta, no desde el tablero: las 256 transiciones de control entre tablero y terreno conservan el mismo resultado. En la marcha probada en ambos visores, el personaje se detiene en el mismo borde antes y después; el siguiente paso baja unos 2,78 m en el modelo, sin barrera nueva.

[Pruebas](visita31-arena-transicion-prueba.json): comparación de escenas y marcha antes/después, ida a Cinta y regreso a Juegos, y seis sesiones con el resto de la rama. WebKit emulado, no comprobación en Safari físico ni certificación de acceso real.
