# Espolón · El descenso bajo el retorno angular

El [rebaje anterior](visita16-espolon-banda-baja-ajuste.md) evitó un corte brusco, pero dejaba demasiado alta la banda que enlaza la senda inferior con el escarpe. Una franja inclinada atraviesa los cortes de sureste a noroeste. En una selección de 17 retornos de suelo distintos del ICV de 2015, reconocidos entre 151,96 y 152,67 m, su posición se desplaza unos 0,65 m hacia poniente por cada metro hacia el norte. Es una tendencia aproximada de los puntos seleccionados (0,70 m de dispersión lateral), no un deslinde de fábrica ni un levantamiento actual.

La [ortofoto verdadera ICV 2025 de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) distingue la traza inferior, al oeste, y el pie de la estructura, al este. El punto C (E 732975,35 / N 4395418,25) queda entre ambos. La ortofoto acredita la separación en planta; no mide la cota. Las [alineaciones que señala la fotografía F-13](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=199) se mantienen aparte: no permiten atribuir a fábrica ese suelo intermedio ni mover el retorno.

El ajuste permite continuar parte del descenso en la banda baja. Usa el mismo recorte y la misma separación respecto a la senda y la fábrica; el incremento se va apagando al llegar al escarpe, en lugar de rebajar toda la ladera. No cambia la plataforma, el pie de mampostería, los pasos ni las cotas bajo la cubierta sur.

![Comparación del talud en Atlas y Simulador y perfil del control C](visita16-espolon-banda-baja-continua-visores.webp)

| Comprobación en la banda baja | Atlas | Simulador |
| --- | ---: | ---: |
| RMS frente a retornos próximos | 3,23 → 2,82 m | 3,27 → 2,88 m |
| Cota en el control C | 155,85 → 155,32 m | 156,07 → 155,64 m |
| Rebaje máximo en la cuadrícula | 0,72 m | 0,66 m |

El control C del MDT de 2015 da **152,50 m**: la maqueta todavía queda por encima. Se conserva esa diferencia antes que crear una concavidad artificial o descubrir el apoyo de la fábrica.

[11 perfiles y 451 posiciones por visor](visita16-espolon-banda-baja-continua.csv). El RMS usa 9 posiciones en suelo sin impactos de arquitectura ni camino en Atlas y 9 en Simulador, con un retorno de suelo a menos de 0,30 m. Se añadieron controles de eje y bordes para la senda y de pie de fábrica. En esa red de control, el cambio máximo es de **0,1 mm en la senda** y **0,0 mm en el pie**. Los impactos de la propia fábrica se conservan; en algunos rayos que también interceptan la fábrica cambia ligeramente el terreno contiguo. No se detectan nuevas inversiones superiores a 8 cm entre muestras consecutivas de los 11 perfiles.

Verificadas tres cámaras próximas en Atlas y Simulador y la parada Dos de Mayo en el plano alternativo, en WebKit móvil emulado. No es una prueba en un teléfono físico ni una verificación de transitabilidad. Sin cambios en el Site público.

Fuentes de elevación: [LiDAR, ICV 2015, tesela 732-4396](visita16-espolon-retorno-retornos-2015.md) y MDT/MDS ICV de 1 m, hoja 0668, EPSG:25830. Cartografía ICV / Generalitat Valenciana, CC BY; la lámina contiene renders propios y muestras derivadas, no fotografías reutilizadas.
