# Auditoría a distancia: Castillo, Alto Horno y Pantalán

Corte base: 725e4f5983de09df044bee2c150dc82ac4781071, árbol de referencia de dist 23ff4acc9da641b7d933ba7e81c8286f0c9f3ed6 (2.770 archivos cotejados con Git). Atlas progresivo y Simulador usan el mismo gestor territorial. 37 visitas, 34 modelos únicos, 20 siluetas propias contrastadas antes de este trabajo, tres reservas antiguas que sirven cuatro visitas (las dos del Pantalán comparten modelo) y 11 lugares sin masa de edificio apropiada. Las cifras no son un porcentaje de exactitud histórica.

## Qué encontramos antes de cambiar nada

| Reserva | Conserva | Déficit comprobado y límite |
|---|---|---|
| Castillo (1 llamada, 13.332 triángulos, 1.111 instancias) | Recinto, muralla longitudinal y relieve base; no convierte el paño del Teatro en muralla. | 12/12 sondeos del umbral de Armas, 8/12 de Almenara y 10/12 de San Fernando intersectaron la malla de reserva en horizontal, a 0,9–2,4 m del suelo muestreado. Son rayos geométricos, no rutas practicables: no se detectó una huella catastral a la que el anillo retirase la colisión en los sectores de control. Abrir vanos necesita cotejar suelo/paramento, cortar los lienzos afectados y conservar rasantes y estratos. El resto del Castillo no se rediseña aquí. |
| Alto Horno (2 llamadas, 436 triángulos) | Vaso central y retícula genérica de torre. | Altura de reserva +51,80 m sobre su datum contra +64,20 m de la visita y las fuentes. Ausencia de las dos purgas y del plano inclinado reconstruido; 0/4 rayos vieron el perfil inclinado esperado. Metía el constructor entero y dos dependencias de detalle en el arranque. |
| Paseo y Pantalán marítimo (1 llamada, 864 triángulos, 72 piezas) | Paseo, plataforma terminal superviviente y apoyos en cadena, no conecta en escena actual los tableros retirados. | El Paseo omite las siete pérgolas y su coronación simple llega a +8,73 m (el paseo detallado culmina a +8,80 m). En el tramo marítimo modela como cajones los 21 soportes principales documentados; faltan los cinco apoyos auxiliares de la visita. A 6 estaciones de muestreo fuera del tablero conservado no hay tablero alto. Distinto del antiguo en 1984–1987, que sólo se muestra al entrar expresamente en esa lectura. |

Fuentes: [BOE del Alto Horno nº 2, §§3.2–3.4](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-9526), [Fundació Port de Sagunt](https://www.fundacioportdesagunt.com/), [memoria 2025 de Valenciaport, p. 17](https://www.valenciaport.com/wp-content/uploads/SOSTENIBILIDAD-2025.pdf#page=17), [Valenciaport: paseo y siete pérgolas/alturas](https://www.valenciaport.com/autoridad-portuaria/infraestructuras/construccion/), [Plan Director municipal del Castillo](https://aytosagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=98) y [descripción de la intervención sobre Almenara y su arco, Centro Arqueológico Saguntino](https://centroarqueologicosaguntino.es/wp-content/uploads/2021/03/art.pablo_perales-1.pdf#page=5).

### Exclusiones y colisión

Los tres modelos antiguos usan anillos geométricos de reserva sobre el canal común de reemplazo, anterior al uso de identificadores exclusivamente visuales. Se detectaron dos excepciones preexistentes y localizadas en la manzana del Horno y una en el Paseo, contrastando con un control sin sustitución de huella a efectos de caminar: parte 4/parte 1 de 8532501YJ3983S (324 y 194 sondeos distintos), OSM 1430889843 en Paseo (125). Son comprobaciones de huella en createBuildings, no certificados de acceso público; el modelo detallado aplica sus propias barreras. Este lote no cambia ni corrige esa política preexistente. Se conservó su anillo idéntico en Horno sin ampliarlo al skip ni a las parcelas vecinas. Ningún cambio al recorrido, a edificios vecinos, poses, fotos, las transiciones ni al cupo móvil de un detalle; no se atribuye al navegador acceso real.

## Primera fase: Alto Horno

La reserva, sin archivo de datos/imagen nuevo para visita, pasa a 1.796 triángulos y cuatro draw calls. Recupera el vaso y la garganta, dos purgas a +64,20 m, puentes y estructura abierta del skip a partir del alzado y la misma referencia interpretativa que la visita. Sin estufas o chimeneas históricas desaparecidas. El pie del skip no se coloca con la antigua rotación UTM aproximada: el mismo marco de la visita elimina un desfase lateral de 0,81 m en ese testigo. Se separó el perfil compartido de las rutinas pesadas del constructor. El constructor completo y sus dos ayudantes ya no son dependencias estáticas del primer cuadro. Diferencia local de esos módulos del grafo: 45.134 bytes crudos o 15.909 gzip menos, no tráfico medido ni una mejora temporal de Safari físico.

La prueba CPU genera el modelo de detalle antes/después, incluyendo UV, posiciones, normales, índice cuando aplicable, matrices, visibilidad, estado realista/seccionado, focos, plan y datos de QA. Mismos 117 meshes, 231.890 triángulos y 20 paradas: SHA-256 25af336118d259a1776efbf237f1b549bfcc4dae96f3fec7359e99cae5b6f185. Coinciden los 972 controles de pisada repetidos en huellas afectadas y las medidas/consultas de Castillo y Pantalán. Los modelos detallados y sus materiales no se sustituyen por la maqueta de reserva.

```sh
# Para un repositorio integrado: Node ≥24; no hace llamadas externas.
SAGUNTUM_RESERVE_NATIVE=1 node research/mobile-atlas/territorial-reserve-audit.mjs dist 725e4f5
# Con corte anterior (BASE) y un directorio OVERLAY con sólo los cuatro archivos candidatos:
SAGUNTUM_RESERVE_NATIVE=1 SAGUNTUM_RESERVE_OVERLAY="$OVERLAY" node research/mobile-atlas/territorial-reserve-audit.mjs "$BASE" 725e4f5
```

## Prueba de la silueta y visita del Alto Horno

En los dos visores se mantuvo el mismo encuadre oblicuo de 441 m, con la reserva visible hasta tomar la escena detallada. La portada fría A/B pasó de tres módulos nativos del Horno antes del primer fotograma a ninguno. La cámara restaurada deliberadamente sobre el Horno puede adelantar una petición de preparación; no construye detalle ni retira la reserva en esa toma. WebKit móvil emulado: 14 vistas 3D y dos planos, sin errores JS/404. En la prueba con descarga del constructor retenida, 23 fotogramas de relevo en Atlas y 20 en Simulador, sin hueco/duplicado ni más de un modelo detallado móvil. No equivale a una prueba en iPhone físico.

[Comparativa visual a 441 m](siluetas-reserva-horno-comparativa.webp) · [Registro WebKit](siluetas-reserva-horno-qa-webkit.json) · [Controles CPU](siluetas-auditoria-reservas-cpu.json).

## Siguientes fases separadas, no realizadas aquí

- **Pantalán.** Compartir el trazado editorial exacto de cubierta del Paseo con la reserva como perfiles de las siete pérgolas sobre sus soportes; dejar huecos entre lamas y mantener libres el pavimento, bici y escalera. Sustituir los cajones de los 21 apoyos por sus patas inclinadas, cabezales/ramales donde estén documentados y no reconstruir como actuales las pasarelas ni las cinco tolvas retiradas; las cinco unidades auxiliares sólo en sus coordenadas comprobadas. El soporte terminal de 272 m puede mantenerse sin estructura histórica encima. No cambiar las dos fichas, el alias único, el acceso público ni otras vistas de Costa.
- **Castillo.** Cortar los antiguos lienzos de reserva sólo en los vanos identificados de Armas, Almenara y San Fernando, previa confirmación con los suelos locales y un alzado. No cerrar el hueco sólo para mantener silueta. No ampliar la reserva a viviendas/ladera ni transferir medidas de una puerta a otra. Un seguimiento posterior del conjunto debe mantener separado el paso estrecho Ciudadela–Espolón y no atribuir un interior al acceso sur cubierto mientras falte evidencia.

## Matriz de aceptación (Atlas progresivo / Simulador, cada fila en ambos)

| Prueba | Alto Horno | Pantalán (posterior) | Castillo (posterior) |
|---|---|---|---|
| Portada fría A/B | WebGL2 real; antes y después en el primer cuadro, sin constructor ni 2 hijos en B, fotos y capas diferidas | No abrir constructor marítimo al iniciar | No abrir visita/guía pesada ni construir detalle por reserva |
| Lejos A/B misma cámara | Oblicua 400–500 m, corona/diagonal legibles y a ras del sitio, el skip no vuela ni pisa otra parcela | Aérea 600–950 m con los dos tramos, oblicua bajo tablero; siete pérgolas distinguibles y nada cruza el vano retirado | Arco 500–800 m sobre casco, orientar al este para Almenara y al oeste para continuidad; comparar norte/sur sin mover terreno |
| Handoff | Lejos → carga lenta → gases/detalle → Begoña; un único modelo móvil, reserva reaparece sin cuadro vacío | Paseo/pérgolas → Marítimo/trípodes → vuelta inversa y forzar carga fría; comparten siempre un modelo | Acercar a puerta; secuencia detalle (3 puertas) y retirada a distancia. Comprobar que los tramos no aparecen dos veces |
| Corte / época / plano | Conjunto→Etalajes(sección)→Skip; confirmar deep link en modo plano. CPU preserva 20 paradas del constructor | Estado actual separado de la restitución; abrir cargador histórico y volver, no sostener vanos retirados. Plano conserva alias/fichas | Almenara, Armas y San Fernando con los perfiles/portales reales, capa histórica sin masa nueva; 2D conserva paradas |
| Vecinos y navegación | Conservar anillo y máscara preexistentes, Begoña/entorno íntegros, cero JS/404 | No reclamar escollera, playa, Grau/Marjal, acera ni acceso sin permiso | No reclamar el Teatro ni fachada civil; rayos/colisión por separado, relaciones con Ciudadela/Espolón |
