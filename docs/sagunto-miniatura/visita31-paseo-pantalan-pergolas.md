# Paseo del Pantalán · las siete pérgolas (visita 31)

[Comparativa de plantas de la maqueta](./visita31-paseo-pantalan-pergolas-planta.svg)

## Lo comprobado

La maqueta repartía siete rectángulos casi iguales. En la obra inaugurada en julio de 2024, las cubiertas forman **tres grupos**, y el hormigón hace un nervio claro que quiebra sobre las lamas, visible desde el aire. Cruzamos dos vuelos y una fotografía aérea de la obra terminada para separar el nervio de su sombra y no interpretar la sombra como huella.

| Grupo, de tierra a mar | Intervalo aproximado del conjunto en el eje del Atlas | Módulos interpretados |
| --- | ---: | ---: |
| 1 · lado playa | −18 a 76 m | 1–2 |
| 2 · central | 122 a 211 m | 3–5 |
| 3 · a partir de la tolva | 290 a 383 m | 6–7 |

La planta deja los claros de aproximadamente **46 m** y **79 m**. La asignación de los tramos solapados a cada módulo es una lectura de imágenes, no un plano de fabricación. Las aproximadamente 600 lamas de 7,5 m de largo y las alturas de 7–11 m son magnitudes publicadas; ni se mapearon las 600 lamas individuales ni se midió la altura de cada pieza. El contorno mostrado conserva la anchura nominal: la posición transversal se adapta a la banda de actividades de la maqueta. Los apoyos se mantienen fuera del itinerario peatonal continuo que describe APV; su posición no se presenta como replanteada.

### Fuentes primarias

1. [Ayuntamiento de Sagunto: apertura del paseo, 19.07.2024](https://aytosagunto.es/es/actualidad/el-nuevo-paseo-del-puerto-de-sagunto-se-ha-abierto-a-la-ciudadania/). Número, grupos, lamas, alturas y fotos; alzado fotográfico [4459](https://aytosagunto.es/media/x0qpgoj0/img_4459-c.jpg).
2. [Autoridad Portuaria de Valencia: descripción de la maqueta tiflológica](https://www.valenciaport.com/maqueta-tiflologica-del-nuevo-paseo-maritimo-del-puerto-de-sagunto/). Vigas, estructura, accesos, mirador y niveles. El plano táctil no dibuja los techos.
3. [COMSA: paseo marítimo construido](https://www.comsa.com/construccion/construccion-del-nuevo-paseo-maritimo-de-la-zona-norte-del-puerto-de-sagunto-en-valencia/). Vista aérea desde el mirador, archivo DJI_0464; confirma el nervio claro de planta sinuosa sobre las lamas.
4. Institut Cartogràfic Valencià, [ortofoto RGB 2024 · 25 cm](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y [ortofoto verdadera RGB 2025 · 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities). Capas `2024CVAL0025_RGB` y `2025PVAL0015_RGB`, EPSG:4326, lon −0.21255…−0.20588, lat 39.65190…39.65527. Al rotar ambos vuelos al eje local, la sombra cambia de posición respecto de la viga clara. La viga y los extremos de cubierta, no la zona oscura de sombra, guían la lectura. No se distribuyen copias de las fotos de los titulares; las diez paradas enlazan a sus fuentes.

## Cambios y límites de la comprobación

- Modelo del Paseo actual en las dos entradas 3D y planta de reserva: tres grupos de siete módulos, nervios claros y 600 lamas. No cambia el suelo, el carril, la navegación ni ningún elemento del Pantalán marítimo. La reconstrucción industrial de 1984–1987 no gana pérgolas contemporáneas.
- La parada «Siete pérgolas» abarca el grupo central. La parada a pie deja de sugerir que el primer claro está bajo una cubierta. Galerías enlazadas por parada, incluidos los documentos históricos de la cinta.
- `node research/validate-costa-paseo-pergolas.mjs 09020118131d97fde39e783f4a786ababb102084`: pruebas de la fábrica 3D, consistencia de planta, paradas, modos, enlaces y regresión de la geometría. **197.404 → 193.184 triángulos** para el Paseo actual. La geometría restante del paseo y ambos estados del Pantalán marítimo coinciden con la rama base, verificados por hash; la línea del carril permanece idéntica.
- Safari WebKit en modo plano comprobó los enlaces de «Siete pérgolas» al abrir la ruta directa en Atlas y Simulador, incluido Atlas en emulación del iPhone 13 mini. En el Simulador se comprobó también que «Parada siguiente» abre el álbum de la tolva. No se cargó WebGL durante esta prueba.
- La comparación enlazada es una planta generada a partir de los componentes del proyecto, no una captura del visor ni una ortofoto. Queda la comprobación visual en 3D y la reproducción exacta de juntas, plantas, cotas y pilares medida a pie de obra.
