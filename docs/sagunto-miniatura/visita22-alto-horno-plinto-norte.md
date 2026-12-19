# Alto Horno n.º 2 · soporte circular al norte del pabellón

**Visita 22, Pabellón y alrededores.** La [lámina 06 de Gradolí & Sanz](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/fc9dbf71-8270-468a-98fc-dafe537bd37a.jpg) dibuja un círculo entre la plaza y la aproximación por la mediana. En la [fotografía 10 de Mariela Apollonio](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/e2531777-e926-4bfb-89b6-b5217de81bfd.jpg) se ve una base circular baja y clara con un cuerpo irregular encima. La [vista del 2 de junio de 2023 de 19Tarrestnom65](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_07.jpg) muestra su cara redondeada desde el norte. Es otra pieza: el tapapiqueras modelado queda unos **31 m** al sur. Las fotografías se enlazan, no se usan como texturas. No hay fuente que identifique la pieza o su material de manera fiable.

## Qué permiten medir los vuelos

Se leyó el borde claro en PNOA 2021 y 2024 e ICV 2025, no el objeto ni su sombra. La base aparente mide unos **4,0–4,2 × 3,7–3,9 m** en los ejes UTM. Los tres centros se separan hasta 0,78 m, con centro medio aproximado **E 738494,8; N 4393119,4**, ETRS89 / UTM 30N. No es un levantamiento de la pieza. La lámina apoya la posición relativa, no se usó para medir el espesor. [Plano de los 17 puntos](visita22-alto-horno-plinto-norte.svg) · [Consultas WMS y controles](../../research/validation-v22/horno-north-plinth-controls.json).

El centro leído cae unos **0,66 m fuera** del perímetro del polígono digital `horno-forecourt-0`. De 17 puntos en la proyección del centro y un anillo de 2,1 m, **7** quedan sobre el pavimento explícito de la plaza y **10** fuera de los lotes locales de pavimento. Eso no demuestra que falte terreno en la escena general. En planta el centro está a unos **7,4 m del pabellón** y **14,1 m del arranque digital de rampa**; no certifica el itinerario ni la anchura libre real. La visita no inventa la pieza, una cota para su asiento ni una prolongación de la plaza para apoyarla.

## Qué falta por comprobar

1. **Base norte y pavimento:** sección verificada del apoyo en el borde y límite de la solera. El vuelo sitúa el círculo, no distingue dónde comienza el resalte desde el suelo.
2. **Umbral entre el crisol y la plataforma:** las tomas de 2023 y 2025 confirman la tipología en una boca, pero no la asignan con seguridad a las tres. [Cotejo](visita22-alto-horno-pabellon-umbrales.md).
3. **Parte bajo la plataforma:** faltan un registro de la posición de los apoyos y el plano 3.3. Las fotos muestran el entramado, no una geometría medida de todos los postes o el canal. [Cotejo](visita22-alto-horno-entramado-inferior.md).

No cambia la geometría, los pasos, el acceso, la calzada, las cámaras ni el sitio público.

[Prueba de fototeca](../../research/validation-v22/horno-north-plinth-plan-qa.json): **4/4** en Atlas clásico, progresivo, Simulador en plano y iPhone 13 mini emulado en ligero. Al consultar la nueva foto se preservaron las tres fotos locales, el estudio audiovisual y el salto a Memoria. Sin malla 3D ni prueba en hardware físico.

### Comprobación del contacto con el terreno

La [foto 05 de 19Tarrestnom65](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_05.jpg), otra posición el 2 de junio de 2023, distingue el frente casi circular y el zócalo bajo. El [encuadre de Apollonio](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/e2531777-e926-4bfb-89b6-b5217de81bfd.jpg) muestra su perfil irregular, más largo y estrecho hacia el extremo contrario. Esto no identifica la pieza, su composición, su función ni sus dimensiones exactas.

El control anterior de 7/17 medía sólo el **pavimento explícito**. No había demostrado un vacío de terreno. En `3d130858`, 129 muestras desde el centro hasta el borde reciben suelo continuo: 4,861–4,982 m en el modelo del Atlas clásico y 4,863–5,000 m en el muestreador territorial. La capa de plaza existente se eleva 3,5 cm localmente. Son cotas digitales, no mediciones de campo.

En una prueba CPU aislada, el zócalo por sí solo conserva exactamente las barreras del Simulador. Al incluir la pieza que se ve encima, aparecen **24 segmentos nuevos** en la huella del bulto. No se eliminan segmentos previos ni se cambia la ruta, pero la colisión libre ya no es la misma. Añadir sólo una base vacía omitiría el rasgo más visible de las fuentes. Se conserva el modelo actual hasta verificar el contacto del bulto con el paso real, sin desactivar las barreras del motor. [Datos de la comparación](../../research/validation-v22/horno-north-plinth-support-audit.json).
