# Buzz Buzzers Test

![Buzz Buzzers](./media/cover-image_es.png)

Buzz Buzzers Test es una herramienta simple para comprobar el funcionamiento de los mandos de Buzz utilizando una conexión USB.
Los mandos de Buzz son controladores de trivia y buzzer utilizados en juegos interactivos.
Este proyecto proporciona una manera fácil y rápida de verificar si los mandos de Buzz están correctamente conectados y funcionando como se espera.

[Readme in English](README-EN.md)

## Requisitos

- Ordenador con puertos USB disponibles.
- Mandos de Buzz.

## Cómo usar

1. Conecta los mandos de Buzz a un puerto USB de tu ordenador.

2. Abre la web [Buzz Buzzers Test](https://samueleitorme.github.io/buzz-buzzers-test/) y pulsa el piloto rojo para encenderla.

3. Entra en «Probar mandos» y presiona los botones. Cada botón que responde se ilumina y queda marcado con un ✓.

- El menú también se maneja con el propio mando: rojo entra, azul sube y amarillo baja.
- Si no tienes un mando a mano, puedes pulsar los botones en pantalla o usar «Ver demo». La web lo indica como «Simulación» y no lo cuenta como diagnóstico.
- Si no se muestra ninguna reacción al pulsar un botón del mando, podría haber un problema de conexión o configuración.

## Características

- Intro animada y menú inspirados en las consolas del año 2000. Las torres de la intro crecen con cada botón que pruebas.
- Los cuatro mandos en 3D, que reaccionan en tiempo real.
- Dos juegos de sonidos para los botones: clic real y batería.
- Español, inglés, francés, alemán, italiano y portugués.
- Volumen, intro y filtro de televisor configurables. Los ajustes se guardan en tu navegador.

Para usarla sin conexión, descarga el repositorio y abre `index.html`. No hay que compilar nada.

## Capturas de pantalla

![Intro](./media/Buzz-Intro.jpg)

> Intro.

![Menú](./media/Buzz-Menu.jpg)

> Menú principal.

![Mando conectado](./media/Buzz-Connected.jpg)

> Detección exitosa de un mando de Buzz.

![Esperando un mando](./media/Buzz-Disconnected.jpg)

> Esperando un mando.

## Contribución

Las contribuciones son bienvenidas y pueden realizarse a través de solicitudes pull en este repositorio. Siéntete libre de mejorar la funcionalidad, el diseño o solucionar problemas.

## Notas

Este proyecto es solo una herramienta de diagnóstico y prueba.

## Licencia

Este proyecto está bajo la Licencia [GPLv3](./LICENSE). Incluye [three.js](https://threejs.org/) r128, con licencia [MIT](./js/vendor/three.LICENSE).
