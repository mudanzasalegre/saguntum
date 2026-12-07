# Sector 21 · Cubiertas de la manzana entre Castell y Enjou (E4)

La ortofoto ICV 2025 muestra cubierta construida en las dos huellas traseras de la parcela del n.º 15 de Carrer del Castell. El visor Atlas omitía ambas al detectar sendos contactos minúsculos con máscaras patrimoniales de fincas vecinas. El Simulador de referencia ya incluye las piezas. No se toca el frente a Castell, ni se presenta la cubierta trasera como si fuera lo que aparece en la foto de fachada.

| Pieza | Huella en planta Atlas | Máscara vecina | Contacto | Altura de entrada Atlas / Simulador |
| --- | ---: | --- | ---: | ---: |
| `cat-3559815YJ3935H_part2-0` | 84,436 m² | `cat-3559814YJ3935H_part2-0` | 0,011445 m² | 9,4 / 10,0 m |
| `cat-3559815YJ3935H_part3-0` | 26,452 m² | `cat-3559816YJ3935H_part1-0` | 0,088988 m² | 11,0 / 11,0 m |

No son duplicados del detalle de Judería. En `juderia-context.json` ambos figuran solo en `boundaryRejected` (46,590 % y 17,263 % de cada huella dentro del área de detalle), mientras que `part1` sí pertenece al caserío protegido.

Se registran exclusivamente estos dos pares de anillos. El centímetro de desplazamiento, la permuta no cíclica de vértices o la máscara de la otra finca invalidan la excepción. Las exclusiones explícitas, en particular la del cuerpo bajo de Castell (`part1`), quedan intactas. No se unifican alturas, no se cambian terreno, estado de navegación, colisiones ni el Simulador. Las alturas son entradas del modelo, no mediciones certificadas de cumbrera (respectivamente 10 y 6 muestras de superficie en Atlas).

## Referencias

- [Ortofoto del Institut Cartogràfic Valencià, vuelo 2025, recorte E733420–733473 / N4395650–4395698](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733420,4395650,733473,4395698&WIDTH=530&HEIGHT=480&FORMAT=image/jpeg). Contrasta la ocupación, no determina alturas, color de fachada actual ni número de plantas.
- PEPCHAS índice Tomo I, ficha 35598-15, y Callejero ICV portal 711538: Castell 15 corresponde al frente bajo occidental. Los portales de Enjou 9 y 10 son referencias de ubicación, no direcciones asignadas a las dos piezas.
- [Foto histórica de fachada de Catastro](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3559815YJ3935H), EXIF 30/06/2014: se lee el n.º 15. No muestra la cubierta trasera y no se reutiliza como textura.

## Verificación local

[Comparación aérea de Atlas antes y después y del Simulador](sector21-castell-enjou-comparacion.webp). También se revisó desde el mismo encuadre peatonal en Atlas, y se contrastó el Simulador WebGL2 con la tesela `6_-2` y la red `3_-1` activas. No hubo errores de página en las capturas. Pasan 58 pruebas de regresión de sectores 20 y 21. El hueco desaparece sin sustituir el volumen bajo de Castell. Queda pendiente contrastar el alzado posterior de Enjou a pie de calle.

Sector 21 en curso: quedan 55 de los 64 candidatos iniciales del cribado de exclusiones; ese inventario no mide el porcentaje completado del sector.
