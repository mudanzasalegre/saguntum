# Camí Reial, lado par 88–118: revisión en preparación

16 fichas de calle y planta verificadas en el [Tomo V del Plan Especial, págs. 179–194](https://aytosagunto.es/media/xv5jkduc/04-95pl_tomov_opt.pdf#page=179). Son históricas: algunas casillas de alzado son diligencias, y las alturas máximas no son mediciones. La ortofoto ICV del vuelo de 2025 a ~15 cm de muestreo se contrastó con las partes del Atlas, utilizando la caja EPSG:25830 (733795, 4395560, 733915, 4395675). Sirve para separar volúmenes de cubierta, patios y azoteas, no para deducir por sí sola las pendientes y los materiales.

| Nº histórico | Ficha PDF | Referencia actual o correspondencia cartográfica |
|---|---:|---|
| 88 | 179 | 3958807YJ3935H |
| 90 | 180 | 3958837YJ3935H en el callejero; otra ficha de Catastro también muestra 90 (véase cruce) |
| 92 | 181 | 3958837YJ3935H, presente en Atlas, coincide con Catastro y con el portal ICV |
| 94 | 182 | 3958810YJ3935H |
| 96 | 183 | 3958811YJ3935H |
| 98 | 184 | 3958812YJ3935H |
| 100 | 185 | 3958813YJ3935N |
| 102 | 186 | Sin correspondencia actual confirmada |
| 104 | 187 | 3958815YJ3935H |
| 106 | 188 | 3958816YJ3935H |
| 108 | 189 | 3958817YJ3935H |
| 110 | 190 | 3958818YJ3935H |
| 112 | 191 | 3958819YJ3935H |
| 114 | 192 | 3958820YJ3935H |
| 116 | 193 | 3958821YJ3935H |
| 118 | 194 | 3958822YJ3935H por ficha histórica; Catastro actual: Josefa Daroqui 2. El portal ICV «118» discrepa |

## Contraste de direcciones actuales (4 diciembre 2026)

[ICV, Callejero Digital Normalizado (CC BY)](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana): WFS 2.0.0, capas Callejero.Portales y Callejero.Calles, formato GeoPackage, recorte anterior con CRS EPSG:25830. La petición devuelve 120 entradas de portal y 24 tramos del entorno; no son totales de Camí Reial. Se filtró la vía 462200000563 y se cotejaron los puntos con las partes centrales de Atlas en EPSG:25830. Una proximidad no acredita una referencia ni constituye medición de fachada, y el callejero comparte algunas fuentes con Catastro.

- **90 y 92:** los puntos ICV 709177 y 702062 caen dentro de las partes de 3958837YJ3935H, y su [ficha oficial de Catastro](https://www1.sedecatastro.gob.es/CYCBienInmueble/OVCListaBienes.aspx?RC1=3958837&RC2=YJ3935H) registra ambos números. Ya hay partes en el Atlas (siete en el inventario territorial y seis en cartografía central); no añadir volúmenes duplicados. Distinto problema: la [ficha de 3958804YJ3935H](https://www1.sedecatastro.gob.es/CYCBienInmueble/OVCListaBienes.aspx?RC1=3958804&RC2=YJ3935H) muestra 90 como dirección del inmueble y 82 en la parcela. No sirve para geolocalizar el portal 90B, no identificado por separado en el recorte, ni para afirmar cuándo o cómo cambió el parcelario.
- **102:** no aparece como portal en este recorte, que sí contiene 100 y 104. El [acta municipal de 2020, p. 39](https://aytosagunto.es/media/b45ptuzp/pl-200130.pdf#page=39) menciona un vado en el 102. No inferir demolición ni adjudicar el portal a un edificio vecino.
- **118:** el portal ICV 710351 no coincide con la parcela histórica 3958822YJ3935H, cuyo Catastro actual identifica Josefa Daroqui 2. El punto ICV está a unos 1,1 m de las partes centrales de 4057301YJ3945G ([Catastro: Puerta Ferrisa 2](https://www1.sedecatastro.gob.es/CYCBienInmueble/OVCListaBienes.aspx?RC1=4057301&RC2=YJ3945G)); no reasignar ni trasladar la esquina fotografiada. Revisar a pie el número de los portales a ambos lados.
- **Acera de enfrente:** el cruce espacial confirma como puntos de revisión 105 (3958512YJ3935H), 107 (3958511YJ3935H), 113 (4058215YJ3935H) y 115 (4058214YJ3935H). En 99 dos huellas se solapan sobre el punto; en 111 la más cercana queda fuera a 0,14 m. No forzar correspondencias. El 93 no se verificó en este recorte.

## Referencia visual
- [98, foto de Catastro](https://www1.sedecatastro.gob.es/CYCBienInmueble/OVCListaBienes.aspx?RC1=3958812&RC2=YJ3935H): tres ejes superiores, persianas, barandillas bajas y cornisa. El rótulo fotografiado no acredita comercio actual. El [acta municipal, p. 51](https://aytosagunto.es/media/lkunpbcv/pl100930.pdf#page=51) diferencia los cuerpos volados cerrados de los números 98 y 106 de los miradores ligeros.
- [118, foto de Catastro](https://www1.sedecatastro.gob.es/CYCBienInmueble/OVCListaBienes.aspx?RC1=3958822&RC2=YJ3935H): esquina redondeada, banda curva sobre el bajo, dinteles triangulares en varios huecos y balcones laterales. El retranqueo superior aparece en la ortofoto. Contrastar la vuelta de esquina junto al cruce de Camí Reial, Josefa Daroqui y Carrer de la Rosa.
- Ambas fotos de Catastro son de fecha de toma no confirmada. Se usan como referencia; no se incluyen como texturas. Próximo paso: recorrido reciente en ambos sentidos, con vistas laterales de Josefa Daroqui 2 y confirmación de los portales 90B, 102 y 118. No se ha modificado la geometría de Camí Reial en esta revisión.
