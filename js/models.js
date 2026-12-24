/* Colores, utilidades y modelos 3D: niebla, cajas de cristal y mandos Buzz!. */
const BuzzModels = (() => {
  const HEX = [0xff2a20, 0x1f86ff, 0xff7d14, 0x1fc468, 0xffcf1f],
    PADC = [0xf0231c, 0x1c9be0, 0xff8420, 0x22a850, 0xf2e01e];
  let halo = null;
  const V = (x, y, z) => new THREE.Vector3(x, y, z),
    TAU = Math.PI * 2,
    mix = (a, b, k) => a + (b - a) * k,
    ease = (k) => {
      k = Math.min(1, Math.max(0, k));
      return k * k * (3 - 2 * k);
    };
  const rnd = (
    (s) => () =>
      (s = (s * 16807) % 2147483647) / 2147483647
  )(4242);
  const glassMat = (solid) =>
    new THREE.ShaderMaterial({
      transparent: !solid,
      depthWrite: solid,
      side: solid ? THREE.FrontSide : THREE.DoubleSide,
      blending: solid ? THREE.NoBlending : THREE.AdditiveBlending,
      uniforms: {
        fogMap: { value: cloud() },
        T: { value: 0 },
        L: { value: [0, 1, 2, 3, 4].map(() => V(0, 0, 0)) },
        C: { value: HEX.map((h) => new THREE.Color(h)) },
        fade: { value: 1 },
        haze: { value: solid ? 0.026 : 0 },
        gain: { value: 1 },
      },
      vertexShader: `attribute vec3 tint;varying vec3 w,n,p,s,k;void main(){mat4 m=modelMatrix*instanceMatrix;w=(m*vec4(position,1.)).xyz;n=normalize(mat3(m)*normal);p=position;s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));k=tint;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform vec3 L[5],C[5];uniform float fade,haze,gain,T;uniform sampler2D fogMap;varying vec3 w,n,p,s,k;
  ${
    solid
      ? `float mist(vec3 q){vec2 u=q.xz*.021+vec2(T*.0065,T*.004)+q.y*.012;float a=texture2D(fogMap,u).r,b=texture2D(fogMap,q.zx*.06-vec2(T*.011,-T*.007)).r;
    return smoothstep(.42,.68,a*.66+b*.36)*exp(-max(q.y-1.2,0.)*.36);}`
      : ""
  }
  void main(){vec3 q=(.5-abs(p))*s;float mn=min(q.x,min(q.y,q.z)),mx=max(q.x,max(q.y,q.z)),e=q.x+q.y+q.z-mn-mx;
  float edge=exp(-e*22.)*.55+exp(-e*5.)*.16,up=max(n.y,0.),side=.35+.3*abs(n.x);
  vec3 c=mix(vec3(.02,.05,.17),vec3(.12,.27,.68),up*.65+side*.35)*(.35+.65*smoothstep(-1.,5.,w.y));
  if(s.x>50.){c*=.12;edge=0.;}c+=vec3(.32,.58,1.)*edge*(.35+.5*up);c+=k*(.32+edge*1.6);
  for(int i=0;i<5;i++){vec3 d=L[i]-w;float r=dot(d,d);float a=.35+.65*max(dot(n,normalize(d)),0.);c+=C[i]*a*gain/(1.+r*1.1);}
  float f=exp(-pow(length(w-cameraPosition)*haze,2.)*2.2);${solid ? "c=mix(vec3(.004,.016,.06),c,f);" : ""}
  ${
    solid
      ? `vec3 ro=cameraPosition,rd=w-ro;float TOP=6.5,t0=clamp((TOP-ro.y)/min(rd.y,-.001),0.,1.),len=length(rd)*(1.-t0),st=min(len,30.)/9.;
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5),tr=1.;vec3 dir=normalize(rd),q0=ro+rd*t0,acc=vec3(0.);
  for(int i=0;i<9;i++){vec3 q=q0+dir*st*(float(i)+j);float d=mist(q)*st*.42;if(d>.002){vec3 g=vec3(.2,.34,.7);for(int m=0;m<5;m++){vec3 v=L[m]-q;g+=C[m]*.9/(1.+dot(v,v)*.45);}
    float a=1.-exp(-d);acc+=g*a*tr;tr*=1.-a;}}
  c=c*tr+acc*(.45+.55*f)*smoothstep(48.,16.,t0*length(rd));`
      : ""
  }
  gl_FragColor=vec4(c*fade,${solid ? "1." : ".5"});}`,
    });
  /* ruido fractal que se repite sin costuras: da la forma irregular a la niebla */
  function cloud() {
    const n = 256,
      d = new Uint8Array(n * n * 3),
      R = [];
    for (let i = 0; i < 4096; i++) R.push(rnd());
    const v = (x, y, p) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        g = (a, b) => R[((((b % p) + p) % p) * 67 + (((a % p) + p) % p) * 13 + p * 31) % 4096],
        u = ease(x - i),
        w = ease(y - j);
      return mix(mix(g(i, j), g(i + 1, j), u), mix(g(i, j + 1), g(i + 1, j + 1), u), w);
    };
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let a = 0,
          k = 0.5;
        for (let o = 4; o <= 64; o *= 2) {
          a += k * v((x / n) * o, (y / n) * o, o);
          k *= 0.5;
        }
        d.fill(Math.min(255, (a / 0.97) * 255), (y * n + x) * 3, (y * n + x) * 3 + 3);
      }
    const t = new THREE.DataTexture(d, n, n, THREE.RGBFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }
  function blob() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d"),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.4, "#ffffff55");
    g.addColorStop(1, "#fff0");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  function boxes(n, mat) {
    const g = new THREE.BoxGeometry(1, 1, 1),
      m = new THREE.InstancedMesh(g, mat, n);
    g.setAttribute("tint", new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
    m.frustumCulled = false;
    return m;
  }
  /* Mando: silueta de lados rectos, mango plano y cabeza doblada hacia atrás. s = largo, d = fondo */
  const BEND = 0.78,
    S0 = 0.9,
    ARC = 0.3,
    HL = 2.7;
  function at(x, s, d) {
    const a = BEND * Math.min(1, Math.max(0, (s - S0) / ARC)),
      r = ARC / BEND,
      o = Math.max(0, s - S0 - ARC);
    const y = s < S0 ? s : S0 + r * Math.sin(a) + o * Math.cos(BEND),
      z = s < S0 ? 0 : -r * (1 - Math.cos(a)) - o * Math.sin(BEND);
    const n = BEND * ease((s - S0 + 0.75) / (ARC + 1.5));
    return [x, y - d * Math.sin(n), z - d * Math.cos(n)];
  }
  const deep = (s) => (s > 0 ? 0.92 : 0.92 + 0.36 * ease(-s / 1.7));
  const half = (() => {
    const o = [],
      R = 1;
    for (let i = 0; i <= 16; i++) {
      const a = -Math.PI / 2 + ((i / 16) * Math.PI) / 2;
      o.push([Math.cos(a), Math.sin(a), -1]);
    }
    for (let i = 1; i < 40; i++) o.push([1, 0, -1 + (2 * i) / 40]);
    for (let i = 0; i <= 16; i++) {
      const a = ((i / 16) * Math.PI) / 2;
      o.push([Math.cos(a), Math.sin(a), 1]);
    }
    return o;
  })();
  const edge = (q, ins, k) => {
    const R = 1 - ins,
      L = HL - 1;
    let s = q[2] * L + q[1] * R;
    const D = deep(s),
      d = k < 0 ? -k : k * D;
    s += 0.75 * k * (k > 0) * Math.max(0, Math.min(1, (-s - 1.1) / 1.6));
    return at(q[0] * R, s, d);
  };
  function skin(layers, mat, cap) {
    /* cada capa: [fondo, retranqueo]; fondo negativo = distancia absoluta */
    const loop = [
        ...half,
        ...half
          .slice(1, -1)
          .reverse()
          .map((q) => [-q[0], q[1], q[2]]),
      ],
      n = loop.length,
      v = [],
      ix = [];
    if (cap) {
      const [k, ins] = layers[0];
      half.forEach((q) => {
        v.push(...edge(q, ins, k), ...edge([-q[0], q[1], q[2]], ins, k));
      });
      for (let i = 0; i < half.length - 1; i++) {
        const a = i * 2;
        cap > 0
          ? ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
          : ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    } else {
      layers.forEach(([k, ins]) => loop.forEach((q) => v.push(...edge(q, ins, k))));
      for (let l = 0; l < layers.length - 1; l++)
        for (let i = 0; i < n; i++) {
          const a = l * n + i,
            b = l * n + ((i + 1) % n);
          ix.push(a, a + n, b, b, a + n, b + n);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  }
  const M = (c, sh, sp) => new THREE.MeshPhongMaterial({ color: c, shininess: sh, specular: sp });
  function plate(w, h, r, depth, bevel, mat) {
    const q = new THREE.Shape(),
      x = w / 2 - r,
      y = h / 2 - r;
    q.absarc(x, y, r, 0, Math.PI / 2);
    q.absarc(-x, y, r, Math.PI / 2, Math.PI);
    q.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
    q.absarc(x, -y, r, Math.PI * 1.5, TAU);
    return new THREE.Mesh(
      new THREE.ExtrudeGeometry(q, {
        depth,
        bevelEnabled: !!bevel,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 3,
        curveSegments: 6,
      }),
      mat,
    );
  }
  function print(w, h, fn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    fn(c.getContext("2d"));
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }
  function handset() {
    const g = new THREE.Group(),
      shell = M(0x1b1c21, 22, 0x30343e),
      face = M(0x15161a, 14, 0x23262e),
      bezel = M(0x3b3e47, 50, 0x6d7688);
    g.add(
      skin([[0, 0.15]], face, 1),
      skin(
        [
          [0, 0.15],
          [-0.09, 0.03],
        ],
        bezel,
      ),
      skin(
        [
          [-0.09, 0.03],
          [-0.14, 0],
          [0.3, 0],
          [0.55, 0],
          [0.74, 0.02],
          [0.88, 0.1],
          [0.97, 0.24],
          [1, 0.4],
        ],
        shell,
      ),
      skin([[1, 0.4]], shell, -1),
    );
    const btn = [],
      head = new THREE.Group(),
      p = at(0, 1.79, 0);
    head.position.set(...p);
    head.rotation.x = -BEND;
    g.add(head);
    const well = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.035, 8, 48), M(0x08090b, 10, 0x222222));
    head.add(well);
    const dg = new THREE.SphereGeometry(0.82, 44, 22, 0, TAU, 0, Math.PI / 2),
      dp = dg.attributes.position,
      uv = dg.attributes.uv;
    for (let i = 0; i < dp.count; i++) uv.setXY(i, 0.5 + dp.getX(i) / 1.64, 0.5 - dp.getZ(i) / 1.64);
    const dm = M(PADC[0], 38, 0x553330);
    dm.map = print(256, 256, (x) => {
      x.fillStyle = "#fff";
      x.fillRect(0, 0, 256, 256);
      x.translate(128, 128);
      x.rotate(-0.16);
      x.font = '700 66px "Arial Rounded MT Bold",Arial,sans-serif';
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.lineWidth = 5;
      x.strokeStyle = "#b9a4a4";
      x.strokeText("BUZZ", 0, 0);
    });
    const dome = new THREE.Mesh(dg, dm);
    dome.rotation.x = Math.PI / 2;
    dome.scale.y = 0.46;
    dome.position.z = 0.01;
    head.add(dome);
    btn.push(dome);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: (halo = halo || blob()),
        color: 0xff5a1c,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    glow.scale.setScalar(4.4);
    glow.position.z = 0.5;
    head.add(glow);
    for (let b = 1; b < 5; b++) {
      const y = 0.52 - (b - 1) * 0.62,
        h = plate(1.3, 0.5, 0.1, 0.004, 0, M(0x050506, 8, 0x111111));
      h.position.set(0, y, 0);
      g.add(h);
      const m = plate(1.16, 0.36, 0.07, 0.07, 0.035, M(PADC[b], 34, 0x2c2c2c));
      m.position.set(0, y, 0.01);
      g.add(m);
      btn.push(m);
    }
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 0.2),
      new THREE.MeshBasicMaterial({
        transparent: true,
        map: print(320, 64, (x) => {
          x.font = '500 38px "Arial Rounded MT Bold",Arial,sans-serif';
          x.fillStyle = "#3f7fd0";
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText("Buzz Tester", 160, 32);
        }),
      }),
    );
    tag.position.set(0, -1.97, 0.006);
    g.add(tag);
    const q = at(0, HL - 0.02, 0.42),
      cable = new THREE.CatmullRomCurve3([
        V(q[0], q[1] - 0.1, q[2] + 0.05),
        V(0, q[1] + 0.35, q[2] - 0.15),
        V(0.25, q[1] + 1.2, q[2] - 1),
        V(-0.1, q[1] + 3, q[2] - 3),
        V(0.5, q[1] + 14, q[2] - 9),
      ]);
    const cord = new THREE.Mesh(new THREE.TubeGeometry(cable, 60, 0.055, 8), shell);
    g.add(cord);
    const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.34, 12), shell);
    plug.position.set(0, q[1] + 0.1, q[2]);
    plug.rotation.x = -0.4;
    g.add(plug);
    g.children.forEach((c) => {
      c.position.y += 0.3;
      c.position.z += 0.35;
    });
    const root = new THREE.Group();
    root.add(g);
    return { g: root, cord, btn, glow, z: btn.map((b) => b.position.z), kick: 0 };
  }
  return { HEX, PADC, V, TAU, mix, ease, rnd, glassMat, blob, boxes, handset };
})();
