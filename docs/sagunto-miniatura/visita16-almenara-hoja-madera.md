# Castillo · una hoja de la Puerta de Almenara

En la [figura 10 del levantamiento FORTMED](https://riunet.upv.es/server/api/core/bitstreams/be75bcef-e0c5-40b7-a0ee-07a2003e9627/content#page=7) se distinguen dos tablones de diferente ancho, el bastidor, las cabezas oscuras de la clavazón y una cerradura baja. La [foto tomada dentro de la puerta](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-22.jpg) permite reconocer esa composición en su entorno de ladrillo y piedra y la veta vertical de la madera.

El modelo sustituye las tablas estrechas y los travesaños repetidos en una sola hoja. Se ajustan el despiece, el aspecto gris de la madera y el volumen del pequeño herraje. No se calcan las fotos ni se reproducen como textura. La posición abierta de la hoja y sus medidas son interpretaciones; la otra conserva una representación general. El cierre no es interactivo ni demuestra el estado actual de la puerta.

El perfil, el firme y la bóveda de la puerta no se mueven. En las pruebas del Simulador se mantuvieron las 21 lecturas del vano (15 despejadas a alturas de 0,85–3,30 m), los siete apoyos del eje interior y las 566 muestras del recorrido de Armas sin huecos ni obstáculos.

Detalle comprobado desde la bóveda en Atlas y Simulador. La parada enlaza el levantamiento y la foto tanto en escritorio como en la vista en plano del móvil.

![Detalle de los dos tablones, el bastidor y el cierre en los dos visores](visita16-almenara-hoja-visores.webp)

## El bastidor inferior

En la ortofoto y el dibujo de la [figura 10 del levantamiento de 2019](https://riunet.upv.es/server/api/core/bitstreams/be75bcef-e0c5-40b7-a0ee-07a2003e9627/content#page=7), bajo las puntas gastadas de los tablones, asoma un travesaño con la veta horizontal que llega al montante derecho de la imagen. Un obstáculo tapa parte del extremo opuesto. La [foto en color del vano](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-22.jpg) permite reconocer esa hoja, el herraje y su entorno, **no medir el canto oculto**. Ni la fotogrametría de 2019 ni la publicación de 2022 prueban el estado exacto de la madera actual.

Antes los tablones de la maqueta llegaban al pie y la veta del travesaño alto también subía vertical. Ahora ambos tablones terminan en la pieza baja y la fibra de los dos travesaños discurre de montante a montante. El tamaño y la continuidad en la parte que tapa el obstáculo son interpretaciones. No se ha añadido dicho obstáculo ni se atribuye su forma a la carpintería. Se mantiene la otra hoja sin duplicar la evidencia.

![Antes y después de la hoja de madera y del detalle inferior](visita16-almenara-bastidor-inferior-antes-despues.webp)

La lámina aísla los triángulos del modelo nativo extraídos al abrir la parada en el **Atlas progresivo**; no es una foto real. El **Simulador** ha producido exactamente las mismas posiciones, normales, color y UV de las piezas seleccionadas al entrar en la misma parada. La parte de madera pasa de 156 a 168 triángulos; el herraje conserva sus 336. En las pruebas de la puerta, el resto de la geometría, los vértices del firme y los 11 controles del recorrido coinciden con la base en los dos niveles de detalle y con dos orientaciones. En la escena completa, el control específico de la puerta conserva apoyo y gálibo en las 204 muestras; no se alteran el vano, la circulación ni las dos hojas como conjunto. No se ha comprobado en un teléfono físico ni desplegado en el Site.

Reproducir la [prueba de las dos piezas](../../research/validate-almenara-timber-rails.mjs) con `node research/validate-almenara-timber-rails.mjs`. Se puede pasar como argumento el archivo original de `castle-almenara.js` de la base para comprobar también que todos los componentes ajenos a la madera y el paso siguen idénticos.
