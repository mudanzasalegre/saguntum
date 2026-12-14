# Teatro Romano · La fototeca no saca los controles de la pantalla

En un navegador WebKit con el perfil de iPhone 13 mini (375 × 629 CSS px observados), elegir «Cávea alta» en la fototeca histórica del Simulador hacía crecer el panel a unos 1058 px. El botón «Actual» terminaba por encima de la pantalla y el panel no se podía desplazar. Se reprodujo en plano y en 3D.

Con un máximo del 52 % de la altura de la ventana y desplazamiento interno, la fototeca y los botones caben en el mismo panel. En el caso de prueba, el panel pasó a unos 327 px y «Actual» volvió a admitir la pulsación después de abrir la fototeca. El ajuste aplica sólo al panel del Teatro del Simulador en anchos de hasta 800 px. No cambia la navegación general, las cámaras ni el Atlas.

![La misma fototeca abierta, antes y después](visita15-simulador-panel-movil-visores.webp)

Prueba en WebKit de escritorio con perfil táctil emulado, no en un iPhone físico.

La prueba táctil completó el cambio de época y el regreso al estado actual en plano y en 3D con el perfil de iPhone 13 mini. En 3D también se comprobó la cámara oblicua en el perfil de iPad mini. En retrato estrecho, el panel aún tapa parte importante de la maqueta cuando se deja abierto durante la vista oblicua; este arreglo resuelve el desplazamiento del panel, no ese encuadre.
