# Carrer Lluís Vives, 64 — orden de los cierres de planta baja

Corrección visual en el sector Barrio Obrero–Gerencia, Puerto de Sagunto. El frente anterior coloca la ventana al oeste (izquierda desde la calle) y la puerta al este. El frente observado tiene el orden inverso.

## Identificación y fuentes

- [Catastro, RC 8441614YJ3984A](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8441614YJ3984A), fotografía de fachada sin fecha publicada: número 64, puerta clara estrecha cerrada a la izquierda y ventana con rejilla a la derecha, bajo el intradós corrido; vecinos 66 y 62 identificados por sus respectivos remates.
- [Observación de calle de agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.66205784%2C-0.22137479&heading=348&pitch=7&fov=90), segundo encuadre hacia 62; corrobora orden y base pétrea salpicada. No se han copiado imágenes, muestras de color ni geometría de Maps. La fotografía es histórica, no certeza de estado actual.
- Ortofoto rápida ICV 2025 y portal ICV 702299: ayudan a ubicar el frente, no miden el vuelo del pretil ni la cota de huecos. Identificación `cat-8441614YJ3984A_part1-0`, e7 [8361.2,1050.5]→[8366.2,1053.6], 5,883 m local. Guardas estrictas del ID, arista, huella, altura y patrón de fábrica.

## Modificación

El frente Fine muestra hoja clara cerrada al oeste y ventana cerrada con reja simplificada al este. Se aprovechan las proporciones stock, no son medidas de elevación. Se conserva el zócalo de piedra CC0 3 en la pared, interrumpido en el portal, y se suprime sólo el marco antiguo del lado incorrecto. Ninguna manilla o decoración no documentada. No se modifican volumen, cubierta, huecos superiores, huella, vecinos, carretera ni navegación. El número de plantas y el vuelo del pretil siguen pendientes: las fotos muestran un frente de una planta, pero la cota fiable del remate no está resuelta.

## Validación

- Base exacta de rama b1dea08b83ba3427ae61360fda0551112d6023c9; sólo cambia `territory-building-worker.js` (base de campana Bon Succés preservada). El primer candidato se rechazó porque la puerta era poco legible y desaparecía el zócalo. La segunda versión mantiene la base pétrea y distingue la hoja clara.
- CPU: +28 triángulos Fine; Street/Overview idénticos, 39 vecinos intactos, 9.090 rayos comparativos V1/V2 sin hueco nuevo; desviación máxima de redondeo 0,514 mm, 1.708 sobre piedra. El guard rechaza anclas desplazadas. Sin cambios de colisión, accesos, cubierta, planta alta o datos físicos.
- Pose B: Atlas progresivo y Simulador WebKit en nube, ambos comparación exacta de cámara, listos y sin errores. Los candidatos tienen idénticos píxeles en el recorte local (máxima diferencia 0). Los 62.608 píxeles con diferencia >8 se concentran en el frente objetivo. Plano alternativo 2D idéntico en ambos modos.
- Segunda pose A: la puerta queda clara y el zócalo no atraviesa el umbral; la ventana enrejada está a la derecha. Se verifica en Atlas y Simulador, con 5–6 tareas de fondo pendientes ajenas a la fachada. Sin errores de página. La prueba en nube no certifica Safari físico ni WebGPU.

![Comparativa de los dos visores y dos ángulos](vives64-cierres-visores.webp)
