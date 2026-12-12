# Visita 16 · Ciudadela · acabado bajo las bóvedas

## Qué cambia

En las dos embocaduras ya modeladas, la curva superior mantiene un revoco más claro y los laterales pasan gradualmente a un tono más apagado e irregular cerca del suelo. Se subdividen únicamente los planos de los laterales y se agrupan sus tonos: no se mueven los umbrales, el pavimento, la cubierta ni el corte al fondo. No se amplía el tramo caminable y no se representa una conexión entre cámaras.

La [comparativa del modelo](../../dist/assets/visitas/castillo/fotos/ciudadela-enlucido.webp) fija la misma cámara en ambas versiones. No es una fotografía ni un levantamiento de los desconchados.

## Fuentes y límites

- Ricsol, *Fortificaciones de España*, [foto 78](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-78.jpg) y [foto 79](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-79.jpg). La parte curva conserva un acabado claro; hay paños inferiores de textura y tono desiguales. Galería publicada en 2022, fecha de toma sin confirmar; se enlazan los originales sin copiarlos. Las fotos no identifican qué puerta lleva a cada encuadre ni permiten medir el límite del revoco o la profundidad.
- La [fachada, foto 77](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-77.jpg), permite reconocer las dos puertas y el remate compartido. Este cambio no modifica esa fachada.
- [Plan Director municipal, pág. 112 del PDF](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=112), referencia para distinguir este recinto de San Fernando y Dos de Mayo; no ofrece en esa página un mapa de acabados interiores.

## Verificación

El Atlas y el trabajador del Simulador importan el mismo módulo. La prueba aislada en WebGL comparó el antes y después a 390 y 980 px. Se contrastaron 1.848 rayos (924 por embocadura): la posición de las caras cambió menos de 0,000001 m por redondeo, y pavimento, profundidad visible y registro de recorrido permanecieron idénticos. El acabado pasa de 164 a 680 triángulos por embocadura. Las dos galerías locales mostraron la figura y conservaron los enlaces a las fotos 78 y 79 a ambas anchuras. No se ha validado aquí la aplicación completa de extremo a extremo ni publicado el Site.
