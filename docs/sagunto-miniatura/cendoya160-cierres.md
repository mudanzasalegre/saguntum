# Luis Cendoya 160 — tres cierres de planta baja

## Evidencia y registro

Paño NO→SE, parcela RC 8340726YJ3984A, parte 1, e4 de 8,292768 m en cartografía EPSG:25830. La [imagen catastral](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8340726YJ3984A) (sin fecha) y [Street View de agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=ETRHBI62QZJo_1JuiNAAdw&heading=45&pitch=7&fov=90), con número físico 160, muestran un cierre ancho de madera al NO, una ventana horizontal elevada y enrejada y una hoja estrecha al SE. No acreditan medidas de los huecos ni estado en 2026. No se copian imágenes ni texturas.

El modelo público v91 conserva el esquema genérico fpf; la rama previa a la corrección muestra persiana gris y portal acristalado sin ventana elevada. Se corrige sólo el orden y la lectura de los tres cierres, opacos, sin crear accesos. El zócalo de stock se conserva salvo umbrales de las dos hojas; superior, cubierta, medianeras, vecinos, terreno y navegación no se modifican. Las proporciones y colores son interpretativos, no medición fotogramétrica.

## Comprobaciones

CPU: 126→206 triángulos Fine; +1 apertura lógica; Street/Overview intactos; 4560 rayos bajos sin huecos, más las barras delante del respaldo; 1410 rayos de la planta alta iguales. Seis controles negativos, 384 comparaciones de seis flags, 69 estados de publicación y 12 transiciones. Presupuesto Cavallers20 4500/4500 conservado. Shaders sin cambios (incluidos sentinelas de Algepsar, Escola20 y Catorce59).

WebGL 2 (WPE): 8/8 pruebas reales base/candidato, dos cámaras y ambos visores; sin errores JS/shader. El flag exacto se activa sólo en candidato Fine, desaparece al descargar y vuelve al regresar. Diferencia local RGB>8: A 57.613 px y B 44.439 px en ambos visores; diferencia local entre Atlas y Simulador y tras regreso, 0. Capturas lejanas y capturas en plano 2D idénticas byte a byte. El entorno de fondo puede variar durante carga progresiva. WebGPU nativo y Safari físico no validados; sigue pendiente la puerta de verificación WGSL de Algepsar para publicación.

[Comparativa de ambos visores](cendoya160-cierres-visores.webp). Capturas del modelo, no de las fuentes.
