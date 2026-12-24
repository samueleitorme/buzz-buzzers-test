/* Sonidos del probador: todo se sintetiza con Web Audio, sin grabaciones.
   settings.vol (0-3) es el volumen y settings.pack el juego de sonidos (0 clic real, 1 batería). */
function createSound(S) {
  let ac, out, wet, bed;
  const VOL = [0, 0.25, 0.55, 1];
  function start() {
    if (ac) {
      ac.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    out = ac.createGain();
    out.gain.value = VOL[S.vol];
    const lim = ac.createDynamicsCompressor();
    out.connect(lim).connect(ac.destination);
    const n = ac.sampleRate * 3.2,
      b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
    }
    wet = ac.createConvolver();
    wet.buffer = b;
    const g = ac.createGain();
    g.gain.value = 0.5;
    wet.connect(g).connect(out);
  }
  function note(f, at = 0, len = 0.4, vol = 0.15, type = "sine", to = f, att = 0.008) {
    if (!ac) return;
    const s = ac.currentTime + at,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, s);
    o.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + att);
    g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    o.connect(g);
    g.connect(out);
    g.connect(wet);
    o.start(s);
    o.stop(s + len + 0.05);
    return g;
  }
  function wind(at, len, vol, a, b) {
    if (!ac) return;
    const s = ac.currentTime + at,
      n = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf;
    n.loop = true;
    f.type = "bandpass";
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(a, s);
    f.frequency.exponentialRampToValueAtTime(b, s + len * 0.75);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + len * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    n.connect(f).connect(g);
    g.connect(out);
    g.connect(wet);
    n.start(s);
    n.stop(s + len + 0.1);
    return g;
  }
  /* soplo de aire que barre de una frecuencia a otra */
  function airy(a, b, len, vol) {
    if (!ac) return;
    const s = ac.currentTime,
      n = ac.createBufferSource(),
      bf = ac.createBuffer(1, Math.ceil(ac.sampleRate * (len + 0.05)), ac.sampleRate),
      d = bf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const f = ac.createBiquadFilter(),
      g = ac.createGain();
    n.buffer = bf;
    f.type = "bandpass";
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(a, s);
    f.frequency.exponentialRampToValueAtTime(b, s + len);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + len * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    n.connect(f).connect(g);
    g.connect(out);
    g.connect(wet);
    n.start(s);
  }
  const glass = (f, at = 0, v = 0.09) => {
    note(f, at, 1.4, v);
    note(f * 2.76, at, 0.6, v * 0.35);
    note(f * 5.4, at, 0.25, v * 0.15);
  };
  /* golpe de ruido filtrado, seco (sin eco) */
  function snap(f, len, vol, at = 0, type = "bandpass", q = 1.2) {
    if (!ac) return;
    const s = ac.currentTime + at,
      n = ac.createBufferSource(),
      b = ac.createBuffer(1, Math.ceil(ac.sampleRate * (len + 0.02)), ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = b;
    const fl = ac.createBiquadFilter(),
      g = ac.createGain();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    g.gain.setValueAtTime(vol, s);
    g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    n.connect(fl).connect(g).connect(out);
    n.start(s);
  }
  /* nota seca, con filtro opcional para suavizar ondas ásperas */
  function dry(f, at, len, vol, type, to = f, cut = 0) {
    if (!ac) return;
    const s = ac.currentTime + at,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, s);
    o.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + 0.004);
    g.gain.setValueAtTime(vol, s + len * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    if (cut) {
      const l = ac.createBiquadFilter();
      l.type = "lowpass";
      l.frequency.value = cut;
      o.connect(l).connect(g);
    } else o.connect(g);
    g.connect(out);
    o.start(s);
    o.stop(s + len + 0.02);
  }
  const PACK = [
    /* Clic real: plástico, muelle y golpe del pulsador; al soltar suena otra vez */
    (b, k) => {
      if (!b) {
        snap(1100, 0.03, 0.6);
        snap(3800, 0.012, 0.3, 0.012);
        dry(165, 0, 0.07, 0.4, "sine", 80);
      } else {
        snap(2500 + b * 150, 0.016, 0.55);
        snap(5200, 0.008, 0.25, 0.007);
        dry(320, 0, 0.025, 0.16, "sine", 190);
      }
    },
    /* Batería: bombo, caja, palmada, charles y timbal */
    (b, k) => {
      if (!b) {
        dry(150 * k, 0, 0.32, 0.7, "sine", 42);
        snap(3000, 0.012, 0.25);
      } else if (b === 1) {
        snap(1900, 0.16, 0.5, 0, "highpass", 0.7);
        dry(210 * k, 0, 0.11, 0.3, "triangle", 150);
      } else if (b === 2)
        [0, 0.012, 0.026].forEach((d, i) => snap(1300 * k, i < 2 ? 0.012 : 0.15, 0.6, d, "bandpass", 1.6));
      else if (b === 3) {
        snap(8000, 0.06, 0.4, 0, "highpass", 0.7);
      } else dry(190 * k, 0, 0.3, 0.5, "sine", 85);
    },
  ];
  const sfx = {
    /* menú: tonos propios, suaves y con mucha sala, al estilo de las consolas del 2000 */
    move: () => {
      note(392, 0, 0.13, 0.13, "sine", 370, 0.004);
      note(1176, 0, 0.05, 0.03, "sine", 1110, 0.003);
      airy(2600, 1800, 0.07, 0.025);
    },
    enter: () => {
      note(110, 0, 0.7, 0.16, "sine", 104, 0.01);
      [330, 494, 740].forEach((f, i) => note(f, i * 0.035, 1.5 - i * 0.2, 0.075, "sine", f * 1.003, 0.02));
      note(1480, 0.09, 0.9, 0.018, "sine", 1484, 0.05);
      airy(700, 4200, 0.55, 0.05);
    },
    back: () => {
      note(98, 0, 0.45, 0.13, "sine", 82, 0.01);
      [494, 330].forEach((f, i) => note(f, i * 0.06, 0.7, 0.07, "sine", f * 0.985, 0.012));
      airy(3200, 500, 0.4, 0.04);
    },
    press: (i) => PACK[S.pack](i % 5, [1, 1.122, 1.26, 1.335][Math.floor(i / 5)]),
    release: (i) => {
      if (S.pack === 0) snap(i % 5 ? 3400 : 1500, 0.018, i % 5 ? 0.16 : 0.22);
    },
    /* final de la prueba: redoble con platillo (Batería) o golpe grave con acorde cálido (Clic real) */
    done: () => {
      if (S.pack === 1) {
        [0, 0.1, 0.2, 0.3].forEach((d, i) => {
          snap(1900, 0.1, 0.3 + i * 0.05, d, "highpass", 0.7);
          dry(210, d, 0.08, 0.2, "triangle", 150);
        });
        [
          [0.4, 250],
          [0.5, 250],
          [0.6, 180],
          [0.7, 125],
        ].forEach(([d, f]) => dry(f, d, 0.2, 0.45, "sine", f * 0.5));
        dry(150, 0.86, 0.4, 0.7, "sine", 42);
        snap(5200, 1.5, 0.32, 0.86, "highpass", 0.5);
        snap(1900, 0.18, 0.4, 0.86, "highpass", 0.7);
      } else {
        dry(120, 0, 0.5, 0.55, "sine", 40);
        snap(1100, 0.03, 0.4);
        [146.8, 220, 293.7, 370].forEach((f, i) =>
          note(f, 0.06 + i * 0.02, 2.2, 0.11, i ? "sine" : "triangle", f * 1.002, 0.09),
        );
        airy(300, 1500, 0.9, 0.05);
      }
    },
  };
  let bootNodes = [];
  function bootSound() {
    if (!ac) return;
    const k = (bootNodes = []);
    k.push(note(38, 0, 1.1, 0.5, "sine", 30));
    k.push(wind(0.2, 7.2, 0.12, 120, 2600));
    [55, 82.4, 110.3, 164.8].forEach((f, i) =>
      k.push(
        note(f, 0.3 + i * 0.35, 8 - i * 0.35, 0.13 - i * 0.02, i > 1 ? "triangle" : "sine", f * 1.004, 3),
      ),
    );
    [1175, 880, 1319, 988, 1760, 1480].forEach((f, i) => {
      k.push(note(f, 1.4 + i * 0.62, 1.8, 0.035));
    });
    [294, 440, 587, 740].forEach((f) => k.push(note(f, 7.1, 3, 0.07, "triangle", f, 0.25)));
    k.push(note(60, 7.2, 1.6, 0.4, "sine", 34));
  }
  const hush = () => {
    if (ac)
      bootNodes.forEach((g) => {
        if (g) {
          g.gain.cancelScheduledValues(0);
          g.gain.setTargetAtTime(0, ac.currentTime, 0.12);
        }
      });
    bootNodes = [];
  };
  function ambience() {
    if (!ac || bed) return;
    bed = ac.createGain();
    bed.gain.value = 0;
    bed.gain.setTargetAtTime(0.05, ac.currentTime, 2.5);
    [73.4, 73.9, 110, 146.5].forEach((f) => {
      const o = ac.createOscillator();
      o.frequency.value = f;
      o.connect(bed);
      o.start();
    });
    bed.connect(out);
    bed.connect(wet);
  }

  const volume = () => {
    if (ac) out.gain.setTargetAtTime(VOL[S.vol], ac.currentTime, 0.03);
  };
  return { start, volume, sfx, bootSound, hush, ambience };
}
