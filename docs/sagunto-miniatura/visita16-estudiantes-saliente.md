# Castillo, visita 16 · Saliente junto a Estudiantes

Entre el borde bajo al oeste del Centro de Visitantes y el siguiente cubo se distingue un saliente pequeño, no una continuación recta del lienzo. Este diagnóstico deja la geometría intacta hasta distinguir qué caras son continuas y qué representa la zona oscura que se ve desde arriba.

## Comprobación

- Los tres vuelos del ICV (2021, 2023 y 2025) muestran el mismo quiebro visible alrededor de E733326/N4395372 (ETRS89 / UTM 30N). Las sombras varían entre vuelos; la franja clara de coronación y los retornos se distinguen en los tres. La mancha oscura dentro del perímetro no prueba que exista un acceso, un hueco transitable ni un interior cubierto.
- En el tramo 8, cuatro cortes a 0,5 m de resolución dan máximos del MDS de **124,79–125,10 m** entre 1,5 y 3,5 m hacia dentro respecto al eje del modelo. Los primeros tres cortes alcanzan el máximo a 1,5–2 m. En el cuarto queda una banda prácticamente plana entre +2 y +3,5 m: no debe usarse un único píxel para fijar el borde.
- La franja exterior de esos cortes está cerca de 114 m. Los retornos 7 y 9 alternan entre cotas de 114–117 m y hasta 125 m; varios cortes cruzan tanto la caída exterior como la fábrica alta. No es seguro dar a ambos retornos 125 m en toda su longitud, ni prolongar esta cota por el borde bajo contiguo.

[Perfiles de superficie de los tres tramos](visita16-estudiantes-saliente-perfiles.svg).

## Qué falta antes de ajustar el 3D

Una vista oblicua fechada debe distinguir el frente alto, la base y el espacio oscuro entre retornos. En esa revisión, mantener separadas las dos alturas y evitar cubrir la mancha oscura por interpolación. No se ha tocado el recorrido, el Centro de Visitantes ni los perfiles ya corregidos del borde colindante. El mismo diagnóstico vale para Atlas y Simulador.

Fuentes: [ICV, ortofoto 2021](https://terramapas.icv.gva.es/0202_2021CVAL0025?SERVICE=WMS&REQUEST=GetCapabilities), [ICV, ortofoto 2023](https://terramapas.icv.gva.es/0202_2023CVAL0025?SERVICE=WMS&REQUEST=GetCapabilities), [ICV, ortofoto 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities) y [CNIG, MDS 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296). Las cotas son interpolaciones de la superficie raster, no un levantamiento de los paramentos.
