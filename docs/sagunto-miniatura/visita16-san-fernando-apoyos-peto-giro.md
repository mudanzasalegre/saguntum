# San Fernando · Dos apoyos del peto en el giro occidental

En el primer giro tras el [lienzo bajo la rampa occidental](visita16-san-fernando-apoyos-peto-rampa.md), dos aberturas del peto presentaban el mismo fallo de encaje que en el tramo anterior. La albardilla de cada tramo se dibuja como una cara recta, pero las piezas más pequeñas repetían una curva distinta al calcular su altura. En una abertura, los dos bordes exteriores quedaban **21 y 18 cm por encima** de su plano de apoyo; en la siguiente se hundían **24 y 21 cm**. Las cotas son de la maqueta, no de la fábrica real.

![Dos aberturas del peto, antes y después en Atlas y Simulador](visita16-san-fernando-apoyos-peto-giro-visores.webp)

Las piezas siguen ahora el plano de su propia albardilla, también en las dos esquinas interiores oblicuas de cada abertura. En los ocho bordes comprobados desaparece la diferencia de apoyo. No cambian el ancho en planta, la alineación, el cuerpo de la muralla, la rampa, la puerta verde ni la cubierta. El punto de referencia es **E 733167,48 / N 4395325,84**, ETRS89 / UTM 30N.

[Las vistas del flanco de San Fernando](https://castillosricsol.es/castillo-de-sagunto/) y las [ortofotos citadas en la ficha del lienzo](visita16-san-fernando-lienzo-alto-remate.md) permiten distinguir el giro de la rampa. No se utilizan para medir la sección de esas dos aberturas. Es una corrección de la unión entre piezas ya representadas, no una reconstrucción de un acceso.

## Comprobaciones

- Cambian de altura **144 vértices almacenados** en dos lotes. La planta, los conteos de triángulos, los otros **434/418 lotes** y los **1.704 registros de ruta** se conservan en las dos densidades de la malla.
- En **WebGL 2** del Atlas progresivo y Simulador, las posiciones de las mallas cargadas coinciden con el constructor corregido. Las capturas alternan sólo los atributos de los dos lotes afectados en cada visor.
- El Atlas ligero y el Simulador en plano permiten pasar de Puerta de San Fernando a San Fernando y volver a **375 px CSS** (Chromium emulado). No es una prueba en Safari ni en un iPhone físico. No se actualiza la web pública.

Mapa de contexto: [ortofoto PNOA 2024 del IGN](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), recorte E733146–733188 / N4395307–4395345. IGN / PNOA / SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El círculo indica el emplazamiento, no delimita ni mide las piezas.
