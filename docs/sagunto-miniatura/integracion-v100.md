# SAGUNTUM · Atlas vivo

## Visitas 03 y 04, cubiertas industriales y desembocadura

Se mantiene la [entrada del Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas), con Sagunto, Puerto, Costa y Paisajes. Los enlaces a las 37 visitas y sus paradas siguen usando sus identificadores originales.

### De las calles a las capillas

| Lugar | Enlaces directos | Control en el visor |
|---|---|---|
| Judería y Portalet de la Sang | [Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#juderia/juderia-antigons) · [Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/juderia/juderia-antigons) | Interior de la Magdalena |
| Calvari y ermita de la Soledad | [Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#calvario/calvario-portada) · [Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/calvario/calvario-portada) | Interior de la Soledad |

En la Magdalena, al volver la vista hacia la puerta se ve el paso de la cuerda en la bóveda. En la Soledad, la vista de la nave y las capillas toma como referencia una foto del 27 de marzo de 2022. La reconstrucción mantiene las dudas sobre alturas interiores y detalles del mobiliario. El acceso virtual no aporta información sobre horarios o apertura de las ermitas.

El botón de cada interior aparece cuando su modelo 3D está listo. Se puede mirar al arrastrar, acercar con dos dedos o la rueda y avanzar con los controles de pantalla o el teclado. Volver a la visita y Escape recuperan la parada sin modificar la dirección del navegador.

La [Judería V1](blender-visitas/03-juderia/README.md) añade 68 468 triángulos en las piezas transmitidas (2 251 146 bytes de geometría comprimida). Se cotejan por separado los seis triángulos de medianera y los dos de la tapa plana de la Magdalena en los dos visores. El [estudio de calles y tapias](entornos/03-juderia.md) conserva los pasos de los cuatro arcos.

El [Calvari V8](blender-visitas/04-calvario/README.md) transmite 74 110 triángulos (2 882 089 bytes). Las estaciones, los paramentos y la cubierta se mantienen en el mismo sistema local de Arthur. El [ajuste de terrazas y cipreses](entornos/04-calvari.md) actualiza el suelo al entrar o salir de la versión de detalle. Las siete copas corregidas corresponden a árboles que antes se habían situado por aproximación.

En ambos casos se envían sustituciones junto con las piezas nuevas. El recuento de los paquetes no equivale al incremento neto de triángulos. Los [mapas de luz y oclusión](../../research/blender/README.md) se solicitan al entrar. La desconexión del servidor de detalle o el modo de ahorro de datos mantienen las visitas originales.

### El Puerto y el Palancia

El ajuste de las [naves](ciudad/naves.md) incorpora las cumbreras, pendientes y equipos que se distinguen en el vuelo. La [ficha de cubiertas](ciudad/cubiertas.md) diferencia lo visible en el LiDAR de 2023 y lo añadido a partir de la ortofoto de 2025.

En el [delta del Palancia](ciudad/desembocadura.md) se han reservado 130 233 observaciones de terreno para el control. El error medio absoluto del Simulador baja de 32,79 a 26,05 cm en ese conjunto. Las pruebas conservan la forma del vado y de los accesos. Las cuatro sendas de grava se cotejan con 67 cortes independientes y se distinguen de los caminos de paso restringido.

### Pruebas reproducibles

En Node 24 o posterior, con las dependencias del repositorio y servidor local en el puerto 8000, se pueden ejecutar las siguientes pruebas. Para verificar los controles de orientación, utilizar también `research/mobile-atlas/sector-visits.mjs` según su guía. El nombre del archivo procede de la prueba de compatibilidad de rutas antiguas.

```powershell
node research/blender/check-rooms.mjs --remote
node research/entornos/comprobar-03.mjs
node research/entornos/comprobar-04.mjs
node research/entornos/comprobar-copas-04.mjs
python research/ciudad/ensayo.py
$base = 'http://127.0.0.1:8000/?assets=vps&modules=packed'
foreach ($screen in @('desktop','tablet','phone')) {
  node research/delivery/room-visit.mjs $base research/qa-delivery/room $screen atlas,sim,prog juderia,calvario
}
```

El control de sala verifica los bytes y las huellas SHA-256, la correspondencia de los materiales y los mapas, 24 direcciones de marcha y la restauración de los 502 y 287 lotes originales. Las pruebas en Chromium comprueban perspectivas de pantalla y controles táctiles emulados. Los tiempos dependen del equipo, de la red y del estado de caché.

Obra derivada de LiDAR-PNOA-cob3 2022–2025, [SCNE](https://www.scne.es/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Las fichas enlazadas especifican también la cartografía catastral, ICV, IGN, OpenStreetMap y fotografías de referencia de cada estudio.
