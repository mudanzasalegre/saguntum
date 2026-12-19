# SAGUNTUM · Los modelos en la vista libre

En un teléfono, consulta la [comparativa de Sagunto y el Puerto](movil/README.md). Incluye el funcionamiento del Simulador.

[Ver la ciudad](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Prueba de los seis ámbitos y sus 37 visitas](../../../research/mobile-atlas/heritage-fidelity.mjs)

En la versión 75, al abrir Sagunto en ordenador o tableta, la escena de partida usaba una malla de distancia para 20 de sus 21 lugares. Al acercarse con el ratón, sin abrir la ficha, seguía viéndose esa malla. La manzana genérica cubría incluso la iglesia. Las visitas directas activaban el modelo detallado, lo que ocultaba el problema durante las pruebas de navegación.

En la versión 76, al construir una región en ordenador o tableta se conservan todos sus modelos, exclusiones y terrenos. Las siguientes capturas proceden de escenas locales de las dos versiones, con la misma cámara en cada par, sin cambiar de ficha y ocultando la interfaz. Pulsa en una imagen para verla a tamaño completo.

| Lugar | Vista libre en la versión 75 | Vista libre en la versión 76 |
| --- | --- | --- |
| [Santa María](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria) | ![Edificio residencial en la parcela de la iglesia](free75-santa.jpg) | ![Nave, reloj, torre, capillas y portada de Santa María](free76-santa.jpg) |
| [La Glorieta](https://saguntum-atlas-3d.monmode.chatgpt.site/#glorieta) | ![Planos triangulares sobre la plaza](free75-glorieta.jpg) | ![Alineaciones de árboles y jardines de la plaza](free76-glorieta.jpg) |
| [El Calvario](https://saguntum-atlas-3d.monmode.chatgpt.site/#calvario) | ![Volumen cúbico y ladera vacía](free75-calvario.jpg) | ![Ermita, estaciones, cipreses y recorrido de la ladera](free76-calvario.jpg) |
| [Teatro Romano](https://saguntum-atlas-3d.monmode.chatgpt.site/#theatre) | ![Teatro y piezas inconexas de las murallas](free75-teatro.jpg) | ![Cávea, teatro y fortificación del entorno](free76-teatro.jpg) |
| [Castillo](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle) | ![Muralla simplificada](free75-muralla.jpg) | ![Castillo con sus cuerpos de obra y cubiertas](free76-muralla.jpg) |

En el Teatro ya se dibujaba la geometría principal. Lo que cambia en ese encuadre es el monumento vecino y su terreno. La prueba ahora consulta los modelos creados antes de abrir cualquier visita, además de comprobar los enlaces individuales. Las capturas son de Chromium con WebGL 2. La comprobación de tableta usa emulación táctil.
