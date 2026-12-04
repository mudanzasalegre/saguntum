# Sector 20: referencia visual de Atlas antes de intervenir

Capturas locales en Chromium 131 / WebGL con SwiftShader (4 de diciembre de 2026), preparadas sobre la distribución candidata. Se compararon con la rama los blobs de `dist/js/app.js`, `dist/js/territory.js` y la cartografía central. Usan un encuadre de prueba, sin añadir una visita y sin cambiar el código distribuido o Sites.

![Cuatro capturas del Atlas: unión aérea, Gilet hacia este y oeste, y entorno de Plaça del Pi](sector20-atlas-base.jpg)

- **Gilet, desde ambas direcciones:** el eje es continuo en datos, pero el pavimento dibujado se lee como bandas discontinuas: entre franjas claras aparecen parches de terreno genérico. También se aprecian frentes con repetición de huecos y materiales. La captura permite reproducir el problema; no identifica por sí sola el límite real de la repavimentación.
- **Entorno de Plaça del Pi:** encuadre orientativo con ladera al fondo. La cámara no está alineada con la foto de 2019 y parte de la vista queda tapada por cubiertas; no usarla para declarar correcta una fachada o la plaza.
- **Costura desde arriba:** queda una vista base para comparar el cuerpo que atraviesa teselas cerca de Hort d’Ais. No se ejecutó todavía una prueba de desaparición entre niveles de detalle usando este encuadre.

Procedimiento: servidor local del directorio `dist`, ruta `/#salvador` con capa urbana activa, cámara de contraste no distribuida. Ojos Gilet oeste/este en (E 732997, N 4395731) y (E 733008, N 4395731), respectivamente, 1,70 m sobre el terreno de la escena, apuntando al punto opuesto. La prueba produjo cuatro capturas y no registró errores de página. Simulador se comprueba por separado: una primera ejecución cargó las dos mallas del borde, pero el método de captura inicial no entregó imagen. **No acredita un sector cerrado ni un nuevo render de mejoras**.
