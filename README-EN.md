# Buzz Buzzers Test: Buzz! controller tester for PS2 and PS3

![Buzz Buzzers Test, a tester for PS2 and PS3 Buzz! controllers](./media/cover-image_en.png)

**[Test my Buzz! controllers now](https://samueleitorme.github.io/buzz-buzzers-test/)**: free, in the browser, with nothing to install.

Buzz Buzzers Test is a web tool to check whether Buzz! controllers (the buzzers from the Buzz! quiz games for PlayStation 2 and PlayStation 3) work when connected to a computer by USB. It tests all 20 buttons on the four controllers and shows you right away which ones respond.

[Léeme en español](README.md)

## Requirements

- Computer with available USB ports.
- PS2 or PS3 Buzz! controllers.
- A browser that can read controllers, such as Chrome, Edge or Firefox.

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
- In [Spanish](https://samueleitorme.github.io/buzz-buzzers-test/es/), [English](https://samueleitorme.github.io/buzz-buzzers-test/), [French](https://samueleitorme.github.io/buzz-buzzers-test/fr/), [German](https://samueleitorme.github.io/buzz-buzzers-test/de/), [Italian](https://samueleitorme.github.io/buzz-buzzers-test/it/) and [Portuguese](https://samueleitorme.github.io/buzz-buzzers-test/pt/).
- Configurable volume, intro and TV filter. Settings are saved in your browser.

To use it offline, download the repository and open `index.html`. There is nothing to build.

If you change `index.html` or the texts in `js/i18n.js`, run `node tools/build-pages.js` to update each language's page and the sitemap.

## Screenshots

![Animated intro of Buzz Buzzers Test](./media/Buzz-Intro.jpg)

> Intro.

![Main menu of the Buzz! controller tester](./media/Buzz-Menu.jpg)

> Main menu.

![Testing all 20 buttons with the Buzz! controllers connected](./media/Buzz-Connected.jpg)

> Successful detection of a Buzz controller.

![Tester waiting for a Buzz! controller to be connected by USB](./media/Buzz-Disconnected.jpg)

> Waiting for a controller.

## Notes

This project is just a diagnostic tool.

## License

This project is under the [GPLv3](./LICENSE). It includes [three.js](https://threejs.org/) r128, under the [MIT](./js/vendor/three.LICENSE) license.
