# Visita 01 · Santa María de Sagunt: sillería interior de las naves

En las vistas de 2011 hacia los pies y de una capilla lateral se distingue la piedra gris de pilares y arcos, con juntas legibles, frente a los paños claros de las bóvedas. Antes, los pilares y arquerías interiores usaban el mismo acabado pardo uniforme que buena parte del edificio.

## Cambio de la maqueta

- Sillería de caliza gris con variación de hiladas, tamaño y bordes, y juntas de mortero visibles. Se distinguen el fuste, el encuentro de las arcadas y las dovelas en sombra. No se asigna a cada piedra su posición fotográfica.
- En los pilares octogonales, la textura da una vuelta continua a cada pieza. Antes se proyectaba desde un eje fijo y algunos paños quedaban estirados verticalmente. No se movió ni se añadió ningún soporte.
- El acabado procede de dibujo procedural; no se reutilizaron fotos como mapas. Afecta a pilares, arcadas, frentes y machones de capillas **interiores**. No cubre testeros ni fachadas compartidas con el exterior, el pavimento, la cubierta o la cabecera. La transición de esos materiales y las bóvedas de cada capilla se revisan aparte.

## Fuentes de contraste visual

- [Joanbanjo, vista hacia los pies, Wikimedia Commons, 31 agosto 2011](https://commons.wikimedia.org/wiki/File:Església_de_santa_Maria_de_sagunt,_vista_cap_als_peus.JPG).
- [Joanbanjo, capilla lateral, Wikimedia Commons, 31 agosto 2011](https://commons.wikimedia.org/wiki/File:Capella_lateral_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG). La identificación individual de la capilla no se deduce de la imagen.
- [Galería interior publicada en 2026](https://www.recorriendoeuropa.es/2026/09/iglesia-de-santa-maria-sagunto-valencia.html): «Nave central hacia nave del Evangelio» y «Nave de Epístola». Se usa para contrastar la relación entre vanos, pilares y bóvedas, no para extraer textura ni medir una junta.

## Validación

- [Antes y después en Atlas y Simulador](./visita01-santa-maria-silleria-naves-visores.webp) con iguales posiciones de cámara. WebGL2; fila Atlas capturada desde el constructor 3D del visor, fila Simulador desde la ruta de visita.
- Posiciones, normales y colores de vértices sin cambios respecto a la base; 91 lotes intactos y siete lotes de sillería y seis de dovelas con el nuevo acabado. Solo cambian las coordenadas de aplicación de textura de los pilares intervenidos. Se conservan cámaras, 25 vanos, 16 paradas y conmutación de lectura histórica.
- El worker de producción carga el mapa de sillería en los cuatro componentes y mantiene los datos de bóveda, retablo y alabastro. El modelo móvil ligero, el entorno exterior, el Site y Unreal no cambian. La visita 01 permanece abierta.
