const buttonLayout = [
  { label: "Buzz", color: "red", offset: 0 },
  { label: "Amarillo", color: "yellow", offset: 1 },
  { label: "Verde", color: "green", offset: 2 },
  { label: "Naranja", color: "orange", offset: 3 },
  { label: "Azul", color: "blue", offset: 4 },
];

const state = { gamepadIndex: null, tested: new Set(), lastPressed: new Set() };
const controllers = document.getElementById("buzz-controllers");
const status = document.getElementById("connection-status");
const statusTitle = document.getElementById("status-title");
const statusMessage = document.getElementById("status-message");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");
const progressTrack = document.querySelector(".progress-track");
const summary = document.getElementById("test-summary");

function renderControllers() {
  controllers.innerHTML = Array.from({ length: 4 }, (_, player) => {
    const controls = buttonLayout.map(({ label, color, offset }) => {
      const index = player * 5 + offset;
      const buzzClass = color === "red" ? "control-buzz" : "";
      return `<div class="control ${buzzClass} ${color}-buzz" id="controller-b${index}" role="img" aria-label="Jugador ${player + 1}, botón ${label}: sin probar">${label}</div>`;
    }).join("");
    return `<article class="controller" id="player-${player + 1}">
      <header class="controller-header"><h3 class="controller-title">Jugador ${player + 1}</h3><span class="controller-count" id="player-count-${player + 1}">0 / 5</span></header>
      <div class="controller-layout">${controls}</div>
    </article>`;
  }).join("");
}

function setConnection(kind, title, message) {
  status.className = `connection-status ${kind}`;
  statusTitle.textContent = title;
  statusMessage.textContent = message;
}

function findAvailableGamepad() {
  return [...navigator.getGamepads()].find(Boolean) || null;
}

function updateProgress() {
  const count = state.tested.size;
  progressText.textContent = `${count} / 20`;
  progressBar.style.width = `${count * 5}%`;
  progressTrack.setAttribute("aria-valuenow", String(count));
  summary.textContent = count === 20 ? "¡Diagnóstico terminado! Todos los botones han respondido." : `Pulsa los 20 botones para completar el diagnóstico.`;
  for (let player = 0; player < 4; player++) {
    const playerButtons = buttonLayout.map(({ offset }) => player * 5 + offset);
    const testedCount = playerButtons.filter(index => state.tested.has(index)).length;
    document.getElementById(`player-count-${player + 1}`).textContent = `${testedCount} / 5`;
    document.getElementById(`player-${player + 1}`).classList.toggle("complete", testedCount === 5);
  }
}

function updateButton(index, pressed) {
  const element = document.getElementById(`controller-b${index}`);
  if (!element) return;
  element.classList.toggle("is-pressed", pressed);
  if (pressed) state.tested.add(index);
  element.classList.toggle("is-tested", state.tested.has(index));
  const player = Math.floor(index / 5) + 1;
  const button = buttonLayout.find(({ offset }) => offset === index % 5);
  const statusText = pressed ? "pulsado" : state.tested.has(index) ? "comprobado" : "sin probar";
  element.setAttribute("aria-label", `Jugador ${player}, botón ${button.label}: ${statusText}`);
}

function handleButtons(buttons) {
  const pressedNow = new Set();
  buttons.slice(0, 20).forEach((button, index) => {
    const pressed = button.pressed || button.value > 0.5;
    if (pressed) pressedNow.add(index);
    updateButton(index, pressed);
  });
  state.lastPressed = pressedNow;
  updateProgress();
}

window.addEventListener("gamepadconnected", ({ gamepad }) => {
  state.gamepadIndex = gamepad.index;
  setConnection("is-connected", "Mando conectado", `${gamepad.id || "Controlador Buzz"} · ${Math.min(gamepad.buttons.length, 20)} botones detectados`);
});

window.addEventListener("gamepaddisconnected", ({ gamepad }) => {
  if (state.gamepadIndex === gamepad.index) {
    state.gamepadIndex = null;
    setConnection("is-error", "Mando desconectado", "Vuelve a conectar el adaptador o pulsa un botón para detectarlo.");
  }
});

document.getElementById("reset-test").addEventListener("click", () => {
  state.tested.clear();
  state.lastPressed.clear();
  document.querySelectorAll(".control").forEach(control => control.classList.remove("is-tested", "is-pressed"));
  updateProgress();
});

function gameLoop() {
  const gamepad = state.gamepadIndex === null ? findAvailableGamepad() : navigator.getGamepads()[state.gamepadIndex];
  if (gamepad) {
    if (state.gamepadIndex === null) {
      state.gamepadIndex = gamepad.index;
      setConnection("is-connected", "Mando conectado", `${gamepad.id || "Controlador Buzz"} · ${Math.min(gamepad.buttons.length, 20)} botones detectados`);
    }
    handleButtons(gamepad.buttons);
  }
  requestAnimationFrame(gameLoop);
}

renderControllers();
updateProgress();
if (!navigator.getGamepads) setConnection("is-error", "Navegador no compatible", "Prueba con una versión reciente de Chrome, Edge o Firefox.");
gameLoop();
