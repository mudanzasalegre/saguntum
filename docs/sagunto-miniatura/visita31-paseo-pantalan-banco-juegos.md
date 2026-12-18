# Visita 31 · El banco quebrado junto a los juegos

El banco claro no es uno de los repetidos bancos de madera del paseo. Lo separa de la torre de redes un grupo de tres asientos redondeados: blanco, oscuro y amarillo. El banco tiene una silueta quebrada y en la foto se distingue luz bajo los enlaces entre los apoyos. Se incluye ese conjunto en la vista actual de «Actividades junto a la playa»; no se atribuye al antiguo pantalán.

## Evidencia y registro

- [Fotografía a pie, apertura del 19 de julio de 2024](https://aytosagunto.es/media/iwoconwv/img_4508-c.jpg), [galería municipal y fecha](https://aytosagunto.es/es/actualidad/el-nuevo-paseo-del-puerto-de-sagunto-se-ha-abierto-a-la-ciudadania/). Encuadre hacia tierra: banco claro en primer plano, tres asientos delante de la torre y lado de escollera a la derecha.
- [Ortofoto del ICV de 25 cm de 2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y [ortofoto verdadera del ICV de 15 cm de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities). Se registra el contorno claro persistente en los dos vuelos, no su sombra. En 2025 se distinguen los tres asientos; en 2024 la pieza amarilla se separa peor del fondo. La foto de apertura resuelve esa distinción.
- Planta reconciliada sobre el eje común del Atlas/Simulador: `s` crece hacia el extremo marítimo; `c < 0` hacia playa. La traza del banco está entre s≈227–236 m y c≈−9,2…−7,1 m. Centros de los asientos aproximados (s,c), en m: (221,45; −7,70), (222,55; −6,18) y (224,00; −7,91). Coordenadas interpretadas de los píxeles, no replanteo.
- Altura aparente del banco ~0,47 m, perfil/talones/anchura y forma exacta de cada asiento interpretativos. La foto municipal se enlaza; no se redistribuye.

## Alcance y validación

Se retira un solo banco genérico. El entorno de ocio y la zona infantil restante, el pavimento, los apoyos, los recorridos y rasantes no se mueven. No se convierte mobiliario en superficie transitable. La silueta del plano de respaldo coincide con la del generado y sólo aparece en la época correcta. El foco de la parada incluye el nuevo banco sin cambiar su cámara.

`node research/validate-costa-paseo-banco.mjs <base>` comprueba la banda libre, el apoyo en la rasante, los colores, cita/foto, planta, foco, cámara y los buffers de los conjuntos ajenos (incluidos Mirador, carril y las dos épocas del Pantalán marítimo). Pendiente la comparación 3D del candidato en los dos navegadores de la visita, no sustituida por estas pruebas numéricas.
