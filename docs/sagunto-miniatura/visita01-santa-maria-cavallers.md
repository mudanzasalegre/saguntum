# Visita 01 · Paso de peatones de Cavallers

El paso al pie de la escalinata norte de Santa María no se veía al cargar el entorno detallado. Ahora se representan las cinco franjas continuas que aparecen en las dos ortofotos, con su inclinación y sus extremos escalonados. No se convierte en sexta franja la huella corta del extremo noreste: no está claro si pertenece al paso o a otra marca. Tampoco se añaden rampas ni se cambian bordillos o escalones.

![Antes y después en Atlas y Simulador](visita01-santa-maria-cavallers-visores.webp)

## Evidencia y registro

- [Ortofotos anuales 2024 y 2021, IGN/PNOA](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-anuales), comparadas en el [servicio WMS de ortofotos históricas](https://www.ign.es/wms/pnoa-historico?request=GetCapabilities&service=WMS&VERSION=1.3.0). BBOX de lectura en EPSG:25830: E733352–733395, N4395678–4395718. La separación de las franjas ronda un metro y la lectura difiere unos 0,2 m entre vuelos. Los bordes son aproximados, no un replanteo topográfico.
- ICV 2025 queda en sombra en este tramo. Street View (agosto de 2022) sólo sirvió para comprobar visualmente que la pintura une el pie de la escalinata y el lado de la Plaça Major. No se incorporó imagen, textura ni geometría de Google al repositorio.

## Qué cambia y qué no

Los polígonos de pintura usan las mismas celdas trianguladas que las losas de Cavallers, con **18 mm sólo de separación de render**. No proyectan sombra, no son obstáculos, no cambian el suelo, el mapa de navegación ni las 16 paradas. No se modificó el objeto genérico del Simulador: el mobiliario genérico cede ante el pavimento patrimonial cuando está activo.

- Atlas y Simulador WebGL2: 49 posiciones por visor, 9 impactos sobre pintura y 40 fuera de las franjas. La superficie original permanece a la misma cota en las 49 posiciones.
- [Prueba de geometría](../../research/santa-maria-v48/validate-cavallers-crossing.mjs): centro de las cinco franjas, cuatro huecos, laterales limpios y una sola superficie de pintura al volver a cargar el suelo. Las 81 comprobaciones de arquitectura y 19 del espacio público pasan.
- Visita → vista general → visita: se conserva la parada de la escalinata al volver, aparece exactamente una malla y no se detecta pintura genérica duplicada en el Simulador. La malla móvil simplificada y su catálogo se regeneran sin cambios.
