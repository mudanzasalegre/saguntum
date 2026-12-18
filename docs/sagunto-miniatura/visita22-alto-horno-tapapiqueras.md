# Alto Horno n.º 2 · el tapapiqueras expuesto
**Visita 22. Parada «El horno y la ciudad industrial».**

La pieza al lado del pabellón ya no aparece como un cilindro sobre un zócalo plano. Su silueta se distingue por el pedestal a un lado, el disco horizontal elevado, el brazo sostenido por ese pedestal y el conjunto suspendido al otro lado. El contorno de la maqueta sigue los **4,50 m de longitud y 2,55 m de altura** medidos por Patricia Cerezo. La anchura, los relieves de corrosión y el rumbo son aproximaciones; la malla no propone mecanismos funcionales ni atribuye al Alto Horno n.º 2 el ejemplar de Sestao.

- [Estudio de Patricia Cerezo González, UPV, pp. 25–28](https://riunet.upv.es/server/api/core/bitstreams/c246f44b-3313-4f19-a5c4-8df7cd000496/content#page=25). Las figuras 19, 21, 24 y 26 distinguen cuerpo, soporte, ubicación y dimensiones. Es un testimonio del ejemplar expuesto, no un plano de fabricación del horno.
- [Vista de contexto, junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_06.jpg) y [dos detalles documentales](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_26.jpg) [del mismo ejemplar](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_28.jpg). La continuidad entre su pedestal y el firme junto al pabellón ayuda a distinguirla de la otra máquina que se ve delante; no se han reinterpretado los objetos vecinos.
- [PNOA Anual](https://pnoa.ign.es/pnoa-imagen/visualizadores-y-servicios-web), vuelos 2021/2024: muestran el punto junto al borde entre pavimento y gravilla. La [ortofoto verdadera ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) deja ese punto en sombra. No basta para fijar el detalle fino ni para fechar la última intervención de la pieza.

[Comparación de las siluetas](visita22-alto-horno-tapapiqueras.svg) · [Prueba geométrica](../../research/validation-v22/horno-tapapiqueras-qa.json)

Pruebas con las mismas mallas que reciben el Atlas clásico y el worker de la vista progresiva y del Simulador: 20 rayos sobre el disco pasan de 0 a 20 impactos; dos rayos alcanzan la nueva parte alta del pedestal y queda aire bajo el brazo. Nueve controles de huella quedan fuera de la calzada. Se conservan las mallas del suelo, pórticos y cubierta de la rampa y su línea de paso. El lote de objetos no crece. El entorno completo de la visita no se da por cerrado.

[Comparación 3D con cámara emparejada](visita22-alto-horno-tapapiqueras-3d.webp) · [Prueba de visita integrada](../../research/validation-v22/horno-tapapiqueras-app-qa.json)

Las capturas cercanas muestran el pedestal, disco y espacio bajo el brazo contra un plano neutro, sin modificar el entorno de la aplicación. En el Atlas clásico, Atlas progresivo y Simulador con WebKit cargaron la geometría 3D, las tres fotos existentes y cuatro enlaces del entorno; se pudo pasar al acceso sin errores, 404 ni pérdida del contexto. No sustituye una inspección física ni una medición de la orientación real.
