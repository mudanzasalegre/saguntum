# Alto Horno n.º 2 · juntas de luz en la rampa de recepción
**Visita 22. Parada «Las tres aperturas». Trabajo sobre la estructura del pabellón añadido tras el cierre de la fábrica, no sobre la maquinaria histórica.**

En la vista de Mariela Apollonio desde el tramo alto se distinguen cuatro líneas estrechas de luz a través de la cubierta inclinada. Siguen el eje de la pasarela y cruzan los módulos de las chapas. El modelo anterior sólo tenía juntas transversales. Este cambio subdivide los paños de cubierta en cinco bandas; conserva los alineamientos, los pórticos, la altura de paso prevista por el modelo, la conexión con el crisol y el pavimento. El ancho de junta renderizado (máximo 2,5 cm) **no** es una dimensión medida del inmueble. No se añade mobiliario, no se documenta como acabado actual sin contraste contemporáneo y no se cambia el acceso presencial.

- [Fotografía 11 del reportaje, Mariela Apollonio](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/6ff6c2e0-b5fb-4e73-b5e6-22d9316d4c03.jpg). Enlazada, sin incrustación ni uso como textura.
- [Planta, sección y reportaje de la restauración, La Casa de la Arquitectura](https://lacasadelaarquitectura.es/recurso/restauracion-del-alto-horno-numero-2/309b8639-4a25-47c3-8bb1-0a6c1b5f182e). Distingue la rampa del volumen audiovisual. La fotografía 12 no fija con claridad el punto interior preciso, por lo que este cambio no asigna sus paneles perforados ni su hueco a una sala del 3D.
- La [declaración BIC](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-9526) documenta el pabellón y los accesos practicados en el crisol.

[Comparación geométrica esquemática](visita22-alto-horno-juntas-rampa.svg) · [Controles de malla](../../research/validation-v22/horno-ramp-roof-qa.json)

La validación local de la geometría se hizo en el modelo del Atlas clásico y en el modelo generado por el worker real del Atlas progresivo y Simulador. En ambos: 180 controles sobre cuatro juntas pasaron de golpear a atravesar el paño; 225 controles sobre paneles conservaron su impacto, 90 controles fuera y 15 en las juntas transversales se mantuvieron libres. La geometría del pavimento y de los pórticos se conserva vértice a vértice y la cota, centros y unión al puente no cambian. No se añadió ningún lote de dibujo. Estas son verificaciones de maqueta, no mediciones de campo.

[Comparación 3D desde abajo y arriba, misma cámara](visita22-alto-horno-juntas-rampa-3d.webp) · [Prueba del recorrido real](../../research/validation-v22/horno-ramp-roof-app-qa.json)

En la revisión exacta del candidato: Atlas clásico, Atlas progresivo y Simulador con WebKit cargaron la geometría 3D y las dos fotos del acceso; Etalajes activó el corte y «Dentro del horno» restauró la vista sin corte. No se registraron errores de página, 404 ni pérdidas de contexto. En la punta publicada anterior se habían probado también refrigeración, puente de 51 m, entorno y memoria en tres visores de escritorio y el progresivo emulando iPhone 13 mini. No se ha certificado Safari físico ni medido el ancho real de las juntas.
