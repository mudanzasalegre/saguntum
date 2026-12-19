# Alto Horno n.º 2 · remate del puente grúa inferior

**Visita 22, parada 16.** El canto al extremo del voladizo enlaza los dos lados de la plataforma, encima de las llegadas de las ménsulas. En la maqueta de `77e8b75` ya existían el emparrillado, las barandillas y los perfiles longitudinales, pero bajo ese extremo no había ningún perfil continuo entre los lados. Se añade sólo ese remate a la malla del puente inferior (12 triángulos).

## Evidencia

- [Foto 05 de 19Tarrestnom65](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_05.jpg), 2 de junio de 2023: el borde exterior oscuro se puede seguir aproximadamente entre (2302, 1396) y (2263, 1509). [Foto 07 del mismo autor](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_07.jpg), otra posición el mismo día: aproximadamente entre (1586, 1206) y (1590, 1295). Coordenadas en píxeles EXIF orientados, 3456 × 4608. El cambio de proyección deja distinguir el canto de las barandillas por encima y del triángulo de la ménsula por debajo. Fotografías enlazadas, no copiadas ni usadas como texturas.
- [Sección 3.2 de Gradolí, Herrero y Sanz](https://www.contrastapips.com/IHACM/IBP/Port/HORNO-03-2.pdf): identifica el extremo y la llegada de la ménsula al nivel 10 (`+42,50` de proyecto). No es una sección transversal del remate ni una cota levantada de la obra. Se conserva la referencia local del puente inferior y no se cambia el puente superior.

Originales utilizados, SHA-256: foto 05 `efa658d717b598200c1a6e6230c327613e605236c81690da3fbf2c49b04fd5f6`; foto 07 `16322712b089feacbfec93c476464df6561ecbf8694e2563da00d98c22afbdd2`.

## Alcance y prueba

Se representa con una pieza sencilla dentro del canto ya ocupado por los laterales del puente. Su perfil y grosor son aproximaciones visuales, no una sección certificada. No se toca el borde en planta, la reja del piso, las ménsulas, el paso, los elementos mecánicos, los niveles, las paradas ni la colisión.

El [control CPU](../../research/validation-v22/check-horno-lower-bridge-end.mjs) confirma 27 rayos de frente que antes atravesaban el canto y ahora golpean, ocho controles exteriores libres y contacto con el perfil lateral en ambos extremos. Las posiciones, normales, color y UV son idénticas entre la malla nativa y la serializada. Se conservan 90 lotes del modelo nativo y 114 del worker, además de todos los vértices preexistentes del lote ajustado. No es una prueba de Safari físico ni añade acceso público.

Encuadre para revisión en la parada 16: objetivo local `[16.27, 41.74, 0]`, desde `[28, 37.5, 12]` y el lado opuesto `[28, 37.5, -12]`. Mantener la misma cámara en ambas versiones. A coordenadas de la escena, para giro `yaw` alrededor de Y: `X=baseX+x*cos(yaw)+z*sin(yaw)`, `Z=baseZ-x*sin(yaw)+z*cos(yaw)`, `Y=baseY+y`.

Sincronizar sólo ese tramo: `python3 research/validation-v22/sync-horno-lower-bridge-end-worker.py`. Luego `node research/validation-v22/check-horno-lower-bridge-end.mjs . 77e8b7594b589976b3b5facc621721eb8c26ff10` (Node 24 y canvas CPU del entorno).

[Antes y después](./visita22-alto-horno-remate-puente-inferior-visores.webp) con cámaras fijas desde ambos lados. Seis sesiones WebKit: dos pares WebGL2 en Atlas progresivo y Simulador, y las dos lecturas en plano verificando el paso de puente inferior a superior. La malla de remate suma exactamente doce triángulos. La navegación a la parada no acredita acceso físico al puente.
