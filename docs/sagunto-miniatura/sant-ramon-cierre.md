# Sector 21-B · Sant Ramon, cierre de parcela

La foto catastral de RC3358417YJ3935G y dos vistas de 2017 y 2022 muestran un muro corrido con puerta de chapa cerrada entre las medianeras de las dos fincas vecinas. El modelo dejaba ese frente completamente abierto. Se añade sólo el cierre de parcela, fuera del recinto del Calvari, sin cubierta, patio inventado ni acceso transitable. El revestimiento mate y la chapa gris azulada son interpretaciones simplificadas; no reproduce el detalle de envejecimiento ni los herrajes.

## Fuentes
- [Catastro de la referencia exacta, 30/06/2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3358417YJ3935G) y vistas de septiembre 2017/agosto 2022 de las mismas medianeras: muro, hoja cerrada y remate observados. ICV 2025 confirma vacío entre cubiertas, no altura ni espesor. La línea queda anclada en los extremos de las partes 3358418 p2 y 3358416 p1 presentes en el contexto. Ninguna foto se usa como textura.
- Longitud entre anclas 7,737 m modelados; cota de coronación relativa 2,52–2,62 m y espesor de muro 0,18 m son estimaciones visuales, no medición. La posición aproximada de la hoja se obtiene de su relación al muro observado. Cierre no presume estado actual de uso ni crea ruta pública.

## Validación
Sólo `dist/js/calvario-context.js`, una malla de 70 triángulos, guarda de contexto/IDs/coordenadas, altura y orientación. Pruebas CPU en ambas proyecciones nativas: 26 mallas previas exactas, plan, límites, claims, suelo, ruta y colisiones previas conservados; 114 muestras del borde de calle sin cambios, 76 bloqueos/hits adicionales exclusivamente en el cierre, 5 pruebas de cielo negativas y regeneración de terreno +0,43 m y vuelta exactas. No se altera calle ni terreno. V3 conserva las coordenadas y geometría de V1, sólo ajusta colores; V2 con textura se descartó por artefactos.

WebKit nube WebGL2 progresivo, A/B en Atlas y Sim, listo sin errores, aunque había carga de sectores ajenos pendiente. Región local de pared/hoja con máscaras de cambio idénticas entre visores (A159680 y B87271 px en las regiones de comprobación); en la región de puerta diferencias de color entre candidatos de hasta 2 niveles RGB por sombreado/redondeo. La prueba de plano 2D quedó idéntica en ambos modos. No certifica carga global, dispositivos físicos ni Classic. El A/B de base se tomó antes del cambio de la ventana Catorce57, exclusivamente en Puerto y ajeno a esta escena; el candidato se probó con ese cambio incluido.

[Comparativa Atlas y Simulador](sant-ramon-cierre-visores.webp).
