import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * One action becoming a receipt, in four beats driven by scroll (p = 0 to 4):
 * a key card meets a reader, the receipt is locked in copper, it joins the chain and a
 * tampered link breaks, then a light checks every plate. Machined copper, aluminium and
 * glass; the aqua is light inside the hardware only (COM-007 §06).
 */

export type SealScene = {
  resize: (w: number, h: number) => void;
  render: (t: number, p: number) => void;
  dispose: () => void;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const seg = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const LINKS = 9;
const FIRST = 4; // the plate we follow
const BROKEN = 5; // the one somebody tries to change
const GAP = 3.35;

export function createSealScene(canvas: HTMLCanvasElement, pixelRatio: number): SealScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);

  const pmrem = keep(new THREE.PMREMGenerator(renderer));
  const room = new RoomEnvironment();
  const env = keep(pmrem.fromScene(room, 0.03));
  scene.environment = env.texture;
  scene.environmentIntensity = 0.7;
  room.dispose();

  const key = new THREE.DirectionalLight(0xfff2e4, 2.6);
  key.position.set(-6, 9, 8);
  const rim = new THREE.DirectionalLight(0x8fb4ff, 1.5);
  rim.position.set(8, 3, -7);
  scene.add(key, rim);

  const copper = keep(
    new THREE.MeshPhysicalMaterial({
      color: 0xe09a62,
      metalness: 1,
      roughness: 0.17,
      clearcoat: 0.5,
    }),
  );
  const alu = keep(
    new THREE.MeshStandardMaterial({ color: 0xb9c3cf, metalness: 1, roughness: 0.34 }),
  );
  const black = keep(
    new THREE.MeshPhysicalMaterial({
      color: 0x0a0f1b,
      metalness: 0.2,
      roughness: 0.24,
      clearcoat: 1,
    }),
  );
  const aqua = () =>
    keep(new THREE.MeshBasicMaterial({ color: 0x00d2ff, toneMapped: false, transparent: true }));

  // Soft light sprite, used for every glow
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 128;
  const g2 = glowCanvas.getContext("2d")!;
  const grad = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,.36)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 128, 128);
  const glowTex = keep(new THREE.CanvasTexture(glowCanvas));
  const glow = (size: number, color = 0x00b8ff) => {
    const m = keep(
      new THREE.SpriteMaterial({
        map: glowTex,
        color,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
      }),
    );
    const s = new THREE.Sprite(m);
    s.scale.setScalar(size);
    return s;
  };

  // ---- Reader ----
  const reader = new THREE.Group();
  const slab = new THREE.Mesh(keep(new RoundedBoxGeometry(3.3, 4.7, 0.62, 6, 0.22)), alu);
  const inset = new THREE.Mesh(keep(new RoundedBoxGeometry(2.86, 4.26, 0.2, 5, 0.14)), black);
  inset.position.z = 0.25;
  const bead = new THREE.Mesh(keep(new RoundedBoxGeometry(3.38, 4.78, 0.12, 6, 0.06)), copper);
  bead.position.z = 0.08;
  const ringMat = aqua();
  const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(0.82, 0.035, 12, 90)), ringMat);
  ring.position.set(0, 0.62, 0.37);
  const ring2Mat = aqua();
  const ring2 = new THREE.Mesh(keep(new THREE.TorusGeometry(0.5, 0.018, 10, 70)), ring2Mat);
  ring2.position.copy(ring.position);
  const slitMat = aqua();
  const slit = new THREE.Mesh(keep(new RoundedBoxGeometry(1.7, 0.045, 0.03, 2, 0.012)), slitMat);
  slit.position.set(0, -1.35, 0.37);
  const readerGlow = glow(5.2);
  readerGlow.position.set(0, 0.62, 0.6);
  reader.add(slab, inset, bead, ring, ring2, slit, readerGlow);
  scene.add(reader);

  // ---- Key card ----
  const card = new THREE.Group();
  const cardBody = new THREE.Mesh(keep(new RoundedBoxGeometry(2.55, 1.6, 0.07, 5, 0.034)), black);
  const cardEdge = new THREE.Mesh(keep(new RoundedBoxGeometry(2.6, 1.65, 0.045, 5, 0.022)), copper);
  const chip = new THREE.Mesh(keep(new RoundedBoxGeometry(0.36, 0.28, 0.02, 3, 0.01)), copper);
  chip.position.set(-0.82, 0.1, 0.04);
  const strip = new THREE.Mesh(keep(new RoundedBoxGeometry(1.1, 0.05, 0.012, 2, 0.005)), alu);
  strip.position.set(-0.45, -0.52, 0.04);
  card.add(cardBody, cardEdge, chip, strip);
  scene.add(card);

  // ---- Receipt plates ----
  const face = document.createElement("canvas");
  face.width = 480;
  face.height = 640;
  const f2 = face.getContext("2d")!;
  f2.fillStyle = "#04100d";
  f2.fillRect(0, 0, 480, 640);
  f2.strokeStyle = "#1f3931";
  f2.lineWidth = 3;
  f2.fillStyle = "#00c391";
  f2.beginPath();
  f2.arc(56, 62, 11, 0, 7);
  f2.fill();
  f2.fillStyle = "#9fb0ab";
  f2.fillRect(82, 54, 170, 16);
  [0, 1, 2, 3, 4].forEach((i) => {
    const y = 134 + i * 78;
    f2.beginPath();
    f2.moveTo(40, y - 24);
    f2.lineTo(440, y - 24);
    f2.stroke();
    f2.fillStyle = "#169b86";
    f2.fillRect(44, y + 4, [54, 66, 74, 80, 112][i]!, 13);
    f2.fillStyle = "#39534c";
    f2.fillRect(200, y - 2, [210, 236, 168, 196, 224][i]!, 24);
  });
  f2.fillStyle = "#e4e8ec";
  f2.fillRect(44, 548, 300, 14);
  f2.fillRect(44, 578, 220, 14);
  const faceTex = keep(new THREE.CanvasTexture(face));
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 8;

  const plateGeo = keep(new RoundedBoxGeometry(2.3, 3.06, 0.16, 5, 0.07));
  const faceGeo = keep(new THREE.PlaneGeometry(2.12, 2.86));
  const barH = keep(new RoundedBoxGeometry(2.62, 0.17, 0.32, 4, 0.05));
  const barV = keep(new RoundedBoxGeometry(0.17, 3.4, 0.32, 4, 0.05));
  const linkGeo = keep(new RoundedBoxGeometry(GAP - 2.5, 0.13, 0.13, 3, 0.05));
  const linkGeoHalf = keep(new RoundedBoxGeometry((GAP - 2.5) * 0.42, 0.13, 0.13, 3, 0.05));

  type Plate = {
    root: THREE.Group;
    bars: THREE.Mesh[];
    faceMat: THREE.MeshStandardMaterial;
    glow: THREE.Sprite;
    link: THREE.Mesh | null;
    stubs: THREE.Mesh[];
  };
  const plates: Plate[] = [];
  for (let i = 0; i < LINKS; i++) {
    const root = new THREE.Group();
    const faceMat = keep(
      new THREE.MeshStandardMaterial({
        map: faceTex,
        emissiveMap: faceTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.6,
        roughness: 0.28,
        metalness: 0,
        transparent: true,
      }),
    );
    const f = new THREE.Mesh(faceGeo, faceMat);
    f.position.z = 0.084;
    root.add(new THREE.Mesh(plateGeo, black), f);
    const bars = [
      new THREE.Mesh(barH, copper),
      new THREE.Mesh(barH, copper),
      new THREE.Mesh(barV, copper),
      new THREE.Mesh(barV, copper),
    ];
    const gl = glow(5.5, 0x00d2ff);
    gl.position.z = 0.3;
    root.add(...bars, gl);
    let link: THREE.Mesh | null = null;
    const stubs: THREE.Mesh[] = [];
    if (i > 0) {
      link = new THREE.Mesh(linkGeo, copper);
      stubs.push(new THREE.Mesh(linkGeoHalf, copper), new THREE.Mesh(linkGeoHalf, copper));
      scene.add(link, ...stubs);
    }
    scene.add(root);
    plates.push({ root, bars, faceMat, glow: gl, link, stubs });
  }

  // Copper dust thrown when the seal closes
  const N = 150;
  const sparkGeo = keep(new THREE.BufferGeometry());
  const sparkPos = new Float32Array(N * 3);
  const sparkDir: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + (i % 7) * 0.13;
    sparkDir.push(
      new THREE.Vector3(Math.cos(a), Math.sin(a) * 1.25, ((i * 0.618) % 1) * 1.1 - 0.15),
    );
  }
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = keep(
    new THREE.PointsMaterial({
      map: glowTex,
      color: 0xffb27a,
      size: 0.15,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.frustumCulled = false;
  scene.add(sparks);

  let narrow = false;
  let aspect = 1;
  const eye = new THREE.Vector3();
  const aim = new THREE.Vector3();

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      aspect = w / h;
      narrow = aspect < 0.95;
      camera.aspect = aspect;
      // The copy sits on the left on a wide screen and underneath on a phone.
      if (narrow) camera.setViewOffset(w, h, 0, h * 0.2, w, h);
      else camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
      camera.updateProjectionMatrix();
    },
    render(t, pIn) {
      const p = clamp(pIn, 0, 4);
      const bob = Math.sin(t * 0.9) * 0.05;

      // Beat 1: the card arrives
      const reach = seg(p, 0.0, 0.42);
      const leave = seg(p, 0.62, 0.95);
      const hit = seg(p, 0.36, 0.5);
      card.position.set(
        mix(3.5, 0.15, reach) + leave * 4.6,
        mix(-0.4, 0.55, reach) + bob - leave * 0.4,
        mix(3.1, 0.86, reach) + leave * 2.4,
      );
      card.rotation.set(
        mix(-0.2, 0, reach),
        mix(-0.75, -0.06, reach) - leave * 0.6,
        mix(0.22, 0.02, reach),
      );
      card.visible = p < 1.05;
      const pulse = 0.72 + 0.28 * Math.sin(t * 2.4);
      ringMat.opacity = mix(0.35 * pulse, 1, hit);
      ring2Mat.opacity = mix(0.2 * pulse, 1, hit);
      slitMat.opacity = mix(0.2, 1, hit);
      ring.scale.setScalar(1 + hit * 0.07 * Math.sin(t * 5) * (1 - leave));
      readerGlow.material.opacity = mix(0.12 * pulse, 0.62, hit) * (1 - seg(p, 1.4, 1.9));

      // The reader steps back once the receipt is out
      const back = seg(p, 0.95, 1.5);
      reader.position.set(0, 0.1, -back * 7);
      reader.rotation.y = -0.12 - back * 0.5;
      reader.visible = p < 1.5;

      // Beat 1 to 2: the receipt comes out of the reader and is locked in copper
      const out = seg(p, 0.58, 1.0);
      const lock = seg(p, 1.12, 1.55);
      const flash = seg(p, 1.48, 1.56) * (1 - seg(p, 1.58, 1.95));
      const chain = clamp((p - 2.0) / 0.55);
      const breakIt = seg(p, 2.62, 2.8) * (1 - seg(p, 3.02, 3.2));
      const sweep = mix(-1.5, LINKS + 0.5, clamp((p - 3.2) / 0.62));

      plates.forEach((pl, i) => {
        const main = i === FIRST;
        const d = Math.abs(i - FIRST);
        const arrive = main ? out : ease(clamp(chain * (LINKS * 0.62) - d * 0.8));
        pl.root.visible = arrive > 0.002;
        const x = (i - FIRST) * GAP;
        const twist = i === BROKEN ? breakIt : 0;
        pl.root.position.set(
          x + (main ? 0 : Math.sign(i - FIRST) * (1 - arrive) * 3),
          (main ? mix(0.1, 0, out) : 0) + bob * (main ? 1 - chain : 0) + twist * 0.62,
          main ? mix(-0.2, 1.4, out) * (1 - seg(p, 1.9, 2.4)) : (1 - arrive) * -5,
        );
        pl.root.rotation.set(
          0,
          twist * -0.8 + (main ? Math.sin(t * 0.5) * 0.1 * (1 - chain) : 0),
          twist * -0.26,
        );

        const closed = main ? lock : 1;
        const off = (1 - closed) * 2.4;
        const spread = (1 - closed) * 0.8;
        const vis = main ? closed > 0.01 : true;
        const pos: [number, number, number][] = [
          [0, 1.56 + off, spread],
          [0, -1.56 - off, spread],
          [-1.2 - off, 0, spread],
          [1.2 + off, 0, spread],
        ];
        pl.bars.forEach((b, k) => {
          b.position.set(...pos[k]!);
          b.visible = vis;
        });

        const scan = Math.exp(-((i - sweep) ** 2) * 1.6) * (p > 3.15 ? 1 : 0);
        const checked = p > 3.15 && i < sweep ? 1 : 0;
        pl.faceMat.emissiveIntensity =
          mix(0.55, 0.05, twist) + scan * 1.5 + checked * 0.3 + (main ? flash * 1.2 : 0);
        pl.glow.material.color.set(main && flash > 0.01 ? 0xff9a50 : 0x00c8ff);
        pl.glow.material.opacity = scan * 0.65 + (main ? flash * 0.85 : 0);

        if (pl.link) {
          const snapped = i === BROKEN || i === BROKEN + 1 ? breakIt : 0;
          const both = Math.min(
            arrive,
            i - 1 === FIRST
              ? 1
              : ease(clamp(chain * (LINKS * 0.62) - Math.abs(i - 1 - FIRST) * 0.8)),
          );
          const grown = clamp((both - 0.8) / 0.2);
          pl.link.visible = grown > 0.01 && snapped < 0.02;
          pl.link.position.set(x - GAP / 2, 0, 0);
          pl.link.scale.set(grown, 1, 1);
          pl.stubs.forEach((s, k) => {
            const sign = k ? 1 : -1;
            s.visible = snapped >= 0.02;
            s.position.set(
              x - GAP / 2 + sign * (0.24 + snapped * 0.06),
              sign * snapped * 0.12 * (i === BROKEN ? 1 : -1),
              0,
            );
            s.rotation.z = sign * snapped * 0.5;
          });
        }
      });

      const burst = clamp((p - 1.5) / 0.45);
      sparks.visible = burst > 0 && burst < 1;
      if (sparks.visible) {
        const r = 1 - (1 - burst) ** 3;
        sparkDir.forEach((v, i) => {
          const s = 1.35 + r * (1.3 + ((i * 0.37) % 1) * 2.4);
          sparkPos.set([v.x * s, v.y * s - burst * burst * 0.7, 1.4 + v.z * r * 2], i * 3);
        });
        sparkGeo.attributes["position"]!.needsUpdate = true;
        sparkMat.opacity = (1 - burst) ** 1.5;
      }

      // Camera
      const near = narrow ? 1.75 : aspect < 1.45 ? 1.25 : 1;
      const c1 = seg(p, 0.7, 1.4);
      const c2 = seg(p, 1.95, 2.55);
      const c3 = seg(p, 3.0, 3.7);
      eye
        .set(
          mix(mix(mix(-4.6, 2.6, c1), -11.5, c2), 1.5, c3),
          mix(mix(mix(1.7, 0.7, c1), 4.2, c2), 1.2, c3),
          mix(mix(mix(11.5, 11.0, c1), 14.5, c2), 21, c3),
        )
        .multiplyScalar(near);
      eye.x += Math.sin(t * 0.3) * 0.25;
      aim.set(mix(mix(0, 1.6, c2), 0, c3), 0, mix(0.4, 0, c2));
      camera.position.copy(eye);
      camera.lookAt(aim);
      renderer.render(scene, camera);
    },
    dispose() {
      trash.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
