# Dos de Mayo · El remate occidental de un lienzo exterior

![El mismo quiebro exterior en PNOA 2024 e ICV 2025, con y sin el eje cartográfico](visita16-dos-mayo-lienzo-exterior-oeste.webp)

En la ladera norte se reconoce un pequeño saliente claro y el cambio de dirección del lienzo exterior. Su planta coincide aproximadamente con los quiebros en **E733035–733039 / N4395464–4395469** (ETRS89 / UTM 30N). Las vistas aéreas permiten separarlo de la sombra hacia el norte y de la muralla alta del Espolón. No permiten medir su altura, individualizar un zócalo de roca o asegurar que la fábrica llega hasta el final de la línea cartográfica.

No es el [portillo exterior documentado junto a la Senda dels Lladres](visita16-dos-mayo-portillo-exterior.md): los quiebros del saliente quedan a **unos 40 m** al oeste de las referencias de búsqueda de aquel vano, fuera del recorte de 20 × 20 m de su ficha. El [Plan Director, PDF p. 91](https://aytosagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=91) documenta la bajada de un lienzo hacia Santa Ana a escala urbana, pero no identifica por sí solo esta pieza rectangular ni fecha su fábrica. En la lámina no se dibujan un paso, una escalera ni una conexión bajo cubierta.

## Contraste con la maqueta

Se probó el constructor patrimonial nativo de la visita 16 en Dos de Mayo sobre **5762a9e7cfb43aa15768264b8e01d940fa6d22d2**. Se tomó únicamente el tramo oeste de la línea cartográfica 82898300, segmentos 13–21 numerados desde cero, **50,67 m de eje** entre E733070/N4395463,62 y E733029,34/N4395463,31. No se convierte la longitud cartográfica en longitud de fábrica conservada.

| Prueba CPU | Resultado |
| --- | --- |
| Muestras en el eje, separadas hasta 0,25 m | 216 muestras; todas fuera del perímetro alto de la fortificación; distancia al borde de la maqueta 17,06–48,33 m. |
| Intersección con malla de fábrica | **0/216** en el eje; **0/6.253** impactos en cuadrícula de 0,25 m, E733028–733070/N4395461–4395470. |
| Comprobación del soporte digital en ese eje | El relieve patrimonial no añade diferencia local a la base; terreno digital 136,29–141,98 m. No son alturas de muro ni cotas verificadas en suelo. |

[Estaciones y resultados](visita16-dos-mayo-lienzo-exterior-oeste.csv). El modelo nativo omite segmentos cuyo punto medio queda fuera del recinto alto; el plano puede conservar la línea cartográfica por su cuenta. Esta comprobación no descarta otras capas genéricas o el mapa plano y no certifica que el terreno sea transitable.

**Decisión:** conservar el modelo y los accesos. La planta exterior y su saliente son referencias nuevas; para modelar un alzado hacen falta una vista baja que enlace los dos extremos con la roca o un perfil de levantamiento reciente. Una sombra no es una altura y el eje OSM no es un ancho medido.

Fuentes de la lámina: **PNOA 2024**, IGN/SCNE, CC BY 4.0, recorte de la [lámina versionada de visibilidad de la senda norte](visita16-espolon-senda-exterior-visibilidad.md), registrado con sus dos puntos rotulados y barra de escala; sus líneas turquesas son ensayos ya existentes, no geometría nueva. **ICV 2025** [ortofoto verdadera de Valencia](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY 4.0, tesela atlas-1_2.webp de la misma base, salida remuestreada a ≈0,50 m/píxel, ampliada para comparar. [Eje OSM](https://www.openstreetmap.org/way/82898300), © colaboradores de OpenStreetMap, ODbL. La doble lectura confirma planta aproximadamente, no una nivelación ni una fase histórica. No hay prueba de navegador, modificación 3D ni publicación.
