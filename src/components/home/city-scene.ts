import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

/**
 * The hero: a waterfront city at blue hour, drawn live. No real building is modelled and no
 * customer is implied. Light lines run roof to roof; where one lands, `onSeal` fires and the
 * page shows a receipt. The aqua exists only as light inside this render (COM-007 §06).
 */

export type SealEvent = { x: number; y: number; node: number };

export type CityScene = {
  resize: (w: number, h: number) => void;
  /** Draw one frame at `t` seconds. */
  render: (t: number) => void;
  setPointer: (x: number, y: number) => void;
  setPixelRatio: (r: number) => void;
  dispose: () => void;
};

const BLOCK = 11;
const SHORE = 22;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const SKY_GLSL = /* glsl */ `
  vec3 skyColor(vec3 d) {
    float h = clamp(d.y, 0.0, 1.0);
    vec3 c = mix(vec3(0.014, 0.034, 0.085), vec3(0.0022, 0.0045, 0.0125), smoothstep(0.0, 0.42, h));
    float glow = exp(-h * 15.0);
    float side = 0.55 + 0.45 * smoothstep(-0.9, 0.7, d.x);
    c += vec3(0.62, 0.25, 0.075) * glow * 0.42 * side;
    c += vec3(0.20, 0.10, 0.09) * exp(-h * 6.5) * 0.10 * side;
    return c;
  }
`;

const HASH_GLSL = /* glsl */ `
  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`;

const FOG_GLSL = /* glsl */ `
  vec3 applyFog(vec3 c, float dist, float height) {
    float f = 1.0 - exp(-pow(max(dist - 70.0, 0.0) * 0.0052, 1.35));
    vec3 haze = mix(vec3(0.040, 0.026, 0.026), vec3(0.012, 0.024, 0.054), smoothstep(0.0, 45.0, height));
    return mix(c, haze, clamp(f, 0.0, 0.93));
  }
`;

const BUILDING_VERT = /* glsl */ `
  attribute vec4 aInfo; // seed, style, lit share, radius (0 for a box)
  varying vec3 vLocal;
  varying vec3 vN;
  varying vec3 vWorld;
  varying vec3 vSize;
  varying vec4 vInfo;
  void main() {
    vec3 size = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vSize = size;
    vLocal = position * size;
    vN = normal;
    vInfo = aInfo;
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

// Styles: 0 office grid, 1 balcony tower, 2 hospital, 3 plain roof plant, 4 glass with vertical fins
const BUILDING_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vLocal;
  varying vec3 vN;
  varying vec3 vWorld;
  varying vec3 vSize;
  varying vec4 vInfo;
  ${HASH_GLSL}
  ${SKY_GLSL}
  ${FOG_GLSL}
  float band(float x, float w, float aa) {
    float d = abs(fract(x) - 0.5);
    return 1.0 - smoothstep(w * 0.5 - aa, w * 0.5 + aa, d);
  }
  void main() {
    float seed = vInfo.x;
    float style = vInfo.y;
    vec3 view = normalize(vWorld - cameraPosition);
    float dist = length(vWorld - cameraPosition);
    vec3 col;

    if (vN.y > 0.5) {
      vec2 e = vSize.xz * 0.5 - abs(vLocal.xz);
      float edge = 1.0 - smoothstep(0.0, 0.16, min(e.x, e.y));
      if (vInfo.w > 0.0) edge = smoothstep(0.92, 0.97, length(vLocal.xz) / vInfo.w);
      col = vec3(0.009, 0.012, 0.019);
      float crown = step(0.62, hash(vec2(seed, 9.0)));
      col += edge * crown * (style == 2.0 ? vec3(0.8, 0.9, 1.0) : vec3(1.0, 0.55, 0.25)) * 0.9;
      if (style == 2.0) col += vec3(0.02, 0.026, 0.034);
    } else {
      float u;
      if (vInfo.w > 0.0) u = atan(vLocal.z, vLocal.x) * vInfo.w;
      else u = abs(vN.x) > 0.5 ? vLocal.z + seed * 7.0 : vLocal.x + seed * 3.0;
      float v = vLocal.y + vSize.y * 0.5;
      vec3 n = normalize(vN);

      // Glass: a dim blue body that catches the sky at a glancing angle.
      vec3 r = reflect(view, n);
      float fres = pow(1.0 - clamp(dot(-view, n), 0.0, 1.0), 3.0);
      vec3 body = style == 2.0 ? vec3(0.034, 0.041, 0.054) : vec3(0.0085, 0.0125, 0.022);
      float up = v / max(vSize.y, 1.0);
      col = body * (0.55 + 0.7 * up) + skyColor(vec3(r.x, abs(r.y), r.z)) * (0.10 + 0.55 * fres);
      if (vN.x > 0.5) col += vec3(0.03, 0.014, 0.006) * (1.0 - up * 0.5);

      float fw = style == 1.0 ? 1.05 : (style == 4.0 ? 0.42 : 0.62);
      float fh = style == 2.0 ? 1.0 : 0.72;
      vec2 g = vec2(u / fw, v / fh);
      vec2 cell = floor(g);
      vec2 aa = fwidth(g) * 0.7;
      float fade = smoothstep(0.40, 0.18, max(aa.x, aa.y)); // fall back to the mean far away

      float wx = style == 2.0 ? 0.94 : (style == 1.0 ? 0.8 : (style == 4.0 ? 0.62 : 0.66));
      float wy = style == 1.0 ? 0.42 : (style == 2.0 ? 0.4 : 0.55);
      float mask = band(g.x, wx, aa.x) * band(g.y, wy, aa.y);

      // Offices light by the floor, homes light by the room.
      float floorOn = step(0.55, hash(vec2(cell.y, seed * 13.0)));
      float room = hash(cell + seed * 57.0);
      float run = hash(vec2(floor(cell.x / 5.0), cell.y) + seed * 31.0);
      float share = vInfo.z;
      float lit;
      if (style == 0.0 || style == 4.0) lit = step(1.0 - share * (0.35 + 1.1 * floorOn), run) * step(0.16, room);
      else lit = step(1.0 - share, room);

      // A few rooms switch on and off.
      float sw = hash(cell * 1.7 + seed);
      if (sw > 0.955) lit = step(0.5, fract(uTime * 0.035 + sw * 40.0));

      float tone = hash(cell.yx + seed * 5.0);
      vec3 warm = mix(vec3(1.0, 0.50, 0.20), vec3(1.0, 0.76, 0.48), tone);
      vec3 cool = vec3(0.62, 0.80, 1.0);
      vec3 lamp = style == 2.0 ? mix(cool, vec3(0.95, 0.97, 1.0), tone) : mix(warm, cool, step(0.9, hash(vec2(cell.y, seed))));
      float level = 0.16 + 1.25 * room * room * room;
      float avg = share * wx * wy * 0.40 * (style == 0.0 || style == 4.0 ? 0.35 + 1.1 * floorOn : 1.0);
      float light = mix(avg, mask * lit * level, fade);
      col += lamp * light * (style == 2.0 ? 1.15 : 1.25);

      // Balcony lines, lobby glow, and a lit crown on some towers.
      if (style == 1.0) col += vec3(0.10, 0.075, 0.055) * band(g.y + 0.5, 0.16, aa.y) * fade;
      col += vec3(1.0, 0.52, 0.22) * exp(-v * 1.1) * 0.22;
      float crown = step(0.80, hash(vec2(seed, 4.0))) * step(style, 1.5);
      col += vec3(1.0, 0.58, 0.28) * crown * smoothstep(0.7, 0.0, vSize.y - v) * 0.55;
    }
    gl_FragColor = vec4(applyFog(col, dist, vWorld.y), 1.0);
  }
`;

const GROUND_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  ${HASH_GLSL}
  ${FOG_GLSL}
  // One street axis: lamp glow, then cars. s runs along the street, d across it.
  vec3 street(float s, float d, float id) {
    vec3 c = vec3(0.0);
    float on = exp(-d * d * 0.55);
    c += vec3(1.0, 0.44, 0.15) * on * 0.035;
    float lamps = exp(-pow(abs(fract(s / 3.4) - 0.5) * 3.4, 2.0) * 5.0) * exp(-pow(abs(abs(d) - 1.15), 2.0) * 9.0);
    c += vec3(1.0, 0.60, 0.28) * lamps * 0.75;
    for (int i = 0; i < 2; i++) {
      float dir = i == 0 ? 1.0 : -1.0;
      float lane = exp(-pow((d - dir * 0.42) * 5.2, 2.0));
      float p = s * dir - uTime * (3.2 + 1.6 * hash(vec2(id, float(i))));
      float k = floor(p / 3.1);
      float here = step(0.42, hash(vec2(k, id * 3.0 + float(i))));
      float f = fract(p / 3.1) * 3.1 - 1.5 - hash(vec2(k, id)) * 1.0;
      float car = here * exp(-f * f * 7.0) * lane;
      c += (i == 0 ? vec3(1.0, 0.9, 0.74) * 2.6 : vec3(1.0, 0.10, 0.04) * 2.2) * car;
    }
    return c;
  }
  void main() {
    float dist = length(vWorld - cameraPosition);
    vec3 col = vec3(0.005, 0.0065, 0.0105);
    float B = ${BLOCK.toFixed(1)};
    float ix = floor(vWorld.x / B + 0.5);
    float iz = floor(vWorld.z / B + 0.5);
    col += street(vWorld.z, vWorld.x - ix * B, ix + 40.0);
    col += street(vWorld.x, vWorld.z - iz * B, iz + 90.0);
    // Bayfront walk
    float w = vWorld.z - ${(SHORE - 0.8).toFixed(1)};
    col += vec3(1.0, 0.62, 0.32) * exp(-w * w * 5.0) * (0.12 + 1.1 * exp(-pow(abs(fract(vWorld.x / 2.4) - 0.5) * 2.4, 2.0) * 14.0));
    gl_FragColor = vec4(applyFog(col, dist, 0.0), 1.0);
  }
`;

const WORLD_VERT = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const WATER_SHADER = {
  name: "BayWater",
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv4;
    varying vec3 vWorld;
    void main() {
      vUv4 = textureMatrix * vec4(position, 1.0);
      vec4 w = modelMatrix * vec4(position, 1.0);
      vWorld = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    varying vec4 vUv4;
    varying vec3 vWorld;
    ${HASH_GLSL}
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      vec2 uv = vUv4.xy / vUv4.w;
      vec2 p = vWorld.xz;
      float n1 = noise(vec2(p.x * 0.45 + uTime * 0.25, p.y * 1.5 - uTime * 0.55)) - 0.5;
      float n2 = noise(vec2(p.x * 1.4 - uTime * 0.4, p.y * 4.2 + uTime * 0.8)) - 0.5;
      float n = n1 * 0.7 + n2 * 0.45;
      float dist = length(vWorld - cameraPosition);
      float amp = clamp(2.2 / dist, 0.006, 0.05);
      vec3 c = vec3(0.0);
      // Lights smear down the water, as they do on a real bay.
      for (int i = 0; i < 7; i++) {
        float k = (float(i) - 3.0) / 3.0;
        c += texture2D(tDiffuse, clamp(uv + vec2(n * amp * 0.35, n * amp * 1.5 + k * amp * 1.05), 0.001, 0.999)).rgb;
      }
      c /= 7.0;
      vec3 view = normalize(cameraPosition - vWorld);
      float fres = 0.10 + 0.90 * pow(1.0 - clamp(view.y, 0.0, 1.0), 2.6);
      vec3 deep = vec3(0.0022, 0.0055, 0.0125);
      gl_FragColor = vec4(deep + c * fres * (0.82 + n * 0.8) + color * 0.0, 1.0);
    }
  `,
};

const BEAM_VERT = /* glsl */ `
  attribute vec3 aA;
  attribute vec3 aB;
  attribute vec3 aPhase; // offset, length, intensity
  uniform vec2 uRes;
  varying float vU;
  varying float vV;
  varying vec3 vPhase;
  void main() {
    vec4 a = projectionMatrix * viewMatrix * vec4(aA, 1.0);
    vec4 b = projectionMatrix * viewMatrix * vec4(aB, 1.0);
    vec2 sa = a.xy / a.w * uRes, sb = b.xy / b.w * uRes;
    vec2 dir = normalize(sb - sa);
    vec2 nrm = vec2(-dir.y, dir.x);
    vec4 c = position.x < 0.5 ? a : b;
    float px = 13.0 * uRes.y / 900.0;
    c.xy += nrm * position.y * px / uRes * c.w * 2.0;
    vU = position.x;
    vV = position.y;
    vPhase = aPhase;
    gl_Position = c;
  }
`;

const BEAM_FRAG = /* glsl */ `
  uniform float uTime;
  varying float vU;
  varying float vV;
  varying vec3 vPhase;
  void main() {
    float cyc = fract(uTime / CYCLE + vPhase.x);
    float head = smoothstep(0.0, 0.20, cyc);        // the line draws itself
    float gone = smoothstep(0.62, 0.92, cyc);       // then lets go
    float on = step(vU, head) * (1.0 - gone);
    float d = abs(vV);
    float core = exp(-d * d * 260.0);
    float halo = exp(-d * d * 14.0) * (1.0 - d);
    float tip = exp(-pow((vU - head) * vPhase.y * 0.35, 2.0)) * step(cyc, 0.24);
    float pulse = 0.0;
    for (int i = 0; i < 2; i++) {
      float q = fract((cyc - 0.2) * 3.2 + float(i) * 0.5);
      pulse += exp(-pow((vU - q) * vPhase.y * 0.30, 2.0));
    }
    pulse *= step(0.2, cyc);
    vec3 aqua = vec3(0.0, 0.64, 1.0);
    vec3 c = aqua * (core * 2.4 + halo * 0.22) * on;
    c += (vec3(0.55, 0.95, 1.0) * core * 3.2 + aqua * halo * 0.8) * (pulse * on + tip);
    gl_FragColor = vec4(c * vPhase.z, 1.0);
  }
`;

const CYCLE = 11;

export function createCityScene(
  canvas: HTMLCanvasElement,
  opts: { pixelRatio: number; quality: "high" | "low"; onSeal?: (e: SealEvent) => void },
): CityScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(opts.pixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 1, 900);
  const time = { value: 0 };
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);

  // Sky
  const sky = new THREE.Mesh(
    keep(new THREE.SphereGeometry(700, 32, 24)),
    keep(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: WORLD_VERT,
        fragmentShader: /* glsl */ `
          varying vec3 vWorld;
          ${SKY_GLSL}
          ${HASH_GLSL}
          void main() {
            vec3 d = normalize(vWorld);
            vec3 c = skyColor(d);
            vec2 q = vec2(atan(d.x, -d.z), d.y) * 170.0;
            vec2 i = floor(q);
            float s = hash(i);
            float star = step(0.992, s) * exp(-dot(fract(q) - 0.5, fract(q) - 0.5) * 60.0);
            c += star * vec3(0.7, 0.8, 1.0) * 0.55 * smoothstep(0.10, 0.4, d.y);
            gl_FragColor = vec4(c, 1.0);
          }
        `,
      }),
    ),
  );
  scene.add(sky);

  // ---- City plan ----
  const rand = rng(20261);
  type B = {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    y?: number;
    style: number;
    lit: number;
    round?: boolean;
  };
  const list: B[] = [];
  const nodes: THREE.Vector3[] = [];

  const tower = (b: B) => {
    list.push(b);
    if (b.style !== 3 && !b.round && b.h > 14 && rand() > 0.3) {
      // Setback and roof plant, so the skyline is not a row of boxes.
      const top = (b.y ?? 0) + b.h;
      const s = 0.5 + rand() * 0.25;
      const h2 = 1.2 + rand() * (b.h * 0.16);
      list.push({
        x: b.x,
        z: b.z,
        w: b.w * s,
        d: b.d * s,
        h: h2,
        y: top,
        style: b.style,
        lit: b.lit,
      });
      list.push({
        x: b.x + b.w * 0.05,
        z: b.z,
        w: b.w * 0.2,
        d: b.d * 0.2,
        h: 1.1,
        y: top + h2,
        style: 3,
        lit: 0,
      });
      return top + h2 + 1.1;
    }
    return (b.y ?? 0) + b.h;
  };

  // Named places first: [block x, block z, w, d, h, style, round]
  const HERO: [number, number, number, number, number, number, boolean][] = [
    [1, 0, 6.2, 6.2, 33, 4, false],
    [3, 0, 6.6, 6.6, 27, 1, true],
    [4, -1, 6.4, 6.4, 45, 0, false],
    [5, 1, 6.0, 5.6, 24, 1, false],
    [2, -2, 6.6, 6.2, 52, 4, false],
    [0, -1, 6.4, 6.4, 24, 0, false],
    [6, -1, 6.6, 6.0, 36, 4, false],
    [7, 0, 7.0, 7.0, 29, 1, true],
    [-1, -3, 6.6, 6.2, 34, 0, false],
    [-3, -1, 6.4, 6.4, 19, 1, false],
    [5, -4, 6.8, 6.8, 48, 0, false],
    [8, -3, 6.6, 6.2, 42, 1, false],
  ];
  const taken = new Set<string>();
  for (const [bx, bz, w, d, h, style, round] of HERO) {
    const x = (bx + 0.5) * BLOCK;
    const z = (bz + 0.5) * BLOCK;
    taken.add(`${bx},${bz}`);
    const top = tower({ x, z, w, d, h, style, lit: 0.42 + rand() * 0.2, round });
    nodes.push(new THREE.Vector3(x, top + 0.4, z));
  }

  // The hospital: a wide podium, two pale wards and a lit helipad.
  const hx = 2 * BLOCK + BLOCK / 2;
  const hz = 1 * BLOCK + BLOCK / 2 - 0.4;
  taken.add("2,1");
  taken.add("3,1");
  taken.add("2,0");
  list.push({ x: hx + 5.5, z: hz, w: 18.5, d: 7.4, h: 4.2, style: 2, lit: 0.8 });
  list.push({ x: hx + 0.6, z: hz - 0.6, w: 7.4, d: 5.6, h: 9.2, y: 4.2, style: 2, lit: 0.72 });
  list.push({ x: hx + 10.6, z: hz - 0.6, w: 7.2, d: 5.8, h: 5.4, y: 4.2, style: 2, lit: 0.76 });
  const pad = new THREE.Vector3(hx + 10.6, 9.66, hz - 0.6);
  nodes.push(pad.clone().setY(9.9));

  for (let bz = 1; bz > -17; bz--) {
    for (let bx = -17; bx < 24; bx++) {
      if (taken.has(`${bx},${bz}`)) continue;
      const cx = (bx + 0.5) * BLOCK;
      const cz = (bz + 0.5) * BLOCK;
      const core = Math.exp(-(((bx - 4) / 6.5) ** 2) - ((bz + 3) / 6) ** 2);
      const second = Math.exp(-(((bx - 17) / 3.4) ** 2) - ((bz + 6) / 5) ** 2);
      const west = Math.exp(-(((bx + 11) / 3) ** 2) - ((bz + 8) / 4) ** 2) * 0.5;
      const tall = Math.max(core, second * 0.85, west);
      if (rand() < 0.1) continue;
      if (rand() < 0.35 + tall * 0.6) {
        const h = 3.5 + rand() * 6 + tall * (10 + rand() * 32) * (bz >= 0 ? 0.55 : 1);
        const style = h < 9 ? (rand() > 0.5 ? 0 : 1) : [0, 1, 4, 0][Math.floor(rand() * 4)]!;
        tower({
          x: cx + (rand() - 0.5) * 1.2,
          z: cz + (rand() - 0.5) * 1.2,
          w: 4.6 + rand() * 2.6,
          d: 4.6 + rand() * 2.6,
          h,
          style,
          lit: 0.26 + rand() * 0.34,
          round: rand() > 0.9 && h > 14,
        });
      } else {
        for (let k = 0; k < 4; k++) {
          if (rand() < 0.2) continue;
          list.push({
            x: cx + (k % 2 ? 2.1 : -2.1),
            z: cz + (k > 1 ? 2.1 : -2.1),
            w: 2.6 + rand() * 1.1,
            d: 2.6 + rand() * 1.1,
            h: 1.4 + rand() * 3.8,
            style: rand() > 0.5 ? 0 : 1,
            lit: 0.3 + rand() * 0.3,
          });
        }
      }
    }
  }

  const buildingMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime: time },
      vertexShader: BUILDING_VERT,
      fragmentShader: BUILDING_FRAG,
    }),
  );
  const m4 = new THREE.Matrix4();
  const addInstances = (items: B[], geo: THREE.BufferGeometry, round: boolean) => {
    const info = new Float32Array(items.length * 4);
    const mesh = new THREE.InstancedMesh(geo, buildingMat, items.length);
    items.forEach((b, i) => {
      m4.makeScale(b.w, b.h, round ? b.w : b.d);
      m4.setPosition(b.x, (b.y ?? 0) + b.h / 2, b.z);
      mesh.setMatrixAt(i, m4);
      info.set([((i * 0.6180339) % 1) * 9 + 0.13, b.style, b.lit, round ? b.w / 2 : 0], i * 4);
    });
    geo.setAttribute("aInfo", new THREE.InstancedBufferAttribute(info, 4));
    mesh.frustumCulled = false;
    keep(geo);
    trash.push(mesh);
    scene.add(mesh);
  };
  addInstances(
    list.filter((b) => !b.round),
    new THREE.BoxGeometry(1, 1, 1),
    false,
  );
  addInstances(
    list.filter((b) => b.round),
    new THREE.CylinderGeometry(0.5, 0.5, 1, 40),
    true,
  );

  // Ground, with streets
  const groundMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime: time },
      vertexShader: WORLD_VERT,
      fragmentShader: GROUND_FRAG,
    }),
  );
  const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(700, 420)), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0.05, SHORE - 210);
  scene.add(ground);

  // Helipad: a lit ring and an H
  const padMat = keep(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.95, 1.0).multiplyScalar(0.9) }),
  );
  const flat = (geo: THREE.BufferGeometry, x: number, z: number) => {
    const m = new THREE.Mesh(keep(geo), padMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(pad.x + x, pad.y, pad.z + z);
    scene.add(m);
  };
  flat(new THREE.RingGeometry(1.75, 1.98, 48), 0, 0);
  flat(new THREE.PlaneGeometry(0.24, 1.7), -0.55, 0);
  flat(new THREE.PlaneGeometry(0.24, 1.7), 0.55, 0);
  flat(new THREE.PlaneGeometry(0.9, 0.24), 0, 0);

  // Causeway across the bay
  const causeMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime: time },
      vertexShader: WORLD_VERT,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorld;
        ${HASH_GLSL}
        ${FOG_GLSL}
        void main() {
          vec3 c = vec3(0.010, 0.012, 0.018);
          float s = vWorld.x;
          c += vec3(1.0, 0.55, 0.24) * exp(-pow(abs(fract(s / 4.0) - 0.5) * 4.0, 2.0) * 7.0) * 1.6;
          for (int i = 0; i < 2; i++) {
            float dir = i == 0 ? 1.0 : -1.0;
            float p = s * dir - uTime * (5.0 + float(i));
            float k = floor(p / 4.2);
            float f = fract(p / 4.2) * 4.2 - 2.0;
            float car = step(0.35, hash(vec2(k, float(i) + 5.0))) * exp(-f * f * 5.0);
            c += (i == 0 ? vec3(1.0, 0.9, 0.75) : vec3(1.0, 0.12, 0.05)) * car * 1.6;
          }
          gl_FragColor = vec4(applyFog(c, length(vWorld - cameraPosition), 2.0), 1.0);
        }
      `,
    }),
  );
  const deck = new THREE.Mesh(keep(new THREE.BoxGeometry(230, 0.5, 1.6)), causeMat);
  deck.position.set(-133, 2.3, SHORE + 12);
  deck.rotation.y = 0.05;
  scene.add(deck);
  const pierMat = keep(new THREE.MeshBasicMaterial({ color: 0x06090f }));
  const piers = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.5, 2.3, 1.2)), pierMat, 28);
  for (let i = 0; i < 28; i++) {
    const x = -22 - i * 8;
    m4.makeTranslation(x, 1.1, SHORE + 12 - (x + 133) * Math.sin(0.05));
    piers.setMatrixAt(i, m4);
  }
  scene.add(piers);

  // Aviation lights
  const beaconPos: number[] = [];
  const beaconPh: number[] = [];
  nodes.forEach((n, i) => {
    beaconPos.push(n.x, n.y + 0.2, n.z);
    beaconPh.push(i * 0.37);
  });
  const beaconGeo = keep(new THREE.BufferGeometry());
  beaconGeo.setAttribute("position", new THREE.Float32BufferAttribute(beaconPos, 3));
  beaconGeo.setAttribute("aPh", new THREE.Float32BufferAttribute(beaconPh, 1));
  const beacons = new THREE.Points(
    beaconGeo,
    keep(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: time, uPx: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute float aPh; uniform float uTime, uPx; varying float vB;
          void main() {
            vB = pow(0.5 + 0.5 * sin(uTime * 2.6 + aPh * 6.28), 6.0);
            vec4 p = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = 900.0 * uPx / -p.z;
            gl_Position = projectionMatrix * p;
          }`,
        fragmentShader: /* glsl */ `
          varying float vB;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            gl_FragColor = vec4(vec3(1.0, 0.16, 0.08) * exp(-d * d * 9.0) * (0.15 + 1.6 * vB), 1.0);
          }`,
      }),
    ),
  );
  scene.add(beacons);

  // Light lines, roof to roof
  const pairs: [number, number][] = [
    [12, 0],
    [0, 4],
    [4, 2],
    [2, 6],
    [12, 1],
    [1, 2],
    [3, 6],
    [6, 7],
    [5, 0],
    [8, 4],
    [9, 5],
    [2, 10],
    [10, 11],
    [12, 3],
    [7, 11],
    [4, 10],
    [8, 5],
    [0, 1],
  ];
  const beamGeo = keep(new THREE.InstancedBufferGeometry());
  beamGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3),
  );
  beamGeo.setIndex([0, 1, 2, 0, 2, 3]);
  beamGeo.instanceCount = pairs.length;
  const aA: number[] = [];
  const aB: number[] = [];
  const aP: number[] = [];
  const phase = pairs.map((_, i) => (i * 0.381966) % 1);
  pairs.forEach(([a, b], i) => {
    const A = nodes[a]!;
    const Bn = nodes[b]!;
    aA.push(A.x, A.y, A.z);
    aB.push(Bn.x, Bn.y, Bn.z);
    aP.push(phase[i]!, A.distanceTo(Bn), 1);
  });
  beamGeo.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(aA), 3));
  beamGeo.setAttribute("aB", new THREE.InstancedBufferAttribute(new Float32Array(aB), 3));
  beamGeo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(new Float32Array(aP), 3));
  const beamRes = new THREE.Vector2(1, 1);
  const beams = new THREE.Mesh(
    beamGeo,
    keep(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: time, uRes: { value: beamRes } },
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG.replaceAll("CYCLE", CYCLE.toFixed(1)),
      }),
    ),
  );
  beams.frustumCulled = false;
  scene.add(beams);

  // Where a line lands: a ring opens on the roof
  const ringMat = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: time },
      vertexShader: /* glsl */ `
        attribute float aPh; varying vec2 vP; varying float vPh;
        void main() {
          vP = position.xy; vPh = aPh;
          gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; varying vec2 vP; varying float vPh;
        void main() {
          float c = (fract(uTime / ${CYCLE.toFixed(1)} + vPh) - 0.2) * ${CYCLE.toFixed(1)};
          float d = length(vP);
          float a = step(0.0, c) * exp(-c * 0.9);
          float r = 0.15 + 0.8 * (1.0 - exp(-c * 1.6));
          float ring = exp(-pow((d - r) * 16.0, 2.0)) + 0.5 * exp(-d * d * 26.0);
          gl_FragColor = vec4(vec3(0.05, 0.72, 1.0) * ring * a * 2.2, 1.0);
        }`,
    }),
  );
  const ringGeo = keep(new THREE.PlaneGeometry(2, 2));
  ringGeo.setAttribute("aPh", new THREE.InstancedBufferAttribute(new Float32Array(phase), 1));
  const rings = new THREE.InstancedMesh(ringGeo, ringMat, pairs.length);
  const flatQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  pairs.forEach(([, b], i) => {
    m4.compose(nodes[b]!, flatQ, new THREE.Vector3(5, 5, 5));
    rings.setMatrixAt(i, m4);
  });
  rings.frustumCulled = false;
  scene.add(rings);

  // The bay
  const water = new Reflector(keep(new THREE.PlaneGeometry(900, 300)), {
    textureWidth: opts.quality === "high" ? 1024 : 512,
    textureHeight: opts.quality === "high" ? 768 : 384,
    clipBias: 0.02,
    shader: WATER_SHADER,
    multisample: 0,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, SHORE + 150);
  scene.add(water);

  // Post
  const target = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType,
    samples: opts.quality === "high" ? 4 : 0,
  });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.55, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let W = 1;
  let H = 1;
  let ratio = opts.pixelRatio;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const look = new THREE.Vector3();
  const proj = new THREE.Vector3();
  const lastCycle = pairs.map(() => -1);

  return {
    resize(w, h) {
      W = w;
      H = h;
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(ratio);
      composer.setPixelRatio(ratio);
      composer.setSize(w, h);
      beamRes.set(w * ratio, h * ratio);
      (beacons.material as THREE.ShaderMaterial).uniforms["uPx"]!.value = (h * ratio) / 900;
      camera.aspect = w / h;
      camera.fov = w / h < 0.9 ? 46 : 34;
      camera.updateProjectionMatrix();
    },
    setPixelRatio(r) {
      ratio = r;
      this.resize(W, H);
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    render(t) {
      time.value = t;
      (water.material as THREE.ShaderMaterial).uniforms["uTime"]!.value = t;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      const narrow = W / H < 0.9;
      const a = Math.sin(t * 0.045) * 0.5;
      const cx = narrow ? 32 : 12;
      camera.position.set(
        cx - 30 + a * 34 + pointer.x * 3,
        30 + Math.sin(t * 0.06) * 3 - pointer.y * 2,
        128 - Math.cos(t * 0.05) * 6,
      );
      look.set(cx + a * 6, narrow ? 1 : 17, -12);
      camera.lookAt(look);
      composer.render();

      if (opts.onSeal) {
        pairs.forEach(([, b], i) => {
          const c = t / CYCLE + phase[i]!;
          const n = Math.floor(c - 0.2);
          if (lastCycle[i] !== n) {
            if (lastCycle[i] !== -1) {
              proj.copy(nodes[b]!).project(camera);
              opts.onSeal!({ x: (proj.x * 0.5 + 0.5) * W, y: (-proj.y * 0.5 + 0.5) * H, node: b });
            }
            lastCycle[i] = n;
          }
        });
      }
    },
    dispose() {
      trash.forEach((x) => x.dispose());
      water.dispose();
      composer.dispose();
      target.dispose();
      renderer.dispose();
    },
  };
}
