{
  const T = LANGUAGES,
    { HEX, PADC, V, TAU, mix, ease, rnd, glassMat, blob, boxes, handset } = BuzzModels;
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const CSSC = ["red", "blue", "orange", "green", "yellow"];
  /* Botón físico (0..19) -> posición visual: Buzz, azul, naranja, verde, amarillo */
  const visual = (i) => {
    const p = Math.floor(i / 5),
      o = i % 5;
    return p * 5 + (o ? 5 - o : 0);
  };

  const guess = (navigator.language || "es").slice(0, 2);
  let S = { lang: T[guess] ? guess : "en", vol: 2, pack: 0, intro: true, tv: true, hits: Array(20).fill(0) };
  try {
    const o = JSON.parse(localStorage.getItem("buzz-tester")) || {};
    if (T[o.lang]) S.lang = o.lang;
    if ([0, 1, 2, 3].includes(o.vol)) S.vol = o.vol;
    if ([0, 1].includes(o.pack)) S.pack = o.pack;
    for (const k of ["intro", "tv"]) if (typeof o[k] === "boolean") S[k] = o[k];
    if (Array.isArray(o.hits) && o.hits.length === 20 && o.hits.every(Number.isFinite)) S.hits = o.hits;
  } catch (e) {
    /* sin almacenamiento: valores por defecto */
  }
  /* cada idioma tiene su página (/es/, /fr/…) y manda sobre lo guardado; la raíz detecta el idioma */
  const pageLang = document.documentElement.dataset.page,
    root = new URL(pageLang ? "../" : "./", location.href);
  if (T[pageLang]) S.lang = pageLang;
  const save = () => {
    try {
      localStorage.setItem("buzz-tester", JSON.stringify(S));
    } catch (e) {}
  };
  const t = (k) => T[S.lang][k];

  const sound = createSound(S),
    { sfx, bootSound, hush, ambience } = sound;
  /* si se enciende con el mando, el navegador no deja sonar nada hasta el primer clic o tecla */
  for (const e of ["pointerdown", "keydown"])
    addEventListener(e, () => {
      if (screen !== "power") sound.start();
    });

  /* ---------- Estado de la prueba ---------- */
  let tested = new Set(),
    down = Array(20).fill(false),
    lit = Array(20).fill(0),
    last = -1,
    pad = null,
    lost = false,
    simulated = false,
    demo = 0,
    screen = "power",
    bootAt = null,
    now = 0;
  $("#pads").innerHTML = [0, 1, 2, 3]
    .map(
      (p) =>
        `<p class="pl" id="pl${p}"></p>` +
        [0, 1, 2, 3, 4]
          .map(
            (b) =>
              `<button class="hit${b ? "" : " r"}" style="--c:var(--${CSSC[b]})" data-i="${p * 5 + b}"></button>`,
          )
          .join(""),
    )
    .join("");
  $("#pips").innerHTML = "<i></i>".repeat(20);
  const hits = $$(".hit");
  /* real = viene de un mando; si no, es una simulación en pantalla y nunca se mezcla con el diagnóstico */
  function press(i, on, real = false) {
    if (down[i] === on) return;
    down[i] = on;
    if (!on) {
      sfx.release(i);
      return;
    }
    lit[i] = 1;
    sfx.press(i);
    if (pad && !real) return;
    if (real && simulated) tested.clear();
    simulated = !real;
    last = i;
    if (real) {
      S.hits[i]++;
      save();
    }
    const before = tested.size;
    tested.add(i);
    if (before < 20 && tested.size === 20) {
      stopDemo();
      setTimeout(sfx.done, 350);
    }
    paint();
  }
  const tap = (i) => {
    press(i, true);
    setTimeout(() => press(i, false), 170);
  };
  function stopDemo() {
    clearInterval(demo);
    demo = 0;
  }
  function paint() {
    for (const p of [0, 1, 2, 3]) {
      const n = [0, 1, 2, 3, 4].filter((b) => tested.has(p * 5 + b)).length,
        e = $("#pl" + p);
      e.textContent = t("player") + " " + (p + 1);
      const b = document.createElement("b");
      b.textContent = n + " / 5";
      e.append(b);
      e.classList.toggle("ok", n === 5);
    }
    hits.forEach((h, i) => {
      h.textContent = t("c")[i % 5];
      h.setAttribute(
        "aria-label",
        `${t("player")} ${Math.floor(i / 5) + 1}, ${t("c")[i % 5]}${tested.has(i) ? ", " + (simulated ? t("sim") : t("ok")) : ""}`,
      );
      h.classList.toggle("done", tested.has(i));
    });
    [...$("#pips").children].forEach(
      (e, i) => (e.style.background = tested.has(i) ? `var(--${CSSC[i % 5]})` : ""),
    );
    $("#last").textContent =
      tested.size === 20
        ? t(simulated ? "simdone" : "done")
        : last < 0
          ? t("start")
          : `${simulated ? t("sim") + " · " : ""}${t("player")} ${Math.floor(last / 5) + 1} · ${t("c")[last % 5]}${simulated ? "" : ": " + t("ok")} (${tested.size}/20)`;
    $("#demo").hidden = !!pad;
    $("#stat").textContent = !navigator.getGamepads ? t("old") : pad ? t("conn") : t(lost ? "lost" : "wait");
  }
  function words() {
    document.documentElement.lang = S.lang;
    document.title = t("title");
    $$("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
    const val = {
      lang: T[S.lang].name,
      vol: t("vols")[S.vol],
      pack: t("packs")[S.pack],
      intro: t(S.intro ? "yes" : "no"),
      tv: t(S.tv ? "yes" : "no"),
    };
    $$("[data-set]").forEach((e) => {
      const b = document.createElement("b");
      b.textContent = val[e.dataset.set];
      e.textContent = t(e.dataset.set);
      e.append(b);
    });
    $("#pack").textContent = "♪ " + t("packs")[S.pack] + " ▸";
    $("#pack").setAttribute("aria-label", t("pack") + ": " + t("packs")[S.pack]);
    $("#tv").hidden = !S.tv;
    paint();
  }

  /* ---------- Pantallas ---------- */
  function show(id) {
    screen = id;
    $$(".screen").forEach((s) => (s.hidden = s.id !== id));
    $("#stage").classList.toggle("boot", id === "boot" || id === "power");
    if (id === "menu" || id === "config")
      select($$(`#${id} nav button,#${id} .rows button`)[id === "menu" ? lastMenu : 0]);
    else if (id === "test") $("#test .back").focus({ preventScroll: true });
    else if (id === "info") $("#info .back").focus({ preventScroll: true });
    if (id !== "test") stopDemo();
    layout();
  }
  let lastMenu = 0;
  function go(id, dark = true) {
    const v = $("#veil");
    v.className = (dark ? "dark " : "") + "on";
    setTimeout(
      () => {
        show(id);
        v.classList.remove("on");
      },
      dark ? 170 : 200,
    );
  }
  function select(b) {
    if (!b) return;
    b.parentNode.querySelectorAll(".sel").forEach((e) => e.classList.remove("sel"));
    b.classList.add("sel");
    b.focus({ preventScroll: true });
    if (screen === "menu") lastMenu = [...b.parentNode.children].indexOf(b);
  }
  function change(k, d) {
    if (k === "lang") {
      const l = Object.keys(T);
      S.lang = l[(l.indexOf(S.lang) + d + l.length) % l.length];
      if (location.protocol.startsWith("http"))
        history.replaceState(null, "", new URL(S.lang === "en" ? "./" : S.lang + "/", root));
    } else if (k === "vol") {
      S.vol = (S.vol + d + 4) % 4;
      sound.volume();
    } else if (k === "pack") {
      S.pack = (S.pack + d + 2) % 2;
      save();
      words();
      taste();
      return;
    } else S[k] = !S[k];
    save();
    words();
    sfx.move();
  }
  /* muestra del juego de sonidos elegido: pulsador y cuatro colores */
  let tasting = [];
  function taste() {
    tasting.forEach(clearTimeout);
    tasting = [0, 1, 2, 3, 4].map((i) =>
      setTimeout(
        () => {
          sfx.press(i);
          setTimeout(() => sfx.release(i), 90);
        },
        i ? 420 + i * 170 : 0,
      ),
    );
  }
  $("#pack").onclick = () => change("pack", 1);
  function boot() {
    show("boot");
    bootAt = now;
    $("#logo").style.opacity = $("#by").style.opacity = 0;
    grow();
    bootSound();
  }
  function endBoot() {
    if (bootAt === null) return;
    bootAt = null;
    hush();
    go("menu", false);
    ambience();
  }
  $("#on").onclick = () => {
    if (screen !== "power" || $("#on").classList.contains("go")) return;
    sound.start();
    $("#on").classList.add("go");
    setTimeout(() => {
      if (S.intro && !calm.matches && gl) boot();
      else {
        go("menu", false);
        sfx.enter();
        ambience();
      }
    }, 420);
  };
  $("#boot").onclick = endBoot;
  $$("[data-go]").forEach(
    (b) =>
      (b.onclick = () => {
        b.dataset.go === "menu" ? sfx.back() : sfx.enter();
        go(b.dataset.go);
      }),
  );
  $$("[data-set]").forEach((b) => (b.onclick = () => change(b.dataset.set, 1)));
  $$("#menu nav button,.rows button").forEach((b) => {
    b.onmousemove = (e) => {
      if ((e.movementX || e.movementY) && !b.classList.contains("sel")) {
        select(b);
        sfx.move();
      }
    };
    b.onfocus = () => {
      if (!b.classList.contains("sel")) select(b);
    };
  });
  $("#replay").onclick = () => {
    if (!gl) return;
    $("#veil").className = "dark on";
    setTimeout(() => {
      boot();
      $("#veil").classList.remove("on");
    }, 200);
  };
  $("#reset").onclick = () => {
    stopDemo();
    tested.clear();
    last = -1;
    simulated = false;
    sfx.back();
    paint();
  };
  $("#demo").onclick = () => {
    if (demo) {
      stopDemo();
      return;
    }
    if (tested.size === 20) {
      tested.clear();
      last = -1;
      paint();
    }
    const step = () => {
      const i = [...Array(20).keys()].find((i) => !tested.has(i));
      if (i === undefined) stopDemo();
      else tap(i);
    };
    demo = setInterval(step, 300);
    step();
  };
  hits.forEach((h, i) => {
    h.onpointerdown = (e) => {
      if (e.button) return;
      stopDemo();
      press(i, true);
    };
    for (const k of ["onpointerup", "onpointerleave", "onpointercancel"]) h[k] = () => press(i, false);
    h.onclick = (e) => {
      if (e.detail === 0) {
        stopDemo();
        tap(i);
      }
    };
  });
  /* Flechas: salta al control más cercano en esa dirección */
  function move(dx, dy) {
    const a = document.activeElement,
      all = $$("#" + screen + " button");
    if (!all.length) return;
    if (!all.includes(a)) {
      all[0].focus();
      return;
    }
    if (dx && a.dataset.set) {
      change(a.dataset.set, dx);
      return;
    }
    const r = a.getBoundingClientRect(),
      x = r.x + r.width / 2,
      y = r.y + r.height / 2;
    let best,
      bs = 1e9;
    for (const b of all) {
      if (b === a) continue;
      const q = b.getBoundingClientRect(),
        ux = q.x + q.width / 2 - x,
        uy = q.y + q.height / 2 - y,
        f = ux * dx + uy * dy,
        s = Math.abs(ux * dy) + Math.abs(uy * dx);
      if (f > 6 && f + s * 2.2 < bs) {
        bs = f + s * 2.2;
        best = b;
      }
    }
    if (best) {
      best.focus({ preventScroll: true });
      sfx.move();
    }
  }
  addEventListener("keydown", (e) => {
    hideCur();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (screen === "boot") {
      if (e.key !== "Tab") {
        e.preventDefault();
        endBoot();
      }
      return;
    }
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d) {
      e.preventDefault();
      move(...d);
    } else if ((e.key === "Escape" || e.key === "Backspace") && ["test", "config", "info"].includes(screen)) {
      e.preventDefault();
      sfx.back();
      go("menu");
    }
  });

  /* ---------- Cursor: una bolita de luz con estela (solo con ratón) ---------- */
  const cur = $("#cur"),
    cx = cur.getContext("2d"),
    balls = {};
  let mouse = null,
    head = null,
    path = [],
    hue = "#1f86ff",
    old = hue,
    blend = 1,
    beat = 0,
    held = false;
  function ball(c) {
    if (balls[c]) return balls[c];
    const b = document.createElement("canvas");
    b.width = b.height = 96;
    const x = b.getContext("2d"),
      g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, c);
    g.addColorStop(0.22, c + "99");
    g.addColorStop(0.5, c + "2e");
    g.addColorStop(1, c + "00");
    x.fillStyle = g;
    x.fillRect(0, 0, 96, 96);
    return (balls[c] = b);
  }
  function hideCur() {
    mouse = head = null;
    path = [];
    document.documentElement.classList.remove("orbcur");
    cx.clearRect(0, 0, cur.width, cur.height);
  }
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") {
        if (mouse) hideCur();
        return;
      }
      document.documentElement.classList.add("orbcur");
      mouse = [e.clientX, e.clientY];
      const el = e.target.closest?.("button,a"),
        i = el?.dataset.i,
        tint = i !== undefined ? "#" + HEX[i % 5].toString(16).padStart(6, "0") : el ? "#59d8ff" : "#1f86ff";
      if (tint !== hue) {
        old = hue;
        hue = tint;
        blend = 0;
      }
    },
    { passive: true },
  );
  addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") {
      held = true;
      beat = 1;
    }
  });
  addEventListener("pointerup", () => (held = false));
  document.documentElement.addEventListener("pointerleave", hideCur);
  addEventListener("blur", hideCur);
  function drawCur(dt) {
    if (!mouse) return;
    const d = Math.min(devicePixelRatio || 1, 2),
      w = Math.round(innerWidth * d),
      h = Math.round(innerHeight * d);
    if (cur.width !== w || cur.height !== h) {
      cur.width = w;
      cur.height = h;
    }
    const now = performance.now(),
      LIFE = 360;
    blend = Math.min(1, blend + dt * 7);
    if (!held) beat *= Math.exp(-dt * 9);
    /* la bolita persigue al ratón con un retardo mínimo, que absorbe los tirones */
    if (!head || calm.matches) head = [...mouse];
    else {
      const k = 1 - Math.exp(-dt * 42);
      head = [mix(head[0], mouse[0], k), mix(head[1], mouse[1], k)];
    }
    path = path.filter((p) => now - p[2] < LIFE + 60);
    const z = path[path.length - 1];
    if (!z || Math.hypot(head[0] - z[0], head[1] - z[1]) > 0.4) path.push([...head, now]);
    cx.setTransform(d, 0, 0, d, 0, 0);
    cx.clearRect(0, 0, innerWidth, innerHeight);
    cx.globalCompositeOperation = "lighter";
    const dot = (x, y, r, a) => {
      if (blend < 1) {
        cx.globalAlpha = a * (1 - blend);
        cx.drawImage(ball(old), x - r, y - r, r * 2, r * 2);
      }
      cx.globalAlpha = a * blend;
      cx.drawImage(ball(hue), x - r, y - r, r * 2, r * 2);
    };
    /* estela: curva suave con sellos a la misma distancia entre sí, para que la luz no se acumule */
    if (!calm.matches) {
      const GAP = 1.5;
      let carry = 0;
      for (let i = path.length - 1; i > 0; i--) {
        const p1 = path[i],
          p2 = path[i - 1],
          p0 = path[i + 1] || p1,
          p3 = path[i - 2] || p2,
          len = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
        const cr = (n, k) =>
          0.5 *
          (2 * p1[n] +
            (p2[n] - p0[n]) * k +
            (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * k * k +
            (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * k * k * k);
        let at = GAP - carry;
        for (; at <= len; at += GAP) {
          const k = at / len,
            f = 1 - (now - mix(p1[2], p2[2], k)) / LIFE;
          if (f > 0) dot(cr(0, k), cr(1, k), 3 + 9 * f, f * f * 0.2);
        }
        carry = len - (at - GAP);
      }
    }
    const [x, y] = head,
      R = 24 + (calm.matches ? 0 : 1.5 * Math.sin(now / 260)) + beat * 14;
    dot(x, y, R, 1);
    dot(x, y, R * 0.6, 0.8);
    /* núcleo blanco: marca el punto exacto del clic */
    cx.globalCompositeOperation = "source-over";
    cx.globalAlpha = 1;
    cx.fillStyle = "#fff";
    cx.shadowColor = hue;
    cx.shadowBlur = 8;
    cx.beginPath();
    cx.arc(x, y, 4.5 + beat * 1.5, 0, TAU);
    cx.fill();
    cx.shadowBlur = 0;
  }

  /* ---------- Mando real ---------- */
  let was = [];
  function findPad() {
    let all = [];
    try {
      all = [...navigator.getGamepads()].filter(Boolean);
    } catch (e) {
      /* navegador sin acceso a mandos */
    }
    return all.find((g) => /buzz/i.test(g.id)) || all.find((g) => g.buttons.length >= 20) || all[0] || null;
  }
  function poll() {
    const g = findPad();
    if (!!g !== !!pad) {
      pad = g;
      lost = !g;
      was = [];
      stopDemo();
      if (!g) for (let i = 0; i < 20; i++) press(i, false, true);
      if (g && simulated) {
        tested.clear();
        last = -1;
        simulated = false;
      }
      paint();
      layout();
    }
    if (!g) return;
    g.buttons.slice(0, 20).forEach((b, i) => {
      const on = b.pressed || b.value > 0.5,
        v = visual(i),
        changed = on !== !!was[i];
      was[i] = on;
      if (!changed) return;
      if (screen === "test") {
        press(v, on, true);
        return;
      }
      if (!on) return;
      /* fuera de la prueba el mando maneja el menú: rojo entra, azul sube, amarillo baja */
      if (screen === "boot") endBoot();
      else if (v % 5 === 0) document.activeElement.click();
      else if (v % 5 === 1) move(0, -1);
      else if (v % 5 === 4) move(0, 1);
      else if (screen === "config") move(v % 5 === 2 ? -1 : 1, 0);
    });
  }

  /* ---------- Escena 3D ---------- */
  let gl = null,
    cam,
    scene,
    city,
    ring,
    pads,
    trail,
    smoke,
    sky,
    night = null,
    rodTint,
    towerMat,
    rodMat,
    cityMesh,
    models = [];
  const N = 17,
    G = 2.15,
    cells = [];
  function grow() {
    /* las 20 torres centrales crecen con el uso */
    if (!cityMesh) return;
    const m = new THREE.Matrix4();
    cells.forEach((c, i) => {
      const h = c.b < 0 ? c.h : 2.2 + Math.min(3.6, Math.log2(1 + S.hits[c.b]) * 1.1);
      c.top = h;
      m.makeScale(c.w, h, c.w);
      m.setPosition(c.x, h / 2, c.z);
      cityMesh.setMatrixAt(i, m);
    });
    cityMesh.instanceMatrix.needsUpdate = true;
  }
  function init() {
    if (!window.THREE) return;
    try {
      gl = new THREE.WebGLRenderer({ antialias: true });
    } catch (e) {
      gl = null;
      return;
    }
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    $("#stage").append(gl.domElement);
    scene = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(35, 1, 0.1, 120);
    {
      /* fondo dentro del lienzo, para que las luces sumen bien sobre él */
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 288;
      const x = c.getContext("2d"),
        g = x.createRadialGradient(300, 120, 0, 300, 120, 330);
      g.addColorStop(0, "#24408c");
      g.addColorStop(0.4, "#10205a");
      g.addColorStop(0.75, "#050b26");
      g.addColorStop(1, "#01030a");
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 288);
      sky = new THREE.CanvasTexture(c);
    }
    /* ciudad */
    city = new THREE.Group();
    towerMat = glassMat(true);
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const a = i - 6,
          b = j - 6,
          c = a >= 0 && a < 4 && b >= 0 && b < 5 ? a * 5 + b : -1;
        cells.push({
          x: (i - 7.5) * G,
          z: (j - 8) * G,
          w: c < 0 ? 1 + rnd() * 0.75 : 1.55,
          h: 0.3 + Math.pow(rnd(), 2.4) * 3,
          b: c,
        });
      }
    cells.push({ x: 0, z: 0, w: 240, h: 0.02, b: -1 });
    cityMesh = boxes(cells.length, towerMat);
    city.add(cityMesh);
    grow();
    scene.add(city);
    /* anillo de 20 cristales */
    ring = new THREE.Group();
    rodMat = glassMat(false);
    const rods = boxes(20, rodMat);
    rodTint = rods.geometry.attributes.tint;
    const o = new THREE.Object3D();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      o.position.set(Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9);
      o.rotation.set(0, -a, 0);
      o.scale.set(0.42, 2.7, 0.42);
      o.updateMatrix();
      rods.setMatrixAt(i, o.matrix);
    }
    ring.add(rods);
    scene.add(ring);
    /* luces con estela */
    const K = 44,
      tg = new THREE.BufferGeometry(),
      tc = new Float32Array(5 * K * 3),
      ts = new Float32Array(5 * K);
    for (let i = 0; i < 5; i++)
      for (let k = 0; k < K; k++) {
        const c = new THREE.Color(HEX[i]),
          f = Math.pow(1 - k / K, 1.8);
        if (!k) c.lerp(new THREE.Color(1, 1, 1), 0.7);
        tc.set([c.r * f, c.g * f, c.b * f], (i * K + k) * 3);
        ts[i * K + k] = k ? 0.55 * f + 0.08 : 1.15;
      }
    tg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(5 * K * 3), 3));
    tg.setAttribute("col", new THREE.BufferAttribute(tc, 3));
    tg.setAttribute("sz", new THREE.BufferAttribute(ts, 1));
    trail = new THREE.Points(
      tg,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { fade: { value: 1 }, px: { value: 800 }, m: { value: blob() } },
        vertexShader: `attribute vec3 col;attribute float sz;varying vec3 c;uniform float px;void main(){c=col;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=sz*px/-v.z;}`,
        fragmentShader: `uniform sampler2D m;uniform float fade;varying vec3 c;void main(){gl_FragColor=vec4(c*texture2D(m,gl_PointCoord).a*fade,1.);}`,
      }),
    );
    trail.frustumCulled = false;
    trail.K = K;
    scene.add(trail);
    /* niebla */
    smoke = new THREE.Group();
    const tex = blob();
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: [0x2c55c8, 0x3a78d8, 0x4a3fb0][i % 3],
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      s.scale.setScalar(8 + rnd() * 8);
      s.userData = { x: (rnd() - 0.5) * 18, y: (rnd() - 0.5) * 9, a: rnd() * TAU };
      smoke.add(s);
    }
    scene.add(smoke);
    /* mandos */
    pads = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const h = handset();
      models.push(h);
      pads.add(h.g);
    }
    scene.add(pads);
    scene.add(new THREE.AmbientLight(0x8c98c4, 0.62));
    const k = new THREE.DirectionalLight(0xffffff, 0.72);
    k.position.set(-4, 6, 9);
    scene.add(k);
    const r = new THREE.DirectionalLight(0x3f8cff, 1.1);
    r.position.set(6, 3, -5);
    scene.add(r);
  }
  let two = false,
    W = 1,
    H = 1;
  function layout() {
    W = innerWidth;
    H = innerHeight;
    if (!gl) return;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, screen === "boot" && W < 700 ? 1 : 1.5));
    gl.setSize(W, H, false);
    cam.aspect = W / H;
    cam.clearViewOffset();
    trail.material.uniforms.px.value = H * gl.getPixelRatio() * 1.1;
    two = W / H < 0.95;
    cam.fov = screen === "test" ? 26 : screen === "boot" ? 48 : 35;
    if (screen === "test") {
      const top = ($("#stat").getBoundingClientRect().bottom || 110) + 10,
        bot = H - ($("#foot").getBoundingClientRect().top || H - 100) + 24,
        free = Math.max(140, H - top - bot);
      const wH = two ? 13.2 : 6.4,
        wW = two ? 6.6 : 13.2,
        vis = Math.max((wH * H) / free, (wW / (W * 0.92)) * H);
      pads.userData.d = vis / 2 / Math.tan((13 * Math.PI) / 180);
      cam.setViewOffset(W, H, 0, -(top - bot) / 2, W, H);
    }
    cam.updateProjectionMatrix();
  }
  /* altura de seguridad: por encima de cualquier torre cercana, con transición suave */
  function roof(x, z) {
    const ci = Math.round(x / G + 7.5),
      cj = Math.round(z / G + 8);
    let a = 0;
    for (let i = ci - 3; i <= ci + 3; i++)
      for (let j = cj - 3; j <= cj + 3; j++) {
        if (i < 0 || j < 0 || i >= N || j >= N) continue;
        const t = cells[i * N + j],
          d = Math.hypot(t.x - x, t.z - z),
          k = t.top * (1 - ease((d - 1.9) / 3.6));
        a += k ** 6;
      }
    return a ** (1 / 6);
  }
  function orb(i, q, mode, c) {
    if (mode === "boot") {
      const x = mix(10 * Math.sin(q * 0.62 + i * 1.9), 0, c),
        z = mix(9.5 * Math.cos(q * 0.5 + i * 2.4), 0, c);
      return V(x, roof(x, z) + 0.95 + 0.5 * (1 + Math.sin(q * 1.1 + i * 2.1)) * (1 - c) + c * 0.9, z);
    }
    const a = q * 0.3 + (i * TAU) / 5,
      r = 2.9 + 0.8 * Math.cos(a * 10);
    return V(Math.cos(a) * r, 1.1 * Math.sin(q * 0.75 + i * 1.7), Math.sin(a) * r).applyMatrix4(
      ring.matrixWorld,
    );
  }
  const P = typeof THREE === "undefined" ? null : V(0, 0, 0);
  function place(el, x, y, w, h) {
    el.style.transform = `translate(${x - (w || 0) / 2}px,${y - (h || 0) / 2}px)${w ? "" : " translateX(-50%)"}`;
    if (w) {
      el.style.width = w + "px";
      el.style.height = h + "px";
    }
  }
  function draw(sec, dt) {
    now = sec;
    drawCur(dt);
    poll();
    if (!gl || screen === "power") return;
    const q = calm.matches ? 3 : sec,
      isB = screen === "boot",
      isT = screen === "test";
    city.visible = isB;
    ring.visible = !isB && !isT;
    trail.visible = !isT;
    pads.visible = isT;
    smoke.visible = !isB;
    let conv = 0;
    scene.background = isB ? (night = night || new THREE.Color(0x01040f)) : sky;
    if (isB) {
      const s = Math.max(0, sec - (bootAt ?? sec - 9)),
        k = ease(s / 8);
      conv = ease((s - 6) / 1.7);
      const a = 0.5 + s * 0.13,
        r = mix(7, 17, k),
        y = mix(26, 10.5, k);
      cam.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      cam.lookAt(0, mix(0, 3.2, k), 0);
      towerMat.uniforms.fade.value = ease(s / 1.6);
      trail.material.uniforms.fade.value = 1;
      towerMat.uniforms.T.value = s + 20;
      towerMat.uniforms.gain.value = 2.6 + conv * 5;
      $("#logo").style.opacity = ease((s - 3) / 1.6);
      $("#by").style.opacity = ease((s - 4.3) / 1.3);
      $("#logo").style.transform = `scale(${mix(0.94, 1.04, s / 8.4)})`;
      if (s > 8.2) endBoot();
    } else {
      cam.position.set(0, 0, isT ? pads.userData.d : 12.5);
      cam.lookAt(0, 0, 0);
      smoke.children.forEach((s) => {
        const u = s.userData;
        s.position.set(u.x + Math.sin(q * 0.11 + u.a) * 3, u.y + Math.cos(q * 0.09 + u.a) * 1.6, -8);
      });
      const nar = W / H < 1;
      ring.position.set(nar ? 0 : Math.min(2.7, cam.aspect * 1.5), nar ? 1.55 : 0, 0);
      ring.scale.setScalar(nar ? Math.min(0.78, (W / H) * 1.02) : 1);
      ring.rotation.set(0.42, q * 0.12, 0.14);
      ring.updateMatrixWorld();
      const dim = screen === "menu" ? (nar ? 0.5 : 0.85) : nar ? 0.14 : 0.45;
      rodMat.uniforms.fade.value = dim;
      trail.material.uniforms.fade.value = dim;
      rodMat.uniforms.gain.value = nar ? 0.55 : 0.9;
      const c = new THREE.Color();
      for (let i = 0; i < 20; i++) {
        c.set(tested.has(i) ? HEX[i % 5] : 0);
        rodTint.setXYZ(i, c.r, c.g, c.b);
      }
      rodTint.needsUpdate = true;
    }
    if (!isT) {
      const p = trail.geometry.attributes.position,
        K = trail.K;
      for (let i = 0; i < 5; i++)
        for (let k = 0; k < K; k++) {
          const v = orb(i, q - k * 0.028, isB ? "boot" : "ring", conv);
          p.setXYZ(i * K + k, v.x, v.y, v.z);
          if (!k) (isB ? towerMat : rodMat).uniforms.L.value[i].copy(v);
        }
      p.needsUpdate = true;
    } else {
      models.forEach((m, p) => {
        const col = two ? (p % 2) - 0.5 : p - 1.5,
          row = two ? 0.5 - Math.floor(p / 2) : 0;
        m.kick *= Math.exp(-dt * 6);
        m.cord.visible = !two;
        m.g.position.set(
          col * (two ? 3.2 : 3.25),
          row * 6.7 + 0.35 + (calm.matches ? 0 : 0.07 * Math.sin(q * 1.3 + p)),
          0,
        );
        m.g.rotation.set(0.3 - m.kick * 0.1, calm.matches ? -0.4 : 0.62 * Math.sin(q * 0.6 + p * 0.5), 0);
        m.g.updateMatrixWorld();
        m.btn.forEach((b, j) => {
          const i = p * 5 + j;
          if (down[i]) {
            lit[i] = 1;
            m.kick = 1;
          } else lit[i] *= Math.exp(-dt * 5);
          b.position.z = m.z[j] - (down[i] ? (j ? 0.055 : 0.07) : 0);
          b.material.emissive
            .setHex(j ? PADC[j] : 0xff7a2a)
            .multiplyScalar(j ? lit[i] * 0.5 + (tested.has(i) ? 0.14 : 0) : lit[i] * 1.1);
          if (!j) m.glow.material.opacity = lit[i] * 0.6;
          b.material.color.setHex(PADC[j]).multiplyScalar(tested.has(i) || down[i] ? 1 : 0.85);
          b.getWorldPosition(P).project(cam);
          const u = H / (2 * Math.tan((13 * Math.PI) / 180) * pads.userData.d);
          place(hits[i], ((P.x + 1) * W) / 2, ((1 - P.y) * H) / 2, (j ? 1.3 : 1.7) * u, (j ? 0.55 : 1.5) * u);
        });
        P.set(m.g.position.x, m.g.position.y - 2.85, 0).project(cam);
        place($("#pl" + p), ((P.x + 1) * W) / 2, ((1 - P.y) * H) / 2);
      });
    }
    gl.render(scene, cam);
  }
  init();
  if (!gl) document.body.classList.add("no3d");
  words();
  layout();
  addEventListener("resize", layout);
  $("#on").focus({ preventScroll: true });
  let prev = 0;
  const loop = (ms) => {
    requestAnimationFrame(loop);
    const s = ms / 1000;
    draw(s, Math.min(0.1, s - prev));
    prev = s;
  };
  requestAnimationFrame(loop);
}
