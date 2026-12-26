# Entrega de materiales y modelos

El punto de entrada sigue siendo [SAGUNTUM · Atlas vivo](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas). Los dos visores comparten `dist/js/asset-delivery.js`. No hace falta autenticar a los visitantes.

- Los ocho mapas generales de arquitectura, en dos resoluciones, se sirven desde [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) en `saguntum-atlas.jl-alegrellopis.workers.dev/assets/`. Se suben únicamente los ficheros que genera `prepare-textures.mjs` y el [archivo de cabeceras](_headers). El proyecto prescinde de funciones de Worker, R2 y dominio personalizado.
- Las mallas GLB comprimidas sin pérdida y los mapas específicos se sirven desde `https://jlalegredev.es/saguntum/`. El VPS también ofrece las ocho texturas generales como segunda opción. [Configuración Apache](saguntum.conf). La publicación deja el directorio sin índice, niega los archivos sin nombre versionado y admite lectura desde el sitio y las direcciones locales de prueba. CORS limita la lectura por scripts de otros orígenes. Cada URL pública se puede descargar directamente.
- El sitio conserva las texturas generales, el modelo base de cada visita y el índice de uso local. `?assets=local` fuerza esta vía. `?assets=vps` permite probar el VPS desde `http://127.0.0.1:8000/` o prescindir de la CDN en el sitio. Sin conexión al inicio o con ahorro de datos, el refinamiento de Blender se omite. La descarga local del Atlas no incluye los archivos externos del taller.

Cada nombre remoto contiene el SHA-256 completo del archivo. Comprobar tamaño y hash en el servidor antes de publicar la referencia. Usar nombres nuevos, conservar el conjunto anterior para las cachés abiertas y no subir copias completas de proyectos, editables, documentos de consulta o credenciales. Las lecturas se hacen sin cookies, reenvíos ni URL de referencia. Los límites de lectura se aplican antes de decodificar. Una interrupción conserva el conjunto base.

## Pruebas

```sh
node research/delivery/prepare-textures.mjs --check
node --test research/delivery/test-fallback.mjs
node research/delivery/verify.mjs
node research/blender/check-ensemble.mjs --remote
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Con Chromium de Playwright instalado, en otra terminal desde la raíz del proyecto.

```sh
node research/delivery/clean-view.mjs
node research/delivery/benchmark.mjs --profiles=desktop,tablet,phone --cases=cover,inside,square,port --capture=yes
node research/delivery/benchmark.mjs --profiles=desktop,phone --cases=inside,sim-square --block=both
node research/delivery/benchmark.mjs --base=https://saguntum-atlas-3d.monmode.chatgpt.site/ --assets=auto --profiles=android --cases=church,sim-port --link=4g
```

Especificar una ruta `--out=research/qa-delivery/nombre.json` diferente para retener varias series. Comparar varias repeticiones con el mismo navegador, controlador gráfico, ruta y estado de caché. Los perfiles cambian tamaño y densidad de pantalla, agente de usuario y capacidades táctiles. Especificar `--rate=3` para simular una CPU más lenta. Los resultados son medidas del banco de pruebas. El tiempo de primera geometría del visor y el de detalle completo son magnitudes diferentes.
