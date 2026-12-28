# Carrera de observación

Pantalla principal en el computador, la misma pista en todos los celulares y un botón "Listo" que llama a todos al punto de inicio.

## Subirlo a internet (GitHub + Render)

1. En GitHub crea un repositorio privado y sube todos los archivos de esta carpeta (Add file > Upload files).
2. En Render: New > Web Service, conecta GitHub y elige el repositorio.
3. Runtime: Node. Build command: `true`. Start command: `node server.js`. Plan: Free.
4. Cuando termine, abre la dirección https que te da Render en el computador. Esa es la pantalla principal.

No necesita base de datos ni variables de entorno.

## Probarlo en tu computador (mismo wifi)

Con Node 18 o superior: `node server.js` y abre http://localhost:3000

## El día del juego

- Abre la pantalla unos minutos antes: el plan gratuito se duerme y tarda en despertar.
- Usa siempre el mismo computador y navegador para la pantalla: ahí queda guardada la partida.
- En la pantalla, "Organizador" da un enlace con las respuestas y los escondites. Ábrelo en tu celular.
- Las pistas se editan en el organizador. Las originales están en `juego.js`.
