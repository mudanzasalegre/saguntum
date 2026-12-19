# Visita 31 · Paneles de la cápsula de Juegos

La [foto municipal de apertura, 19.07.2024](https://aytosagunto.es/media/tdejlqvr/img_4509-c.jpg) permite ver detrás de los paños claros. Sobre ellos aparecen puntos principalmente naranjas, con algunos grises; los claros no son los huecos cuadrangulares opacos del modelo anterior. La [ficha KOMPAN COR29900](https://www.kompan.com/es/es/p/cor29900) explica los paneles gráficos de policarbonato de su modelo, pero no identifica el material o modelo exacto instalado en Sagunto. La foto manda para el aspecto.

La piel usa una sola malla translúcida con motivos esquemáticos generados en código. No replica la cantidad, distribución o color exacto de las motas ni usa fotos o diseños de producto. Se conservan el radio, los límites en altura y la abertura del tobogán de la maqueta. No se toca la tapa naranja, postes, tobogán, redes, suelo, ruta ni fase industrial.

`COSTA_TEST_TERRAIN=1 node research/validate-costa-paseo-paneles-juegos.mjs ca05215` comprueba la geometría, los bytes del mapa de 16 KiB, las 13.079 barreras, el pavimento y el perfil transitable en el nativo y el worker. Los paños pasan de 478 a 64 triángulos; se conserva el número de mallas de la cápsula incluida la tapa. El recuento no mide fluidez.

![Antes y después de los paneles translúcidos](visita31-juegos-paneles-visores.webp)

[Comprobación de los visores](../../research/validation-v22/costa-juegos-paneles-webkit.json): 6/6 sesiones (Atlas progresivo y Simulador antes/después, más dos modos plano) en WebKit emulado. Tres encuadres con la misma cámara en cada par, incluidos los dos lados de la cápsula y su unión con el tobogán. Las motas usan un patrón esquemático de baja resolución, no la densidad exacta ni una fotografía. No se ha comprobado el equipo en persona ni en un teléfono físico.
