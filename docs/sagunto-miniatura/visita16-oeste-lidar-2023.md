# Visita 16 · El cuello de Ciudadela y la cubierta sur, con LiDAR de 2023

![Cuatro vistas: cota de superficie, diferencia con el terreno, corte del cuello y cubierta sur](visita16-oeste-lidar-2023.webp)

## Paso entre Ciudadela y Dos de Mayo

Los archivos de medio metro permiten separar la plataforma al este de los muros y el cuello. Se ha superpuesto el eje de la [curva de grava y su continuidad aproximada](visita16-ciudadela-curva-bastion.md). Los puntos al este de la zona estrecha ya caen sobre el área donde terreno y superficie prácticamente coinciden. En la zona estrecha, el eje pasa cerca de los bordes de mayor diferencia: no se toma toda la franja clara como un camino.

| Estación en EPSG:25830 | Terreno (MDT) | Superficie observada (MDS) |
| --- | ---: | ---: |
| E 733105,05 / N 4395391,40 | 163,34 m | 164,77 m |
| E 733107,53 / N 4395392,10 | 162,48 m | 166,72 m |
| E 733109,94 / N 4395393,23 | 162,28 m | 166,11 m |
| E 733114,60 / N 4395395,26 | 165,31 m | 165,33 m |
| E 733120,13 / N 4395395,42 | 164,67 m | 164,67 m |

El contraste con 2015 se mantiene: las cotas del terreno clasificado no pertenecen necesariamente al paso construido. La serie de puntos de superficie de o21 hacia el centro baja mucho menos que el terreno filtrado. Esto acota dónde buscar la rasante, pero no identifica por sí solo si un punto cae sobre pavimento, muro u otro elemento. Las [fotos enlazadas del paso en 2018](visita16-ciudadela-transicion-paso.md) muestran juntas, no fijan cotas actuales. Se conserva la geometría hasta poder anclar el tramo de firme a ambos lados.

## Cubierta sur de cuatro paños

En el centro (E 733195,79 / N 4395299,49), la mediana de 25 tomas empleando una cuadrícula de 0,30 m da **139,63 m** en superficie y **137,98 m** en terreno. El muestreo se hace por celda nativa de 0,50 m: algunas tomas comparten celda. La [corrección exterior ya modelada](visita16-san-fernando-cubierta-sur.md) queda a 139,60 m en Atlas y 139,62 m en Simulador. La diferencia es de centímetros; no se justifica mover la cubierta ni deducir una escalera bajo ella.

## Fuentes y método

Recorte de las hojas oficiales [MDT50cm V2](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986) y [MDS50cm V1](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296), 0668-6-8, captura 2023 según catálogo. Rejillas nativas alineadas en ETRS89 / UTM30, cotas ortométricas, paso 0,50 m. Caja de cálculo: E 732945–733250 / N 4395265–4395475. Valores puntuales de la celda, sin interpolación. Corte o21 perpendicular al rumbo entre las dos estaciones vecinas, cada medio metro de −2 a +2 m. Los paneles usan escalas de color recortadas para que se distinga el firme; no se recortan los valores del cálculo.

Obra derivada de MDT50cm-cob3 y MDS50cm-cob3 2022–2025, CC BY 4.0 [scne.es](https://www.scne.es/). No se incluyen los TIFF originales ni se modifica el Site, el recorrido o la escena.
