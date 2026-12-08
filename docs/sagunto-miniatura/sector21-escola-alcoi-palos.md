# Sector 21 · Cubierta entre l’Escola y Alcoi, y contraste de dos espacios de calle

## Límite sur: una cubierta baja, no toda la parcela

Se recupera en Atlas la pieza `cat-3457102YJ3935E_part1-0`, **45,92 m²**. El portal ICV l’Escola 28 queda junto a su esquina oriental (E733322,85/N4395512,04); la [fotografía catastral del 30-06-2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457102YJ3935E) muestra el **n.º 9 de Alcoi** en el otro frente. No usar esa foto para modelar la entrada de l’Escola 28 ni inferir su acabado actual.

- [ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733305,4395496,733484,4395589&WIDTH=1193&HEIGHT=620&FORMAT=image/jpeg), [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=default&SRS=EPSG:25830&BBOX=733305,4395496,733484,4395589&WIDTH=1193&HEIGHT=620&FORMAT=image/png) y PNOA 2021: huella irregular y cuerpo estrecho separado al norte. La segunda pieza muestra franjas y cambios de plano; no se ha verificado si es una cubierta cerrada, terraza o pérgola.
- En la pieza baja, 28 celdas históricas ICV 2015 de 1 m totalmente dentro del anillo: 1,89–4,98 m, mediana 3,92 m, ninguna cero. El MDSnE IGN de 2,5 m da 3,0 m en la única celda completa. Se conservan las entradas de Atlas/Simulador de 3,0/4,4 m. No son un levantamiento actual ni se igualan ambos visores por conveniencia.
- Contacto Atlas de 0,00129 m², 0,00280 %, con `cat-3457103YJ3935E_part2-0`. La excepción solo admite esos dos anillos. Se conserva la exclusión de la parte 2 de la misma parcela.
- Otros dos casos: `3657301…part2` junto a Castell 29 y Sang Nova tiene dos celdas completas de 10,56–10,57 m, frente a 12,2 m por plantas en Simulador; se mantiene en espera. En dels Rams, `3458801…part3` de 5,74 m² no contiene una celda completa. La huella OSM `845500511`, aunque cruza el 98,89 % del anillo, no se emitió en Atlas y en la sonda solo hubo terreno, no una cubierta; tampoco hay evidencia suficiente para rellenar el hueco.

## Doctor Palos con Benifairó: el paso existe, no añadir otra calle

Diagnóstico previo al [ajuste visual del paso en ambos visores](sector21-doctor-palos-paso.md). Se mantiene el mismo trazado de circulación.

Las [ortofotos ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733200,4395952,733270,4395996&WIDTH=700&HEIGHT=440&FORMAT=image/jpeg) y [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=default&SRS=EPSG:25830&BBOX=733200,4395952,733270,4395996&WIDTH=700&HEIGHT=440&FORMAT=image/png) muestran el paso transversal a la avenida y otro perpendicular en el brazo sur de Benifairó. En ICV 2025 las franjas inequívocas del primero se sitúan en E733227,1–733232,2 y N4395971,1–4395980,2, con incertidumbre de varias décimas en los bordes. No proyectar pintura en el tramo oculto por sombra. El centro ICV y el de la red no representan dos calzadas.

Atlas desde Benifairó a 1,8 m: adoquín genérico en el sur, sin pintura y sin superficie modelada en las sondas norte y centro del paso; la sonda sur sí alcanza pavimento. El objeto Simulador `13656764176` está en E733230,64/N4395971,68 y solo genera cinco franjas de 2,45 m de longitud: cubre parte del extremo sur, no el paso real entero. `13656764177` es el otro cruce; no trasladarlo. Corregir anchura, material y extremos apoyados de la avenida en un tramo continuo **antes** de redibujar el paso. No mover el eje de circulación, ni deducir rampas y bordillos de la sombra. El [PMUS municipal, p. 118](https://aytosagunto.es/media/fqajumc5/pmus-sagunto-documento-propuestas_compressed.pdf#page=118) da contexto histórico; no mide la rasante ni la pintura actual.

## Plaça de l’Hospital

El desvío de ICV `12027459` sigue el lado peatonal. En el encuadre a pie de Atlas, la sonda E733240/N4395797,70 cae en el [pavimento de la corrección existente](sector21-hospital-pavimento.md) y E733240/N4395801,70 sigue en terreno junto al borde norte, no en la calzada diagonal. Revisar por separado hasta dónde llegan losas y alcorques; no duplicar la plaza con otra calle ni extrapolar el acabado de los 148 m².

## Comprobación y alcance

En Atlas, dos sondas pasaron de terreno a una sola cubierta a y = 78,05 m. La sonda en la parte 2 y los otros diez controles quedaron iguales. El Simulador ya dibujaba la parte baja a y = 79,18 m; comprobada la tesela `6_-2` y la red `3_-1` en WebGL2. La diferencia es entre representaciones, no una cota certificada actual. **123 pruebas de sector aprobadas**, cero errores de página. Se revisaron las cuatro candidatas del sur: una recuperada y tres en espera. Sector 21 abierto. No se toca la red, el Simulador, `main` ni el Site.

![Cubierta entre l’Escola y Alcoi en Atlas, antes y después](sector21-escola-alcoi-comparacion.webp)
