# Soledad y Portalet: formas de barrio a distancia

Corte evaluado: `5f8cf06d87506af5b4dadf809e4d33d670adc8e9`. El cambio siguiente a `bdf5b8c` sólo modifica la escena y el inventario del Marjal; el módulo de siluetas de partida no cambia. Este lote sólo modifica el módulo territorial de siluetas, usado por Atlas progresivo y Simulador. No rehace la visita, la portada, la geometría urbana normal, el relieve, la colisión, el orden ni los enlaces de parada.

## Qué se sustituye, y por qué

- **Ermita de la Soledad (Calvario).** Se toma la huella OSM `733104780` y la sección de `calvario.js`: fachada ocre de hombros cóncavos, nave a dos aguas (+6,15 m al alero, +7,70 m a la cumbrera sobre el umbral), capillas laterales más bajas, ábside irregular y espadaña de un vano con cruz. Se retira visualmente sólo la extrusión única `cat-46222A08300042_part1-0`; 92,08/112,76 m² de ese rectángulo irregular se solapan con el modelo detallado. El excedente continuo de 20,37 m² al sur del ábside no es una continuación visible de la teja en la ortofoto. No se termina con otro bloque ni se afirma que no exista fábrica baja en el terreno. Quedan intactas estaciones, cipreses, terrazas, bancales y la colisión que ya tenía el mapa, incluida la parte genérica no revisada.
- **Portalet de la Sang.** Sólo el muro `osm-733421700`, que coincide con el 97 % de la huella registrada de esa pieza. Se conservan su eje, dos jambas, la corona, el arco de medio punto y el espesor de la lámina según el constructor `juderia.js`. El hueco real en la malla llega hasta el terreno, sin tapa ni umbral ficticio. Las dimensiones son las interpretadas en la visita (2,48 m de luz y 3,55 m de alto); no sustituyen un levantamiento. No se reclaman las dos casas adosadas. El LOD no deduce ni autoriza un recorrido físico; conserva la navegación del nivel anterior y el detalle se encarga de la visita al seleccionar.

![Soledad, contraste en planta](./silueta-soledad-huellas.png)
![Portalet, contraste en planta](./silueta-portalet-huellas.png)

Cian: huella de la visita basada en OSM; naranja: extrusión que sirve el tejido territorial. Base de ambas láminas: Institut Cartogràfic Valencià, Ortofoto verdadera 2025, CC BY. El recorte parte del raster del Atlas, remuestreado a aproximadamente 0,50 m/píxel; el aumento de pantalla no es resolución adicional. En ningún caso el color prueba por sí solo cotas o un acceso.

## Coste y comprobaciones

Dos mallas de vértices sin texturas, sin nuevas sombras, un grupo cada una: 283 triángulos Soledad y 106 Portalet (389 total), 6.382 B de JS existentes añadidos, 2.283 B equivalentes gzip local. No se incorpora ningún recurso de visita al arranque. Las láminas se guardan fuera de `dist`.

En el relieve de Sagunto del propio Atlas: 2.341/2.341 rayos verticales dentro de la huella conservan la figura de la ermita y 0/328 del saliente posterior suprimido vuelven a poner cubierta. El vano real del Portalet pasa 578 rayos en ambos sentidos y retiene dos jambas y corona con intersección. Los 1.250 sondeos de `safeToWalk` y todos los bits de reemplazo de colisión del sector 6_-2 se comparan con el binario base; únicamente cambian dos IDs visuales. Se comprueban también los edificios contiguos y los cinco sustitutos anteriores. Los enlaces profundos en plano 2D no abren WebGL ni requieren modelos.

Para repetir la prueba CPU del árbol candidato `dist` contra una base congelada:

```sh
node research/mobile-atlas/territorial-silhouettes-calvario-portalet.mjs /tmp/atlas-base/dist --before > /tmp/soledad-portalet-base.json
node research/mobile-atlas/territorial-silhouettes-calvario-portalet.mjs /tmp/atlas-base/dist --compare /tmp/soledad-portalet-base.json
node research/mobile-atlas/territorial-silhouettes-sacred.mjs /tmp/atlas-base/dist
```

### Comparación WebGL2

![Comparación con la misma cámara: Soledad a 505 m y Portalet visto de frente](./siluetas-soledad-portalet-comparativa.webp)

Pasaron **13 casos WebGL2** en WebKit móvil emulado (375×664, DPR 3) y **2 casos en plano**. La Soledad se distingue desde 505 m sobre el terreno (524 m de alcance de cámara) y vuelve al modelo completo en la parada de fachada. El Portalet se distingue desde la misma cámara fija contra la extrusión anterior, a 22 m en oblicuo y a 10 m desde el lado oeste (comparativa frontal). Al pasar de la Ermita de la Sangre al Portalet, en las 36 muestras no desapareció ni se duplicó el modelo, y se mantuvo el límite de un monumento detallado residente en móvil.

En las cuatro panorámicas de inicio de control/candidato no se solicitaron ni constructores/contextos/plan de estas dos visitas ni los tres JSON diferidos de Teatro y Castillo antes del primer fotograma. Sí llegan, como antes, los dos documentos editoriales compañeros que sostienen enlaces. Con una órbita dirigida a Calvario, ambos cortes precalientan su detalle por la estrategia ya existente sin hacerlo residente. Nada de lo anterior mide tiempo de red real ni valida Safari físico.

[Registro de geometría, colisiones y WebKit](siluetas-soledad-portalet-qa-webkit.json).
