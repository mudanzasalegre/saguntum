# Pantalán y Paseo: una reserva, dos visitas

Corte f327fc664c1bc086714805a27c8af7906caae234, 2.772 blobs de dist verificados (árbol 28338a6dbe2ee2eff5ff622add479b2d490f3848). Ambas visitas del Pantalán comparten exactamente un modelo territorial, tanto de reserva como detallado. Este trabajo no es una modificación del itinerario ni una reconstrucción de todo el conjunto.

## Qué aparece de lejos

- En el Paseo se leen las siete pérgolas y sus tres grupos, con costillas sinuosas, soportes triangulados y lamas separadas. Un patrón reducido de lamas mantiene la cubierta abierta; el detalle conserva el modelo completo (unas 600 lamas), sin alterar acera, carril, escalera, rasante ni mirador. Los 51 tramos visuales de tablero de la reserva anterior, incluidos el Paseo y la plataforma terminal, tienen las mismas matrices y alturas. Esto no corrige la aproximación anterior de la rampa en la vista lejana.
- En el mar se sustituyen los 21 cajones genéricos por sus tres patas inclinadas, cabezal y hueco central; se distinguen los apoyos de transición, incluidos sus pares inseparables del soporte principal. Se utiliza el mismo eje y registro local de cada apoyo que en el modelo detallado; sólo se modela la parte próxima a la superficie. No se incorporan las cinco unidades auxiliares separadas, tolvas, restos bajo el agua, baños, pasarelas ni los vanos de hormigón retirados. La lectura industrial histórica sigue en las paradas correspondientes.

Referencias: [Valenciaport: paseo, siete pérgolas y mirador](https://www.valenciaport.com/autoridad-portuaria/infraestructuras/construccion/); [Memoria de sostenibilidad APV de 2025, p. 17: retirada de vanos de tramos 1 y 2 y permanencia de sus apoyos y el tramo 3](https://www.valenciaport.com/wp-content/uploads/SOSTENIBILIDAD-2025.pdf#page=17); [archivo de diagnóstico de la Fundació](https://fcvsagunto.wordpress.com/2015/11/27/pantalan-c-m-s-m-puesta-en-valor-como-patrimonio-industrial/). Los perfiles del proyecto interpretan la geometría observada, no son un levantamiento milimétrico.

## Presupuesto y paridad

| Medida | Reserva anterior | Nueva reserva |
|---|---:|---:|
| Llamadas de dibujo | 1 | 3 |
| Triángulos | 864 | 3.596 |
| Atributos, índices y matrices de instancia | 5.448 B | 102.648 B |
| Coste estático de JS relativo al original | — | +8.003 B crudos / +3.869 B gzip |

El candidato sin índices requería 326.376 B de buffers: dos mallas indexadas con sombreado plano conservan las caras y los colores pero no fusionan los elementos ni convierten lamas/soportes en superficies macizas. Los tests cortan las siete costillas y lamas, comprueban 144 rayos por huecos de los perfiles (20, 20, 20, 22, 20, 20, 22) y las 21 ternas de patas abiertas. Ninguna masa sobre los nueve controles de plataforma retirada. No se añade textura, fotografía ni datos de visita al arranque. Los dos módulos ligeros nuevos hacen que aumente ligeramente el JS de portada; no es una cifra de latencia, memoria total o tráfico medido. El constructor costero sigue siendo una dependencia dinámica de la visita.

Hash de 72 anillos de reserva sin cambios: cda950145f043515433e187c38855bace33b880e96f14f12638e6d423702a877. Coinciden los 748 sondeos de paso usando los sectores reales, los vecinos escogidos (incluido Grau Vell), el tablero terminal y los recorridos. Se conserva incluso la semántica del anillo anterior que solapa la huella OSM 1430889843; este lote de imagen no autoriza recorridos ni corrige esa política anterior.

SHA-256 idéntico de la reconstrucción en CPU de ambas vistas nativas completas, geometría, índice, UV, texturas procedurales, estructura de grupos actual/histórica y focos: 5a55da939be39fcbd29a3e06b923bbf6d9d2b1c582a85e5e013aed038e196042. Paseo: 102 mallas/233.713 triángulos; Marítimo: 45/120.452. No hay doble residencia cuando se cambia de visita.

Prueba CPU (Node 24 o posterior):
- Base congelada: ejecutar `SAGUNTUM_PANTALAN_NATIVE=1 node research/mobile-atlas/territorial-pantalan-reserve.mjs "$BASE" f327fc6`.
- Candidato aislado: añadir `SAGUNTUM_PANTALAN_OVERLAY="$OVERLAY"`, con los cuatro archivos candidatos bajo `js/`; usar el mismo corte.
- Candidato integrado: ejecutar contra `dist` sin overlay.

La luz y las condiciones visuales de la prueba no documentan la hora ni el uso real del monumento.

## Matriz WebKit exacta

18/18 pruebas: 14 WebGL2 y 4 enlaces en modo plano. Portada fría en ambos: ni coast-pier.js ni sus documentos tardíos antes del primer fotograma; la reserva añade sólo dos módulos ligeros. En una cámara que ya mira a la visita sí se conserva la precarga normal de sus documentos, sin construir el detalle en las tomas de reserva. En Atlas y Simulador se cotejaron las pérgolas a 893 m y los apoyos a 298 m. Secuencia Paseo → Marítimo → Cargador histórico → plataforma actual → Paseo → Grau Vell, también reteniendo la descarga del constructor. La auditoría registró 35 fotogramas de relevo en Atlas y 31 en Simulador. En todos ellos hubo reserva o detalle, nunca ambos, con un único modelo detallado móvil. No equivale a una prueba en Safari físico.

[Comparativa visual mar/tierra](siluetas-reserva-pantalan-comparativa.webp) · [Registro WebKit](siluetas-reserva-pantalan-qa-webkit.json) · [Controles CPU](siluetas-reserva-pantalan-cpu.json).
