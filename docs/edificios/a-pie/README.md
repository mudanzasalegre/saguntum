# A pie de calle

[Atlas vivo](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Guía de sectores y fuentes](../README.md) · [Alquería del Agua Fresca y Sant Cristòfol](../../sagunto-norte/README.md)

Las imágenes muestran la maqueta. Para comparar con la ortofoto del Institut Cartogràfic Valencià, abre cada sector y pulsa **Foto**. La planta de los edificios y los viales se mantiene en ambos visores.

## Puerto de Sagunto

[Dolores Ibárruri en el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/ciudad-dormida) · [La misma calle en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/sector/ciudad-dormida)

![Persianas, portales y arbolado de las dos manzanas de Ciudad Dormida](ciudad-dormida.jpg)

Las dos manzanas G-V de Ciudad Dormida siguen los esquemas del [catálogo de protección del Puerto, fichas 2.3 a 2.10](https://aytosagunto.es/media/u1ip2u2f/03-97_catalogo_proteccion_patrimonio_puerto_sagunto_2-de-9_opt.pdf#page=109). Las ventanas pequeñas corresponden a descansillos. El modelo distingue 67 frentes, 22 entradas y 738 ventanas. Los herrajes, visillos, rejas y posiciones de las persianas son interpretaciones.

En **Capas y luz** del Simulador, mueve el reloj después de la puesta de sol. Dos farolas salen de los muros de la acera este. La tercera está a la vuelta, hacia Sant Josep. El [visor de alumbrado SIGAS](https://sigas.info/index.php) sitúa los tres soportes y los identifica como murales galvanizados. Se han aproximado su altura, su vuelo y el reparto de luz. Las luminarias se anclan al alzado de Catastro y comparten el límite de luces de proximidad del resto del municipio.

Los alcorques y las copas pequeñas completan el arbolado de los patios. Se han interpretado la disposición y el tamaño a partir de la ortofoto del ICV de 2025 y del encaje con las copas LiDAR de la escena. El Simulador trata los troncos como obstáculos y permite caminar por las dos aceras. Las plazas de estacionamiento y los vehículos del Atlas sirven de referencia de escala.

## Sagunto

[Carrer Major](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/carrer-major) · [Crist Rei](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/crist-rei)

![Despiece de la piedra a lo largo del Carrer Major](carrer-major.jpg)

Las losas de las calles del casco siguen el eje de cada calle. El aparejo y el desgaste se generan en metros. Las calles más anchas tienen aceras de baldosa, bordillos cerrados, árido y pintura de tráfico. En las pendientes, las caras verticales del bordillo se cortan en las mismas diagonales que el pavimento para evitar rendijas.

## Costa

[Casas del Grau Vell](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/grau-vell) · [Terrazas de la Gola](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/la-gola)

![Acera interior hasta las puertas de Llevant y calzada hacia el fortín](grau-vell.jpg)

En Llevant la anchura cambia entre las dos hileras de casas. El pavimento interior se extiende hasta las fachadas. Hacia el mar se respetan los huecos entre las edificaciones. Tanto el ancho como la posición de los bordillos se han estimado sobre el plano y la ortofoto. Los itinerarios de tráfico siguen los ejes cartográficos de OpenStreetMap.

![Terrazas con barandillas, patios y toldos en la Gola](la-gola.jpg)

La fachada de la Gola se divide en nueve viviendas adosadas. La sección de los balcones incorpora retornos laterales, brazos de los toldos, lamas y vidrios separados de las hojas opacas. Los acabados y la iluminación doméstica son aproximaciones.

## Cómo comprobarlo

`node research/test-street-coverage.mjs` comprueba la sección, el paso entre árboles y edificios, las farolas, la continuidad de Llevant y el recorte de las calzadas genéricas bajo los diez pavimentos locales. `node research/test-regional-buildings.mjs` cuenta los frentes y las superficies de vidrio y valida las geometrías de los dos ámbitos.

Los [scripts cartográficos](../../../research/regional-buildings/README.md) separan los trazados medidos de los acabados interpretados. Las fotografías aéreas se atribuyen al ICV, ortofoto 2025 de Valencia, CC BY 4.0. También se emplean la Dirección General del Catastro y [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright).
