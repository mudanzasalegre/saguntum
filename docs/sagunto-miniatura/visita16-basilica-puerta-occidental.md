# Visita 16 · La puerta occidental de la basílica

![Alzado y vista oblicua de los restos de la puerta occidental](../../dist/assets/visitas/castillo/fotos/basilica-puerta-oeste-lectura.webp)

La parada de la basílica incorpora un alzado y una vista oblicua del vano que daba a sus subestructuras. **La luz de 1,20 m, los listeles de las jambas y los cuatro fragmentos de dovelas** vienen del estudio de [Aranegui, Hernández y López Piñol, Ítaca, 1998, figura 2](https://publicacions.iec.cat/repository/pdf/00000451/00000022.pdf#page=10) y del texto y [la fotografía de su lámina 4](https://publicacions.iec.cat/repository/pdf/00000451/00000022.pdf#page=11). El dibujo permite distinguir tres dovelas en un lado y un fragmento en el arranque opuesto. La parte ausente del arco se insinúa a trazos en el alzado; no existe en la malla. La altura de arranque se estima con la escala gráfica; el fondo, el color y los cantos son interpretaciones.

La fotografía de la lámina 4 muestra la puerta de Almenara al fondo. La pieza de primer plano es la de la basílica. La [imagen del Archivo Municipal](https://dialnet.unirioja.es/descarga/articulo/5239230.pdf#page=5) muestra los compartimentos excavados en la década de 1930. El [Plan Director de 2000](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=79) distingue la basílica de las construcciones posteriores erigidas sobre parte de ella; la foto de esa hoja es de la Curia, no del vano. Ninguna fuente confirma por sí sola el estado actual de apertura, profundidad, continuidad ni una ubicación métrica que permita recortar el terreno del Atlas.

## Integración y comprobación

Lámina original en la ficha que comparten Atlas y Simulador, con enlaces a los originales sin redistribuirlos. El [modelo OBJ local](../../research/basilica-puerta-oeste-lectura.obj) tiene 672 vértices, 464 caras y cuatro grupos de fragmentos; está expresado en metros, sin georreferenciar. No toca colisiones, ruta, geometría exterior ni el Site. Se comprobaron índices, caras no degeneradas, hueco central y generación idéntica en dos ejecuciones. Se comprobó también que el panel del Atlas y la galería del Simulador abren la lámina y los enlaces a 390 y 980 px sin desbordamiento, y conservan el paso a la siguiente parada. Son pruebas de los paneles en navegador, no de la app 3D completa. La lámina y el OBJ se regeneran con:

```sh
python research/render_basilica_portal.py lectura.webp --obj lectura.obj
```
