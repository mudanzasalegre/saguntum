# v95 — Arenal 45 y 47 (El Port de Sagunt)

Revisión de dos frentes documentados: RC8539314YJ3983H P1/e0 y RC8539313YJ3984B P1/e3. Fotografías históricas de mayo de 2017 y agosto de 2022 y fachada catastral: revoco claro, cierre de garaje oscuro. Materiales del modelo propios, aproximación cromática sin afirmar medición actual. Se sustituye únicamente la piel opaca metálica genérica por revoco, conservando los cierres, geometría, cubierta, huecos, vecinos y navegación. Las formas de los huecos no se dan por certificadas.

## Comprobaciones

Base v94 9bf2bcd8ace9260c2dbb7c93a97a42fedd122389. Dos candidatos individuales unidos, 26 rayos de fachada (18 positivos y 8 controles de cierres), 10 controles de cubierta y 7 controles adicionales. Regresiones de CPU, propietarios, niveles de detalle, retornos naturales, alternativa de silueta y planos exactos. Pruebas reales de WebGL2 en Atlas compatible y Simulador en WebKit de escritorio: base y candidato, normal y alternativa, más ambos planos. Reutilizada únicamente la evidencia original aprobada Atlas base normal; las demás fases son nuevas. Las primeras ejecuciones agotaron los tiempos de carga inicial y reconstrucción del detalle al regresar; se conservaron los fallos. La nueva secuencia arranca naturalmente en vista aérea, sin forzar carga ni máscaras, y espera hasta 420 s en los acercamientos. No se afirma que la latencia observada corresponda a un dispositivo físico ni que se haya mejorado el rendimiento de la aplicación. Classic/paquete previo no modificado.

[Atlas antes/después](v95-arenal45-47-atlas.webp) · [Simulador antes/después](v95-arenal45-47-sim.webp).
