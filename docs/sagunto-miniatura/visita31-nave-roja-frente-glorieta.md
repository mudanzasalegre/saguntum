# Visita 31 · Frente de la nave roja ante la glorieta

La [foto 7 de Daniel Tortajada, 19.07.2024](https://www.levante-emv.com/fotos/el-camp-de-morvedre/2024/07/19/pantalan-hoy-podra-acceder-port-105838866.html#photo-105838825) muestra el frente de chapa rojiza detrás de la isleta y el testero hacia el mar a la izquierda. La [IMG 4522 municipal de la apertura](https://aytosagunto.es/media/cdcds3yu/img_4522-c.jpg) confirma el frente acanalado al mirar hacia la rotonda, por detrás de la nave clara. Las fotos se enlazan, no se incorporan como texturas.

En el [contexto catastral](../../dist/assets/data/pantalan-context.json), ese frente es la arista 3 de `cat-8526165YJ3982N_part3-0`, s≈−285…−149,6 y c≈26,9…26,3. La identificación se apoya en el extremo hacia el mar y en la posición de la glorieta, no en dar el mismo color a toda la parcela. Tres rayos contra el frente anterior (s−275, −217 y −160) devuelven el beige genérico. El tono teja es orientativo: las imágenes no son una medida de color ni un replanteo de las juntas.

La corrección cambia sólo el color de ese frente existente. Se conservan el relieve de chapa, huecos, testeros, cubierta, huella, cotas y resto de naves; no se cambia pavimento, ruta, colisión ni la estructura industrial histórica.

[Prueba CPU](../../research/validate-costa-paseo-nave-roja.mjs): seis colores de vértice en dos triángulos; los otros atributos geométricos, exclusiones y viales son idénticos.

[Comparativa con la misma cámara](visita31-nave-roja-visores.webp). La chapa pasa de beige a rojo teja en Atlas progresivo y Simulador. [Seis sesiones en WebKit emulado](../../research/mobile-atlas/costa-nave-roja-webkit-qa.json): cuatro comparativas 3D y dos recorridos en plano desde «Subir desde la ciudad» a la parada siguiente. Sin errores de aplicación ni peticiones ausentes. No es una medición de color ni una prueba en Safari físico, WebGPU o Atlas clásico.
