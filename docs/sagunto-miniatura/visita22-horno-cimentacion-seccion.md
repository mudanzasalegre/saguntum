# Visita 22 · perfiles de la cimentación en la sección y la maqueta

**Parada 2, «Una gran base, parcialmente bajo el suelo». Contraste gráfico contra `f6d526e84d656349cc7913d23eca7fd20847e122`; no cambia la malla.** La sección del proyecto representa una losa baja más dominante y tres cuerpos superiores más recogidos que los cuatro discos del Atlas/Simulador. Es una diferencia de proporciones en una vista didáctica, no una cota certificada del monumento, ni afecta al recorrido de visita.

- [Decreto 26/2024, anexo I, 3.2](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-9526#ai): documenta los 31 m de diámetro de la placa de cimentación y 5,6 m de altura total del cuerpo escalonado; no da el ancho o la altura de cada retranqueo ni el porcentaje que hoy se ve desde cada ángulo.
- [Sección 3.2 del proyecto modificado (julio de 2008)](https://www.contrastapips.com/IHACM/IBP/Port/HORNO-03-2.pdf), SHA-256 `ee04698ae67ceed56748d42fc7d25438d6af4999d62d7a60e72386e5bcb61952`. A 120 dpi, página completa 2929 × 4489. En franjas horizontales donde el límite dibujado se distingue en ambos extremos, el contorno conduce a las siguientes lecturas aproximadas. No se contabiliza como hormigón el espacio blanco o el rayado amplio del terreno.

| Cuerpo, de abajo a arriba | Banda y de lectura | x izquierdo–derecho | Ancho gráfico normalizado | Ancho digital normalizado |
|---|---:|---:|---:|---:|
| Losa inferior | 3630–3710 | 1121–2586 | 100,0 % | 100,0 % |
| Primer cuerpo | 3553–3590 | 1445–2262 | 55,8 % | 77,4 % |
| Segundo cuerpo | 3507–3525 | 1534–2168 | 43,3 % | 56,1 % |
| Cuerpo superior | 3463–3493 | 1637–2070 | 29,6 % | 35,5 % |

En vertical se distinguen los bordes en y≈3731/3604/3542/3503/3461: normalizando la altura del perfil, la losa inferior ocupa ≈47 % del canto, frente al 37,5 % digital. La línea fina en y≈3741 queda fuera del cuerpo principal leído. Los límites superiores y los rellenos inclinados de su entorno no se pueden reconstruir como cilindros as-built desde una sola sección. Tampoco se traduce la diferencia de anchura a un replanteo: las lecturas indican qué revisar, no radios certificados.

**Reproducción CPU:** rasterizar el original con `pdftoppm -f 1 -l 1 -r 120 -png ...` y ejecutar `research/verify-horno-foundation-section.py`. El script valida que los cuatro discos de `dist/js/horno.js` y del worker coinciden exactamente con `dist/assets/data/horno-plan.json` (radios digitales 15,5; 12; 8,7; 5,5 m). La sección gráfica adjunta se construye con los ratios, no es una copia del plano. El propio modelo conserva correctamente el diámetro total y la altura total documentados.

Antes de ajustar la malla, distinguir estructura conservada, macizos posteriores y terreno mediante planta de cimentación, catas o documentación de obra. Un estrechamiento de la malla sin controlar el encuentro con el suelo podría abrir huecos que no existen. Como mínimo, añadir el contraste a la ficha de Cimentación si se quiere explicar el alcance del esquema. No se ha tocado el suelo, las barreras, la navegación ni el Site.

[Comparativa de proporciones](visita22-horno-cimentacion-seccion.webp) · [resultado de la comprobación](visita22-horno-cimentacion-seccion.json).
