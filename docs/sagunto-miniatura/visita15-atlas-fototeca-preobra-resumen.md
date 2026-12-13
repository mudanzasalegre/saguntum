# Teatro · La fototeca histórica desde la vista general del Atlas

Al abrir el Teatro en el Atlas, elige **Antes de la reforma** y abre **Imágenes del Teatro antes de la reforma** dentro de **Recorrido**. Ya no hay que pulsar **Iniciar visita** para ver la comparación de las tres ortofotos del antiguo museo ni las demás evidencias del conjunto. Abrir la galería no mueve la cámara, no cambia el enlace y no cuenta la primera parada como explorada.

[Captura del Atlas en plano, a 390 px](evidencias/visita15-atlas-fototeca-preobra-resumen.webp). La galería se inicia plegada y usa el mismo contenido que la primera parada, sin duplicar imágenes. Al comenzar la visita, la fototeca pasa a mostrarse en su parada como antes. Las otras épocas, pestañas, paradas, recorridos y el Simulador se mantienen. No hay cambios en las maquetas.

## Verificación

En el Atlas previo, **Antes de la reforma** mostraba enlaces de archivo en la vista general pero no el álbum con imágenes. [La prueba de regresión](../../research/validation-v49/validate-theatre-atlas-overview-gallery.mjs) comprueba el caso anterior a 390 px y el flujo corregido a 390 y 950 px: sin carga de la comparación antes de desplegarla, se abre y se amplía, siguen 0/16 paradas exploradas y no aparece al cambiar de parada, época o monumento. En el Simulador en plano a 390 px se comprobó que la galería equivalente se conserva.

La captura muestra el Atlas real en plano en un navegador de prueba, no el Site público ni una sesión en un iPhone físico.
