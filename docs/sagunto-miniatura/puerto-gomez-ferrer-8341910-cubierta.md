# Puerto · entorno Gómez Ferrer · RC 8341910YJ3984A, cuerpo P4

24 de diciembre de 2026. Ajuste de cubierta, no de fachada, sobre `1dc936687da85237a2a0f1cf569cb65f16e92ee0`. Distinto cuerpo del RC8341908 P2 ya corregido. Conserva sus vecinos, alturas inferiores y perímetros catastrales.

## Evidencia
- Centro E738249.32 / N4393958.8 (ETRS89 UTM 30N). Catastro RC 8341910, parte 4. Cuerpo interior; sin atribución de huecos o revestimiento de fachada.
- CNIG [Centro de Descargas](https://centrodedescargas.cnig.es/) MDS/MDT 50 cm COB3 0696-8-1 (vuelo 2023–24, CC BY 4.0 IGN/CNIG), 102 celdas interiores separadas ≥0,75 m del borde, MDS 20,3543–21,56965 m. MDT 7,324273 m. PNOA/IGN ortofoto 0,25 m como contraste de continuidad, no prueba de fecha o acabado actual.
- Dos faldones de pendiente aproximada +34,5% y −30,2%. Ajuste dividido: 69 muestras entrenamiento (RMS 0,0172 m), 33 comprobación (0,0175 m); máximo residual 0,0815 m. No es una medición topográfica in situ ni evidencia de acabados de 2026.
- P1/P2/P3 y sus ausencias heredadas en vista lejana permanecen sin reconstruir. No se altera ni extiende el contorno cuantizado de P4.

## Cambios y comprobación
Tres representaciones coordinadas (Street/Fine, aérea y Atlas Classic). Guardas por identidad y geometría exactas. CPU: 2732 filas Street y Fine, 6113 aéreas; sólo P4 cambia, 150 rayos de pared baja sin diferencias, ventanas y molduras Classic intactas. Roof 13→33 triángulos cerca, 30→54 índices lejos; Classic 2→6 triángulos.

Prueba real WebGL2: 20 capturas de Atlas y Simulador (antes/después, cinco posiciones cada uno; acercamiento, alejamiento y retorno), 4 imágenes 2D idénticas por comparación, más 4 capturas del Atlas Classic modo seguro, no fallback. Error RMS en las mismas 102 celdas: cerca 1,864→0,017 m; lejos 1,337→0,017 m; Classic 1,228→0,017 m. 48 rayos de control vecinos idénticos y 36 rayos de contacto inferiores emparejados por pose Classic, delta máximo 0,000092 m. El cuerpo ciego permanece naturalmente Street de cerca, con Fine activo en el entorno; Fine se verifica además por CPU. Primeros intentos del arnés progresivo abortaron por espera asíncrona/inadecuada y por carga regional lenta; se repitió completo con la espera de estado real resuelta, sin forzar máscaras. Capturas revisadas por separado.

[Comparativa Atlas y Simulador](puerto-gomez-ferrer-8341910-visores.webp) · [Classic seguro](puerto-gomez-ferrer-8341910-classic.webp) · [Resultados](puerto-gomez-ferrer-8341910-qa.json).

No certifica WebGPU, Safari físico, toda la parcela ni toda la calle. Sin crédito nuevo de cobertura; sólo rama de recopilación.
