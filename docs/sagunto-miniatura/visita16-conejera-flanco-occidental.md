# Castillo de Sagunto · flanco exterior de la Conejera

El muro occidental visible entre dos quiebros recorre unos 26,4 m. La maqueta lo elevaba o hundía siguiendo la irregularidad de su relieve simplificado; perdía la parte más alta aproximadamente a mitad del tramo. Se ha ajustado la coronación de los 19 m centrales en los dos visores. El eje, el ancho, el pie, las caras junto a los dos quiebros, el terreno y el recorrido se conservan.

[Comparativa del modelo y perfil del muro](visita16-conejera-flanco-occidental-visores.webp)

## Qué está respaldado

- La traza continua del flanco se distingue en las ortofotos del ICV de 2021–2025. En el giro norte, los salientes y el lienzo transversal no siguen una sola línea de altura. Al otro lado de ese giro, un árbol tapa parte de la alineación diagonal.
- La matriz de superficies CNIG de 2023 separa una banda de fábrica próxima al borde exterior (muestras a 0,5–1,5 m hacia dentro) de señales más altas de ruinas y arbolado ya en el interior. En esa banda, el muro se mantiene cerca de 127 m al norte, llega alrededor de 130 m en la parte central y vuelve a unos 128 m hacia el sur.
- No se fija la altura de la diagonal bajo la copa. Tampoco se corrige todavía el eje del lienzo transversal: el pico de 129 m no puede asignarse sin más al borde superior dibujado en la ortofoto. Los recintos interiores y los elementos adosados conservan su forma anterior.

## Contraste

- Tramo observado en ETRS89/UTM 30N: desde (733545,75; 4395373,84) hasta (733550,07; 4395347,77). Índice 243 en el [barrido general de la silueta](visita16-auditoria-silueta.csv).
- Referencias: [ortofoto ICV 2025, RGB de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y vuelos históricos ICV de 2021–2024. [Centro de Descargas CNIG](https://centrodedescargas.cnig.es/CentroDescargas/): hoja 0668-6-8, MDS 0,5 m v1 de tercera cobertura y MDT 0,5 m v2. Las imágenes de referencia se han consultado; la comparativa contiene imágenes de la propia maqueta, no recortes de las ortofotos.
- En 19 cortes, error RMS respecto a esa franja del MDS: **1,78 → 0,31 m** en Atlas y Simulador. Es un indicador de ajuste local a ese dato, no de precisión de un levantamiento. El mayor cambio entre estaciones del muro fue de unos 3,1 m. Sólo cambian las cotas altas de 11 estaciones.
- Comprobadas las vistas 3D del Atlas y del Simulador, y la parada Conejera en WebKit móvil emulado y en la alternativa de plano. Sin cambios en la web pública.

## El aviso mayor corresponde a la diagonal anterior

La [auditoría de conjunto del 16 de diciembre](visita16-auditoria-silueta-20261216-0550.md) distingue tres tramos consecutivos: la diagonal 241, el transversal 242 y este flanco 243. No tienen el mismo resultado. En la diagonal de **20,32 m**, centrada cerca de **E733557,85 / N4395385,70**, la superficie de referencia marcó **122,91 m** y las diferencias de la maqueta fueron del orden de **8–10 m**. En el siguiente transversal el error resumido fue de unos **16 cm**, y en el flanco tratado aquí el perfil quedaba lateralmente desalineado. Es un aviso de esa auditoría, no una medición del muro actual ni un error cuantificado sobre la versión posterior.

En la [panorámica situada al sur del aviso](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDEqqDwrwE&heading=321.63&pitch=7), de ERV Fotos, se distinguen fábricas altas al fondo y, por delante, muros bajos, roca y un paso protegido con barandilla. La vegetación y el ángulo no dejan seguir toda la coronación de la diagonal. Maps muestra mayo de 2016 en la ficha del colaborador y agosto de 2014 como fecha de imagen; no se usa para fijar el año de un acabado. Se consultó sólo para reconocimiento, sin copiar imágenes o geometría.

Se revisará **la diagonal por separado**, desde el borde bajo hacia el encuentro con el transversal. No se debe trasladar allí la cota del siguiente paño ni retirar todo el exceso aparente de una vez. No se ha tocado el modelo, la navegación ni la web pública.

### La diagonal vista en tres vuelos y seccionada en la malla actual

[Comparativa de las ortofotos de 2006, 2015 y 2024](visita16-conejera-diagonal-241-ortos.webp). En el [WMS histórico del PNOA](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) se distingue el borde diagonal antes y después del árbol; en 2024 también se lee por el lado oriental de la copa. El extremo sur del eje de la auditoría queda unos **2,4 m** antes del encuentro usado ahora. La traza de dos brazos se reconoce también en la [planta fotogramétrica de Antonio Almagro, diciembre de 1977, AA-013_01](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_01). El encaje de reconocimiento en cuatro quiebros próximos tiene discrepancias de unos **3–5 m**; no sirve para trasladar al muro las cotas anotadas allí. No se reproduce el plano en esta ficha.

Se reconstruyó el generador de la revisión `ea8bbc7a` y se lanzaron rayos verticales sobre el componente «muralla-exterior», con el terreno base y el ajuste local de ladera Conejera. Los modos completo y reducido dieron los mismos resultados en nueve cortes del eje actual (22,73 m en la proyección local). No es una medición de pantalla ni incluye toda la malla de terreno final de cada visor. La altura del remate en el eje del modelo es:

| Distancia desde A | Altura de la malla |
| --- | ---: |
| 0,68 m | 122,76 m |
| 5,68 m | 120,96 m |
| 11,36 m | 121,44 m |
| 17,05 m | 124,15 m |
| 22,05 m | 129,28 m |

Al cruzar el encuentro A desde el paño anterior, el remate de la malla pasa de **118,91 m** 2,73 m antes del encuentro a **122,45 m** en A y **122,76 m** nada más entrar en la diagonal. Es un ascenso del modelo que conviene comprobar en un alzado o con puntos de superficie que no sean de copa. El centro aislado **no muestra** el exceso de 8–10 m del resumen antiguo: aquella cifra no es comparable directamente con estos rayos sobre un solo componente y el eje nuevo. La rampa de altura del extremo sur termina en otro paño; no se le aplica la lectura del centro. Se mantienen geometría, recorrido y Site.
