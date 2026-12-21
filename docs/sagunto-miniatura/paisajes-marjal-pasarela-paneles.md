# Marjal dels Moros · Pasarela a baja altura sin paneles

En la segunda parada de la visita, la ficha abierta oculta el quiebro del tablero en pantalla estrecha. «Ver escena sin paneles» reutiliza el modo de escena del visor y deja a mano «Mostrar interfaz». No cambia la cámara, la malla, el recorrido ni lo que se afirma sobre el acceso físico a la pasarela.

![Ficha abierta y modo sin paneles, con la misma cámara en cada visor](paisajes-marjal-pasarela-paneles-visores.webp)

- Atlas 3D progresivo y Simulador, WebKit emulado de 390 × 844: la ficha ocupa 4 de 11 puntos de comprobación cerrada y 8 al desplegar la lectura. Los 11 puntos reciben el lienzo 3D en modo sin paneles. Son muestras de comprobación, no una proporción de superficie.
- El botón mide 44 px de alto. Restaurar con el botón o Escape devuelve el foco y mantiene la lectura abierta y los controles. Ensanchar más allá de 760 px restaura la interfaz; a 1440 × 900 no aparece el atajo ni la ficha se cruza con los 24 puntos comprobados.
- La corrección usa la interfaz 3D progresiva; no añade el botón al Atlas clásico ni al plano 2D. No requiere assets nuevos ni cambia la posición de las paradas. No se ha probado en un teléfono físico.
- En ambos visores se comprobó pasar a Saladar, volver a Pasarela y regresar con el historial del navegador mientras la escena estaba despejada. La interfaz reaparece y el atajo original del Alto Horno sigue funcionando. La regresión conjunta recorrió 34 paradas en 2D y 3D sin errores ni recursos ausentes.
