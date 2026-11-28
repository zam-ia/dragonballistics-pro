# DragonBallistics Visual Guide

Extensión local de Chrome (Manifest V3), sin dependencias. Muestra reglas y coordenadas sobre una pestaña autorizada por el usuario. **No reconoce viento ni vehículos, ni calcula disparos.**

## Instalar

1. Abre `chrome://extensions` en Chrome y activa **Modo desarrollador**.
2. Elige **Cargar descomprimida**.
3. Selecciona la carpeta `extensions/vision-overlay` de este repositorio.
4. Abre la pestaña de práctica autorizada y pulsa el icono de la extensión para activar o desactivar las reglas.

## Controles

- El cursor mueve una regla horizontal y otra vertical. La cuadrícula está en píxeles de pantalla.
- **Alt+Q** fija el marcador A en la posición del cursor.
- **Alt+W** fija el marcador B. Se indica la distancia y el **ángulo geométrico** A–B, que **no es un ángulo de disparo**.
- El panel compacto se puede arrastrar. Hay controles para ocultar la cuadrícula y borrar los marcadores.
- Al recargar la pestaña, hay que activar de nuevo la extensión.

## Limitaciones y seguridad

La extensión no capta píxeles ni lee datos del juego; solo representa una regla geométrica sobre la pantalla. No obtiene información privada, no intercepta comunicaciones, no controla el juego ni usa permisos permanentes de sitios web. Al solicitar pantalla completa desde un elemento `canvas`, Chrome podría ocultar el overlay; utiliza Chrome maximizado para la primera prueba.

Los términos de DragonBound prohíben herramientas externas que otorguen ventajas injustas. Utiliza el overlay solamente en prácticas o entornos donde esté permitido.

## Verificación

Revisa también que las guías no oculten los controles de la pestaña.
