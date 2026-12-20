# Castillo · Espolón: control del talud exterior noroeste

![Controles de cota sobre las ortofotos de 2024 y 2025 y la traza exterior de referencia](visita16-espolon-talud-exterior-noroeste.webp)

El talud **fuera del Espolón** y el borde interior de la plaza no tienen la misma forma ni los mismos apoyos. Dos ventanas nuevas a poniente y al norte, en ETRS89 / UTM 30N: **Oeste**, E732873–732947/N4395421–4395504; **norte cercano**, E732947–733022/N4395459–4395504. Se analiza la pendiente exterior, no la Pedrera sur, la plataforma ni la parte interior del quiebro.

| Ventana | Pares de suelo que concuerdan (≤0,50 m de diferencia vertical) | RMS digital menos campo en 2009 / 2015 | Pares con menos de 1 m o igual en ambas | Pares digitales ≥2 m del mismo signo en ambos |
| --- | ---: | ---: | ---: | ---: |
| Oeste | 1.741 de 1.819 | 0,52 / 0,52 m | 1.599 | 5 |
| Norte cercano | 806 de 865 | 0,62 / 0,61 m | 717 | 2 |

Se usaron retornos clase 2 de las nubes [ICV 2009](https://datos.gob.es/es/catalogo/a10002983-lidar-2009-de-05-puntos-por-metro-cuadrado-de-la-comunitat-valenciana1) e [ICV 2015](https://datos.gob.es/es/catalogo/a10002983-lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), tesela 732–4396, emparejados por vecino recíproco a no más de 0,55 m en planta. Se comparó cada eco con el interpolador de terreno del paquete exacto `05138f19e4fee36ffeab47758060bb45c987f610`, en su propia posición. Sensibilidad: con la rejilla triangular simulada a 4 m, ambos RMS cambian como máximo 0,02 m; a 10 m cambian hasta 0,19 m. No son resultados de un render, del Atlas clásico, de colisión ni de una nivelación actual.

- Los cinco desajustes fuertes del **oeste** se concentran en dos islas alrededor de **E732911/N4395453** y **E732933/N4395452**. La maqueta queda de 2,01 a 2,54 m más baja que los ecos. Los cinco puntos quedan a 5,2–7,7 m en planta de la línea del [track FEMECV](https://senders.femecv.com/es/sendero/ver/sl-cv-42). Las ortos [ICV 2024](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2024-de-la-comunitat-valenciana-en-rgbi-y-de-25-cm-de-resolucion) y [2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) permiten separarlos de la plataforma, pero no confirmar un alzado de fábrica o un borde de tránsito. En las celdas exteriores de 10 m con al menos diez pares, la mediana absoluta más alta es 1,11 m, probando dos orígenes (desplazados 5 m). No se sostiene una elevación general del talud.
- Los otros dos desajustes están al pie exterior del quiebro, **E733006/N4395461** aproximadamente. Allí el terreno digital es más alto y la sombra cambia entre tomas. No son una prolongación de los dos resaltes al oeste ni indican rebajar el [apoyo interior ya corregido](visita16-espolon-soporte-norte.md).

**Decisión:** conservar el relieve y la circulación. Para resolver las dos islas occidentales, buscar un perfil reciente que atraviese cada una y la traza observada en ambas ortos, con suelo desnudo identificado a ambos lados. No copiar una subida de 2,5 m de ecos puntuales a toda la banda ni representar muro o camino por esa diferencia.

Lámina propia. Ortofoto 2024: ICV, 0,25 m por píxel. Ortofoto 2025: ICV, textura del Atlas remuestreada a aproximadamente 0,50 m, ampliada para comparar. Institut Cartogràfic Valencià / PNOA / SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). La línea amarilla es un esquema derivado del track FEMECV, no una indicación de acceso.
