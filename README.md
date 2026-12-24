# Buzz Buzzers Test: probador de mandos Buzz! de PS2 y PS3

![Buzz Buzzers Test, probador de mandos Buzz! de PS2 y PS3](./media/cover-image_es.png)

**[Probar mis mandos Buzz! ahora](https://samueleitorme.github.io/buzz-buzzers-test/es/)**: gratis, en el navegador y sin instalar nada.

Buzz Buzzers Test es una herramienta web para comprobar si los mandos Buzz! (los pulsadores de los juegos de preguntas Buzz! de PlayStation 2 y PlayStation 3) funcionan al conectarlos por USB a un ordenador.
Prueba los 20 botones de los cuatro mandos y te muestra al momento cuáles responden.

[Readme in English](README-EN.md)

## Requisitos

- Ordenador con puertos USB disponibles.
- Mandos Buzz! de PS2 o PS3.
- Un navegador que pueda leer mandos, como Chrome, Edge o Firefox.

## Cómo usar

1. Conecta los mandos de Buzz a un puerto USB de tu ordenador.

2. Abre la web [Buzz Buzzers Test](https://samueleitorme.github.io/buzz-buzzers-test/es/) y pulsa el piloto rojo para encenderla.

3. Entra en «Probar mandos» y presiona los botones. Cada botón que responde se ilumina y queda marcado con un ✓.

- El menú también se maneja con el propio mando: rojo entra, azul sube y amarillo baja.
- Si no tienes un mando a mano, puedes pulsar los botones en pantalla o usar «Ver demo». La web lo indica como «Simulación» y no lo cuenta como diagnóstico.
- Si no se muestra ninguna reacción al pulsar un botón del mando, podría haber un problema de conexión o configuración.

## Características

- Intro animada y menú inspirados en las consolas del año 2000. Las torres de la intro crecen con cada botón que pruebas.
- Los cuatro mandos en 3D, que reaccionan en tiempo real.
- Dos juegos de sonidos para los botones: clic real y batería.
- En [español](https://samueleitorme.github.io/buzz-buzzers-test/es/), [inglés](https://samueleitorme.github.io/buzz-buzzers-test/), [francés](https://samueleitorme.github.io/buzz-buzzers-test/fr/), [alemán](https://samueleitorme.github.io/buzz-buzzers-test/de/), [italiano](https://samueleitorme.github.io/buzz-buzzers-test/it/) y [portugués](https://samueleitorme.github.io/buzz-buzzers-test/pt/).
- Volumen, intro y filtro de televisor configurables. Los ajustes se guardan en tu navegador.

Para usarla sin conexión, descarga el repositorio y abre `index.html`. No hay que compilar nada.

Si cambias `index.html` o los textos de `js/i18n.js`, ejecuta `node tools/build-pages.js` para actualizar la página de cada idioma y el sitemap.

## Capturas de pantalla

![Intro animada de Buzz Buzzers Test](./media/Buzz-Intro.jpg)

> Intro.

![Menú principal del probador de mandos Buzz!](./media/Buzz-Menu.jpg)

> Menú principal.

![Prueba de los 20 botones con los mandos Buzz! conectados](./media/Buzz-Connected.jpg)

> Detección exitosa de un mando de Buzz.

![Probador esperando a que se conecte un mando Buzz! por USB](./media/Buzz-Disconnected.jpg)

> Esperando un mando.

## Contribución

Las contribuciones son bienvenidas y pueden realizarse a través de solicitudes pull en este repositorio. Siéntete libre de mejorar la funcionalidad, el diseño o solucionar problemas.

## Notas

Este proyecto es solo una herramienta de diagnóstico y prueba.

## Licencia

Este proyecto está bajo la Licencia [GPLv3](./LICENSE). Incluye [three.js](https://threejs.org/) r128, con licencia [MIT](./js/vendor/three.LICENSE).
