# Saguntum · Renovación visual híbrida (piloto Calvari)

**Objetivo:** elevar la fidelidad y la experiencia visual de todo Sagunto, El Port, Costa y Paisajes, con el Atlas histórico y Simulador existentes. El proyecto de [Zaragoza en bici](https://zaragoza.arbyswift.com/credits) es una referencia de metodología, no una dependencia ni una licencia sobre sus modelos o código. La captura del autor muestra una dirección visual; su rendimiento 3D no pudo comprobarse en el navegador de trabajo.

## Principios no negociables

- Mismo repositorio, datos geográficos, sistema de coordenadas ETRS89/UTM30N, paradas, cronologías, capas actuales/históricas, fuentes, navegación, Atlas y Simulador. No rehacer todo desde cero.
- No mezclar lo medido con lo interpretado. LiDAR clasificado para terreno y alturas exteriores; ortofoto para planta, continuidad, materiales cuando claros; fotos/plano para huecos, remates y estratos. Ninguna reconstrucción interior sin documentación. Identificar fecha y licencia de cada fuente, respetar atribución, no convertir fotografías externas en texturas sin permiso.
- Separar visual, colisión, navegación y propiedad territorial; los objetos no aparecen dos veces. Una transición LOD debe conservar silueta y posición, no enseñar un volumen genérico falso en lugar de un monumento reconocible. Mantener el modo alternativo móvil.
- Mantener la reconstrucción urbana paralela por los seis agentes actuales; Blender es un flujo complementario para conjuntos singulares, no causa de reinicio de inventario ni sustitución masiva de código sin pruebas.

## Fases de implementación

### Fase 1 · Prueba reproducible Calvari (en curso)

Extraer geometría exacta del constructor/worker vigente del Atlas, convertir las coordenadas del mundo a un sistema local en metros, conservar objeto/atribuciones/materiales y comprobar visualmente el modelo Blender. El archivo editable debe tener origen georreferenciado y las capas de referencia separadas. Generar GLB de alta calidad y LOD reducido; comprobar la integridad del archivo, triángulos, UV, normales, color y materiales. La cubierta medida se estudia como un candidato distinto: el ajuste LiDAR no autoriza a inventar la cornisa o los encuentros. Mantener variantes originales completas como control.

**Criterio de aceptación:** un activo de Blender y un GLB verificable, comparación de fuentes y cotas, datos de discrepancia por componente, restricciones en manifiesto, antes/después en cámaras idénticas. Las exportaciones de estudio no se conectan directamente al producto. Las geometrías cuya medición no esté cerrada se etiquetan explícitamente y no se publican como correctas.

### Fase 2 · Contrato de activos independientes y adaptador Atlas/Simulador

Crear un manifiesto de activo por monumento: `id`, revisión, estado histórico/actual, origen E/N/H, rotación, escala, huella, límites 3D, material/licencia, LOD, tamaño, SHA256, elementos medidos vs interpretados, propietario y referencias. Dejar el constructor actual como fallback hasta verificar el candidato. Diseñar el adaptador glTF/GLB usando un loader compatible con la versión instalada de Three.js y sin crear nuevas dependencias ocultas. Si el activo se monta, reemplazar exclusivamente el dibujo del propietario con un control exacto; conservar colisión, rutas, máscaras y paradas hasta validar cualquier cambio necesario. Proveer LOD de silueta reconocible, intermedio, detalle cercano e interior sólo si documentado. Asset manifest inmutable; staged preview con una cámara para entrada, otra para aproximación, otra para salida y retorno.

**Pruebas:** geometría/propiedad única, sin huecos ni solapes, escala/altura y contacto, cámara y rutas; Atlas/Sim actual y fases históricas; modo compatible/Classic y plano; emulación WebKit iPhone13 mini/iPad y escritorio. Capturar tiempo inicial, bytes, fotogramas, número de mallas/materiales/triángulos y memoria antes/después, mismo equipo/perfil/cámara. No dar por hecho el rendimiento físico. Descompresión, cache y fallback cuando el servidor externo falla. Establecer presupuesto de cada LOD después de medir la base; no inventar un FPS.

### Fase 3 · Catálogo patrimonial en Blender

Por sectores y prioridades existentes, convertir o refinar monumentos con más impacto visual: grandes siluetas (Castillo/Teatro, Santa María/Berenguer, iglesias del Puerto, Alto Horno, Gerencia), luego cada conjunto y su entorno. No reconstruir una geometría ya validada sin un déficit demostrable. En ruinas, representar estratos documentados, mantener conmutadores históricos, no atribuir reconstrucciones especulativas al estado actual. Una vez probado el manifiesto, reutilizar el flujo para el resto del catálogo. Incorporar metadatos de nivel de precisión y fuentes en cada parada.

### Fase 4 · Tejido urbano y espacio público continuo

Mantener y reforzar la canalización existente de Catastro, IGN/CNIG, ICV, OSM y cartografía municipal donde esté disponible. Contrastar modelos tridimensionales de cubiertas y fachadas, vialidad, aceras, bordillos, plazas, árboles, parques, pavimentos, mobiliario y accesos con fuentes independientes apropiadas. Usar Panoramax como referencia visual adicional sólo cuando haya cobertura y licencia verificada; la consulta local previa fue inconclusa, no asumir que hay o no fotos. Nada de copiar capturas o calcar texturas. Asignar propietario por tramo/edificio y conservar el inventario existente. Mantener forma reconocible a distancia y enriquecer al acercarse, e impedir pop-in de monumentos y discontinuidades entre sectores.

### Fase 5 · Apariencia global y rendimiento

Materiales PBR coherentes, escala y variación procedimental documentada; fuentes de material abiertas como Poly Haven/ambientCG cuando sean compatibles con la licencia y el estilo. Probar sombras, iluminación solar, exposición, cielo y niebla local, color ambiental y anisotropía con calidad adaptativa. Optimizar draw calls, instanciación, reducción de geometría, texturas comprimidas sólo si disponibles y bien licenciadas, mipmaps, carga por proximidad y tamaños de pantalla, cache con integridad y presupuesto de memoria. El CDN/R2 sólo cuando esté autorizado, configurado y probado; mantener origen y fallback. Los controles deben conservar la lectura patrimonial, no convertir el Atlas en un videojuego ficticio.

### Fase 6 · Integración y publicación

Lotes pequeños, auditables y compatibles; validar cambios juntos en el SHA vigente y contra la última versión efectivamente publicada. Conservar evidencia antes/después y manual visual, controles negativos y lecturas CPU separadas de pruebas reales. Sólo publicar cuando ambos visores y el alternativo estén comprobados y se pueda completar la verificación pública; si no, preservar candidato y versión estable. Integrar a main después del éxito de publicación, sin force ni pérdida de trabajo. Informes horarios y diario ya existentes, separar inventario, observación, candidata, validación y publicación. No declarar calles o monumentos terminados por recuento de commits.

**Estado actual:** v95 activa en main/Site; los modelos y propuestas del piloto están aislados y no alteran las rondas urbanas. La verificación pública de v96 quedó interrumpida por una restricción de red; no se repite esa ruta sin resolución legítima. Las pruebas 3D locales se agrupan para evitar arranques repetidos; no se rebajan las exigencias de visualización.


---

# Saguntum · Calvari en Blender, primera entrega técnica

## Qué contiene
- `exports/calvari-conjunto-estudio.blend`: conjunto editable, georreferenciado en metros. Las 286 mallas proceden directamente del modelo v95 (260 de Calvari, 24 del caserío contextual, 2 de pavimentos), más relieve contextual de 1 m, tres superficies medidas y una visualización de los 218 retornos LiDAR.
- `exports/calvari-conjunto-v95.glb`: las 286 mallas arquitectónicas y de entorno transferidas a glTF/GLB con las texturas originales. Esta referencia no contiene el relieve simplificado de vista de estudio, ni los puntos de LiDAR, ni las capas analíticas.
- `exports/calvari-cubierta-estudio.glb`: exclusivamente tres superficies nuevas acotadas por las observaciones reales de la cubierta, con el mismo origen y ejes. No es aún una cubierta terminada.
- `exports/calvari-piloto-v95.blend`: detalle de la ermita y ensayos LOD0/1/2. LOD1 es exploratorio; LOD2 no superó el criterio geométrico y queda descartado.
- Previsualizaciones, CSV de puntos, ajuste, fuentes, scripts reproducibles y comprobaciones.

## Medición y límites
PNOA 2023, COB3, LAZ clasificado, ETRS89 H30, CNIG: 218 retornos directos de clase edificio en el interior del contorno a ≥1 m del borde, 184 puntos del tejado alto; dos planos, cumbrera desplazada aproximadamente 1,565 m a la izquierda respecto al eje del modelo. RMS 5,6 cm dentro de las muestras y 5,4 cm en 178 celdas MDS independientes del ajuste. La cota de la cumbrera ajustada es ~95,24 m en el sistema de referencia del terreno. El plano bajo observado utiliza 31 retornos: RMS 1,4 cm. Tres retornos elevados de la zona baja se conservan como observaciones, no se fuerzan a la superficie.

Las superficies nuevas cubren únicamente las envolventes de los puntos: 41,66 m² en planta de cubierta alta y 7,05 m² de la baja. No se extrapolan aleros, ábside ni encuentros con el muro. Los picos del modelo anterior provienen de una unión de cubierta que atraviesa hacia las alas laterales; el origen exacto del vértice marcado en la captura requiere reconstruir esos encuentros. No se ha eliminado material a ciegas: la malla anterior se preserva y los planos analíticos se pueden activar en la colección 03. El material neutro del suelo es de presentación, no una textura del sitio real.

Referencias del repositorio: revisión 8f3331a2c1fa3fd70c91f26eaa95915ad69834fd v95; dist/js/calvario.js, docs/sagunto-miniatura/visita04-calvario-ermita.md, visita04-calvario-laterales-soledad.md, visita04-calvario-fachada.md, visita04-calvario-aleros.md; research/calvario-model.md. CNIG: PNOA_2023_VAL_733-4396_H30_NPC02.LAZ (sha256 a2f6da231061c87cf75d72733bc09d25af17e660873ccdc05ad794a8e480e1cc), MDS50CM/MDT50CM 0668-6-8 COB3. No se redistribuye aquí la nube completa.

14 estaciones (tres hornacinas en fachada; 11 ubicaciones de casalicios todavía interpretativas), cipreses, muros, explanada, escalones, faroles, senderos y accesos están incluidos como geometría de referencia. El conjunto no se considera levantamiento métrico integral ni geometría nueva íntegra. La visita de 32 paradas, contenidos, colisiones y navegación se conservan en el Atlas existente; no están dentro de GLB. Investigación de interior: cuatro capillas laterales, bóveda de cañón sobre cornisa y presbiterio semicircular documentados, pero no se dispone todavía de planta/sección dimensional ni fotos actuales verificadas. No se inventa el altar ni el interior; queda pendiente. 

## Integración
No se publica ni sustituye la aplicación con esta entrega. Antes de promover un nuevo activo: comprobar contorno, muros, aleros, ábside, cubierta, accesos, entorno, materiales, LOD, colisiones y las 32 paradas en Atlas y Simulador (incluido modo compatible), y mantener las fuentes y capas temporales. En distant LOD conservar la silueta, no volver a prismas genéricos. 

## Comprobación visual con ortofoto
La segunda vista de conjunto (`calvari-conjunto-ortofoto.png`) añade al relieve el recorte real de PNOA IGN, CC BY 4.0, de las hojas 6_-2 y 6_-1 (512m cada una, 0,25m/píxel). Las casas y árboles periféricos impresos en la ortofoto son contexto fotográfico, no objetos ya reconstruidos. El modelo editable permite alternar material neutro y ortofoto. Se aprecia así qué partes del entorno siguen faltando. El GLB base conserva solamente las mallas fuente; la ortofoto es contexto de Blender. 


## Registro del activo editable — 25/12/2026

Paquete de estudio guardado en la biblioteca del propietario y en el espacio de trabajo: Saguntum-Calvari-Blender-estudio-2026-12-25.zip (34.753.032 B), SHA256 `23bcc93a647ff8b20d9d5dc76bae83a897102c424cb929827c58ddc42a9c58a0`. Proyecto editable `calvari-conjunto-estudio.blend`, SHA256 `ae1794eae02cf6fff53cd41e3456d9c73c5edd22c91aa15088f26c1705e4d3b3`; GLB analítico `calvari-cubierta-estudio.glb`, SHA256 `82e17e64a0fafefcb83c8fe25a76d76a116c75589edecd7abcf2cabe3dc0c1e1`. El paquete no forma parte de dist ni del despliegue. Los identificadores privados de almacenamiento no se publican en el repositorio.

La iteración siguiente se concentra sólo en el Calvari hasta presentar el modelo Blender de mayor fidelidad evidenciable: cubierta cerrada, ábside/encuentros, estaciones, terrazas, accesos, entorno e interior documentado. Después se decidirá la extensión del flujo Blender. Los seis frentes de reconstrucción urbana continúan sin pausa, alimentando la base de la nueva versión. Esta nota no cambia archivos de ejecución, main ni Site.
