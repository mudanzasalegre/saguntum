# Comprobación integrada de Atlas y Simulador · 19 de diciembre

Corte de archivos de la rama `569562dc5dcc863c04c5fbfb432993ba1bcc6212`; árbol `dist` `039b925dbcc7b740acc899fbe6255034c47d1e20`. Servido desde una copia local en WebKit WPE, 375 × 664 píxeles CSS, DPR 3. No se conectó con el Site público ni con un dispositivo físico.

- **Plano:** las 37 entradas en cada visor conservan la parada inicial y el número de paradas. Pasan también los diez casos dirigidos por visor, incluida la galería de las capillas, Tres Pouets y el enlace Diana → Fòrum → volver.
- **Atlas progresivo WebGL2:** diez selecciones, con Teatro actual → anterior a la reforma → actual, Castillo, Alto Horno, Juegos y Fotges. Sin errores JS ni peticiones de archivo fallidas. El control de un máximo de un modelo detallado residente se comprueba en las muestras, no en todos los fotogramas.
- **Simulador WebGL2:** en el primer intento se cerró el proceso de una página tras la sexta selección. La última selección registrada fue el Teatro; esa fila no confirma que se completara la ida y vuelta entre épocas. No se llegó a registrar la siguiente selección. No se registraron archivos faltantes. Se repitió la misma cadena en un navegador limpio con el corte actual y con el anterior `25ab412c113f8a431a9cd3090c05af7999eb62b5`: ambos completaron las diez selecciones. El único cierre no queda reproducido ni explicado; no se atribuye al Alto Horno, al motor del iPhone ni a una causa de memoria.
- Los controles CPU de siluetas y fototecas de Santa María y Marjal se mantienen. No se comprobó Classic, WebGPU, Safari físico ni la estabilidad durante uso prolongado.

[Resultados de las sesiones, incluido el fallo](../../research/mobile-atlas/territory-integrated-569562d.json). Estas sesiones ayudan a detectar regresiones; no son una certificación de publicación.
