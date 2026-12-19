# Comprobación integrada del 20 de diciembre · WebKit emulado

En el corte `ed2605a9644520ad0a2d7a19a0057ba187cc1440`, las **74 entradas en plano** (37 por visor) llegan a la parada esperada. Pasan también los diez casos dirigidos en plano por visor y las diez selecciones del Atlas progresivo WebGL2. La comprobación incluye el relieve empaquetado y el regreso al Teatro actual después de consultar el modelo anterior a la reforma.

En la cadena conjunta se cerró el proceso de la página del **Simulador 3D** después del regreso al Teatro actual. La sexta selección queda registrada con su vuelta de época completada. No se llegó a registrar la siguiente estación ni aparecieron peticiones de archivo fallidas. El [cierre anterior](qa-integracion-569562d.md) también tuvo el Teatro como última selección registrada, pero aquella fila no confirma la vuelta de época. No se deduce que ambos tengan exactamente el mismo desencadenante.

En un navegador nuevo, con sólo el Simulador y el corte `2d9e03310818a18d4e91fc270ae81d06a7950dc0` (que añade las fuentes WOFF2 pero conserva el motor y los modelos), la misma secuencia completó **10/10**: incluido el salto de Teatro a Alto Horno, Juegos, Fotges y la vuelta a Santa María. Es un resultado en emulación, no una causa probada del cierre ni una corrección de estabilidad. No se probó el Site publicado, Safari físico, WebGPU o uso prolongado.

[Resultados de ambos intentos](../../research/mobile-atlas/territory-integrated-ed2605a.json). Pruebas hechas a 375 × 664 píxeles CSS, DPR 3, con archivos locales de la rama.
