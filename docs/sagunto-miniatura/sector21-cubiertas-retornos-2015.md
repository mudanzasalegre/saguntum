# Sector 21 · Contraste de las 28 cubiertas con la nube histórica

La [hoja ICV 732-4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), que también cubre la plaza del Hospital, contiene las 28 huellas pendientes. Se recortaron los retornos de la [campaña octubre–noviembre de 2015](https://datos.gob.es/es/catalogo/a10002983-lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia) por el perímetro y los huecos exactos de Atlas, en ETRS89/UTM 30N. Control de borde: repetir con retiros interiores de 0,35 y 0,75 m, sin rellenar los huecos. Atribución ICV / PNOA-LiDAR 2015 CC BY 4.0. SHA-256 del LAZ: `dd8e6a53b6f9afd7b8cd266780fff6371cf209281f50366a548561dfe2d3a5a8`. No se redistribuye.

En el margen de 0,35 m hay **332 retornos, 307 clasificados como edificio (clase 6)**. Aparecen retornos de clase 6 en las 28 huellas, pero eso no prueba que cada huella corresponda a una cubierta utilizable hoy. El relieve anotado es la diferencia entre la cota del retorno y el MDT ICV de 2015 de 1 m en la celda nativa. Se trata de la misma campaña histórica que los productos de elevación ICV, no una confirmación reciente e independiente. Una clase 6 puede proceder de elementos superpuestos: no se convierte directamente en la altura de una nueva pieza.

| Pieza | Indicio útil | Próxima comprobación |
| --- | --- | --- |
| E1 · 3661313YJ3936B parte 2 | 4 retornos interiores a 12,56–12,81 m sobre terreno, pero solo uno si se retiran 0,75 m. Cerca de los 12,2 m de entrada al Simulador. | Cruzar cubierta y contacto exacto con pieza 3, ya modelada. Solo aprobar si se distingue de la huella vecina. |
| D3 · 3459227YJ3935G parte 2 | 38 retornos de edificio, 29 con el retiro mayor. Mediana 15,86 m frente a 9,1 m de entrada del Simulador. | Revisar presencia y borde actuales antes de corregir: no subir todo 6,76 m. |
| D3 · 3459230YJ3935G parte 1 | En el brazo oeste hay retornos dobles (cotas ≈60,1 y 62,4 m). Desde E733330 y hacia el este predominan cotas de 62,7–64,6 m. | Separar planta en L, cuerpo alto y acceso: una cubierta plana única borraría la diferencia de niveles. |
| 3458303YJ3935G parte 1 | 14 de 26 puntos interiores son de suelo, tres de vegetación y nueve de edificio. | No cerrar el hueco completo: comprobar patio y solape en las tomas actuales. |

El [desglose de las 28 huellas](sector21-cubiertas-retornos-2015.tsv) registra cuentas por clase, dispersión y alturas de entrada. Las distancias de retiro son filtros, no precisiones de la adquisición. No se modifican alturas ni máscaras; siguen **35 recuperadas, una ya representada y 28 pendientes**.
