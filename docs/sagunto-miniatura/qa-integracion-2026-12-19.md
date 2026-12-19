# Saguntum · comprobación conjunta del Atlas y el Simulador

Se probó el conjunto de la rama de trabajo a la revisión `2548fbb4e34c0af89eee3e02ee4a15399b3e679c`. Todas las pruebas de navegador se hicieron en WebKit emulado a 375 × 664 píxeles CSS, desde una copia local sin tráfico externo. No son pruebas en el iPhone ni certifican Atlas clásico 3D, WebGPU o la web pública.

- **Catálogo y plano:** las 37 visitas tienen parada de entrada en ambos visores; se comprueban las 74 aperturas y el total de 579 paradas del catálogo activo. En Diana también se sigue el enlace al Fòrum y se vuelve con el historial. No se afirma que se hayan recorrido las 579 paradas.
- **Prueba conjunta:** misma secuencia en cada visor y modo, de la portada sur de Santa María a Diana, Dos de Mayo, Teatro, Entorno del Alto Horno, acceso al Pantalán y Les Fotges. Se comprueba que la dirección y el contenido activo coinciden; en WebGL2 llegan a dibujarse los modelos y no queda más de uno residente de visita. En cada visor 3D se cambia el Teatro a «Antes de la reforma» y se vuelve a «Actual». No se evalúa aquí la precisión de cada modelo.
- **Controles de código:** 11 comprobadores pasan sobre esa misma revisión. Cubren catálogo y siluetas, enlaces, Teatro, carga territorial, dos cambios de Les Fotges, Santa María, el frente rojo del Pantalán, juntas del Alto Horno, navegación territorial y la prueba piloto de agua. Veintitrés siluetas cubren 26 visitas; 11 no tienen una silueta específica y no se suplen con volúmenes inventados.

[Resultados de navegación y lista exacta de comprobadores](../../research/mobile-atlas/territory-integration-2026-12-19.json). Los guiones admiten una carpeta `dist` y una carpeta de salida. Para el plano completo se proporciona también el [catálogo de paradas de entrada](../../research/mobile-atlas/territory-plan-entries-2026-12-19.json).

```bash
python research/mobile-atlas/test-territory-integrated-routes.py <dist> <resultados>
python research/mobile-atlas/test-territory-all-plans.py <dist> <resultados> research/mobile-atlas/territory-plan-entries-2026-12-19.json
```

El primer guion exige WebKit con WebGL2 para su tramo 3D; ambos requieren Playwright. Ninguno prueba permisos ni despliegue. Los resultados son de la rama y no sustituyen la comprobación de publicación, transporte de archivos, rendimiento real o Safari físico.
