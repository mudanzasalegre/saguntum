# Castillo · Comprobación del recorrido completo

El itinerario consta de **una vista de conjunto y 24 paradas distribuidas entre siete recintos**. El contador de la interfaz incluye la vista de conjunto: son 25 entradas navegables. La introducción explica ahora esa diferencia y deja claro que la visita al Antiquarium es virtual. No se reordenan paradas ni se cambia el acceso que representa la maqueta.

- **Atlas en plano:** desde «Iniciar visita», las 25 entradas se alcanzaron en orden y se volvieron a recorrer hacia atrás. La vista de conjunto conservó su álbum.
- **Simulador en plano:** los controles del recorrido pasaron por las mismas 25 entradas, en ambos sentidos, con el álbum de conjunto disponible.
- **Datos del recorrido:** 135 fichas de fuentes, 17 hitos cronológicos y 273 referencias a archivos locales comprobadas. Ningún archivo local ni identificador de fuente citado en el catálogo faltaba. No es una comprobación de todos los enlaces externos ni de la fidelidad del modelo.

Las dos pruebas de navegación se hicieron por los botones visibles, en WebKit emulado a **375 × 812 px**, y no registraron errores JavaScript ni HTTP. No acreditan Safari en un teléfono físico ni sustituyen las pruebas 3D de una modificación arquitectónica. Repetición: sirve la carpeta `dist` por HTTP en local y ejecuta [el verificador del recorrido](../../research/validate-castle-itinerary.py).
