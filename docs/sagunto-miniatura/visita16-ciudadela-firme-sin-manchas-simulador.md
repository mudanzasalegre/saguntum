# Castillo, visita 16 · El firme del paso alto de Ciudadela en el Simulador

Una mancha de terreno tapaba parte del firme claro en el quiebro del paso hacia Dos de Mayo. La grava ya tenía la cota y la anchura adecuadas. En el Simulador, una cara de la malla de terreno quedaba hasta 7,8 cm por encima del firme, aunque el relieve de referencia de la ruta no subía ahí. El Atlas no tenía este fallo.

![El firme sigue visible a través del giro, en la misma cámara](visita16-ciudadela-firme-sin-manchas-simulador.webp)

Se ajusta la interpolación del terreno dibujado únicamente en el tramo del firme afectado y su transición corta. No se levanta la grava, no se cambia el relieve de referencia, ni se abre o ensancha el paso. La geometría del firme, escalera y muros dio el mismo resultado exacto antes y después.

En 546 comprobaciones con impacto sobre grava del Simulador, los puntos en los que el terreno quedaba más de 6 mm por encima pasan de 77 a 1. El punto residual, de 1,6 cm, está fuera del tramo corregido. En 538 comprobaciones equivalentes del Atlas no había contactos y el resultado sigue siendo idéntico. Se comprobó el 3D de ambos visores y el plano móvil, con WebKit emulado, no físico.

Esta revisión no afecta a la [identificación pendiente de los entrantes del paso](visita16-ciudadela-vanos-paso-contraste.md) ni al talud ya contrastado [al pie del bastión](visita16-ciudadela-paso-pie-bastion.md).
