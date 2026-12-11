# Visita 02 · encuentro de Autonomia con la Plaça Major

Desde las dos caras de la esquina de Autonomia 8 se puede leer ahora una sola explanada adoquinada hasta el pavimento de la plaza. Antes había una cuña de terreno sin pavimentar entre el paramento sur y la línea norte de la plaza. Se completa el hueco con la misma orientación de adoquines y la misma interpolación del terreno que en la plaza. No se modifica la pendiente ni se dibuja un escalón nuevo.

La unión se ajusta a los bordes de Catastro, el cruce cartografiado de [Autonomia](https://www.openstreetmap.org/way/1365045255) y el polígono existente de la plaza. Se cotejan la [ortofoto ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), PNOA 2024 y la [vista de Joanbanjo de 2011](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_de_Sagunt,_Pa%C3%ADs_Valenci%C3%A0.JPG). La vista de agosto de 2022 confirma el enlace pavimentado desde la calle, sin reutilizar imágenes ni extraer mediciones. Hay desagües y franjas en las fotografías, pero aquí no se inventan sus cotas ni se certifica una ruta accesible.

El recorte descuenta las huellas, la calzada, el paso lateral ya hecho y la superficie original. Los cambios se limitan a este encuentro. Se conservan el umbral y el suelo del soportal del Almudín.

## Comprobaciones

- [El encuentro desde la misma cámara en Atlas y Simulador](visita02-autonomia8-encuentro-plaza-visores.webp).
- 108 posiciones de continuidad en seis perfiles y nueve alrededor de la esquina. El pavimento nuevo sigue la rasante heredada y no se superpone a las superficies vecinas en los centros de los 1.711 triángulos no degenerados comprobados sobre terreno de ensayo (unos 38,6 m²). El trabajador usado por el Simulador genera el mismo encuentro en el terreno real del modelo. Los archivos de la maqueta ligera permanecen idénticos.

```bash
node research/validation-plaza-sur/autonomia8/validate-autonomia8-square.mjs
```
