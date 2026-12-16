# JuegoPasapalabra

Juego web del rosco de Pasapalabra con temática navideña y preguntas sobre protocolo y organización de eventos. Proyecto de clase de 2º de DAW (Desarrollo de Aplicaciones Web)

## Descripción

El jugador tiene 3 minutos para completar un rosco de 10 letras. En cada letra aparece una pista y 4 opciones de respuesta, y solo una es correcta. Se puede pasar de letra con el botón Pasapalabra y volver a ella más tarde. Al terminar, se muestra un resumen con aciertos, fallos y letras sin responder.

## Cómo se juega

1. Pulsa "¡Jugar!" para empezar la partida.
2. Lee la pista de la letra actual y elige una de las 4 respuestas.
3. Si no la sabes, pulsa "Pasapalabra" y pasarás a la siguiente letra.
4. La partida termina cuando respondes todas las letras o se acaba el tiempo.
5. Pulsa "Jugar otra vez" para jugar con un rosco nuevo.

## Características

- Rosco de 10 letras elegidas al azar, distintas en cada partida.
- Banco de 30 preguntas sobre protocolo y eventos.
- Cuenta atrás de 3 minutos, que se pone en rojo en los últimos 30 segundos.
- Respuestas de opción múltiple (4 opciones, mezcladas cada vez).
- Marcador de aciertos y fallos en tiempo real.
- Pantalla final con mensaje según el resultado.
- Diseño con temática navideña.

## Tecnologías

- HTML5
- CSS3
- JavaScript
- JSON
- PHP

## Estructura del proyecto

JUEGOPASAPALABRA/
├── BackEnd/
    ├── accion.php         Procesa cada jugada (responder o pasar) y actualiza la partida
    ├── iniciar.php        Crea una partida nueva con 10 palabras al azar
    └── palabras.json      Lista de palabras
├── FrontEnd/
    ├── app.js             Lógica del juego en el navegador y conexión con el BackEnd
    ├── estilos.css        Estilos y colores
    └── index.html         Estructura y textos de la página
└── README.md              Archivo de presentación y descripción del proyecto

## Integrantes del proyecto

Proyecto desarrollado por:

- Alex Knoblok
- Nuria Cañas
- Toni Soriano
- Pau Montoro
- Joel García