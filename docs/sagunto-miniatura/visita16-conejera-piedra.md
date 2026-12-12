# Conejera · piedra expuesta en la loma interior

Entre la terraza norte y la explanada se lee una franja clara de piedra que sigue la curva de la loma. Se añadió una superficie estrecha al modelo, conformada a la pendiente y con el material de roca del Castillo. Los quiebros en planta proceden de las ortofotos y el pequeño resalte está interpretado: no se reconstruye un muro, no se imitan las sombras y la nueva superficie no se ofrece como paso. No cambia ni el relieve base ni el acceso de la visita.

La traza mide **45,8 m** y discurre separada de los dos anillos de la terraza, que conservan exactamente su geometría. No se asigna a la franja una función arqueológica ni se modifica la interpretación de la cisterna de Nueve Pilares.

## Fuentes y escala

- Dos teselas de [PNOA Máxima Actualidad, IGN/CNIG](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad), 6_-1 y 7_-1, en EPSG:25830, a 0,25 m/píxel, ya presentes en el paquete territorial. Su ficha de teselas no da fecha de vuelo para ese recorte. Crédito y uso: © PNOA, IGN/CNIG, [política de datos del IGN](https://www.ign.es/web/ign/portal/politica-datos).
- [Ortofoto verdadera ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), vuelo de marzo a mayo de 2025. En el Atlas está remuestreada a aproximadamente 0,50 m/píxel. El recorte de comprobación se reproyectó a EPSG:25830; su ampliación no aumenta la resolución original. © Institut Cartogràfic Valencià, CC BY.
- [Vista elevada de Conejera](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Placa_de_la_Conillera_03.jpg) y [vista a pie](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Placa_de_la_Conillera_05.jpg), Mike1979 Russia, 29/7/2014. Ayudan a entender qué superficies quedan expuestas, no a medir la posición de cada piedra en la franja.
- [Trazado sobre las dos ortofotos](./visita16-conejera-piedra-planta.webp). Las imágenes ilustran el contraste cartográfico; no se han usado como textura de la nueva pieza. La numeración señala puntos de control, no paradas de la visita.

## Validación

El módulo es común al Atlas y al trabajador patrimonial del Simulador. En pruebas locales se usó el relieve regional que ya consume el proyecto (malla de 2 m). Se comprobaron los modos de 660 y 330 triángulos, 7.920 muestras interiores y de arista, y 72 rayos de control dentro y fuera de la franja, incluyendo el enlace a una segunda función de terreno. En el terreno de prueba, las muestras quedaron entre 0,005 y 0,185 m sobre el relieve. El mínimo de la malla a los centros de los anillos fue 12,1 m, con los vértices de los tres componentes de anillo intactos. Se comprobó el texto de la parada en el panel y que no cambie su galería del Simulador. No se recorrió en esta ronda la aplicación 3D completa.
