# Visita 16 · La cisterna del flanco norte del foro

![Planta y corte interpretado de la cisterna norte, con medidas y rebosadero](../../dist/assets/visitas/castillo/fotos/cisterna-norte-corte.webp)

La parada permite ver el depósito en planta y en un corte 3D original. Se reproducen la **planta oblonga de 6 × 2,90 m, los 4 m de profundidad y el rebosadero de 30 × 34 cm** atravesando el muro oriental de 1,20 m. La curva de los extremos, el estrechamiento y la posición exacta del rebosadero no pretenden ser un levantamiento. El material interior representa el revestimiento hidráulico de cal y arena descrito sobre la piedra.

La [planta de Carmen Aranegui, figura 1](https://rodrick.uv.es/rest/api/core/bitstreams/782239a3-8e2d-43a5-810d-0e6fffb57f35/content#page=2) sitúa la cisterna, el muro de apoyo y la batería posterior en el sondeo de julio de 1983. La [sección de la figura 2](https://rodrick.uv.es/rest/api/core/bitstreams/782239a3-8e2d-43a5-810d-0e6fffb57f35/content#page=3) muestra el perfil y el rebosadero. Las figuras no dan un contorno georreferenciado ni el estado actual. La [discusión del relleno](https://rodrick.uv.es/rest/api/core/bitstreams/782239a3-8e2d-43a5-810d-0e6fffb57f35/content#page=7) lo describe como una colmatación sin estratificación interna en lo excavado; la lámina se deja vacía para que se lean la forma y el revestimiento y **no** inventa capas separadas, agua, techo ni acceso. La cisterna norte no es la gran cisterna sur ni la de Nueve Pilares.

## Integración y comprobación

Se incorporó la lámina al panel que comparten Atlas y Simulador, con enlaces directos a las figuras del PDF. No se copia la imagen original ni se altera la geometría del mundo, las colisiones o la ruta. El [OBJ local de lectura](../../research/cisterna-norte-corte.obj) es reproducible, con 898 vértices, 214 caras y las unidades en metros. Se comprobaron índices, caras no degeneradas, volumen nominal y ancho, altura y recorrido teórico del tramo del rebosadero. Veinticinco rayos pasan por el conducto representado y cuatro controles exteriores quedan bloqueados. La repetición de la generación produce los mismos bytes. Los paneles de Atlas y Simulador se probaron en navegador a 390 y 980 px: imagen, enlaces, ancho y siguiente parada. No es una prueba de la escena 3D completa. No se publica el Site.

```sh
python research/render_cisterna_norte.py lectura.webp --obj lectura.obj
```
