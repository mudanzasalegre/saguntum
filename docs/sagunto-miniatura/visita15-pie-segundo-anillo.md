# Teatro Romano actual · pie de los dos extremos del segundo anillo

Base `f8945d1415b283e18843a4bf9fe03c7c5f681a68`; auditoría CPU, sin cambios. No es la coronación de R1266 (radios ~37–39 m), la escalera de poniente ni la obra documentada en el aditus. Es el remate inferior de los dos paños curvos del componente `segundo-anillo` en `dist/js/theatre.js`. El modelo los termina en los ángulos locales 55,8° y 124,2°, respectivamente, a R≈41,3–42,65 m; no se presume que esa simetría angular esté medida en el edificio. Modelo proyectado en EPSG:25830 desde E733460,70856/N4395436,09364 con corrección de cuadrícula 27,0639°.

## Fuentes y contraste

- Nubes originales [ICV 2009, tesela 732–4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) e [ICV 2015, misma tesela](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz); se excluyeron clases de ruido 7/18. En la banda R41,25–43,80 m, 49–59° / 121–131°, ICV 2015 da respectivamente 12 y 14 retornos clasificados como suelo. De ellos, 2 y 7 caen sobre el segundo anillo digital en cada visor. Esos 9 retornos quedan por encima de esa superficie, aprox. 1,57–3,11 m según proyección. En la misma banda, ICV 2009 da 0 retornos clasificados como suelo por lado; los 11 y 5 retornos respectivos son clase 6 y **no** prueban pared, pavimento ni pie expuesto. En la banda exterior R>43,8–46,6 m aparecen otros retornos de suelo 2009 (4 y 1) que no resuelven el contacto inmediato.
- [ICV verdadera 2025 RGB 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), capa `2025PVAL0015_RGB`, e [IGN PNOA 2024](https://www.ign.es/wms/pnoa-historico?service=WMS&request=GetCapabilities), `PNOA2024`. Mismo recorte EPSG:25830 E733393/N4395380/E733529/N4395508 (1020×960). La vista polar privada orienta las ventanas; penumbra y vegetación no separan con seguridad la arista de fábrica, el hombro del suelo y el pie de la ladera. No deducir esa altura de los colores. La [nota del Ayuntamiento sobre la finalización de la mejora](https://aytosagunto.es/va/actualitat/l-ajuntament-de-sagunt-finalitza-les-obres-per-a-millorar-l-entorn-monumental-del-castell-i-del-teatre-roma/) es posterior a ambos vuelos de cotas; no es una sección de comprobación del anillo.

## Resultado de la maqueta

Dos proyecciones con los constructores originales de Teatro, 104 posiciones por extremo y visor (13 ángulos × 8 radios), de las que 42 alcanzan el componente estudiado y 28 su paño más externo (R≥42,15 m). Los 42 impactos de cada cuadrante quedan por debajo de la cota consultada del terreno de la escena. El perfil devuelve aquí la rejilla base igual que el terreno muestreado, verificando que no se está atribuyendo este resultado a una deformación local del graderío.

| Proyección | Extremo local | Rango suelo menos anillo, m | Mediana, m | Sólo paño más externo, m |
|---|---|---:|---:|---:|
| Atlas clásico | +x | 1,066–2,554 | 1,789 | 1,066–1,899 |
| Atlas clásico | −x | 2,384–3,777 | 3,027 | 2,384–3,130 |
| Simulador | +x | 1,423–2,771 | 2,011 | 1,423–2,099 |
| Simulador | −x | 2,113–3,588 | 2,809 | 2,113–2,923 |

Esto documenta un paño bajo la cota de referencia digital, no que falte un muro visto de 2–3 m. Es un ensayo CPU de contactos nativos antes de ajustes de superficie/calle y triángulos finales del visor, no visibilidad WebKit ni sección levantada en 2026. **No procede excavar el terreno ni elevar el anillo para encajar las cifras.** Pendiente: sección superficial despejada o dos vistas de 2026 registrables con puntos de control fijos no colineales y con el pie, el terreno y la última arista angular identificables del mismo lado; comprobar cada lado por separado. Sin esto no se cambian épocas, itinerario ni cámaras.

Datos: [muestras del terreno y del anillo](visita15-pie-segundo-anillo-prueba.json) y [recuentos de la nube](visita15-pie-segundo-anillo-ecos.json). Las fotografías y ortofotos no se redistribuyen aquí.
