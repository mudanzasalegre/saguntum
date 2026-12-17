# Ciudadela–Dos de Mayo · La rasante al pie del frente curvo: dos pruebas

Tras incorporar [el frente curvo del foso](visita16-ciudadela-foso-frente-curvo.md), quedan visibles la cara de fábrica y una pendiente de la maqueta que tapa parte de su pie. Los retornos de suelo de ICV 2015 distinguen el desnivel: en el lado bajo, las medianas de los cortes de referencia se sitúan en torno a 164,5 m. No son un levantamiento actual, y no conviene extender esa cota hasta la grava por defecto. La [foto 87 de Ricardo](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-87.jpg) muestra dónde se distinguen la fábrica y el fondo; la [ortofoto ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) fija la relación general con el camino, no las alturas.

La [esquina fotografiada por el Ayuntamiento en marzo de 2017](visita16-ciudadela-reportaje-municipal-2017.md) no se ha registrado a este pie curvo: las tomas 46_2 y 46_3 muestran una esquina escuadrada con una rotura, junto a un pavimento rojizo. Sirven como testimonio fechado de otro encuadre del paso, no como sección para trasladar la rotura ni para datar un rebaje bajo la cara curva.

Los dos ensayos conservan la traza de grava. El primero reduce la diferencia de cota, pero crea un reborde que no se justifica en los cortes. El segundo distribuye la diferencia en una banda más ancha y protege el camino por distancia a su eje. Se comprueba también la continuidad de cada sección transversal: si el suelo baja y vuelve a subir sin respaldo antes de tocar la grava, mejorar el error medio no justifica guardar el cambio. **No se incorpora ninguno de los ensayos al modelo.**

![Perfiles y vista del segundo ensayo, no incorporado al modelo](visita16-ciudadela-foso-pie-del-frente-curvo.webp)

| Control | Atlas | Simulador |
| --- | ---: | ---: |
| Error cuadrático medio en el suelo bajo: vigente → segundo ensayo | 0,70 → 0,45 m | 0,82 → 0,56 m |
| Mayor reborde introducido por el primer ensayo | 0,43 m | 0,44 m |
| Mayor reborde que queda en el segundo ensayo | 0,16 m | 0,30 m |

El error se calcula en 122 centros próximos a retornos del suelo bajo; varios centros pueden compartir un retorno. El reborde se mide como la mayor subida después de una cota más baja hacia la grava, en 20 cortes de la banda central entre 0,50 y 2,40 m desde el eje del muro. En el modelo vigente las 20 secciones siguen descendiendo en los dos visores. El siguiente ajuste debe partir de la cota protegida de la grava y suavizar el perfil hacia el muro, en lugar de bajar primero el pie y dejar después un escalón artificial. No se toca la fábrica ni se abre un paso.


El [CSV](visita16-ciudadela-foso-pie-del-frente-curvo.csv) coteja el terreno vigente con el segundo ensayo a lo largo de los tramos dibujados. Las medianas de retorno usan clase 2 en ventanas de ±0,60 m a lo largo y ±0,38 m en transversal. La comparación se hizo en el Atlas (WebKit móvil emulado) y en el Simulador de escritorio. Las capturas son de prueba, no del Site público.
