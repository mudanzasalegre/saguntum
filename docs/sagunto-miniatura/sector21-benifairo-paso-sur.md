# Sector 21 · Paso del brazo sur de Benifairó

Este paso está en **Carrer Benifairó**, al sur del [paso transversal de Doctor Palos](sector21-doctor-palos-paso.md). No se añaden bandas al de la avenida. Se representa por separado en Atlas y Simulador, con cinco trazas ligeramente oblicuas de unos 4,5 m de largo. Frente al símbolo genérico de 2,45 m de longitud de columna en el Simulador, el conjunto se desplaza hacia poniente aproximadamente 1,4 m. Los extremos no son un levantamiento de precisión.

## Evidencia

- Recorte EPSG:25830 E733200–733270 / N4395952–4395996: [ICV 2025, ortofoto a 15 cm de origen](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733200,4395952,733270,4395996&WIDTH=700&HEIGHT=440&FORMAT=image/jpeg), [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=default&SRS=EPSG:25830&BBOX=733200,4395952,733270,4395996&WIDTH=700&HEIGHT=440&FORMAT=image/png) y [PNOA 2021](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2021&STYLES=default&SRS=EPSG:25830&BBOX=733200,4395952,733270,4395996&WIDTH=700&HEIGHT=440&FORMAT=image/png). El tamaño de petición de 10 cm/píxel no mejora la resolución de origen.
- ICV distingue cinco crestas entre columnas 191–227 aproximadamente en las filas 274–282, y sus trazas visibles siguen desde en torno a la fila 255 hasta la 300. Son puntos dentro de las bandas, no aristas. Al norte hay reflejos, y en PNOA las cubiertas y la sombra ocultan las bandas orientales en parte. Se contrasta la continuidad de las bandas visibles, no se usa el polígono del símbolo del Simulador como fuente ni se presume medir todo en las tres tomas.
- El [registro de extremos y anchuras](../../dist/js/sagunto-benifairo-crossing.js) se apoya en una superficie visual de 26,37 m², con transición desvanecida sobre el firme existente. La traza más occidental supera el ancho nominal del modelo; el soporte culmina bajo el área de pintura en vez de ensanchar todo Benifairó. Hay al menos 0,21 m de separación entre este soporte y el de Doctor Palos y 2,16 m a la huella de edificio más cercana en la tesela. No se modifica la topología, colisión, circulación, rasante ni se añaden bordillos o rebajes.
- En la red 3_-1, el objeto 13656764177 sólo se omite si coincide con la marca y el brazo 162952062:0 esperados y el nuevo grupo se construye correctamente. Los dos pasos tienen guardas y limpieza independientes. El Atlas usa exclusivamente ese brazo en la cartografía general. Las capas locales adoptan la cota visual de cada visor y la pintura se eleva 14 mm sobre el soporte para evitar parpadeos.

## Comprobación local

En los dos visores las cinco sondas centrales encuentran la pintura 0,014 m por encima de su soporte; el intervalo entre bandas no encuentra pintura. Siguen iguales la banda normal y la tenue de Doctor Palos, su calzada, el acceso sur y la ampliación anterior de Hospital. Se revisó desde el sur a pie y desde arriba, con cámaras equivalentes antes y después. Simulador WebGL2 con la red 3_-1 y edificios 6_-2. Pasaron 132 pruebas de los sectores 20/21, sin errores de página en las capturas. No verifica Unreal nativo, WebGPU ni un iPhone real; tampoco implica que el entorno del cruce esté acabado.

![Antes y después a pie](sector21-benifairo-paso-pie.webp)

![Antes y después desde arriba](sector21-benifairo-paso-aerea.webp)
