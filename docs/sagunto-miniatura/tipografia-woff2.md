# Tipografía: mismos tipos, archivos más ligeros

El texto conserva Manrope y Cormorant, con las variantes y el comportamiento de carga originales. CSS intenta primero WOFF2 y mantiene TrueType como respaldo. No se quitan caracteres, tablas de medidas, acentos, pesos, formas ni avisos de licencia. No hay un servicio externo de fuentes.

| Variante | TrueType | WOFF2 |
| --- | ---: | ---: |
| Manrope normal | 96.200 B | 36.492 B |
| Manrope seminegra | 96.348 B | 36.392 B |
| Cormorant normal | 290.236 B | 77.236 B |
| Cormorant cursiva | 293.036 B | 79.828 B |
| Cuatro variantes | 775.820 B | 229.948 B |

Son 545.872 bytes menos de archivos si la página usa las cuatro variantes. No es una medición de tráfico desde el Site, de tiempo de carga ni del iPhone. El paquete conserva los cuatro originales y las licencias, así que aumenta en 229.948 bytes más CSS.

Comprobación de fuente: las tablas de glifos, mapas Unicode, espaciado y nombres se comparan byte a byte; sólo se normalizan los campos de cabecera de control del contenedor. No se aplica transformación de tablas ni se añade metadata WOFF. Se conservan las licencias [Manrope](../../dist/assets/fonts/Manrope-OFL.txt) y [Cormorant](../../dist/assets/fonts/CormorantGaramond-OFL.txt), según [la guía de SIL para WOFF/WOFF2](https://openfontlicense.org/ofl-faq/#2-2-1-how-can-i-make-sure-that-a-woffwoff2-version-is-not-considered-modification).

Los dos visores en plano se abren en WebKit emulado a 375 × 664 píxeles CSS, DPR 3. Con las cuatro variantes cargadas, una muestra de texto español y valenciano conserva la misma anchura, caja y rasterización en TrueType, WOFF2 y el respaldo forzado (las cuatro peticiones WOFF2 responden 404). El caso normal no pide también los TrueType. No equivale a comprobar Safari físico o el servidor publicado.

[Resultados](../../research/mobile-atlas/territory-font-woff2-results.json). Reproducir con el [comprobador de fuentes](../../research/mobile-atlas/pack-site-fonts-woff2.py), que requiere FontTools con soporte WOFF, y [la comprobación en navegador](../../research/mobile-atlas/test-territory-font-woff2.py).
