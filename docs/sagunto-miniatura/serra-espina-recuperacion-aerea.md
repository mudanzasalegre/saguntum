# Serra Espina: recuperar siluetas aéreas existentes en v91

Restauración acotada del tramo Serra Espina entre Cazorla y Nevada, en la rama de trabajo. No es una nueva medición del edificio ni un cambio de acceso.

- Base: d1af6a1dc0523cb04c147998439a789bc31d6b7b; publicación de referencia: 135e0abf64cab3ed1169c412b163d8a2b34328e3.
- Archivo: dist/assets/territory/aerial-buildings/puerto.bin. Base blob 2f05dd574dc96e983ccbc819df09f4300d20c1d4; candidato 7cab7a73becb166decece74d7224990f164f4e4e (SHA-256 65452d502e4d2554c24bd5c792cf3e84e5ecd8a339deefe5a844f547ef08300d).
- Se restituyen exactamente las filas de v91 8452331YJ3985S_part1-0, 8452331YJ3985S_part4-0 y 8451408YJ3985S_part2-0, y los dos acabados de las partes 8452331YJ3985S_part3-0 y 8451408YJ3985S_part1-0 ya presentes. Sólo sector 16_-1. No se retoca ninguna otra fila. +95 bytes gzip, +54 triángulos, mismos grupos e índices. El modelo cercano, navegación y colisión no cambian.

## Validación de 22 diciembre de 2026

Se verificó la misma variante binaria en el Worker y en WebGL2 mediante WebKit WPE, Atlas progresivo y Simulador, con cámaras equivalentes lejos y cerca. A distancia recupera las tres siluetas publicadas; en la aproximación ambos resultados RGB coinciden. En emulación móvil de 375 × 664 DPR 3, las ocho capturas terminaron sin errores ni carga pendiente, con igualdad RGB de las vistas cercanas. Las cuatro comprobaciones del modo plano terminaron ready, sin solicitar el paquete aéreo, con capturas iguales. No es una prueba en iPhone físico ni WebGPU. No se ha modificado el Atlas clásico ni el Site. Las capturas originales no se adjuntan porque se perdió la instancia de prueba; se conserva la identidad exacta del binario probado.
