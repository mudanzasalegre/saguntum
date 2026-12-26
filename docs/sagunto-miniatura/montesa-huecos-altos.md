# Sagunto · Montesa, retorno junto a Hospital

Base `ff6544aa6a0de714f534e267b21467d742b081d1`; referencia pública v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`. Parte `cat-3359408YJ3935G_part3-0`, e5 [3243,9;−767,9]→[3247;−775,3].

## Evidencia y alcance
Observaciones manuales en [Hospital nº1](https://www.google.com/maps?layer=c&cbll=39.680002,-0.280304), agosto de 2022 (E733254,252/N4395785,550) y diciembre de 2018 (E733255,488/N4395782,443), orientación aproximada 220°, coinciden en el paño alto ciego sobre la línea de cables. Se reconoce la esquina y el retorno; la vista de 2018 deja ver además un hueco bajo. Las fotos no se copian al repositorio ni se tratan como levantamiento; no prueban el acabado actual ni la totalidad del inmueble. Se conserva la planta baja, cubierta/remate, volumen, entorno, colisión y vista lejana. No se toca el otro frente.

La malla de proximidad presentaba tres vanos altos ficticios y sus accesorios. Se reutiliza el mecanismo de fachada de una sola planta sólo para e5 mediante ID, anillo, dimensiones, coordenadas, frente y perfil estrictos. No se introducen texturas nuevas ni se altera la planta física.

## Pruebas sobre la base exacta
- CPU: receso de los tres fondos altos (0,17 m) eliminado, 30 triángulos de revelado alto retirados; 30 triángulos de recesos/fondos bajos, labio de cubierta y 127 restantes de proximidad exactos. Vista lejana idéntica por hash. 40 piezas vecinas, tres mutaciones que deben rechazar el guard, cuatro controles de Puerto (Arenal, Catorce de Abril, Inmaculada Vives y Gómez Ferrer) conservados.
- [Antes/después](montesa-huecos-altos-visores.webp): WebKit de nube WebGL2; misma cámara por par, dos encuadres en Atlas progresivo y Simulador. A eye [3254,2519;51,7;−785,5502] y B [3255,488;51,7;−782,4433]; target [3245,76;55,8;−772,34], FOV64. Los ocho resultados asentados, pending0 y sin errores; 41 edificios, 397→394 aberturas. En A 2.968 píxeles cambian (bbox x376–420/y200–375); en B 5.217 (x364–448/y188–362), recuentos idénticos entre visores y las zonas de control de los vanos bajos sin cambios. Se descartó la comparación A inicial con orientación ligeramente distinta y se repitió con el pitch exacto.
- Alternativa plano 2D: cuatro capturas listas, sin errores e igualdad binaria por visor. No es prueba de Safari físico, WebGPU, modo Classic ni fidelidad de toda la calle.

Sólo rama de recopilación, sin main ni publicación.
