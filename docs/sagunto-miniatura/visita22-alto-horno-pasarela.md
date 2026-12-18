# Puerto · Visita 22 · Alto Horno n.º 2

**Cambio:** reparar el hueco digital al girar desde la rampa cubierta hacia el crisol, y documentar las veinte paradas con fotografía, planos y referencias de archivo.

![Antes y después en planta de las mallas compartidas](visita22-alto-horno-pasarela-visores.webp)

Las dos bandas del suelo acababan en diagonales distintas en el mismo punto. Quedaba un triángulo abierto de **0,613 m² en el modelo**, no en una medición del edificio. El empalme usa una sola cara en la misma cota, sin mover ejes, huellas existentes, puntos de llegada, alturas, colisiones o itinerario. El añadido no convierte una galería de mantenimiento en una visita física. El borde, las barandillas y los pequeños desniveles exteriores necesitarían un contraste más próximo para afinarse.

- [Planta, sección y reportaje de la restauración](https://lacasadelaarquitectura.es/recurso/restauracion-del-alto-horno-numero-2/309b8639-4a25-47c3-8bb1-0a6c1b5f182e), Gradolí & Sanz: láminas 06–07 para la continuidad del acceso y fotografías 11 y 13 para distinguir la rampa cubierta de la pasarela interior. No dan la forma ni la cota exacta del borde exterior actual.
- [Declaración BIC y descripción técnica](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-9526): documentación de la máquina y de las tres aperturas modernas para entender su interior.
- [Rampa de acceso, jamba y peto en junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_36.jpg): confirma la diferencia entre adaptación y equipo industrial; la foto no permite asignar ese umbral a un extremo exacto del plano.

## Fototeca de las paradas

11 archivos WebP locales, unas 495 KiB sin contar la lámina de comprobación. Las paradas reciben únicamente fotos o enlaces que aportan a su lectura: exterior y recinto, crisol, entradas modernas y revestimiento desde dentro; sección y fotografías externas de apoyo en los pisos altos sin atribuirles cotas nuevas. En la cimentación se enlaza la [fotografía de la losa en el folleto de la Fundació](https://www.fundacioportdesagunt.com/wp-content/uploads/2025/12/hornoalto_no2-1.pdf#page=12) y no se intenta completar digitalmente la parte enterrada.

Las imágenes del reportaje de La Casa de la Arquitectura se enlazan, no se redistribuyen. Las copias locales son las fotos de [19Tarrestnom65](https://commons.wikimedia.org/wiki/User:19Tarrestnom65) de 2023 (CC BY-SA 4.0), [Pablorvg2013](https://commons.wikimedia.org/wiki/File:Horno_Alto_n%C2%BA2_Puerto_de_Sagunto.jpg) de 2011 y del [Arxiu Ismael Latorre Mendoza](https://commons.wikimedia.org/wiki/File:1._Alt_forn_del_Port_de_Sagunt_(Pa%C3%ADs_Valenci%C3%A0,_1951).jpg) de 1951 (CC BY-SA 3.0). Cada pie enlaza la ficha individual y la licencia que conserva su copia convertida a WebP sin recorte. La foto de 1951 es contexto del paisaje siderúrgico, no una referencia de geometría del horno de 1963.

## Controles

- [Prueba de la malla](../../research/validation-v22/validate_horno_deck_join.mjs): se lanza el mismo conjunto de rayos sobre la malla real antes y después. Los 21 rayos sobre el hueco no encuentran suelo en la base y sí en la versión corregida. Los tres controles negativos fuera de la junta no encuentran suelo; los dos positivos en los tramos contiguos ya lo encontraban. Se conserva el trazado y la cota local.
- El Atlas clásico y la visita detallada del Simulador importan el constructor del contexto directamente. El modelo simplificado de fondo usa la copia compilada del worker y comparte el nuevo helper. La vista en plano y la fototeca siguen permitiendo leer el paso sin cargar la malla 3D.
- No se ha medido el acceso en campo ni probado Safari en un dispositivo real. No se debe leer el modelo como certificación de accesibilidad física.
