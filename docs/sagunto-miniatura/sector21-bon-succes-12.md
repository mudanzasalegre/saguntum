# Sector 21 · Frente de Bon Succés 12

En la celda **B3** se reconstruye el tramo bajo de ladrillo, la persiana cerrada del garaje al sur, la ventana estrecha con reja, el portal separado hacia el norte y el balcón de dos barras claras sobre una banda saliente. Son detalles sobre los volúmenes del modelo, no una sección medida. La parte alta que queda tapada por el contraluz no recibe vanos nuevos. No se toca el n.º 14 ni se modela el interior del garaje.

La [fotografía catastral de la parcela 3259428YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3259428YJ3935G) lleva fecha EXIF **30/06/2014** y muestra el número, el acceso y la persiana. Los dos encuadres de Street View de julio y diciembre de 2018 desde el lado contrario permiten distinguir el edificio del 14 y el 10; en uno el garaje está abierto y en el otro cerrado. Se conserva solo la lectura exterior que confirma Catastro. La geometría no procede de Street View y no se reutilizan píxeles de ninguna de las fotos. No se certifica el estado actual.

## Registro de las caras

| Visor | Parte | Cara exterior (índice de anillo) |
| --- | --- | --- |
| Atlas | `cat-3259428YJ3935G_part1-0` | 0, tramo sur hasta la junta (~5,81 m en UTM) |
| Atlas | `cat-3259428YJ3935G_part3-0` | 3, tramo norte (~3,09 m en UTM) |
| Simulador | `cat-3259428YJ3935G_part1-0` | 16 y 0, extremos expuestos del cuerpo sur |
| Simulador | `cat-3259428YJ3935G_part2-0` | 2, cuerpo exterior de ~3,13 m |
| Simulador | `cat-3259428YJ3935G_part3-0` | 4 y 0, tramo norte |

El frente exterior del cuerpo 2 queda por delante del tramo 17 del cuerpo 1 en el Simulador. No se repiten la persiana o los huecos en esa cara posterior ni se cambia el escalón de cubierta entre cuerpos. Las bandas del alzado se recortan por cara y el zócalo sigue el contacto existente. Se conservan las huellas, la cubierta, la rasante, la acera, la red y la colisión.

## Comprobación

![Antes y después, con vista oblicua de comprobación en Atlas y Simulador](sector21-bon-succes-12-visores.webp)

Se comprobaron los mismos tres encuadres de cámara en Chromium/WebGL2 por visor. En la prueba del trabajador del Simulador cambian solo los tres cuerpos previstos en la tesela de **3.319 partes**, sin cambios en la vista general ni en las cubiertas. Pasan **219 pruebas** de los sectores 20 y 21, incluidas las tres nuevas de selección, ausencia de rangos duplicados y límites de las mallas. No es una prueba de accesibilidad, WebGPU ni de móvil real.

Es una mejora puntual de B3. El sector 21 sigue abierto.
