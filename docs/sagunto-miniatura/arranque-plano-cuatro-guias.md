# Cuatro fichas de visita fuera del arranque del plano territorial

Atlas progresivo y Simulador pueden abrir el plano explícito con las paradas compactas de Ayuntamiento, Trinquet Municipal, ermita de Sant Cristòfol y Alqueria de l’Aigua Fresca. El índice `visit-stops.json` ya se solicitaba. No se añade otro fichero ni se duplican sus paradas. Si faltan campos, la revisión no coincide o el navegador no puede comprobarla, se vuelve a las cuatro fichas completas.

La prueba CPU del bloque de apertura pasó de 30 a 26 peticiones JSON. Los cuatro archivos sumaban 39.829 B sin comprimir (11.313 B al comprimir localmente); el JS suma 1.908 B (773 B comprimidos localmente). No son cifras de transferencia ni de tiempo de carga. El Atlas clásico y la carga 3D conservan las fichas completas; no se usan las paradas ligeras para calcular cámaras o interiores.

En [la comprobación de WebKit](../../research/mobile-atlas/plan-four-guides-webkit-qa.json), los dos planos mantuvieron 37 visitas y las 19 paradas de las cuatro guías sin solicitar sus JSON completos. La versión anterior con las cuatro respuestas 503 conservaba sólo 33 visitas. Un índice válido pero desactualizado recuperó las cuatro fichas y la parada Plenos. Los enlaces directos, Atrás/Adelante y recarga conservaron la parada; los enlaces al Atlas detallado y a reintentar 3D conservaron el destino de Zaguán. La caída completa del índice general sigue fuera del alcance. No se ha medido Safari físico ni el rendimiento de red.

`node research/mobile-atlas/build-territory-opening-index.mjs --check-plan-registry --check-related` comprueba que las cuatro guías concuerdan con el índice. La prueba guarda también el control de arranque 3D con WebGL2 en Atlas progresivo y Simulador.
