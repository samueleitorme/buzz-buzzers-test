# Buzz Buzzers Test (en)

![Buzz Buzzers](./media/cover-image_en.png)

Buzz Buzzers Test is a simple tool to check the functionality of Buzz controllers using a USB connection. Buzz controllers are trivia and buzzer controllers used in interactive games. This project provides an easy and quick way to verify if the Buzz controllers are properly connected and functioning as expected.

[Léeme en español](README.md)

## Requirements

- Computer with available USB ports.
- Buzz controller .

## How to use

1. Connect the Buzz controllers to a USB port on your computer.

2. Open the [Buzz Buzzers Test](https://samueleitorme.github.io/buzz-buzzers-test/) web page and press the red light to power it on.

3. Go to "Test controllers" and press the buttons. Each button that responds lights up and gets a ✓.

- You can also use the menu with the controller itself: red enters, blue goes up and yellow goes down.
- With no controller at hand, press the buttons on screen or use "Watch demo". The page labels this as "Simulation" and does not count it as a test result.
- If nothing happens when you press a controller button, there may be a connection or configuration issue.

## Features

- Animated intro and menu inspired by year-2000 consoles. The towers in the intro grow with every button you test.
- All four controllers in 3D, reacting in real time.
- Two sound sets for the buttons: real click and drum kit.
- Spanish, English, French, German, Italian and Portuguese.
- Configurable volume, intro and TV filter. Settings are saved in your browser.

To use it offline, download the repository and open `index.html`. There is nothing to build.

## Screenshots

![Intro](./media/Buzz-Intro.jpg)

> Intro.

![Menu](./media/Buzz-Menu.jpg)

> Main menu.

![Controller connected](./media/Buzz-Connected.jpg)

> Successful detection of a Buzz controller.

![Waiting for a controller](./media/Buzz-Disconnected.jpg)

> Waiting for a controller.

## Notes

This project is just a diagnostic tool.

## License

This project is under the [GPLv3](./LICENSE). It includes [three.js](https://threejs.org/) r128, under the [MIT](./js/vendor/three.LICENSE) license.
