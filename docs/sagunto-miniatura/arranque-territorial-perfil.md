# Arranque territorial: sacar las fichas pesadas de la barrera inicial
**Alcance de este estudio:** Atlas progresivo y Simulador. El Atlas editorial/clásico, el lector móvil ligero, los motores gráficos y la publicación no se cambian. Base reproducible `554d6bd26d4c78df0446fcb612cf29f7f9176ec5`. El overlay experimental se valida aparte, no es una integración de producto.

## Qué medimos
La secuencia actual de `openSimulator()` es fragmento → catálogo/ortofoto de plano → fichas Teatro y Castillo + índice de «Continuar en otro lugar» → interfaz/2D o creación del motor → elevaciones/cámaras → terreno/patrimonio → selección de ruta/cámara → `buildings.ready` → primer `render()` exitoso. `territoryStatus.ready`, el texto del monitor y `status.loadMs` no son la primera imagen. `createHeritage()` vuelve a resolver el inventario; su caché evita transferir de nuevo documentos, pero no evita validarlos/proyectarlos. No se toca esa segunda resolución aquí.

Un WebKit real con el sitio servido desde una copia local fija `vista=plano` y rechaza cualquier lectura de un contexto WebGL/WebGPU. El perfil introduce sólo marcas en la copia servida, sin escribir en la app. Cada caso usa contexto nuevo, directivas reducidas de movimiento y 375×664, DPR 3. Se cuentan archivos y bytes locales separados. Las respuestas interceptadas de WebKit pueden reportar cero en `encodedBodySize`/`decodedBodySize`; los bytes gzip aquí son estimaciones reproducibles con zlib, no bytes transferidos por CDN. Los retardos y fallos de transporte son controlados: no son tiempos de iOS en una red real.

Tres prerrequisitos puramente editoriales/de anclaje en la portada:
| Activo original | Para qué se espera hoy |
|---|---|
| `castle-visit.json` (557.703 B) | Ancla del stop **conjunto**, fuentes y galerías (también lo necesita la visita detallada). |
| `theatre-visit.json` (508.510 B) | Fuentes, fotos actuales, fotos anteriores y archivo histórico (también lo necesita la visita detallada). |
| `theatre-plan.json` (92.702 B) | Sólo `center` en la portada; se mantiene intacto como entrada de la geometría detallada. |

El conjunto son **1.158.915 B** locales (271.613 B gzip local). El catálogo inicial observado cubre **39 JSON** de `assets/data`, **2.823.658 B locales**, sin JS, ortofotos, geometría del territorio ni modelos. Retrasar esos tres archivos 450 ms muestra que siempre acaban antes de la barrera; responderles 503 impide que se abra incluso el plano (6/6 arranques limpios). No basta con quitar la lectura directa en `territory.js`: el mismo problema existe en `loadHeritageCatalog()`. La prueba usa criterio causal (independencia de la barrera), no un supuesto ahorro de segundos.

## Separación de datos
1. El generador valida 37 visitas. Deriva los dos anclajes de las fuentes anteriores y coteja por valor las 25 paradas del Castillo y 16 del Teatro: ID, orden, título, coordenada, región, campos de presentación presentes y cámaras. Las 41 están registradas antes de consultar el texto íntegro. Cuatro introducciones territoriales (`acceso`, `puerta-san-fernando`, `torre-moneda`, `dos-mayo`) difieren de la ficha fuente; **se conservan las que estaba mostrando el territorio**. No tocar `visit-stops.json`, su orden, los textos ni el formato público.
2. El overlay añade `assets/territory/visit-opening-v1.json` (6.107 B local / 1.722 B gzip). El montaje sólo consume sus dos anclas; el resumen de 41 paradas está para verificar el contrato editorial, no crea una segunda vía de navegación. Si en un paso posterior se publica sólo el campo `anchors`, ajustar versión/generador de forma explícita y repetir QA. Si el recurso no está durante transición de caché, la lectura heredada de anclas vuelve a funcionar; se prueban 404 y la navegación. No se cambian URL ni contenido de las fichas públicas.
3. Dejar que la selección del Teatro o Castillo adquiera su propia ficha con caché y deduplicación. Fuente, nombre, detalles históricos, recetas 3D y fotografías originales no se reescriben. El recurso del plano del Teatro se solicita cuando un constructor de geometría detallada lo necesita; no para el catálogo ni para un plano 2D por URL. En una visita profunda 3D, el constructor puede solicitar datos desde el principio en paralelo con la escena; no hay promesa de que la ficha espere a un fotograma al que el usuario ya llegó buscando esa visita.
4. Mientras llega el álbum, el stop, el encuadre, el hash y las flechas funcionan. La interfaz anuncia carga con `role=status`. Si falla, el recorrido no cambia a otro stop ni a otro motor; sólo falla el álbum y queda «Reintentar fotos y fuentes». El reintento funciona con teclado y devuelve el foco al selector de paradas. Token + selección evitan que una respuesta anterior cambie el álbum actual. Los modos «Actual» y «Antes de la reforma», el archivo por zonas, su física y sus controles no cambian de ruta ni de criterio.
5. Los 11 guías de otras visitas siguen cargándose como antes en este overlay: no eliminarlos con una simple carga tardía. De ellos provienen 33 enlaces «Continuar en otro lugar» de 33 paradas. El generador los valida contra los IDs navegables reales y emite una **proyección opcional** por visita/parada (6.357 B, 1.573 B gzip local, en vez de 921.249 B locales de guías completas). Paso B posterior: probar paridad literal de etiqueta/texto, destino y orden en ambos motores para los 33; usar el índice validado si está, volver a resolver los guías si falta o tiene otro esquema. Mantener sin tocar la construcción del modelo, el dossier/fotos y consumidores ajenos al territorio. No mezclar Stage B con este piloto.

## Resultado aislado
El candidato cumple 30/30 arranques 2D (dos interfaces × cinco rutas × tres condiciones de transporte deliberadas); hay 36 JSON de `assets/data` en la barrera de portada y un JSON territorial compacto, **1.152.808 B locales menos** en esa barrera (ya descontado el coste del índice). Los fallos de ficha muestran aviso acotado y no bloquean la escena/plano. Ocho pruebas adicionales contrastan navegación por teclado e historial del navegador, cambio de época y regreso al stop correcto, carrera al cambiar de monumento con petición retenida, reintento y compatibilidad ante el 404 del índice. Las 48 ejecuciones del perfil (18 base, 30 candidato) y las ocho de interacción se hicieron sin solicitar un contexto 3D. No se publica ni se extrapola tiempo a GPU, iPhone, CDN o una medida de carga real de Safari.

## Cómo repetir (local)
Usar un checkout limpio con los assets de la base y Playwright Python + WebKit instalados. `SAGUNTUM_WEBKIT_EXECUTABLE` sólo si se usa una instalación propia. En raíz, sin red externa:
```sh
python research/mobile-atlas/profile-territory-opening.py --dist dist --out /tmp/territorio-base.json --repeat 3
node research/mobile-atlas/build-territory-opening-index.mjs --dist dist --out /tmp/territorio-indice
# El patch experimental NO se aplica sobre la rama de trabajo al repetir las mediciones.
# Opcional: descomprimir/cargar su estructura "prototype/" y comprobarla como overlay.
python research/mobile-atlas/profile-territory-opening.py --dist dist --overlay /tmp/territorio-prototipo --out /tmp/territorio-candidato.json --expect-lazy \
  --route '' --route santa-maria/santa-maria-reloj --route juderia/juderia-berenguer \
  --route theatre/teatro-conjunto --route castle/foro --treatment clear --treatment 503 --treatment delay
python research/mobile-atlas/check-opened-territory-editorial.py --dist dist --overlay /tmp/territorio-prototipo
```

Antes de integrar el overlay: regenerar y verificar con el corte exacto de publicación, no con el JSON viejo de esta carpeta. Hacer QA 3D dedicado (escritorio y móvil, progresivo/Sim): mismos motores/ajustes/rutas/cámaras, parear A/B en navegador y condiciones iguales, varias repeticiones fría/caliente, presión de memoria y foto histórica. Medir `sg:first-3d-render-return` con `--real-3d` (requiere turno gráfico) como primer envío correcto del render; comprobar aparte que el frame capturado tiene contenido y que el modelo seleccionado termina de cargar. Marcar con traza independiente tiempo de primer contenido visible en Safari físico, no inferirlo de la marca JS. Escenarios: portada, Santa cercana, Teatro actual y antes de la reforma, Castillo/Foro, paso hacia atrás/adelante, reemplazo de región y recuperación sin WebGL. Evaluar las críticas de red por etapa, mantener igual resolución, geometría/colliders y navegación; la rama no se publica si una vista o un enlace deja de funcionar.

## Resultado en la rama de trabajo · 19 de diciembre de 2026

El ensayo inicial de arriba queda como comparación de referencia. El índice se regeneró antes de integrar, y los hashes del código y del índice coinciden con la matriz de pruebas. Los cambios posteriores al corte ¹ son sólo documentación, no archivos de `dist`.

- El cambio deja **1.152.808 B locales fuera del camino crítico** netos del índice. No mide ni promete una reducción equivalente en transferencia, ni segundos en un móvil real.
- WebKit móvil progresivo y Sim: 30 arranques en plano, ocho pruebas de interacción, 15 casos de arranque 3D con control negativo y cuatro escenarios históricos y de fuentes. Probado con fallos simulados de las fichas y con índice temporalmente ausente.
- El Teatro conserva la parada y la cámara al volver del estado anterior, las capas no se mezclan y los álbumes, enlaces y fuentes se mantienen. [Actual y preobra en ambos visores](arranque-territorial-teatro-visores.webp) · [Registro y hashes de la prueba](arranque-territorial-qa-webkit.json).
- Pendiente: rendimiento con red móvil real, Safari en iPhone físico y comprobación del candidato de publicación. La web pública no se ha modificado por esta integración.

¹ Corte de las cuatro pruebas históricas: `fbbb05824f612990d98703cb4ce9a689e178c5d3`.
