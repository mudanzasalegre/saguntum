# Almenara · la ruina del borde meridional

La parada «Almenara: ruinas meridionales» incorpora una ortofoto del lugar exacto. En ella se distinguen el muro largo al norte, el fragmento más corto que tiene detrás y el sendero curvo que rodea la ruina por el sur. No se usa una foto genérica de la puerta, el Foro o los vestigios orientales vecinos.

En el modelo, la coronación del muro norte se lee ligeramente más clara que la fábrica vertical. El cambio se limita a ese tramo. La foto orienta la lectura del remate, no calibra el color de la piedra: el sol y la sombra contribuyen a esa diferencia. No cambia la huella, las alturas, el volumen, los retornos bajos, la apertura, el terreno, la navegación ni la física. No se reconstruye una cubierta ni se atribuye a los restos un uso de la documentación militar.

![Contraste del mismo modelo a la misma escala](visita16-almenara-ruina-sur-contraste.webp)

## Documentación y límites

- [ICV · Ortofoto verdadera de Valencia 2025](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), vuelo 30 de marzo–24 de mayo, resolución nativa 15 cm, Creative Commons Attribution. © Institut Cartogràfic Valencià · Generalitat Valenciana. La galería guarda un recorte RGB ampliado sin retoque, no una textura nueva. [Recorte WMS original](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:4326&BBOX=-0.27634,39.675865,-0.27482,39.67700&WIDTH=875&HEIGHT=845&FORMAT=image%2Fjpeg).
- La huella que la identifica en el modelo es `733215260` (foco −0,275907; 39,676046). No confundirla con los dos recintos pequeños `733215261` y `733215262`. El [Plan Director municipal](https://aytosagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=110) describe volúmenes adosados al lienzo pero no individualiza un uso para esta huella.
- La foto frontal 671 del reportaje *Recorriendo Europa* se descartó para esta parada: no se pudo registrar ese encuadre con dos referencias comunes del terreno. El enlace publicado del Mirador 360° de Dielmo devuelve 404. La ortofoto sí está geolocalizada; aún no hay una foto a pie inequívoca ni mediciones de altura.

## Validación de esta iteración

Comparación de las salidas de los constructores con la cartografía y el relieve del Atlas: 15.744 triángulos brutos (completo) y 11.315 (ligero) conservan sus posiciones exactas; solo cambia el tono de los 30 triángulos ascendentes del remate. Las dos funciones afectadas, extraídas del bundle real del Simulador, reproducen el mismo cambio limitado: 816 triángulos comprobados sin mover vértices. Mismo número de llamadas y triángulos visibles en la prueba WebGL aislada (4 / 486). La plantilla real de la parada y el bloque de fototeca del Simulador abren la imagen y el enlace WMS a 390 y 980 px. Las 25 paradas del Castillo tienen ya al menos una imagen o un enlace de archivo; eso no equivale a 25 fotos a pie ni cierra el refinamiento. No es una prueba integral del Site público.
