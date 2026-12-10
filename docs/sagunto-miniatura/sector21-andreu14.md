# Sector 21 · Arcediano Andreu 14, frente y faldón de calle

**Frente verificado en ambos visores; cuerpo oriental recuperado en Atlas.
El brazo posterior y el sector 21 siguen abiertos.**

## Qué faltaba

El Simulador ya dibujaba la planta en L de
`cat-3459230YJ3935G_part1-0`, pero el Atlas descartaba el polígono entero
por un contacto posterior con el contexto de Santa María. Medido en
la proyección local del Atlas, la parte 30 se solapa unos **0,256 m²**
con la parte 33; en la tesela del Simulador los anillos solamente
comparten borde. No se quita la protección de solapes.

## Reconstrucción acotada

- La [ficha municipal de la parcela 30, tomo I p. 115](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=115)
  documenta un arco de piedra bajo el balcón y un hueco adyacente.
  El contraste visual de agosto de 2022 desde la zona de los números
  12 y 16 permite distinguirlo de los portones rectos de sus vecinos.
  Se representa el frente aproximado sin copiar fotografías, rótulos ni
  texturas, y sin una puerta navegable.
- El Atlas recupera **27,03 de 38,57 m²** de la planta catastral: la parte
  oriental que da a la calle, con sus dos esquinas originales. El límite
  occidental se corta en el quiebro del contorno, no en la zona que
  solapa a la parcela contigua. El corte es un límite de reconstrucción,
  no una nueva medianera catastral. Quedan fuera **11,54 m²** de la
  prolongación posterior.
- Faldón hacia la calle: la [ortofoto ICV](https://terramapas.icv.gva.es/0202_2025PVAL0015)
  y la serie PNOA 2024 separan visualmente los cuerpos. En el cuerpo
  de calle, 12 retornos ICV de 2015, dentro de un margen interior
  de 0,75 m, marcan 62,88–64,59 m. El plano estimado se regula en la
  pieza delantera; el alero de calle queda en torno a 62,52–62,66 m
  en el modelo. El error interno bajo del ajuste no lo convierte en
  un levantamiento actual. En el brazo posterior aparecen niveles
  distintos y **no se extrapola** este tejado hasta allí.
- Se conserva el cuerpo y el tejado de la tesela del Simulador, donde se
  actualiza solamente la fachada de su arista 0. No se añade geometría al
  terreno, ni se cambian contornos fuente, colisiones, pasos o pavimento.
  Los tejados de los dos visores aún no equivalen. La revisión de D3 sur
  continúa abierta por la parte trasera.

[Comparación de calle y cubierta en los dos visores](sector21-andreu14-visores.webp).
211 pruebas Node. El Simulador cambia una de 3319 partes; vista general
idéntica. La edición se limita al cuerpo respaldado y no supone cierre
de la calle.
