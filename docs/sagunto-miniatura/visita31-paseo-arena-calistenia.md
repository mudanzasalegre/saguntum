# Visita 31 · Arena junto a la zona de calistenia

La [vista aérea de apertura de Valenciaport](https://www.valenciaport.com/wp-content/uploads/Paseo-Pto-Sagunrto-3-300x169.jpg) muestra arena alrededor de los equipos de calistenia, frente al paseo y antes de la escollera. La [IMG4519 municipal](https://aytosagunto.es/media/vehh1cfl/img_4519-c.jpg) permite distinguir el mismo suelo entre el acceso de playa y las barras. No documenta el perfil de la escalinata principal ni certifica que un acceso esté abierto hoy.

Al cotejar las [ortofotos ICV 2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) e [ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) en el eje del paseo, el núcleo arenoso alrededor de los tres grupos de barras queda en s≈8…32, c≈−24…−14,5. Los tonos oscuros de los equipos y sus sombras no son bloques de la escollera. El área sirve para descartar rocas de la maqueta, no como deslinde ni replanteo de los equipos.

Se retiran sólo los 37 bloques procedurales cuyo centro caía en esa área, sin tocar terreno, cotas, pavimento, barandilla, carril ni recorridos. El modelo original devolvía 418 impactos de roca en 720 rayos sobre la arena; el candidato deja 18 impactos en márgenes y ninguno en el núcleo interior. No se recorta el dique ni se mueve una escalera; tampoco se inventan aparatos o itinerarios.

`COSTA_TEST_TERRAIN=1 node research/validate-costa-paseo-arena-calistenia.mjs <base-anterior>`: 2.960 triángulos menos, resto de mallas y plano invariantes, paridad nativo/worker. Con relieve distribuido sólo desaparecen los 166 segmentos de obstáculo de esos bloques sobre arena, al exterior del borde del paseo; los 363 controles de paso virtual por el firme y su borde coinciden. No es una comprobación de accesibilidad física ni de fluidez.

## Comprobación en pantalla

Cuatro sesiones WebKit 3D A/B de Atlas progresivo y Simulador, con dos cámaras iguales por pareja (aérea y rasante) y dos sesiones en plano desde «Subir desde la ciudad». Sin errores JavaScript ni recursos ausentes. En la vista aérea de cada visor, los controles de la roca vecina y el firme conservan todos los píxeles dentro de 8 niveles por canal; en el núcleo de arena cambia un 71–72 %. En rasante se ve el claro entre las piedras que quedan. El modelo conserva las marcas oscuras que ya se veían en la superficie anterior: aquí no se atribuyen a mobiliario ni se borran del terreno. La comparación no verifica un dispositivo físico ni condiciones de acceso.

[Comparativa Atlas y Simulador](visita31-arena-calistenia-visores.webp) · [Registro WebKit emulado](../../research/mobile-atlas/costa-arena-calistenia-webkit.json).

## Las trazas oscuras no son marcas cartografiadas

Parte del punteado era visible antes de retirar las piedras. No aparece en las dos texturas de terreno contrastadas (ICV y PNOA), ni coincide con la pasarela cartografiada, que queda más lejos. En una segunda prueba con los dos visores y la misma cámara aérea, **los 526 píxeles negros de referencia** del núcleo permanecen en su sitio al ocultar el grupo de mar registrado, al ocultar las calles y al desactivar la recepción de sombra en las teselas cargadas del terreno. Cada intervención se hizo por separado y se restauró antes de pasar a la siguiente. La prueba de sombras no cubre toda capa posterior ni teselas aún en carga: no identifica la causa ni descarta el material o una discontinuidad de render. No se retoca la arena para ocultar el síntoma.

[Controles por visor y capa](../../research/mobile-atlas/costa-arena-marcas-diagnostico.json). Instrumentación temporal sobre el corte `03d3b2b`, no cambios en el código distribuido.
