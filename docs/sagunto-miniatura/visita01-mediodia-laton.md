# Santa María · Punteado en la puerta del Mediodía

En la parada 06, el latón de la puerta mostraba motas negras sobre relieves y junta. Las pilonas no las introdujeron: la zona de la puerta era idéntica antes y después de añadirlas. El [detalle fotográfico de Joanbanjo](https://commons.wikimedia.org/wiki/File:Portalada_sud_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG) documenta el relieve de la portada, que se conserva.

En la prueba de diagnóstico, desactivar temporalmente la recepción de sombras no quitaba las motas; desactivar temporalmente el mapa sí. Un ensayo independiente en un renderizador por software reprodujo el defecto incluso con un mapa blanco opaco y UV constantes. El ajuste deja el filtrado anisotrópico en 1 sólo para el mapa de latón de esa puerta: conserva el mapa, el filtrado trilineal, los mipmaps, el color y las sombras. No modifica mallas, luces, cámaras, colisiones, otras texturas ni paradas.

En cada visor desaparecieron 1.523 píxeles negros en el encuadre desde la placeta y 212 desde la cabecera, sin nuevos píxeles negros en esas zonas. Los controles de piedra y umbral quedaron idénticos. Comparar el candidato con un control sin mapa comprobó que la modulación inferior sigue siendo visible. Las cuatro sesiones de WebKit verificaron también inicio → parada 06 → 07 → inicio → 06, sin archivos ausentes ni errores JavaScript. Estas cifras corresponden a esos encuadres de prueba en WebKit emulado; no son una medida en Safari físico ni WebGPU.

[Antes y después en Atlas y Simulador](visita01-mediodia-laton-visores.webp)

La regresión conjunta sobre el árbol combinado pasó 34 controles de parada: 16 en 2D y 18 en WebGL2, incluido el regreso del Teatro a su estado actual en ambos visores. El Simulador se comprobó también con dos fotogramas de la vista general antes de abrir una visita.
