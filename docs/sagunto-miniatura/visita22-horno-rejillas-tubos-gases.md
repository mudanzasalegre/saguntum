# Alto Horno, parada 15: pequeñas rejillas exteriores de los tubos

Comprobación CPU en `3e4ac41b3141acc7b2b7482cf5a9661d06f00606`. Sin cambio de malla ni de recorrido.

## Qué está a la vista

En el frente fotografiado, dos pequeños vuelos de rejilla y barandilla se reconocen inmediatamente hacia fuera de los ramales verticales de los tubos pantalón, entre la plataforma anular más alta y el gran puente grúa inferior. Se leen apoyos diagonales bajo la rejilla, no sólo cambios de color o bridas. No son las plataformas de purga de la coronación ni los balcones del puente. No se asigna uso ni acceso público.

- [Mariela Apollonio, fotografía 09 de la rehabilitación](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/c6596612-9da5-497b-bf05-ad5b077a5575.jpg), que ya abre la parada 15 «Tuberías y plataformas exteriores»; en el original de 1080 × 1920 el recorte de inspección [0,220,670,1260] los separa de la plataforma alta del cuerpo.
- [19Tarrestnom65, vista 05, 2 de junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_05.jpg), original orientado 3456 × 4608, caja de inspección [400,700,1780,2250], SHA-256 `efa658d717b598200c1a6e6230c327613e605236c81690da3fbf2c49b04fd5f6`. La foto más frontal muestra los dos vuelos por debajo del gran puente y por encima de las dos uniones bajas.
- [María Sanz, toma desde abajo, reportaje de 23 de octubre de 2025](https://media.traveler.es/photos/68da9f0b42fb25723ce26600/master/w_1600,c_limit/IMG_20250725_185933.jpg), 1600 × 2844, [330,500,1300,1450], SHA-256 `8ff4f590023a30d4040ef40cf467ac0529dbc47c077e9d9fe3a7e650107a64bc`. Ambas rejillas dejan ver el cielo por debajo y se distingue el arriostramiento. El encuadre no permite medir ni aislar la cara posterior.
- [Proyecto de rehabilitación, hoja Horno 03-2](https://www.contrastapips.com/IHACM/IBP/Port/HORNO-03-2.pdf) y [ficha de Gradolí & Sanz](https://lacasadelaarquitectura.es/recurso/restauracion-del-alto-horno-numero-2/309b8639-4a25-47c3-8bb1-0a6c1b5f182e): contrastan la secuencia de niveles, no fijan los apoyos visibles de esos vuelos ni su cota ejecutada. La arista común donde engancha cada rejilla queda oculta en las fotos; no se ha comprobado que sean balcones independientes o estén vinculados por una pieza interior común. Tampoco se replica el par en el lado contrario.

## Qué dibuja de verdad el visor

Test `check.mjs`: lee las fuentes exactas del Git y decodifica el terreno PNOA base/detalle/región Puerto. Paridad de resultados nativo/worker; no extrae el paquete del worker productivo ni lanza navegador.

- Los dos ramales próximos de la malla siguen `x=±4,25; z=+2` a través de la banda y=30,5…44,2. Los lotes de rejilla anular del modelo terminan en y=28,4; los del primer puente empiezan en y=41,46 y los de válvulas en y=60,42. Son metros **del modelo**, no una medida de los vuelos.
- 40 rayos verticales en torno a las dos caras exteriores del tubo digital (`x=±4,25 + [-0,60,-0,30,0,0,30,0,60]`; z=2,78/3,04/3,30/3,56; y=39,30→33,50) sólo alcanzan la torre, 8/40 en y=38,985. No alcanzan un paño de rejilla en las posiciones de control elegidas. No son las coordenadas del objeto real.
- 80 sondas ópticas por pose, en una franja de referencia conservadora y=34/35,5/37/38,5. En **15 Gases**, tanto a 1440×900 como a 390×844, hay 69/80 dentro del encuadre y 43/80 con línea libre frente a la geometría: 14/29 del ramal negativo, 29/40 del positivo. **16 Puente inferior** da 54/80 libre en escritorio, 23/80 en teléfono (ramal negativo fuera de cuadro), y **14 Tragante** 56/80 o 18/80, respectivamente, como corte didáctico. Se usaron `visit.focuses` y la pose territorial almacenada que emplean Atlas progresivo y Simulador. Esto indica una oportunidad de visualización, no qué proporción de las rejillas reales se vería ni si un panel HTML tapa la zona.
- En la foto existente de la parada 15 ya puede señalarse el detalle de manera explícita. Para geometría se necesita una toma oblicua adicional o un detalle de taller con el punto de contacto y el borde exterior en un mismo encuadre, preferiblemente junto a la brida y el puente que permiten registrarlo. No atribuir una cota por el nivel +36,50 del expediente; ni reconstruir todo el par o dar por cerrado el Alto Horno.

[Rayos de control y encuadres de la maqueta](visita22-horno-rejillas-tubos-gases-prueba.json). Ninguna fotografía se copia o incorpora.
