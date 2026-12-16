# Castillo, visita 16 · Terreno al pie del bastión junto al paso alto

Tras [ajustar el borde alto del muro](visita16-ciudadela-paso-coronacion-exterior.md), se comprobó el terreno descubierto entre el lado oriental del bastión y el firme. El modelo exageraba el pequeño talud. Esta revisión sólo actúa donde los dos vuelos coinciden en terreno descubierto; deja un margen respecto a la fábrica y no toca las zonas en sombra que no pudieron comprobarse.

![Comparativa del ajuste de terreno en Atlas y Simulador](visita16-ciudadela-paso-pie-bastion-visores.webp)

Se rebaja hasta 0,40 m en el Atlas y 0,49 m en el Simulador, con transición continua. En los puntos de terreno descubierto seleccionados por exceso de cota, el error cuadrático medio frente a 2023 pasa de 0,93 a 0,87 m en Atlas (86 puntos) y de 1,18 a 1,10 m en Simulador (92 puntos). Frente al modelo independiente de terreno de 2015 también baja: de 0,68 a 0,63 m y de 0,93 a 0,85 m, respectivamente. No se fuerza la coincidencia donde los datos son dudosos.

La arquitectura conserva las mismas mallas y el firme no cambia: en las comprobaciones a menos de 0,75 m del recorrido, la diferencia del terreno fue inferior a 1 mm. Bajo la proyección de estructuras, inferior a 3 mm; fuera del área comprobada de ajuste, nula en los rayos de control. Sin nuevos peldaños, vanos ni pasos. Atlas y Simulador comprobados en 3D con WebKit emulado y en la vista de plano móvil.

Fuentes: [MDT de PNOA/CNIG de 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986), [MDS del mismo vuelo](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296) y MDT/MDS del ICV de 2015.
