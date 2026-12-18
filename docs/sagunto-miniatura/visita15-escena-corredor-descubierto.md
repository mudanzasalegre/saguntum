# Teatro actual · el faldón y la franja abierta detrás de la escena

El faldón claro del Teatro acaba antes del muro que mira hacia la ciudad. Entre ambos hay una franja recta descubierta. En la maqueta el faldón se prolongaba hasta el muro exterior y entraba sobre las dos torres laterales. El cambio devuelve esa separación: el cuerpo alto, el muro trasero y las torres se conservan; sólo se corrige la planta del abrigo inclinado y lo que cuelga de él.

![Comparación geométrica de la caja escénica y de la franja posterior](visita15-escena-corredor-descubierto.webp)

## Medición en planta

La [ortofoto verdadera ICV 2025, RGB de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), capa `2025PVAL0015_RGB`, es la referencia de posición. Las tomas ICV rápida y PNOA 2024 sirven para distinguir las piezas, no para aplicar sus desplazamientos de objetos elevados a la malla. La [sección transversal A–A de Grassi y Portaceli](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/3a/3a26/3a26830f-f701-4c15-9cc6-c75f14d29933/202c92c2-833f-49bd-aa7d-4977b68cf550.jpg) distingue el faldón inclinado de los cuerpos posteriores y confirma su orden de magnitud (≈14 m), sin cartografiar acabados. La [aérea de Duccio Malagamba en el mismo archivo](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/3a/3a26/3a26830f-f701-4c15-9cc6-c75f14d29933/32594fa4-e00c-4627-ada6-83ccc1108d2e.jpg) confirma el encuentro visual con las torres; su fecha de toma no consta en el pie.

Para repetir la lectura: WMS EPSG:25830, `BBOX=733393,4395380,733529,4395508`, `1020×960`. Se mantuvo el centro de la maqueta `(733460,71; 4395436,09)` y su giro en cuadrícula UTM (`27,06°` después de la convergencia). En un recorte reorientado con la cávea arriba, eje de la orchestra en `(409,334)` y 8 px/m, se identificaron estos límites a partir de los cambios de superficie, no de la punta de la sombra:

| Referencia | Lectura en el recorte reorientado | Orden de magnitud |
| --- | --- | --- |
| Extremo hacia la orchestra | y≈370–372 en las columnas x=305, 345, 405, 465, 505 y 545 | z≈−4,6 m |
| Extremo hacia la ciudad | y≈483–485 en las siete columnas x=265, 305, 345, 405, 465, 505 y 545 | z≈−18,8 m |
| Límites laterales del faldón | x≈220–223 y 589–592 en los cortes y=385, 405, 425 y 445 | ancho ≈46 m |
| Franja oscura y pared trasera | canto interior de pared y≈509–511; exterior y≈516–517 | ≈3,3 m libres hasta el canto interior; ≈4,1 m hasta el exterior |

La planta del faldón pasa de **52,10 × 19,50 m** a **46,10 × 14,15 m**. El nuevo `z=-18,70` deja al aire la franja previa al muro, que el modelo ya situaba en `z=-22,75`. No es una medición de altura: se mantiene la referencia del borde alto `+20,20`, la pendiente interpretativa del modelo, el muro interior, las torres y lo ya representado detrás. La franja no implica que el visitante pueda acceder. Las líneas internas del faldón, la madera y las cerchas conservan su material y su carácter esquemático y no sobresalen del nuevo perímetro.

## Verificación

`node research/validate-theatre-canopy-envelope.mjs` monta Atlas y Simulador con sus proyecciones y comprueba por visor 117 apoyos en el faldón, 42 muestras sin vuelos laterales, 66 muestras en la franja descubierta y 11 controles del muro. Con `--baseline /ruta/al/checkout` se verifican además las 16 paradas y sus cámaras, los huecos físicos, la igualdad de la malla histórica y de todos los componentes actuales salvo la cubierta. El plano de recurso conserva todos sus polígonos salvo el del faldón; no se cambia el binario del Canvas móvil ligero ni se incorpora ninguna imagen de referencia al repositorio.
