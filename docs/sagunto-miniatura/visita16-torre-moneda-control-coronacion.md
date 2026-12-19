# Castillo, visita 16 · Cota del cuerpo alto de la Torre de la Moneda

El tambor curvo y el zócalo cuadrangular se distinguen en la [fig. 12 de la tesis de Mirco Ramacciotti](https://webges.uv.es/public/uvEntreuWeb/tesis/tesis-1960129-HJO6JISJ1CVQNH2V.pdf#page=52) y en [la toma de Simon Burchell de 2017](https://commons.wikimedia.org/wiki/File:Castillo_de_Sagunto_086.jpg). Ninguna mide cotas. En las ortofotos ICV de 2015, 2021, 2024 y 2025 la sombra desplaza el borde aparente. La [ortofoto verdadera de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733401,4395297,733422,4395314&WIDTH=168&HEIGHT=136&FORMAT=image%2Fpng) deja leer la curva, pero no fija el borde del apoyo. El radio nominal de la maqueta (2,72 m) deriva del cuello cartográfico, no de un levantamiento.

## Control de cotas

Ocho [controles puntuales](visita16-torre-moneda-control-coronacion.csv) de clase 6 (3 de 2009 y 5 de 2015, hoja ICV 732-4396) tienen impacto en la fábrica del cuerpo curvo, no en el zócalo. Las nubes sitúan esas superficies altas entre **150,45 y 150,79 m**. En el corte `097b0aab4d840a63cadece18924cb656af2bfa8c`, los impactos de Atlas están entre **148,39 y 148,78 m**, y los del Simulador entre **148,50 y 148,90 m**. La diferencia mediana es **2,11 m en Atlas** y **2,00 m en Simulador**. Cerca de E733407,8/N4395304,5 los ecos de los dos vuelos están separados sólo 0,15 m en planta y 0,18 m en altura. En tres controles al suroeste también se repite una banda alta donde la maqueta no tiene tambor. Esos tres no entran en la mediana: uno da sólo zócalo y dos no encuentran fábrica.

Método: cotas ortométricas, ETRS89 / UTM 30N (EPSG:25830), sin interpolar los retornos. En CPU se instancia `createCastle` con los perfiles nativos del Atlas clásico y del terreno regional del Simulador; se invierte el marco registrado del Castillo (ancla −0,2785; 39,6764) sobre `(E − 730000, 4395000 − N)`, y se lanza un rayo vertical desde Y=206 m con alcance de 160 m sobre las mallas `castleFabric`. El primer impacto de cada control se identifica como `torre-moneda / east-masonry`. Un eventual segundo impacto del basamento no se usa como cota alta. No es una comprobación de accesibilidad ni de estado físico reciente.

## Decisión

La discrepancia justifica medir de nuevo el tambor alto, no ensancharlo ni elevar la pieza completa. Una subida global movería el basamento y sus uniones con los muros. Antes de corregir, contrastar las transiciones laterales con superficie reciente. No se toca el basamento, el muro, las juntas, el terreno ni el paso de San Fernando. Los datos se usan para contraste; las imágenes se enlazan, no se incorporan a la maqueta.

Estos puntos están sobre el tambor, no sobre el [paño corrido con huecos](visita16-moneda-coronacion-huecos.md) ni en el [tramo 149 hacia el Refectorio](visita16-moneda-encuentro-sur-149.md).
