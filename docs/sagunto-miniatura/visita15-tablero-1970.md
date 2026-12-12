# Visita 15 · El hormigón de la plataforma anterior a 1990

![El tablero de 1970, antes y después del ajuste de material, con el canto en primer plano](../../dist/assets/visitas/theatre/fotos/teatro-tablero-1970-contraste.webp)

En «Antes de la reforma», el tablero de 1970 y su canto claro se distinguen ahora del frente bajo y la mampostería de la trasera. Antes el tablero era casi uniforme y el canto usaba el mismo tono oscuro que el frente. Se añadió una textura leve de hormigón y una proyección independiente del borde vertical; los cinco peldaños comparten el acabado. No se alteró el perímetro, la plataforma, el aire bajo ella ni el Teatro actual.

## Contraste documental

- [Dossier de la Universitat de València, p. 6](https://parnaseo.uv.es/blogtheatrica/wp-content/uploads/2008/02/Dossier-Visita-Teatro-Romano-de-Sagunto.pdf#page=6): panorámica en blanco y negro con tablero, escalones y borde exterior.
- [Fundación Arquia, p. 6](https://fundacion.arquia.com/files/public/media/NmdNhaVFnqAh8SgaS4cCRV69rKs/MzU1NjE/MA/f_pdf.pdf#page=6): en la panorámica en color se lee una franja clara de separación entre los planos de la plataforma y el apoyo de piedra. No consta la fecha individual de la toma y no se toma la iluminación como color medido.
- [Memoria de Prósopon, 2007, p. 82](https://prosopon.es/wp-content/uploads/2024/02/m7.pdf#page=82): otra publicación de una vista anterior a la rehabilitación. En el encuadre aparecen elementos lineales en el borde; la comparación no fija su altura, función ni si eran un elemento permanente. No se reconstruyen, ni se añaden cerchas, focos, manchas o juntas copiadas de la imagen.
- [Levantamiento de Almagro, sección B AA-013_08](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_08): la referencia de la geometría anterior se conserva, no se usa el acabado para modificarla.

Las vistas de archivo se enlazan, no se redistribuyen. La textura es original; el matiz exacto, el desgaste y la cota absoluta siguen siendo aproximaciones.

## Comprobaciones

Las dos aplicaciones usan el mismo ensamblador histórico. Se ejecutó ese ensamblador con el relieve regional de 2 m: 39 mallas, 30.307 posiciones, normales e índices intactos. Se repitieron 546 rayos de altura sobre plataforma y entorno inmediato, sin diferencia en la cota, y se verificó la proyección no degenerada del acabado y la liberación de las dos texturas. El acabado cambia en siete mallas (tablero, canto y cinco peldaños, con dos texturas); ni terreno, ni posición de vista del aditus, ni recorrido se mueven. La prueba repetible `node research/validate-theatre-pre-reform-concrete.mjs` comprueba además 620 puntos sobre el tablero y el mapeado de las siete mallas. La lámina muestra el tablero aislado, no una captura de ambos visores completos. No se publicó el Site.
