# Sagunto · Carrer de l'Escola 20 — puerta y rejas del bajo

Sector 21-B, parcela 3457308YJ3935G, parte 2, arista 2 (8,20 m). Foto catastral de junio de 2014 y vistas de septiembre de 2017 y agosto de 2022 permiten identificar la puerta de madera central, dos ventanas enrejadas bajas a ambos lados, el revoco claro y el zócalo de piedra. El portal físico 20 y el balcón superior confirman el frente.

- [Catastro: fachada](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457308YJ3935G)
- [Vista de agosto de 2022](https://www.google.com/maps?layer=c&cbll=39.6779283,-0.2794361), [septiembre de 2017](https://www.google.com/maps?layer=c&cbll=39.6779105,-0.2794400) (observación, no medición ni textura)

El bajo genérico de v91 y de la rama mostraba grandes superficies acristaladas. Se sustituye únicamente la configuración baja por la puerta opaca y las ventanas con reja, preservando el zócalo salvo el umbral, las plantas altas, la cubierta, la huella, la calle, los vecinos (incluido Escola 13) y los contactos del contexto patrimonial. Se reutiliza el cálculo de rasante, textura y zócalo existente con una clase explícita -5 limitada a la mampostería de este paño en ambos shaders de producción; no afecta al acabado (8,-6) de Catorce de Abril 59. No se simula la apertura de las puertas ni se afirman medidas exactas. Falta contraste fotográfico reciente y afinar el alzado alto.

## Validación
Base 7eece0e6ac530f4b87d454a92efdd9fdff39bdd5. CPU: 2150 rayos de continuidad, 24 testigos adicionales, 240 altos y 9 partes vecinas negativas; 150→258 triángulos Near, 54→170 Street, Overview 88 exactos. Catorce 59 conserva sus buffers y flags en los 3 LOD; Sant Ramon 14 y Casal intactos.
WebKit software: 8/8 casos listos con la parte exacta activa (1 chunk), sin errores JS/shader, antes/después en Atlas compatible y Simulador. Recortes locales: cámara A 123163 píxeles de diferencia >8; B 35901, coinciden en ambos visores; candidato en ambos modos exacto localmente. La carga de sectores periféricos puede producir diferencias en el resto del encuadre. 2D idéntico byte a byte. No es prueba física WebGPU/Safari ni levantamiento métrico.
[Comparativa](escola20-cierres-visores.webp).
