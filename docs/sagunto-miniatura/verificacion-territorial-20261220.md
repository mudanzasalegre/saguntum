# Atlas y Simulador · prueba conjunta territorial del 20 de diciembre

**Verificado en WebKit WPE emulado**, no en Safari de un teléfono físico. Misma versión distribuida `2c93927b26494ac81b4e335054bb22696d1231d9` del commit `28f5dec96553669ea9d94d335e886f3986cc4a7e`. Ventana 375 × 664 píxeles CSS, escala 3, táctil. [Resultados por parada y visor](verificacion-territorial-20261220.json).

| Prueba | Paradas | Resultado |
| --- | ---: | --- |
| Atlas progresivo · WebGL2 | 8 | Completa |
| Simulador · WebGL2 | 8 | Completa |
| Atlas progresivo · Lectura en plano | 8 | Completa |
| Simulador · Lectura en plano | 8 | Completa |

Recorrido: Santa María (Mediodía), Diana, Castillo (San Fernando), Teatro (orquesta), Alto Horno (puente superior), Pantalán (acceso), Marjal (CEACV y l’Estany). Las dos pruebas WebGL2 cambian el Teatro al estado anterior a la reforma y vuelven al actual. En plano se comprueba el enlace de Diana al Fòrum y su retorno. Los cuatro recorridos mantienen la fuente de l’Estany. Sin errores de JavaScript o recursos ausentes durante la prueba. No se midieron fotogramas, tiempos de descarga, precisión histórica, acceso físico ni otras rutas.

Una pasada anterior del Atlas progresivo a escala 3 también completó las ocho paradas en el corte `05138f1`. Otras pasadas WPE habían perdido la página en el corredor entre Diana, Castillo y Teatro, incluso a escala 2. El cierre no apareció en estos recorridos repetidos; no se ha aislado la causa ni se aplicó el cambio experimental del salto al Castillo. El **Atlas clásico** aún pierde la página antes de estar listo en ese emulador, con y sin el ajuste experimental de «Vista cercana». Esta comprobación no valida ese visor, Safari físico ni una publicación del Site.
