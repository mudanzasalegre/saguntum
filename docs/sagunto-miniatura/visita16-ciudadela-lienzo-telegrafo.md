# Castillo, visita 16: lienzo bajo la torre del Telégrafo

El corto lienzo exterior de Ciudadela (segmentos 116 y 117, unos 9,9 m) baja hacia el quiebro del sur. No comparte altura con la torre óptica, que está detrás. El modelo anterior levantaba una pantalla alta por delante de la torre. La corrección deja el borde bajo en torno a 171–168 m y suaviza sólo el arranque del retorno siguiente para que el encuentro conserve su desnivel.

- Las ortofotos ICV 2021, 2023 y [2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) muestran el borde claro en la ladera, separado de las cuatro paredes de la torre sin cubierta. No se reutilizan sus píxeles.
- [PNOA, Centro de Descargas CNIG](https://centrodedescargas.cnig.es/CentroDescargas/), MDS50cm V1 y MDT50cm V2, hoja 0668: en la banda del lienzo se miden en torno a 168–172 m; las celdas que llegan a 176–177 m están más adentro, cerca de las paredes de la torre. No se usan para la cota del muro exterior.

No se modifican la torre, el eje o el pie de la muralla, la ladera ni los pasos. Tampoco se confunde este punto con la entrada cubierta del lado sur. En once cortes, la diferencia RMS respecto al eje del lienzo baja de 4,12 a 1,90 m en Atlas y de 4,25 a 1,95 m en Simulador. La esquina alta contigua sigue pendiente de una comprobación separada. Probado el recorrido en WebKit emulado a 375 px y en modo plano. Las cotas del modelo son interpretativas.

[Comparación 3D y perfil](visita16-ciudadela-lienzo-telegrafo-visores.webp).

## Comprobación del aviso del tramo 117

El [cribado de silueta](visita16-auditoria-silueta-20261216-0550.csv) comparaba el máximo lateral de **176,46 m** con el borde dibujado más bajo. No es una medición de lo que le falta al muro. En el centro del tramo (E 733114,70 / N 4395351,66) el eje de contraste queda a unos **1,8 m al exterior** de la cara más próxima de la torre; el punto a +3 m llega al contorno de la torre por su esquina suroeste. Las distancias son geométricas sobre las [cuatro esquinas leídas en el vuelo verdadero ICV 2025](visita16-telegrafo-orientacion.md), no un deslinde de la fábrica.

![Cuatro fechas entre el lienzo y la torre](visita16-telegrafo-franja-alta-ortos.webp)

El mismo corte sobre PNOA 2015, 2021 y 2024 y sobre ICV 2025 separa la curva del muro exterior de la torre sin cubierta. El borde aparente de la torre se desplaza según el vuelo y la sombra cambia de lado: no se mide con estas imágenes la separación al decímetro. La [foto histórica F-1 del Plan Director](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=166) y la [vista del flanco sur en obras en 2016](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-84.jpg) muestran que se trata de dos alturas distintas. Ninguna permite convertir el extremo de la sombra en un muro nuevo.

En el LiDAR de ICV 2015 hay una banda de retornos de suelo de **169,03–169,10 m** entre +0,75 y +2,25 m del eje en este corte; la banda de +3 a +3,75 m incluye retornos de **173,31–176,99 m** marcados como vegetación alta. La clase automática no identifica por sí sola el material en la coronación de la torre, ni aclara qué produjo el máximo del MDS de 2023. Sirve para descartar que ese máximo aislado se deba aplicar por igual al lienzo bajo.

En el eje, el rayo intercepta **muralla exterior a 169,95 m** en ambos visores. El rayo a +3 m cambia de pieza y encuentra **la torre a 176,75 m en Atlas y a 176,72 m en Simulador**. Es una confirmación de cómo se separan las dos piezas en la maqueta, no una prueba de qué material reflejó el vuelo de 2023. No se debe sumar la diferencia al lienzo.

[Perfiles muy próximos en ambos visores y retornos de 2015](visita16-telegrafo-franja-alta-cortes.csv). Se muestrean 16 perfiles en ETRS89 / UTM 30N con 21 posiciones por perfil; el desfase positivo apunta hacia la torre. Las cotas del modelo se obtienen por rayos verticales en la malla, no de la imagen de fondo. Mantener el lienzo y la torre separados: este contraste no modifica geometría, accesibilidad ni Site. Se comprobó también el plano alternativo en WebKit móvil emulado, no en un teléfono físico.

Ortofotografías: PNOA Anual, IGN, [servicio WMS histórico](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), CC BY 4.0; ICV 2025, Institut Cartogràfic Valencià / Generalitat Valenciana, CC BY. Recorte E733096–733133/N4395340–4395370 sobre una cuadrícula de salida común. Amarillo: eje del tramo 117; coral: posición a +3 m. Las fotografías del Plan Director y de Ricsol sólo se enlazan.
