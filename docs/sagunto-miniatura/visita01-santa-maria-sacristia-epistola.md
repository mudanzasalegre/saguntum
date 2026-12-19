# Santa María · vanos de la sacristía en la Epístola

Hacia la cabecera, [Cabrera (p. 638)](https://www.centroarqueologicosaguntino.es/uploads/descargas/295_23_La_Iglesia_parroquial_de_Santa_Maria_de_Sagunto_22.pdf#page=2) y la [foto de la Epístola, tomada en abril de 2024](https://www.recorriendoeuropa.es/2026/09/iglesia-de-santa-maria-sagunto-valencia.html) distinguen dos pequeños vanos de la sacristía del ventanal alto del Pilar. En ese tramo la maqueta conserva el lateral ciego y muestra dos luces en el muro del fondo; falta un alzado o una segunda toma bien situada para deslindar los vanos de ambos muros antes de modificar la representación.

Cabrera distingue el vano inferior redondo y el superior ligeramente apuntado. El ventanal posterior cegado que describe en la página siguiente es otro caso. La planta (p. 646) fija muro y ochava, no alzado.

## Comprobación en la maqueta

En `77e8b7594b589976b3b5facc621721eb8c26ff10`, se dispararon 702 rayos contra el paño sur hacia cabecera y otros 702 hacia los pies. Los primeros chocan con el mismo plano exterior; en el tramo de control 20 atraviesan huecos. Dos tiros en la testa, a diferentes alturas, atraviesan las dos caras de sus respectivos vidrios. Son dos luces del fondo, no cuatro. Los rayos filtran los componentes de la malla, no son una medida del edificio ni un ensayo de acceso.

`node research/mobile-atlas/check-santa-sacristia-rays.mjs dist` (Node 24.24) reproduce el [resultado](../../research/mobile-atlas/santa-sacristia-epistola-cpu.json). Para decidir el modelado falta un alzado o una toma desde Berenguer con portada, arista sureste y las dos embocaduras. La comprobación no justifica duplicar, trasladar ni cerrar huecos. La cobertura de la visita no cambia.
