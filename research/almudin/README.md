# Dos detalles fotografiados del Almudín

La ficha de Plaça Major 17 del catálogo municipal (PEP, p. 133) identifica el portal en la parcela 3459611YJ3935H. La fotografía de Joanbanjo permite verificar el número, el perfil del arco y la posición del escudo respecto a las hojas. Estos tres puntos fijan la correspondencia con el cuerpo `core-3459611YJ3935H` del Atlas. [Fotografía original](https://commons.wikimedia.org/wiki/File:Portalada_de_l%27Almodi_de_Sagunt,_pla%C3%A7a_Major.jpg)

El original de 4.608 × 3.072 píxeles se tomó el 9 de abril de 2018 y se distribuye bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). La reproducción reducida y los recortes de las hojas y del escudo son adaptaciones con la misma licencia. En la guía se accede a los créditos y al original desde las paradas del portal y del escudo. Las marcas y la pintura de la madera corresponden al estado fotografiado en 2018.

La textura se proyecta en dos superficies recortadas. El arco, la jamba, los soportales y la fachada conservan su propia geometría. La proporción de las hojas y el escudo se estima de la fotografía. El script reutiliza la homografía del rectificador del proyecto con coordenadas de píxel del original. Esta operación permite encajar el detalle en la malla, sin aportar medidas de campo.

Con el archivo original guardado localmente, la orden siguiente reproduce los dos WebP y verifica primero la huella SHA-256 de la revisión de Commons.

```bash
python research/almudin/build-details.py original.jpg dist/assets/almudin
```
