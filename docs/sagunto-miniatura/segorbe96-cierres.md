# Puerto · Segorbe 96 — cancel y ventana enrejada

Barrio Obrero–Gerencia, subzona B. Parcela 8441827YJ3984A, parte 1, arista 2 de 5,608 m en el modelo. Catastro y la vista de agosto de 2022 identifican el nº96 entre nº98 y nº94, con un cancel blanco cerrado al noroeste y ventana elevada con reja al sureste. El modelo genérico los invertía.

- [Catastro: fachada](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8441827YJ3984A) (fecha de captura desconocida).
- [Vista de calle agosto 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=D_8Ky87zty1aDU6cRr9_6Q&heading=68&pitch=6&fov=90), referencia histórica; no se copiaron imágenes ni se midió la reja.

Se corrige únicamente el orden de los cierres de planta baja, con hojas opacas y barras estilizadas, manteniendo el material de fábrica y el pie de piedra existente, salvo el umbral del cancel. No se ha reconstruido la banda superior de ladrillo en vuelo; las proporciones, saliente y altura requieren contraste métrico independiente. El volumen alto, cubierta, huella, vecinos, colisiones y shaders permanecen intactos. No se afirma acceso abierto ni estado del edificio posterior a 2022.

## Validación
Base b1d5f7fc3426fc09358dcebc3b9bbb27c07e2c5c. CPU: 116→162 triángulos Fine; 395 huecos intactos, 4560 sondas bajas selladas y 1410 controles altos idénticos. Cierres anteriores preservados, Cavallers20 código intacto, Street/Overview y vecinos idénticos. WebKit software: 8/8 casos listos con la parte exacta activa, 0 errores JS/shader, antes/después en Atlas compatible y Simulador, alejamiento a 0 chunks de detalle y retorno con la bandera específica desactivada/activada correctamente. Recorte local RGB>8 A 29499 y B 27910 en ambos visores; candidato local idéntico tras retorno y entre visores. Vista lejana objetivo idéntica (tres parejas de pantalla completas idénticas; en A Sim varía fondo periférico por carga progresiva, no el objetivo). 2D idéntico byte a byte. No se probó Safari/WebGPU físico. No es un levantamiento de precisión.

[Comparativa](segorbe96-cierres-visores.webp).
