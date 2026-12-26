# Cubiertas de Sagunto, el Puerto y el litoral

El Atlas ajusta la silueta de **6.689 partes catastrales** a la nube de puntos de 2023. Una parcela puede contener varios cuerpos de altura distinta. El ajuste conserva las huellas ya dibujadas, los 471 anillos interiores y los alzados de las visitas. La superficie horizontal de las partes ajustadas suma 114,59 ha. La cifra incluye los distintos cuerpos por separado.

## Qué está medido

La [Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/index.html) aporta la huella y la identificación de cada parte a través de los archivos de edificios del Atlas. El relieve, las fachadas, las plantas y sus huecos proceden del modelo existente. La cubierta se ajusta con la [tercera cobertura del LiDAR del PNOA](https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=LIDA3), LiDAR-PNOA-cob3 2023 / SCNE, CC BY 4.0. El [inventario de descargas](../../../research/blender/lidar-cnig.json) recoge el nombre, la ficha del CNIG y la huella SHA256 de cada tesela.

Se revisaron 48 teselas con 277.143.240 puntos de los vuelos del 1 y el 11 de agosto y del 16 de noviembre de 2023. En los cálculos se emplean coordenadas ETRS89 / UTM 30N y alturas ortométricas en metros. Las fechas proceden de las marcas de tiempo GPS de cada archivo. El modelo no garantiza que un edificio reformado después del vuelo conserve esa forma.

| Geometría adoptada | Partes | Cómo se obtiene |
| --- | ---: | --- |
| Cubierta horizontal | 3.629 | Cota representativa de los retornos de la cubierta |
| Plano inclinado | 1.621 | Plano robusto con dos componentes de pendiente |
| Dos faldones | 1.317 | Orientación, pendiente y posición de la cumbrera |
| [Perfil industrial](naves.md) | 122 | Sección transversal, pendiente longitudinal y cambios de nivel |

El cálculo respeta las intervenciones documentadas, los perfiles anteriores y los 66 [cuerpos señalados por el estudio del centro histórico](../../../research/ciudad/reservas-historicas.json). Solo se ajustan huellas con identificador catastral. En las demás se mantiene la geometría existente, incluidas las procedentes de [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright), ODbL.

## Cómo se contrasta

1. El indexador verifica la huella SHA256 y el sistema de referencia de cada tesela. Elimina las marcas de descarte, solape y puntos artificiales. Retira también las repeticiones de clase y posición dentro de cada archivo.
2. El modelo lee los primeros retornos de clase 6 dentro de la planta del edificio. Retira una franja de 40 cm junto al perímetro y los patios. La distancia aumenta a 55 cm en cuerpos de más de 350 m².
3. Una división del plano en cuadrados de 65 cm mantiene los ecos próximos de un mismo cuadrado en la misma muestra. El 60 % de los cuadrados se destina al ajuste, el 20 % a elegir o descartar la solución y el 20 % a comprobarla. El reparto es determinista. No equivale a disponer de otro vuelo independiente.
4. Cada candidato se compara con las caras originales del visor a la misma posición horizontal. Se comprueba el reparto de ecos a lo largo de la planta, la altura libre, la coherencia con el número de pisos y la mejora del error. Las formas con poca evidencia quedan fuera. Las cotas del grupo final solo se usan para informar del resultado.
5. Se registra la solución con un código de forma, el origen local, las dimensiones y los parámetros medidos. La misma función que divide los triángulos por una cumbrera corta la parte superior de los muros. Los patios conservan su hueco.

| Grupo | Retornos reservados | Error absoluto medio inicial | Error absoluto medio ajustado | Raíz del error cuadrático medio inicial | Raíz del error cuadrático medio ajustado |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tres formas básicas | 425.837 | 1,105 m | 0,185 m | 1,611 m | 0,789 m |
| Perfiles industriales | 349.202 | 9,243 m | 0,085 m | 10,765 m | 0,475 m |
| Conjunto | 775.039 | 4,771 m | 0,140 m | 7,324 m | 0,666 m |

Los cálculos ponderan cada retorno por igual, lo que da mucho peso a las naves de gran superficie. El error inicial de algunas de ellas era alto porque una sola planta se había traducido en una altura genérica de cuatro metros. Si se calcula la mediana de los errores absolutos en cada parte y después la mediana de las 6.689 partes, el valor pasa de 0,783 a 0,028 m. La raíz del error cuadrático medio individual mejora en 6.478 partes. Se mantienen los valores atípicos del control, incluidos los retornos de instalaciones de cubierta.

Estas cifras comparan la superficie del modelo con puntos de la misma adquisición. La precisión absoluta del vuelo, las diferencias de fecha, los vuelos de cubierta sobre la alineación de fachada y la simplificación del catastro limitan lo que puede afirmarse sobre el inmueble real.

## Contacto con el terreno y escalas

El ensayo toma muestras de la base de las fachadas y comprueba su apoyo en el relieve de cada visor. En 653 partes marcadas para revisión se calcula en ejecución la prolongación necesaria bajo el terreno. Se excluyen del recuento las fachadas tapadas por modelos patrimoniales. La prueba de máscaras verifica dichas exclusiones.

El Simulador recupera las 6.689 partes en las mallas cercanas y detalladas. La geometría aérea tiene un perímetro simplificado y muestra 5.914 de las 5.927 partes presentes en esa escala. Los casos con planta, origen o cota de partida incompatibles conservan el volumen local. Las vistas regionales se comprueban por separado y pueden incluir una misma parte en más de un recorte.

## Reproducción

Los ensayos del visor leen únicamente la distribución y los archivos de investigación incluidos en el repositorio. Requieren Python y Node.js. El argumento opcional para guardar los resultados escribe tablas de control fuera de la aplicación.

~~~powershell
python research/ciudad/ensayo.py --guardar
~~~

Para reconstruir las cifras con las nubes originales se requiere el inventario completo, Python con NumPy, SciPy, Shapely, laspy, lazrs y Pillow, y acceso al servicio de ortofotografía del ICV. El indexador admite otra ubicación de los archivos LAZ con la opción `--folder`. La última orden genera una copia de comprobación en la carpeta local de investigación.

~~~powershell
python research/ciudad/cnig.py
node research/ciudad/inventario.mjs
node research/ciudad/cimientos.mjs --guardar
python research/ciudad/ajuste.py --processes 3
python research/ciudad/naves.py --processes 3
python research/ciudad/plegar.py
python research/ciudad/azoteas.py
python research/ciudad/empaquetar.py --prueba
~~~

La reconstrucción produce el listado por parte, el resumen por tesela y una copia de 141.367 bytes comprimidos. El archivo incluye también los elementos menores de las tres naves estudiadas en detalle. La visualización de los edificios de base sigue disponible si el complemento no llega a cargarse.
