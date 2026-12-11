# Visita 02 · unión del soportal con el carrer de l'Autonomia

Entre las columnas y la calzada quedaba una franja lisa de terreno. Se completa ese tramo con adoquines grises, desde los dos frentes del soportal al pavimento que ya tenía el carrer de l'Autonomia. El nuevo suelo copia la rasante del pavimento vecino. No se añade un bordillo ni se modifican la entrada, la calzada o la geometría del edificio.

## Referencias

- [Ficha municipal 132](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=132), huellas catastrales de Autonomia 8 y cartografía [de la calle en OpenStreetMap](https://www.openstreetmap.org/way/1365045255): se identifica la galería y se conserva la alineación de la calzada adoquinada y su acera.
- Se contrasta el espacio en [la ortofoto ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), PNOA 2024 y, como comprobación visual, a pie en ambos sentidos en agosto de 2022. El despiece y la anchura del borde son aproximaciones; no se reutilizan imágenes de los panoramas. La rejilla transversal se distingue en fotos, pero queda fuera de esta intervención.
- Se evita duplicar superficies: la franja se recorta contra las huellas, la plaza y todas las porciones de calle ya dibujadas.

## Comprobaciones

- [Comparación en Atlas y Simulador](visita02-autonomia8-paso-pavimentado-visores.webp), misma cámara dentro de cada pareja.
- Pruebas sobre 24 posiciones entre el soportal y la calzada y 877 centros de triángulos del tramo nuevo: hay pavimento continuo en las posiciones verificadas, con la rasante heredada y una sola superficie por punto. La maqueta ligera y el catálogo móvil no cambian.
- Las 16 paradas y las comprobaciones del paso entre columnas siguen funcionando.

```bash
node research/validation-plaza-sur/autonomia8/validate-autonomia8-link.mjs
node research/validation-plaza-sur/autonomia8/validate-autonomia8-porch.mjs
```
