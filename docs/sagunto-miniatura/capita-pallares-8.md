# Capità Pallarés 8 — bandas de revoco en planta baja

Sector 21-C, base `71b9bc1252d76cb9bf95fc4839027e04456d108a`; contraste `135e0abf64cab3ed1169c412b163d8a2b34328e3` (v91). No se altera ni se publica el Site.

## Referencias y alcance
Observación manual Street View agosto 2022 del número 8 y [figura 8 del estudio de Carme Rosario Torrejón](https://carmerosariotorrejon.wordpress.com/2023/06/02/lart-de-leclecticisme-i-les-petjades-del-modernisme-a-sagunt/) permiten reconocer el almohadillado de bandas horizontales en el revoco inferior de la fachada. Se trata de un acabado de color interpretativo, no de un levantamiento exacto ni de relieve real. No se guardan ni incorporan fotos externas al modelo. La planta alta, balcones, carpintería y cornisa siguen pendientes de una reproducción específica cuando haya evidencia y control suficiente.

El cuerpo está en la trama territorial, `cat-3460310YJ3936A_part3-0`, no en los cuerpos autorales de Glorieta. La cara exterior p3 arista 4 mide unos 11,3 m, de [3312,-828.9] a [3323.2,-827.4]. La primera intersección exacta desde la cámara a pie confirma la cara. La máscara del material sólo actúa dentro de 2,5 cm de esta arista, acotada longitudinalmente y a la altura de planta baja; desvanece a 35 m y excluye la carpintería. El muestreo CPU de las aristas cercanas a pasos de 1 cm no encontró ninguna arista ajena dentro de esta máscara. No cambia geometría, huecos, tejados, ventanas, balcones, iluminación, calles, navegación ni colisión. No se atribuye paridad con el Atlas clásico, que usa otra implementación.

## Validación
WebKit/WPE, WebGL2; no es una prueba física de iPhone. En la primera vista, ambos visores listos con `pending=0`, sin errores, recurso de material y tesela de la fachada servidos correctamente. La diferencia es exclusivamente de color en el revoco bajo: 1.386 píxeles cambian (máximo 15 niveles RGB), 676 cambian más de diez; no se modifican los huecos ni las otras caras. En ambas parejas se mantienen 1.580.738 triángulos, 213 llamadas de dibujo, 148 geometrías y 45 texturas. Los cuatro planos 2D listos y sin errores son pixel a pixel iguales por visor.

Segunda cámara elevada, desde el oeste, con tejado visible: ambos visores listos, `pending=0`, sin errores. 386 píxeles cambian (máximo 15 niveles), 178 superan diez. Las diferencias se restringen a las líneas de la fachada inferior, sin diferencias en tejado, huecos, vecinos o camino. 3.735.421 triángulos, 564 llamadas de dibujo, 214 geometrías y 52 texturas idénticos dentro de cada pareja. No se afirma que estas bandas reproduzcan todas las molduras o la geometría del edificio.

[Comparativa Atlas y Simulador](capita-pallares-8-visores.webp).
