# 07 · Exterior legible en la maqueta móvil del Salvador

La simplificación anterior privilegiaba los miles de triángulos pequeños de tejas y vigas. En la práctica sobrevivían franjas y se perdían superficies grandes. Para el Salvador, la vista ligera reutiliza la envolvente del modelo y reserva las dos aguas de la nave, la cúpula azul y su remate, con solo 839 triángulos en lugar de 826. No es una vista del interior y no sustituye el Simulador ni altera el modelo 3D de sobremesa.

En un iPhone 13 emulado se abrieron conjunto, portada, torre, sacristía y cúpula sin errores y se comprobó que la pantalla leía el archivo binario nuevo completo. El índice y radio de visitas no cambian. Como control, el archivo del Museu se reconstruyó con ambos generadores y resultó idéntico byte a byte. El test no equivale a una prueba en un teléfono físico.

[Comparativa](./visita07-salvador-movil-visores.webp) · [Pruebas](../../research/validation-salvador/movil-exterior.json)

Para reproducir el archivo: desde la raíz, `node research/mobile-atlas/build-mobile-models.mjs salvador --preserve-radii` con las dependencias del generador disponibles. No se necesitan credenciales ni se publica el Site.
