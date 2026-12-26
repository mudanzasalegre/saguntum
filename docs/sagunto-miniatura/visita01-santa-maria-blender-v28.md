# Santa María · V28 · Encuentro con la Plaça Major

El frente inmediatamente junto a Santa María (números 7–8 y 9 de Plaça Major) ya no aparece en el estudio Blender como dos bloques genéricos con ventanas uniformes. Recupera el modelo nativo compartido del Atlas actual: dos plantas altas, cuatro ejes, balcones diferenciados, soportales abiertos, pilares, puertas interiores del porche, cubiertas y el pavimento de adoquín. Las habitaciones privadas no se modelan.

[Comparativa desde la plaza y desde arriba](visita01-santa-maria-v28-plaza-frente-sur.webp) · [Pruebas reproducibles resumidas](visita01-santa-maria-v28-plaza-frente-sur-qa.json).

## Fuentes y propiedad única
- Base v97, main 2ce6cc4d941b67218998dd92cbd0247557aab26b. plaza-mayor-context.json y plaza-santa-maria-ensemble.js asignan exactamente los dos frentes (3558302YJ3935N y 3558301YJ3935G) a una única instancia compartida. Los ocho cuerpos genéricos anteriores se sustituyen, no se apilan.
- Se conservaron las fuentes originales del contexto de Santa María para obtener un diferencial exacto del worker: 1.176 triángulos genéricos retirados y 65 mallas nativas incorporadas, incluidas las cubiertas. Todas las modificaciones de V21/V22 quedan fuera de ese diferencial.
- Catálogo de protección municipal, documentación del frente sur de 2010/2011 y fotografía de 2019 (fuentes enlazadas en [revisión de Plaça Major](visita02-placa-major-revision-a-fondo.md)). Las nuevas [fotos municipales de septiembre de 2026](santa-maria-contexto-placa-major-fotos-20260929.md) contextualizan otros frentes, no certifican el detalle de estos dos números.
- Huellas catastrales registradas EPSG:25830 y retornos CNIG 2023 clase 6. Se ajustan tres superficies del nº9 a planos directamente medidos; el acabado de fachada y la sección exacta de pretiles y ornamentos siguen interpretativos.

## Ajustes métricos y control de terreno
- Nº9 cuerpo 2 (37 retornos), RMS de 0,932 a 0,012 m; cuerpo 3 (154), 0,499 a 0,079 m; cuerpo 4 (104), 0,716 a 0,022 m. Se conservan huecos, balcones, carpinterías, planta y la geometría no intervenida. No se declaran medidas exactas de cada teja o pretil.
- Los 744 puntos del frente compartido tienen ahora propietario nativo, sin rayos de la geometría genérica anterior ni pérdidas. Los otros 6.281 puntos se conservan idénticos al transferir. Los ajustes individuales conservan todos los retornos de control ajenos.
- El pavimento actual aporta 3 mallas y 19.316 triángulos, sin solapamiento significativo con el adoquín vecino de Santa María: se sustrae la huella exacta del relieve viejo (1.532,629 m²) y se amplía sólo su borde con el mismo muestreador v97. La ortofoto PNOA de extensión procede del mismo tile y conserva píxel a píxel el recorte anterior.
- 24.518 rayos bajo el pavimento nuevo, ninguno vuelve a atravesar la antigua malla de terreno. 69.030 rayos de control fuera conservan la superficie (diferencia máxima 0,016 mm). La extensión pasa 4.194 pruebas en nodos interiores, 337 vértices de borde exactos y 17.901 rayos subcelda. 695 mallas originales ajenas al terreno conservadas exactamente, incluidas las del interior.
- Se conserva el primer intento V23 sin cubiertas como fallo y se documenta la corrección V24 antes de los ajustes. El primer control de extensión V28 encontró 307 rayos en el límite externo del recorte que el BVH no interceptaba; la comprobación independiente exige todos los vértices de borde y las posiciones interiores/subcelda exactas, sin tolerar huecos en el interior.

**Límites:** el nº7–8 y cuerpos de cubierta heterogénea siguen pendientes de afinado adicional; la recreación de Santa María y todo su contexto no es un levantamiento certificado. El suelo y su continuidad digital se contrastan, no se certifica accesibilidad efectiva. El modelo Blender V28 queda editable y separado; no reemplaza todavía los propietarios, navegación, LOD ni colisiones de la v97 publicada. No se empieza la visita 02: se resuelve un borde común de la visita 01.
