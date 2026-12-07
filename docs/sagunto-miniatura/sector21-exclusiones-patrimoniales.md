# Sector 21 · continuidad junto a los recintos patrimoniales

La revisión de Darrere l’Escola 2 mostró que un volumen con datos válidos podía desaparecer entero en el Atlas por un cruce mínimo con el contorno de un edificio vecino. Se extendió esa comprobación a las 25 celdas del sector, sin relajar las exclusiones generales.

## Método y alcance

- Se registraron **3.267 piezas por centro** en el perímetro de 500 × 500 m al entrar en el filtro de edificios de una sesión local del Atlas por `#salvador`. Es un recuento en este punto del programa, no un censo ni una verificación de cada fachada. Se separó el margen de 10 m de las 25 celdas.
- La primera criba detectó **64 candidatas** omitidas sólo por contacto con una o más máscaras y con una pieza homóloga en los datos del Simulador. La fracción se calculó como intersección unida sobre la huella, en el plano del Atlas. No basta para decidir qué se restaura: la pieza puede tener otro modelo que la sustituya, y la presencia en un archivo tampoco garantiza que esté dibujada en el Simulador.
- Se contrastó una selección con [ortofoto ICV 2025 de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities), Catastro y capturas locales. No se reutilizaron fotografías de fachada como textura. El [listado de la criba](sector21-exclusiones-cribado.tsv) corresponde al estado anterior a las correcciones y separa las candidatas de los cambios comprobados.

No se extrapola a otros sectores ni se toca el Site. Las cotas del modelo se conservan; las fotos de Catastro de 2014 no prueban pintura o carpintería actual.

## Primeras correcciones verificadas

| Entorno | Pieza restituida | Huella en el plano del Atlas | Intersección que provocaba la omisión |
|---|---|---:|---:|
| Plaza de Santo Tomás, n.º 3 según la ficha del PEPCHAS | `cat-3458208YJ3935G_part3-0` | 42,40 m² | 0,0017 m² con `cat-3458211YJ3935G_part2-0` |
| Esquina de Sant Francesc y Manuel Monzó | `cat-3461608YJ3936A_part2-0` | 130,08 m² | 0,0112 m² con `cat-3461607YJ3936A_part2-0` |

La excepción exige las dos huellas registradas, admite el vértice de cierre repetido y comprueba el orden cíclico de sus vértices. Si cambia un contorno, no se aplica. No se eliminan las máscaras, no se cambia el Simulador y no se modifica ninguna altura o acabado de fachada. Las otras piezas de cada finca permanecen como estaban. En particular, los 16 m estimados en la pieza pequeña de esa esquina requieren comprobar su perfil antes de mostrarla.

Las vistas del Atlas se compararon con la misma cámara antes y después; se comprobó el tejido equivalente en el Simulador WebGL2. Pasaron 50 pruebas de sector, incluidas las comprobaciones de que una huella alterada no admite la excepción. Sin errores de página en las capturas.

![Antes y después de las dos recuperaciones en el Atlas](sector21-exclusiones-comparacion.webp)
