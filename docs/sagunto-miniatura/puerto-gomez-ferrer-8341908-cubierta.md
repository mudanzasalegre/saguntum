# Puerto · cubierta de Gómez Ferrer, RC 8341908, cuerpo P2

Corrección de la cubierta del volumen residencial P2. El modelo progresivo anterior mostraba una cubierta plana; la reconstrucción conserva la huella y emite dos faldones con la cumbrera que sugieren las mediciones del modelo digital de superficies.

## Evidencia y límites

- [Fotografía de la fachada en Catastro](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8341908YJ3984A): dos plantas, alero longitudinal; imagen sin fecha de captura confirmada. La referencia catastral identifica el volumen, no se afirma número postal.
- Ortofoto PNOA/IGN (CC BY 4.0), tesela existente 16_2 a 25 cm/píxel, cuerpo P2 separado del P1 posterior.
- [Centro de Descargas CNIG](https://centrodedescargas.cnig.es/): MDS y MDT 50 cm, hoja 0696-8-1, tercera cobertura, vuelo regional 2023–2024. Cotas absolutas ETRS89/H30 y ortométricas EGM08. El MDS mide superficies, no sustituye un levantamiento arquitectónico.
- 124 centros útiles a más de 0,75 m del borde, con ajuste independiente de dos planos. Frente: 14,20676 − 0,0062601u + 0,3328152d; reverso: 17,41827 + 0,0043102u − 0,3449271d (u/d en metros en marco local del frente; coeficientes redondeados). Pendientes verificadas en dos secciones por faldón; residuales de puntos de comprobación 1,15 / 1,25 cm. Cumbrera aproximada 15,78 m, aleros 14,17–14,25 m.
- No se cambia el material de tejado por uno no demostrado. No se inventan canalones, balcones, puertas, ventanas, cortes de suelo ni el cuerpo posterior P1. No equivale a certificar el estado actual de diciembre de 2026.

## Implementación limitada y pruebas CPU

Guardas de identidad, huella, uso, datos de fábrica, cota previa y fila aérea exacta. La misma superficie de dos planos se aplica a los niveles Street/Fine y a la fila aérea existente de Puerto, sin crear un cuerpo remoto P1 inexistente. En la capa aérea, otras 6.112 filas intactas. En las pruebas de CPU se conservan las 64 caras inferiores Fine y 8 caras de retranqueo; 756 rayos de fachada (u/y) por modo con distancia, superficie, familia y color invariantes, 342 impactos de retranqueo preservados. La geometría de cubierta sí cambia: RMS de las 124 cotas 1,0693 m → 0,0152 m (Street/Fine), 0,7446 m → 0,0154 m (aéreo), sin múltiples impactos ni ausencias. Son residuales frente a la misma fuente, no una precisión topográfica universal.

## Validación real en los tres modos

El Atlas 3D progresivo y Simulador WebGL2 superaron 28 capturas reales en 14 pares: Street, Fine, Aerial, pérdida de sector y regreso, sin errores y con la fachada conservada. Las pruebas 2D producen imágenes idénticas antes y después en cada visor. Las comprobaciones exhaustivas CPU de las 2.732 filas Street y Fine preservan las otras 2.731.

En el Atlas editorial la cubierta seguía plana. Se añade una guarda independiente sobre su huella geográfica de cuatro vértices, con los mismos planos medidos; conserva las 60 caras de ventanas y 80 de molduras inferiores y los doce controles vecinos. Los 124 rayos del modelo editorial pasan de 0,4053 m a 0,0152 m RMS. El perfil **Atlas completo seguro** se ha probado realmente (no se ha sustituido por progresivo), con cuatro capturas, dos cámaras y dos casos. Los 35 rayos de fachada coinciden, contacto sin diferencia. El perfil editorial de máximo detalle, WebGPU y Safari físico no se han certificado en esta ronda.

El Site público y main no se actualizan. No se incrementa el kilometraje visual ni el número de tramos certificados.
