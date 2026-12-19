# Ermita de San Miguel en Carrer Major

[Vista de calle en el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/carrer-major/oeste) · [La cuesta en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/sector/carrer-major/oeste) · [Vista aérea](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/carrer-major/oeste/aerea)

En **Sectores → Sagunto → Carrer Major**, pulsa **Ver la cuesta de Sant Miquel**. En vertical el botón se llama **Ermita**. Desde la esquina se ven la portada y el reloj de sol. Usa **Aérea** para reconocer la forma del tejado y **Foto** para situar la parcela en la ortofoto. **45–53** devuelve la cámara al otro tramo de la calle. El cambio entre visores conserva el tramo y la altura de la vista.

Es un edificio de la capa urbana. El Atlas conserva sus 37 visitas, las paradas, los 18 sectores destacados y la entrada general. La ermita carece de marcador, recorrido e interior visitable.

## Cómo se ha reconstruido

- La [descripción de la UPV, apartado 3.6 e ilustración 8](https://riunet.upv.es/server/api/core/bitstreams/131496f8-7ff0-47c8-a8a4-62196dac42fb/content#page=18) sitúa la ermita en la esquina y documenta los cuatro peldaños, la cúpula de teja y la cruz.
- Para los colores, el zócalo, las ventanas de la cuesta y el cierre curvo se han usado como referencia la [vista de conjunto](https://commons.wikimedia.org/wiki/File:Ermita_de_sant_Miquel_de_Sagunt,_segle_XVIII.JPG) y las [demás fotografías del edificio](https://commons.wikimedia.org/wiki/Category:Ermita_de_Sant_Miquel_de_Sagunt). La [espadaña](https://commons.wikimedia.org/wiki/File:Espadanya_de_l%27ermita_de_sant_Miquel_de_Sagunt.JPG) tiene un vano abierto y una campana suspendida.
- El [reloj de sol de 1794](https://commons.wikimedia.org/wiki/File:Rellotge_de_Sol_a_l%27ermita_de_sant_Miquel_de_Sagunt.JPG), el [dintel de 1746](https://commons.wikimedia.org/wiki/File:Ermita_de_sant_Miquel_de_Sagunt,_llinda_amb_inscripci%C3%B3.JPG) y la [carpintería de la puerta](https://commons.wikimedia.org/wiki/File:Ermita_de_sant_Miquel_de_Sagunt,_porta.JPG) se han dibujado de nuevo. El cuadrante es decorativo. Los rótulos, la grafía, la cerámica y los acabados son interpretaciones simplificadas. La aplicación no incorpora las fotografías de referencia.
- La planta se apoya en la parte catastral `cat-3758309YJ3935H_part1-0`, presente en la [cartografía del Atlas](../../dist/assets/data/cartography.json) y el [sector 7_-2](../../dist/assets/territory/b/7_-2.json). La fachada mide unos 7,74 m entre los extremos ETRS89 / UTM 30N (733615,43 m E, 4395680,59 m N) y (733622,43 m E, 4395677,29 m N). La ubicación se ha contrastado con la [ortofoto ICV de 2025](../../dist/assets/territory/edificios/carrer-major.jpg), con [procedencia y licencia](../../research/regional-buildings/sheets.json).
- El modelo de superficies del ICV de 2015 en la hoja 0668 sirve de referencia para el volumen. Las alturas de la cúpula, el campanario y los remates son aproximadas. El pavimento sigue el relieve de cada visor. Es una reconstrucción visual a escala de calle, sin precisión de levantamiento arquitectónico.

## La esquina en los dos visores

| Atlas | Simulador | Cubierta desde el Atlas |
| --- | --- | --- |
| [![Vista de la portada y el reloj de sol](sant-miquel/atlas.png)](sant-miquel/atlas.png) | [![Vista desde el encuentro de las dos calles](sant-miquel/simulador.png)](sant-miquel/simulador.png) | [![Tejado, cruz y espadaña](sant-miquel/aerea.png)](sant-miquel/aerea.png) |

## Verificación

La [geometría común](../../dist/js/sagunto-sant-miquel.js) sustituye exclusivamente la parcela indicada. El Simulador conserva su contorno de colisión y retira también las fachadas genéricas cercanas de esa parcela. El móvil usa menos subdivisiones y conserva la volumetría, los huecos y las pinturas.

`node research/test-sant-miquel.mjs` comprueba ambas proyecciones, la geometría, los encuadres y las rutas. Con el servidor de `dist/` en el puerto 8000, `node research/mobile-atlas/sector-visits.mjs http://127.0.0.1:8000/ chromium mobile street` recorre ambos tramos, la foto, el cambio de altura y la vuelta entre visores.
