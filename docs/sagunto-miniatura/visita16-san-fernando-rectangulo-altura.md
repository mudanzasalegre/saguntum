# R1234 · La superficie rectangular al norte de la subida de San Fernando

En la maqueta, un rectángulo de la ladera aparece **3,85 m por encima de la banda superior de dos vuelos LiDAR anteriores**. La razón en el constructor es la extrusión genérica de 5 m para edificios sin estimación. Dos ortofotos modernas confirman la huella, no la altura presente. Se probó un ajuste reversible que mejora las cotas del dibujo, pero **se retiene el parche**: aun sin abrir ningún punto muestreado ni tocar el camino conocido, aumenta la colisión virtual junto al propio rectángulo.

![Comparativa de ortofotos, ecos y controles](visita16-san-fernando-rectangulo-altura-contraste.webp)

Diagnóstico CPU, no captura del Site. [Ecos y rayos de control](visita16-san-fernando-rectangulo-altura-ecos.csv) · [Prueba de colisión, firme y cámaras](visita16-san-fernando-rectangulo-altura-qa.json).

## Qué pieza es

- Huella [OSM 733219600](https://www.openstreetmap.org/way/733219600), centro E733222,33 / N4395329,66, EPSG:25830. Vértices transformados desde la malla nativa: (733220,0601;4395327,0734), (733221,0186;4395332,8357), (733224,5997;4395332,2444), (733223,6326;4395326,4818). La pieza queda por encima de la rampa y se distingue de la cubierta exenta de cuatro paños (E733196/N4395299), de la torre y del muro largo que corta la ladera. No se ha identificado como refugio, sala, cisterna ni acceso.
- Ventana RGB ICV [2024 CVAL 25 cm](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y [2025 PVAL 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), reutilizando los recortes georreferenciados de la evidencia de Estudiantes (BBOX E733140–733425 / N4395280–4395410, 1425×650, 0,20 m/píxel de solicitud). La cara rectangular clara persiste, con dos posiciones de sombra. No atribuir el saliente oscuro de 2025 al propio rectángulo ni deducir espesor por sombra. El recorte [PNOA Máxima Actualidad del Atlas](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&REQUEST=GetCapabilities) coincide en posición; su metadata sólo da fecha de obtención, no añade una tercera cota.
- LiDAR ICV [2009](https://dadesobertes.gva.es/dataset/lidar-2009-de-05-puntos-por-metro-cuadrado-de-la-comunitat-valenciana) y [2015](https://dadesobertes.gva.es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), EPSG:25830 y altitud ortométrica según catálogos. Ecos directamente dentro de la huella y con margen ≥0,48 m (14 / 12): medianas **150,470 m** y **150,435 m**. La banda común superior es aproximadamente 150,38–150,50 m, con algunos ecos bajos de borde (incluidos en las métricas). No usamos un retorno máximo ni tratamos las clases 4/5 de 2015 como prueba de vegetación o cubierta: en 2009 los retornos dentro se clasifican 6 y la altura común es más estable que la clase. Los vuelos históricos no fijan la altura de 2025.

## Ensayo retenido y control de terreno

Base de código `cf3827d0ffdf2720167cde9a02f2f8916695db2f`. `buildHeritageModel('castle')` con las cargas territoriales reales; actual y ensayo contra la malla de conservación. No GPU. El plano central dibujado pasó de 154,304 a 150,450 m. En concreto, el ensayo **no cambia** el punto base de construcción 149,304 m, pie de caras, polígono, propietario OSM dibujado, claims, pavimento, 446 mallas distintas con 416.712 triángulos, o el número de triángulos de esta pieza (106, sólo cambia sus alturas). No se remueve la afección distante del bloque de reserva, ni se cambian datos locales/aéreos.

| Muestra (todos los ecos de control, incluidos los bajos) | RMS antes | RMS ensayo |
| --- | ---: | ---: |
| 14 ecos de 2009 | 4,09 m | 0,64 m |
| 12 ecos de 2015 | 3,99 m | 0,38 m |

El suelo renderizado 0,5 m al exterior de los pies es 148,309 O / 148,203 N / 147,323 E / 146,642 S, sin cambio A/B. El plano de techo del ensayo queda 2,14/2,25/3,13/3,81 m por encima de **ese suelo digital exterior**, no es una altura medida de las cuatro fachadas. Al centro el terreno queda 147,837 m y se conserva. El pequeño cerco superior interpretativo ya existente pasa de 154,504 a 150,650 m; no está medido. No se pretende describir techo, hueco, estratos o alzado buhardillado por estos datos.

**La colisión impide integrar tal cual.** Comparados 61.661 segmentos totales A con 61.672 B. 61.431 segmentos fuera del recorte de 12 m coinciden exactamente, y 1.188 controles de firme (el más próximo a 7,26 m) conservan altura y estado. Un barrido de 9.409 puntos en torno a la pieza, radio 0,32 m, paso 0,125 m, produce 37 decisiones permitidas→bloqueadas (y cero bloqueadas→permitidas) a cota de suelo; 63 a suelo +0,35 m. Las cuatro caras conservan el bloqueo en su eje, pero al bajar el remate, el cálculo de segmentos añade barreras en una franja. No conviene ni añadir muro invisible ni publicar cambios de bloqueo fuera del itinerario atestiguado. Un próximo ensayo tendría que verificar que la base transitable conserva exactamente los pasos y que se leen los contactos tras el cambio.

## Cámaras y rutas de código

Coordenadas **E,Y,N**; paso a territorio x=E−730000, z=4395000−N. Comparar misma cámara fija en ambos visores; vertical aproximada FOV 40° conjunto y 49° oblicua si el usuario puede acercarse libremente en el futuro. No son posiciones ofrecidas como visita presencial.

- Conjunto SE: ojo (733285,177,4395280), destino (733212,149,50,4395326). Rayo CPU al centro de ambas superficies tiene primera intersección a 154,304 / 150,450 respectivamente, sin muro vecino por delante.
- Oblicua SO: ojo (733207,159,50,4395313), destino (733223,149,90,4395330). El objetivo mismo alcanza cubierta de ensayo en E733222,083 / N4395329,026. Rayo al centro de cada versión no tiene falso positivo.
- No usar la alternativa NO (733202,158,50,4395349): en el ensayo el flanco oeste de Estudiantes tapa primero la pieza. No modificar la cámara oficial o las rutas para conseguir más visibilidad.
- Atlas progresivo y Sim comparten el constructor territorial nativo; `needsNative('castle')` evita la única llamada `worker.load(id)`. No hay cambios en el worker ni en el dataset genérico. Classic llama a `monuments.buildCastle` → `createCastle` y filtra el OSM por `castleBuildingIds`, que no se modifica. No se ejecutó el navegador de Classic, emulación móvil, WebGPU o sitio activo; la afirmación de Classic aquí es inspección exacta de código, no QA visual.

Attribution: recorte ICV/PNOA/SCNE, CC BY 4.0; huella © OpenStreetMap contributors. Ninguna foto de terceros incorporada. La prueba no cambia el Site, main o la rama pública. Los CSV/JSON documentan los controles. No se incorpora el parche geométrico.
