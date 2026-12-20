# Alqueria dels Frares · un duplicado visual del testero SW

> **Revisión posterior.** Los dos visores ya ocultan las tres partes catastrales coincidentes al mostrar el edificio detallado. El [cuaderno de paisajes](../edificios/paisajes/README.md#la-alqueria-dels-frares) recoge el resultado actual. Se conserva debajo la prueba inicial.

La prueba WebKit del acceso SW aislado mostró dos fachadas en el mismo sitio: las seis ventanas procedurales ocultaban parte de la puerta, reja y reloj ya modelados. En el sector territorial `9_8`, la huella de la parte catastral `cat-002000100YJ39A_part1-0` se solapa con las cuatro crujías de la Alqueria en **262,68 m² de 263,14 m² (99,82%)**, muestreo de planta a 5 cm. La parte catastral 2, la 3 y los inmuebles próximos no tapan el testero SW y no se cambian aquí.

Se omite **sólo el dibujo de esa parte** mientras el testero SW está visible en el modelo detallado de Marjal. Si el modelo no se carga, se oculta, se retira o no incorpora ese testero, se conserva el volumen catastral. No se elimina su huella física ni el paso se hace transitable. Tampoco se modifica la malla de la Alqueria, el trazado del entorno, la ortofoto ni las ocho paradas; el Atlas clásico no utiliza esta máscara territorial.

`node research/test-marjal-ceacv-visual-claim.mjs` prueba el sector real, el alias único y sus cinco vecinos, la ocultación y retirada, los controles de colisión y la vuelta a la parada CEACV. El worker existente conserva el nombre de la malla documentada, y su reconstrucción aplica el mismo criterio sin editar el bundle.

## Revisión visual

![Testero suroeste antes y después en Atlas progresivo y Simulador 3D. Desaparecen las ventanas del volumen duplicado; la casa dibujada conserva la puerta, el tejaroz, la reja, la ventana alta y el reloj.](paisajes-marjal-alqueria-acceso-sw-capturas.webp)

Comprobado en WebKit/WebGL2 desde la parada CEACV en los dos visores. El duplicado queda fuera del dibujo, pero su punto de control sigue bloqueado; la parte 2 y los cuatro vecinos restantes no se omiten, y el punto exterior sigue siendo transitable. Cargan la ortofoto del patio, el plano esquemático y el enlace a la foto de la guía, sin peticiones externas ni errores JS/HTTP. [Resultados de navegador](paisajes-marjal-alqueria-acceso-sw-qa.json). El alzado sigue siendo interpretativo en medidas y acabados; no se ha probado Safari físico.
