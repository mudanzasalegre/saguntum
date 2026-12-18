# Paseo del Pantalán · tarima y asientos del mirador (visita 31)

[Antes y después en planta](./visita31-paseo-pantalan-mirador-planta.svg)

La tarima real es una franja de madera de aproximadamente **48 × 8 m**, colocada junto al borde marítimo entre las estaciones locales **406,9 y 455,2**. La maqueta anterior comprimía la tarima en los últimos 17 m y agrupaba nueve asientos en cuadrícula. La vista del contratista y la ortofoto distinguieron **cuatro grupos de tres asientos redondeados** (blanco, negro y amarillo) y **dos parejas de bancos claros** en medio.

Esta corrección reproduce la planta y la posición aproximada de las piezas. No desplaza el pavimento de base, el carril bici, la escollera ni los accesos. La madera se dibuja sobre la rasante que ya tenía el modelo: no fija el desnivel real entre la tarima y el resto de la plaza, ni extiende una barandilla sin sección contrastada. Las formas y proporciones menores del mobiliario son interpretativas.

## Fuentes

- [COMSA: foto aérea de la obra terminada, desde el extremo del mirador](https://www.comsa.com/wp-content/uploads/elementor/thumbs/DJI_0464-scaled-rcv05w07tx5dzs85gtxeptt2fceejwbrtangxp6q2o.jpg). Se distinguen las doce piezas coloreadas, los bancos agrupados y el encuentro con el pavimento gris.
- [Ayuntamiento de Sagunto: foto de apertura del mirador, 19.07.2024](https://aytosagunto.es/media/u1ub2olz/img_4486-c.jpg). Vista de la tarima a altura de peatón.
- [ICV, ortofoto 2024 de 25 cm](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y [ortofoto verdadera 2025 de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities). La franja rectangular se cotejó en ambas; la de 2025 permite ver las posiciones relativas del mobiliario. Extensión de la franja en el eje del modelo: s=406,9…455,2 y c=−11,15…−3,20, aproximados.
- [Autoridad Portuaria de Valencia: descripción de la visita](https://www.valenciaport.com/maqueta-tiflologica-del-nuevo-paseo-maritimo-del-puerto-de-sagunto/). Cota publicada del extremo +8,80 m, distinta de una medición de todos los puntos de la tarima.

## Comprobación

- `node research/validate-costa-paseo-mirador.mjs 390be921f1565bda3bd0c4d0d70347c9bd2c04f1` comprueba la huella, ocho sondeos sobre el pavimento con la rasante existente, asientos y bancos, concordancia entre planta y escena, el enlace de galería y que la nueva madera no se extiende hacia el carril.
- Los hashes de toda la geometría no intervenida permanecen iguales, incluidas las pérgolas, el estado industrial de 1984–1987, el Pantalán marítimo y el eje ciclista. Se conserva el acceso; este cambio no afirma que la opción modelada de conexión al paseo antiguo esté terminada.
