# Sector 21 · La Glorieta: frente y cubiertas sin superposición

El conjunto especial de la Glorieta dibujaba la misma finca por dos vías. El registro OSM `1069373969` superponía un frente y una cubierta a las dos partes catastrales `3560724YJ3936S_part1-0` y `part2-0`. Se conservan las dos partes catastrales, con su frente existente. En la vista a pie desaparece el marco que tapaba parte de un hueco. No se rehace la fachada a partir de una foto ni se certifican los acabados actuales.

## Por qué no se pierde otra pieza

- En EPSG:25830, la unión de ambas partes catastrales cubre 76,84 de los 77,24 m² del contorno OSM (99,47 %). Lo que queda son cuatro franjas discontinuas que suman 0,407 m²; el mayor vértice medido se separa 3,6 cm del contorno catastral. En la ortofoto no se reconoce un techo separado en esas franjas.
- El frente catastral ya existe, mide unos 4,37 m y sus extremos quedan a 2,0 y 2,5 cm de los respectivos extremos del frente OSM. Ninguno tiene portal asociado en ese conjunto. No se añade ni se elimina un vano acreditado.
- El registro OSM y su frente original siguen en el [archivo compartido](../../dist/assets/data/glorieta-buildings.json). El [filtro del Atlas](../../dist/js/atlas-glorieta-overlaps.js) deja de dibujarlos solo si coinciden los contornos, cotas de entrada y frentes revisados, y no aparece un portal asociado. Se conservan su máscara, su ID de exclusión y los [contactos exactos](sector21-exclusiones-cribado.tsv) del cuerpo distinto recuperado en Camí Reial.
- No se cambia el Simulador. Sus [correcciones nativas de la Glorieta](../../dist/assets/territory/glorieta-surroundings.json) ya descartan las dos envolventes catastrales de ese punto: el frente OSM es el que aporta continuidad allí. Quitar el registro del archivo compartido abrió un hueco visible en la prueba de calle del Simulador; se descartó esa variante.

## Comprobación

[Antes y después en Atlas](sector21-glorieta-cubierta-duplicada-comparacion.webp). Se compararon el frente a pie y la cubierta desde arriba. Las dos sondas de [la revisión anterior](sector21-cami-glorieta-travessa.md) pasaron de dos impactos a uno, manteniendo las cotas internas de las partes catastrales, 68,00000 m y 67,18000 m. El control de la finca contigua `cat-3560723YJ3936B_part3-0` da el mismo impacto a 67,98000 m antes y después. La cubierta de Travessa de Sant Ramon también conserva su cota interna. En el Simulador se comprobó la visita `glorieta-reloj` en WebGL2 y se mantuvo el frente existente. Pasaron 114 pruebas de regresión; sin errores de página en las comprobaciones locales.

La [ortofoto ICV 2025 de Camí Reial](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733434,4395767,733477,4395822&WIDTH=645&HEIGHT=825&FORMAT=image/jpeg) y la [foto catastral de la finca](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3560724YJ3936S), EXIF 30/06/2014, son referencias. No se usan como texturas ni como prueba de rótulos, alturas medidas o acabados actuales.

No cambia el cribado de volúmenes omitidos: 30 recuperados, 34 en revisión. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
