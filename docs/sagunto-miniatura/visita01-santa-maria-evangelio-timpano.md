# Visita 01 · Los restos conservados del Portal del Evangelio

La portada norte de Santa María no tiene las figuras que se ven en la foto de 1923. Tampoco tiene un tímpano completamente liso: se conservan un pequeño doselete central abajo de la clave y piezas sobresalientes en la línea inferior. La maqueta distinguía las arquivoltas, pero no esos restos. El ajuste conserva sus siluetas en piedra, con apoyos vacíos, sin reconstruir figuras ni grabados.

![Comparación de la geometría del Portal del Evangelio antes y después, con los apoyos y el doselete](visita01-santa-maria-evangelio-timpano-visores.png)

La lámina se dibujó a partir de las dos versiones de la geometría del templo, con el mismo punto de vista y sin texturas. Es una escena aislada, no una captura de la interfaz ni una fotografía. El modelado adopta proporciones relativas de las fotos; no es una medición de anchura, relieve ni estado de conservación actual.

## Lo que muestran las fuentes

- [Joanbanjo, foto del tímpano, 8 de enero de 2011](https://commons.wikimedia.org/wiki/File:Timp%C3%A0_de_la_portalada_nord,_esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG) y [vista de la portada, 31 de agosto de 2011](https://commons.wikimedia.org/wiki/File:Portada_nord_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG): dos encuadres de un mismo autor permiten distinguir apoyos, huecos y doselete. Se enlazan las fichas CC BY-SA 3.0; la fotografía general ya estaba en la galería. No se han usado píxeles de las fotos en la malla.
- [Otto Wunderlich, 1923, Archivo Wunderlich, IPCE (WUN-05193); figura 1 en ARSE 58, p. 74](https://centroarqueologicosaguntino.es/wp-content/uploads/2025/08/Arse_58-74-89.pdf#page=2): muestra las esculturas y elementos del pretil que hoy no aparecen en las fotos de la misma vista. Se enlaza sin copiar, recortar, colorear ni redistribuir.
- [Historia de la parroquia](https://santamariasagunto.wordpress.com/historia/): documenta la destrucción de esculturas de las portadas góticas en 1936. No explica cada marca del tímpano. No se atribuye el relieve inferior a una figura ni se inventa surtido de sillares.
- [Forner y Palomar, ARSE 58 (2024), pp. 74–75](https://centroarqueologicosaguntino.es/wp-content/uploads/2025/08/Arse_58-74-89.pdf#page=3): las dos lápidas de la escalinata están encastradas en la cara exterior central del pretil, no en las huellas de los peldaños. La galería de Escalinata utiliza esa descripción.

## Alcance y prueba

La capa añade 164 triángulos en una única malla de la portada. Las otras 123 mallas conservan, byte por byte, posiciones, normales, UV y colores. No se mueven puerta, hojas, umbral, muro, rasante, pavimento, planta, cubierta, interiores ni trayectorias de visita. Los 24 rayos probados del vano no chocan con ningún añadido. La parada **4. Portada norte** selecciona el componente de la portada y los añadidos quedan ocultos con el corte interior igual que esa fachada. Las 16 paradas conservan su numeración, fuente y galería; se añade el contraste de 1923 y el detalle de 2011 a esa parada, sin trasladarlos a otra visita.

Prueba reproducible: `node research/test-santa-maria-north-tympanum.mjs`; para verificar además las 123 mallas y los datos de suelo contra la base, se puede indicar `--baseline /ruta/al/santa-maria.js`. Base probada: `baea51570b0427f834594934a7e71597728faea8`. No es comprobación de Safari físico, replanteo de obra ni certificación de acceso.
