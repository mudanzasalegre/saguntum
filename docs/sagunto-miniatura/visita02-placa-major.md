# Visita 02 · Plaça Major y Puerta del Almudín

Recorrido de la plaza actual y los soportales, de sus accesos y de la puerta conservada del antiguo Almudín. Atlas y Simulador comparten reconstrucción y 16 paradas. No se recrean habitaciones privadas, el almacén desaparecido ni fases sin planta conocida. Las fachadas y pavimentos son una maqueta documentada, no un levantamiento actual.

## Qué se ha reconstruido

- **Puerta del Almudín, nº 17.** Se mantienen el arco rebajado y la posición catastral. Se rehacen la clave, las dovelas separadas, las jambas y el frente superior. [Piedra de la portada](visita02-almudin-portada.md) · [Frente superior](visita02-almudin-frente-superior.md).
- **La casa del nº 16.** El frente mantiene sus dos balcones, carpinterías, hueco alto y hueco público bajo los pilares. [Fachada del nº 16](visita02-plaza-mayor-16.md).
- **Autonomia 8, otro edificio.** Dos frentes distintos: balcones volados hacia la calle y rejas bajas enrasadas hacia la plaza. Bajo ellos se recupera el soportal con dos columnas. Arriba, la logia abre al este y al sur, con una sola vertiente ajustada a trazas LiDAR de su cuerpo. [Retorno oriental](visita02-autonomia8-retorno.md) · [Galería](visita02-autonomia8-soportal.md) · [Logia](visita02-autonomia8-remate.md) · [Fachada hacia la plaza](visita02-autonomia8-frente-plaza.md).
- **Suelo y encuentro con la calle.** Adoquín gris irregular y pintura amarilla sobre el mismo suelo. Los pasos de la calle a la esquina y de ahí a los soportales se ajustan a la rasante existente y no añaden peldaños. [Adoquinado](visita02-plaza-mayor-adoquinado.md) · [Lateral](visita02-autonomia8-paso-pavimentado.md) · [Unión con la plaza](visita02-autonomia8-encuentro-plaza.md) · [Pavimento de entrada al nº 16](visita02-almudin-atrio.md) · [Soportales del oeste](visita02-soportales-oeste.md).

## Comprobaciones y límites

- [Modelo verificado en GitHub](https://github.com/mudanzasalegre/saguntum/commit/7387c9eedb9de3993a87df71326b8ae21316321f). [Resultados de navegador](../../research/validation-plaza-sur/visit02-browser-qa.json).
- Atlas WebGL2: 16 paradas por el control de recorrido, enlaces al Simulador y vuelta al conjunto al terminar. El Simulador WebGL2 comprueba la selección de las mismas 16 paradas por el controlador real, el encuadre y los enlaces de regreso al Atlas. Los antes/después se renderizan en ambos visores; el barrido de selección no es una grabación de las 16 paradas.
- Navegación: 43 posiciones verificadas con el suelo y el paso reconocidos en la unión de Autonomia. El catálogo conserva las 37 visitas. Desde la última parada de la 02 se comprobó que la visita 03, Judería y Portalet de la Sang, abre en orden en el plano de ambos visores.
- Móvil: 16 paradas, navegación de Almudín a Escudo y cambio de plano a maqueta sin perder la selección. Se prueba en un iPhone 13 emulado, no en un teléfono físico.

El detalle de alzados, mampostería, antepechos y cotas no visibles es aproximado. No se trasladan texturas de Street View al modelo. El pavimento nuevo representa la continuidad del suelo, no un certificado de accesibilidad. La ubicación exacta de rejillas y las cotas privadas, sin comprobación independiente suficiente, no se inventan. El móvil conserva su modelo ligero y el modo plano: no reproduce todos los acabados del visor 3D.
