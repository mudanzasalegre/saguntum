# Luis Cendoya 137 — galería del Tipo XIV

En Barrio Obrero, el frente específico de este edificio de Ciudad Dormida se representaba con dos hileras genéricas de ventanas. Es distinto del pórtico de Independencia (Tipo XII), corregido anteriormente.

## Identificación y fuentes

- [Catálogo municipal del patrimonio de Puerto de Sagunto, planta general p.106](https://aytosagunto.es/media/u1ip2u2f/03-97_catalogo_proteccion_patrimonio_puerto_sagunto_2-de-9_opt.pdf#page=106) sitúa el nº137 en el extremo de la barra junto al paso transversal. [Ficha G-V 2.14, p.120](https://aytosagunto.es/media/u1ip2u2f/03-97_catalogo_proteccion_patrimonio_puerto_sagunto_2-de-9_opt.pdf#page=120) identifica el Tipo XIV, de 1953 según catálogo: tres arcos completos, puerta rectangular axial, otros tres arcos completos, seis ventanas superiores y un hueco pequeño sobre el centro. Proporciones históricas, no levantamiento actual.
- [Foto catastral de RC 8041607YJ3984A](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8041607YJ3984A), undatada y recortada a un lado. [Observación de calle agosto 2022 desde la confluencia sureste](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.662224%2C-0.225322), panorama I9c0e6E2ljnnk6KCxAgWWw; segunda vista agosto 2022 desde el noroeste bJqgEPFA5LNsU3Wg6jMhHQ confirma el último arco junto a la fachada convencional del nº139. Los dos extremos, la puerta y la cornisa apoyan el ritmo del alzado histórico. No se copiaron imágenes, texturas ni geometría de Maps. No se afirma que la apariencia no haya cambiado tras 2022.
- Identidad geométrica `cat-8041607YJ3984A_part3-0`, arista noreste nativa 24,693536 m; misma alineación en malla territorial e0 + microe1 24,688903 m (diferencia por redondeo, no un nuevo cuerpo). La parte 5 trasera y nº139 son negativos, así como RC8141401 Tipo XII de Independencia.

## Modificación

Se recompone sólo el paño noreste en el contexto Barrio Obrero, con seis arcos (3+3), puerta axial rectangular opaca, seis ventanas superiores y panel pequeño central. Profundidades, tono, proporciones y zócalo son interpretativos: luz de arco 2,64 m, flecha 1,24 m, arranque 1,85 m, derivados de las proporciones del catálogo sobre la huella cartográfica. No son dimensiones medidas del edificio actual. No se fabrican balcones sobre esta cara ni se altera la planta, altura, cubierta, fachada trasera, otros cuerpos, aceras, colisión o acceso. El cierre de puerta es visual, no acceso habilitado.

## Validación

- Base exacta `2dbe6aa7ee306a461b30aeecc6e8141e8d7d441b`. Dos archivos de contexto y worker patrimonial, sólo el guard de la arista exacta. CPU 195 quads /390 triángulos brutos finitos; área mínima 0,0243 m², dos orientaciones; controles P5, P8 vecino nº139, retorno y pórtico anterior. La prueba inversa preserva los otros cambios.
- Atlas progresivo y Simulador WebKit en nube, ocho capturas desde dos cámaras con visita Barrio Obrero seleccionada y contexto realmente cargado, sin fallos ni errores. Mantiene 370 edificios, 18 mallas y 15.602 m² de pavimento; triángulos totales del contexto 148.724→148.668. ROI visible en A 112.251 píxeles >8, en B 56.552, mismos resultados en ambos modos.
- Vista territorial sin visita seleccionada, esperada la carga de Barrio: cuatro capturas listas, contexto cargado, sin errores. Se ven los seis arcos y la puerta central sin taparse por el panel, con 192.961/192.652 píxeles >8 en el recorte evaluado de Atlas/Simulador, y sin diferencias >8 entre candidatos en ese recorte. El modelo genérico puede verse durante la carga; no se modifica el placeholder lejano ni se reclama reconocimiento inmediato a cualquier distancia. Quedaron tareas de fondo ajenas pendientes. Plano alternativo 2D idéntico antes/después en ambos modos. No se certifica Safari físico, WebGPU ni la publicación pública.

![Comparativa desde dos ángulos, vista territorial y visita](cendoya137-tipo-xiv-visores.webp)
