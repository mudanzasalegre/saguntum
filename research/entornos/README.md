# SAGUNTUM · Atlas vivo · Pruebas de los entornos

Desde la raíz del proyecto, con Node 24 o superior. Las pruebas usan la versión de Three.js distribuida con la web y los datos del repositorio. La referencia de partida del entorno 01 es `2b7783e15f58bfb3a1d4a3e2c4add6082ae7ed20`. Las comparaciones aíslan cada intervención desactivándola solo en la memoria del proceso de referencia. Se conservan en ambos procesos los demás cambios del proyecto.

```powershell
node research/entornos/comprobar-01.mjs
node research/entornos/comprobar-sagrari.mjs
node research/entornos/perfiles-01.mjs
node research/entornos/telefono-01.mjs
node research/test-quarter-elevations.mjs
node research/test-phone-excavations.mjs
python -B research/entornos/cruce-01.py
```

- El primer ensayo compara la geometría y los materiales del acceso occidental, ambos modos de lectura, la rasante y las barreras. Solo el despiece queda desactivado en la base.
- El perfil de teléfono usa el gestor real de residencia en modo móvil y calidad 0 desde Node. Comprueba el intercambio de tres paradas, los dos ficheros ligeros y la liberación de los mapas. El ensayo de perfiles reconstruye además el paquete del trabajador a través del cargador real en memoria. Ambos ensayos cubren la CPU. La comprobación de la GPU requiere un visor.
- El segundo reconstruye el Sagrari sin la ampliación, compara el orden, la geometría previa y cada celda de apoyo. Comprueba los encuentros con el cimiento de la iglesia y las rutas de paso. El tercero vuelve a comprobar nueve postes en el entorno compatible con el terreno triangulado del Atlas y en los datos que emite el trabajador fuente del Simulador. Solo las imágenes ajenas a las texturas de suelo se simulan en el ensayo de Node.
- El cruce en planta usa Shapely y los triángulos obtenidos por `huellas-01.mjs`. Las áreas límite admiten hasta 0,0002 m² de diferencia numérica tras la conversión a Float32. La prueba incluye las visitas contiguas.
- Las pruebas de montaje usan los recursos locales de `research/qa-integracion/modelos/public` identificados por el catálogo de Blender. Si faltan, se indica la omisión en el informe. Para exigirlos, se puede indicar su carpeta mediante `SAGUNTUM_MODELS`. La variable opcional `SAGUNTUM_QA` permite guardar los resultados de Node en una carpeta existente.
- `python -B research/entornos/tarongers.py` consulta las ortofotos públicas de IGN e ICV para reproducir los perfiles de dos cenefas. Requiere NumPy, pyproj y Pillow. Solo lee las imágenes en memoria y publica los valores agregados.

Los ensayos de geometría no miden el rendimiento del navegador. La revisión de cámara, iluminación, GPU y dispositivos físicos corresponde al control integrado del Atlas.

## Plaça Major

`node research/entornos/comprobar-02.mjs` mide las aristas sobre la pendiente real, la unión con Blender, el perfil clásico con tres cargas y la proyección UTM de control. La base del proceso de referencia usa el trazo antiguo de dos extremos solo en los cierres de la plaza. Verifica los puntos de corte de las diagonales de cada celda de la malla de medio metro y su punto medio. Los controles numéricos se refieren a metros de escena.

`node research/entornos/comprobar-soportales.mjs` prueba el apoyo de las quince plataformas, el encuentro de los números 15 y 16 y las cuatro parejas de segmentos que cambian de punto intermedio. `node research/entornos/comprobar-placa.mjs` compara la máscara y las colisiones al activar el umbral en relieve, valida las transformaciones y consumo de los mapas de la piedra y reconstruye el mensaje del trabajador en Node. La [ficha de la visita](../../docs/sagunto-miniatura/entornos/02-placa-major.md) identifica la evidencia y las aproximaciones.

`python -B research/entornos/cintas-02.py` consulta dos WMS oficiales y calcula los perfiles de las hiladas que se ven con iluminación y ocupación diferentes. Requiere NumPy, Pillow y SciPy. Solo se imprimen valores agregados.

## Judería y seguimiento en teléfono

`node research/entornos/comprobar-03.mjs` prueba la unión de las esquinas de Sang Vella, Segovia y Antigons, la posición de las rejillas, las colisiones, el control clásico y el mensaje del trabajador. `python -B research/entornos/juderia.py --actual` coteja la planta contra las seis visitas próximas. Las opciones de reproducción y el origen de las coordenadas se detallan en la [ficha de la visita](../../docs/sagunto-miniatura/entornos/03-juderia.md).

`node research/entornos/telefono.mjs juderia calvario` inicia por separado cada visita en calidad móvil 0 y comprueba sus paradas, el residente y la liberación de geometrías. Admite otros identificadores del Atlas como argumentos.

## Calvari

`node research/entornos/comprobar-04.mjs` recorre las ocho terrazas, contrasta los apoyos y las pisadas de la ermita en el Atlas, el simulador y el trabajador, y verifica el regreso desde la geometría de Blender a la nativa cuando se dispone del paquete local. La [ficha de fuentes y verificación](../../docs/sagunto-miniatura/entornos/04-calvari.md) describe la reconstrucción sin red de la rasante con `calvari.py`, sus datos agregados y el control móvil.
