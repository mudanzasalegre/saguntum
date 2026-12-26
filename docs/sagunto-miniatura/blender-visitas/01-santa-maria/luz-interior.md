# SAGUNTUM · Atlas vivo

## Santa María, capillas e iluminación interior

[Recorrido de las capillas](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria/santa-maria-capillas) · [Exterior y cubiertas V31–34](README.md) · [Cámaras de control](../../../../research/blender/santa-cameras.mjs)

### Qué procede de las vistas

En la [vista lateral](../../../../dist/assets/visitas/santa-maria/fotos/capilla-lateral.webp) se distinguen las divisiones horizontales del ventanal y una tracería en la parte alta. La dirección del arco se comprueba desde la [nave hacia la cabecera](../../../../dist/assets/visitas/santa-maria/fotos/naves-altar.webp) y [hacia los pies](../../../../dist/assets/visitas/santa-maria/fotos/naves-pies.webp). En los pilares hay luminarias que se leen a contraluz. Los créditos de cada fotografía figuran en la [ficha de la visita](../../../../dist/assets/data/santa-maria-visit.json).

- [V35](v35-qa.json) conserva las 700 mallas ajenas a la intervención. Se revisan tres superficies. Dos conjuntos nuevos forman los cuatro travesaños, el detalle lobulado y los difusores de dos parejas de luminarias sobre los soportes del Evangelio. Se comprobó la abertura con siete rayos.
- [V36](v36-qa.json) separa las caras interiores de los sillares exteriores en cuatro piezas. Orienta las coordenadas del acabado de alabastro en otras tres. El tamaño de la tracería y la transmisión del vidrio son interpretaciones visuales. Los retornos LiDAR del tejado no permiten medir estos elementos.
- El ojo de la parada de las capillas se desplaza al paso frente al tramo del Evangelio. Se apunta a la bóveda de crucería y a la ventana desde el interior, también en formato vertical. La ficha y las cámaras del simulador usan la misma parada.

### De Blender al navegador

El archivo de trabajo conserva las escenas de Cycles de Arthur. El visor usa Three.js. La iluminación indirecta de proximidad se precalcula sobre las superficies del interior para evitar calcular millones de rayos por fotograma. El [cálculo reproducible](../../../../research/blender/bake.py) combina una segunda parametrización UV, 48 rayos estratificados por muestra, la geometría de los ventanales y las cuatro luminarias. Se calcularon 2.468.004 muestras sobre 34 mallas receptoras.

[Registro V36](v36-luz.json) con las huellas SHA-256. Los dos mapas WebP sin pérdida suman 1.083.342 bytes a 2.048 píxeles por lado o 406.742 bytes a 1.024. Cada perfil carga un par. La textura de piedra y la de alabastro proceden de los materiales empaquetados en el editable. Las imágenes de referencia se usan para la comparación visual.

Las intensidades y la temperatura aparente son interpretativas. Quedan por contrastar con fotografías calibradas los tonos de la piedra a distintas horas, la carpintería y el equipamiento de cada capilla. El soporte geográfico del exterior se conserva en EPSG:25830.

### Repetición

Los comandos continúan el [proceso V34](README.md). Se usan copias privadas, con los archivos de entrada comprobados por huella y con salidas distintas de los originales. Las rutas de `$raw` y `$work` señalan las carpetas privadas indicadas en la [guía del taller](../../../../research/blender/README.md).

```powershell
$tools = "research/blender"
$prev = "$base/01-santa-maria-v34.blend"
foreach ($v in 35,36) {
    $out = "$base/01-santa-maria-v$v.blend"
    & $bin -b --factory-startup --disable-autoexec $prev --python-exit-code 1 -P "$tools/santa-interior-v$v.py" -- "$raw/santa-maria" $out "$work/v$v-qa.json"
    if ($LASTEXITCODE) {throw "Error en V$v"}
    $prev = $out
}
& $bin -b --factory-startup --disable-autoexec $out --python-exit-code 1 -P "$tools/snapshot.py" -- "$work/v36"
& $bin -b --factory-startup --disable-autoexec $out --python-exit-code 1 -P "$tools/maps-santa.py" -- "$work/maps-santa"
python research/blender/bake.py "$work/v36/03" "$work/luz-v36"
python research/blender/santa-web.py "$raw/santa-maria" "$work/v36" "$work/maps-santa" "$work/modelos" "$work/luz-v36"
node research/blender/santa-cameras.mjs
```
