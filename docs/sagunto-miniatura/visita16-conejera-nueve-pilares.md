# Conejera · leer la cisterna dels Nou Pilars

La parada de la Conejera incorpora una [lámina con planta acotada y vista 3D separada](../../dist/assets/visitas/castillo/fotos/conejera-nueve-pilares-lectura.webp). Aparece en «Esquemas», antes de las fotos de archivo, tanto en el panel del Atlas como en la galería del Simulador. No es una fotografía ni un nuevo lugar al que pueda entrar el personaje.

## Qué está documentado

- [Manuel Civera i Gómez, *Les cisternes del Castell de Sagunt*, Arse 41 (2007), pp. 173–174 y 177](https://centroarqueologicosaguntino.es/wp-content/uploads/2018/09/339_010_les_cisternes_del_castell.pdf#page=29). El estudio da un recinto ligeramente trapezoidal de 18,56 y 18,72 m de largo por 14,52 m de ancho, nueve apoyos en tres filas, arcadas de 3,27 m y galerías de 4,45 m. La [fotografía interior de la publicación](https://centroarqueologicosaguntino.es/wp-content/uploads/2018/09/339_010_les_cisternes_del_castell.pdf#page=25) muestra pilares, arcos y ladrillo; el autor atribuye los refuerzos visibles a la reforma del siglo XV. No da como probado el origen romano del aljibe.
- En la lámina propia, la posición de cada apoyo es una lectura aproximada del croquis, no una coordenada de excavación. Se muestran sólo dos líneas de arcos ilustrativas. La cubierta y el arranque exacto de cada arco no se restituyen. Ninguna de las alturas se orienta hacia una cota exterior.
- El esquema no se georreferencia ni se conecta con los dos anillos de la terraza. No se toca el modelo de la superficie, el relieve, el recorrido de la visita o la malla de los anillos. Se enlaza el original sin reutilizar sus páginas ni sus fotografías.

El [generador](../../research/render_nou_pilars_conejera.py) conserva las cotas y la forma en un sistema local: puede volver a producir la imagen, un JSON de sus supuestos y un OBJ del corte esquemático. Por ejemplo, con Python, Pillow, NumPy y DejaVu Sans instalados:

```sh
python research/render_nou_pilars_conejera.py --image /tmp/nou-pilars.webp --model /tmp/nou-pilars.json --obj /tmp/nou-pilars.obj
```

## Validación

- Se comparó la imagen generada con la que sirve la galería: 1440 × 1010 px, nueve centros distintos, cinco cotas publicadas y un OBJ local reproducible. Se verificó que el archivo no afirme georreferenciación, cubierta completa, acceso o corte del terreno.
- El renderizador de galerías conserva el HTML previo de las 41 paradas comprobadas del Castillo y del Teatro. El esquema tiene su propia etiqueta, imagen ampliable, texto alternativo y enlace original; no se presenta como fotografía o como permiso de acceso. Se probó el componente de cada visor a 390 y 981 px, sin ejecutar el recorrido 3D completo.
