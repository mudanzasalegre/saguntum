# Dos de Mayo · La repisa al sur del borde de roca

![Ortofoto del pie meridional de la ladera y sección de los retornos originales de 2015](visita16-dos-mayo-repisa-pulso.webp)

En E 733069,08 / N 4395376,87, el [diagnóstico de la ladera](visita16-dos-mayo-ladera-diagnostico.md) señalaba una diferencia aparente entre los vuelos de 2015 y 2023. La [nube original ICV de 2015, hoja 732-4396](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia) muestra por qué no conviene tratar ese punto como una única pendiente: **el mismo pulso** deja dos retornos clasificados como suelo a **161,46 m** y **154,64 m**, separados unos **0,53 m en planta**. La ortofoto ICV 2025 y PNOA 2024 distinguen el labio claro y la ladera inferior, sin que eso determine por sí solo si un borde concreto es fábrica o roca.

| Contraste en el entorno inmediato de A | Cota |
|---|---:|
| ICV 2015, retorno bajo más próximo (a 0,31 m) | 154,64 m |
| ICV 2015, celda nativa del MDT de 1 m | 154,57 m |
| ICV 2015, MDT interpolado entre cuatro celdas que atraviesan el salto | 156,81 m |
| CNIG 2023, MDT 0,5 m de la revisión anterior | 154,50 m |

El salto queda registrado en el mismo vuelo de 2015. No hace falta atribuir la discrepancia principal a una modificación del escarpe entre vuelos. Cerca del canto cambian las cotas medidas en distancias menores que el píxel del MDT de 2015, y el ráster interpolado mezcla ambas caras. En la franja baja de [la revisión anterior](visita16-dos-mayo-ladera-sur-ajuste.md) no se deben trasladar valores altos a la repisa. El dato tampoco da la rasante del paso ni la altura de la muralla. Las cotas son ortométricas, en ETRS89 / UTM 30N.

Fuentes de la lámina: [ortofoto ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY 4.0, y nube ICV modificada de PNOA-LiDAR 2015, CC BY 4.0 [scne.es](https://www.scne.es/). Se contrastó la [ortofoto PNOA de 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) con el mismo encuadre.

## Ajuste conservador en los dos visores

![Capturas y perfiles con el mismo encuadre antes y después](visita16-dos-mayo-repisa-visores.webp)

Se rebajó sólo la **repisa al sur del canto alto**, con un desvanecimiento gradual en los cuatro bordes. No se reprodujo el salto brusco de 6,82 m entre los dos retornos como un corte vertical exacto. No se cambian el pie de la muralla, la cresta alta, el camino ni la parte corregida más al oeste.

| Visor | Rebaja máxima | RMS frente a 20 retornos de suelo de la repisa, muestra del modelo más cercana |
|---|---:|---:|
| Atlas | 1,14 m | 1,41 → 1,03 m |
| Simulador | 1,02 m | 1,25 → 0,95 m |

Se cruzaron 2.277 estaciones verticales antes y después en cada visor, sin pérdida de cobertura ni impactos superpuestos. Los 1.953 controles alejados del ajuste (incluido el borde alto) conservaron su altura a menos de 1 mm. En WebKit se abrió también la alternativa en plano a 375 px. Son pruebas en la nube, no en un teléfono físico ni en el Site público.
