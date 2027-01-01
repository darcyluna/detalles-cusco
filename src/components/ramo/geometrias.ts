/** Flores modeladas pétalo por pétalo. Unidad: 1 = 10 cm. Cada flor mira hacia +Y y su tallo baja por -Y. */
import * as THREE from "three";
import type { Forma } from "@/lib/ramo";

type V3 = [number, number, number];
export type Azar = () => number;
export function azar(semilla: number): Azar {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = (hex: string): V3 => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };

/** Junta muchas superficies pequeñas en una sola geometría con color por vértice. */
export class Malla {
  p: number[] = []; c: number[] = []; t: number[] = []; i: number[] = [];
  superficie(nu: number, nv: number, f: (u: number, v: number) => V3, color: (u: number, v: number) => V3) {
    const o = this.p.length / 3;
    for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) {
      const u = a / nu, v = b / nv;
      this.p.push(...f(u, v)); this.c.push(...color(u, v)); this.t.push(u, v);
    }
    for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) {
      const k = o + b * (nu + 1) + a;
      this.i.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1);
    }
  }
  bola(x: number, y: number, z: number, r: number, color: V3, n = 5, m = 3) {
    this.superficie(n, m, (u, v) => {
      const a = u * Math.PI * 2, b = v * Math.PI;
      return [x - Math.sin(b) * Math.cos(a) * r, y - Math.cos(b) * r, z + Math.sin(b) * Math.sin(a) * r];
    }, (_, v) => { const s = mix(0.72, 1, v); return [color[0] * s, color[1] * s, color[2] * s]; });
  }
  tubo(pts: V3[], r: number, color: V3, n = 5, r2 = r) {
    const curva = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
    const m = Math.max(2, (pts.length - 1) * 3), F = curva.computeFrenetFrames(m, false);
    this.superficie(n, m, (u, v) => {
      const k = Math.round(v * m), q = curva.getPoint(v), a = u * Math.PI * 2, rr = mix(r, r2, v);
      q.addScaledVector(F.normals[k], -Math.cos(a) * rr).addScaledVector(F.binormals[k], Math.sin(a) * rr);
      return [q.x, q.y, q.z];
    }, () => color);
  }
  /** Copia otra malla ya girada y movida. */
  sumar(o: Malla, m: THREE.Matrix4, tinte: V3 = [1, 1, 1]) {
    const b = this.p.length / 3, q = new THREE.Vector3();
    for (let k = 0; k < o.p.length; k += 3) { q.set(o.p[k], o.p[k + 1], o.p[k + 2]).applyMatrix4(m); this.p.push(q.x, q.y, q.z); this.c.push(o.c[k] * tinte[0], o.c[k + 1] * tinte[1], o.c[k + 2] * tinte[2]); }
    for (const x of o.t) this.t.push(x);
    for (const x of o.i) this.i.push(x + b);
  }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.t, 2));
    g.setIndex(this.i); g.computeVertexNormals();
    return g;
  }
}

const VERDE = lin("#4c7a2c"), VERDE2 = lin("#2f5a22"), TALLO = lin("#5b8a3a");
const gris = (s: number): V3 => [s, s, s];

/** Rosa abierta: espiral apretada al centro y pétalos que se abren y enrollan el borde. */
function rosa(m: Malla, N: number, R: number, alto: number, abre: number, nu = 9, nv = 9, semilla = 3) {
  const r = azar(semilla);
  for (let k = 0; k < N; k++) {
    const t = k / (N - 1), a0 = k * 2.39996 + (r() - 0.5) * 0.35;
    const ancho = mix(2.5, 0.86, Math.pow(t, 0.55)), Rm = R * mix(0.07, 0.8, Math.pow(t, 0.8));
    const H = alto * mix(1, 0.7, t * t) * mix(0.94, 1.06, r()), riza = abre * suave(0.3, 1, t) * mix(0.75, 1.25, r());
    const f1 = r() * 6, f2 = mix(0.5, 1.4, r()), pico = mix(-0.05, 0.08, r()), vence = t > 0.7 && r() > 0.62 ? 0.5 : 0, y0 = -alto * 0.02 * t;
    m.superficie(nu, nv, (uu, v) => {
      const u = uu * 2 - 1, au = Math.abs(u);
      const punta = 1 - 0.22 * Math.pow(au, 3) + pico * suave(0.3, 0, au) * t + 0.018 * t * Math.sin(u * 7 * f2 + f1 * 2);
      const w = v * punta;
      const bulto = 0.22 + 0.78 * Math.sin(clamp(w / 0.62) * Math.PI * 0.5);
      let rad = Rm * bulto * (1 - 0.3 * (1 - t) * w * w);
      const c = suave(0.58, 1, w + 0.07 * au * t);
      rad += riza * R * 0.25 * c * c * (1 + 0.6 * au);
      const y = y0 + H * w - (riza * 0.2 + vence * 0.22) * alto * c * c * c * (1 + 0.7 * au * au);
      // los pétalos se montan uno sobre otro, no atraviesan
      rad += R * 0.045 * u * (0.3 + 0.7 * t) + R * 0.022 * t * Math.sin(u * 4 * f2 + f1) * w;
      const a = a0 + u * ancho * (0.42 + 0.58 * suave(0, 0.5, w));
      return [Math.cos(a) * rad, y + R * 0.018 * t * Math.sin(u * 5 + f1), Math.sin(a) * rad];
    }, (uu, v) => {
      const au = Math.abs(uu * 2 - 1);
      // más oscuro donde la luz no entra: base de cada pétalo y centro de la espiral
      const s = mix(0.12, 1, suave(0.3, 1, v)) * mix(0.72, 1, suave(0, 0.45, t)) * (0.9 + 0.16 * suave(0.8, 1, Math.max(v, au)));
      return gris(s);
    });
  }
}
function caliz(m: Malla, R: number, n = 5) {
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2;
    m.superficie(4, 5, (uu, v) => {
      const u = uu * 2 - 1, an = R * 0.34 * Math.sin(Math.PI * Math.pow(1 - v, 0.7)) * 0.9 + 0.002;
      const d = R * (0.1 + 0.95 * v), x = d, z = u * an, y = -R * 0.06 - R * 0.12 * v - R * 0.25 * v * v;
      return [Math.cos(a0) * x - Math.sin(a0) * z, y, Math.sin(a0) * x + Math.cos(a0) * z];
    }, (_, v) => [VERDE[0] * mix(0.8, 1.1, v), VERDE[1] * mix(0.8, 1.1, v), VERDE[2]]);
  }
  m.bola(0, -R * 0.12, 0, R * 0.26, VERDE, 8, 5);
}
function tallo(m: Malla, largo = 1.6, r = 0.035) { m.tubo([[0, -0.05, 0], [0.02, -largo / 2, 0], [0, -largo, 0]], r, TALLO, 6); }

/** Pétalo plano que nace en el centro: dir = ángulo, sube con `eleva` y cae con `cae`. */
function petalo(m: Malla, o: { a: number; r0: number; L: number; W: number; eleva: number; cae: number; canal: number; punta: number; y?: number; giro?: number; nu?: number; nv?: number; color: (u: number, v: number) => V3; onda?: number; f?: number }) {
  const ca = Math.cos(o.a), sa = Math.sin(o.a);
  m.superficie(o.nu ?? 4, o.nv ?? 7, (uu, v) => {
    const u = uu * 2 - 1;
    const an = o.W * Math.pow(Math.sin(Math.PI * clamp(0.1 + 0.9 * Math.pow(v, o.punta))), 0.75) * (v > 0.999 ? 0.05 : 1);
    const d = o.r0 + o.L * v * (1 - 0.12 * o.cae * v), z = u * an;
    const y = (o.y ?? 0) + o.L * (o.eleva * v - o.cae * v * v) + o.canal * an * u * u + (o.onda ?? 0) * Math.sin(v * 9 + (o.f ?? 0)) * u + (o.giro ?? 0) * z * v;
    return [ca * d - sa * z, y, sa * d + ca * z];
  }, o.color);
}

function girasol(va = 0): { fijo: Malla } {
  const m = new Malla(), r = azar(11 + va * 13);
  const base = lin("#e58200"), med = lin("#ffba00"), punta = lin("#ffd012");
  for (const [n, L, el, y] of [[17, 0.36, 0.1, -0.02], [18, 0.35, 0.3, 0.0], [14, 0.29, 0.52, 0.02]] as const)
    for (let k = 0; k < n; k++) {
      const j = mix(0.9, 1.1, r()), s = mix(0.86, 1.06, r());
      petalo(m, {
        a: ((k + r() * 0.5) / n) * Math.PI * 2 + n, r0: 0.19, L: L * j, W: 0.072 * mix(0.88, 1.15, r()), eleva: el * mix(0.6, 1.3, r()), cae: mix(0.12, 0.5, r()), canal: 0.55, punta: 0.72, y, giro: (r() - 0.5) * 0.9, nu: 4, nv: 7, onda: 0.006, f: r() * 6,
        color: (u, v) => { const t = suave(0, 0.45, v), t2 = suave(0.4, 1, v), nerv = 1 - 0.13 * Math.exp(-Math.pow((u - 0.5) * 9, 2)); return [0, 1, 2].map((q) => mix(mix(base[q], med[q], t), punta[q], t2) * s * nerv) as V3; },
      });
    }
  // disco con semillas en espiral
  const osc = lin("#2a1206"), cafe = lin("#6d3a10"), claro = lin("#8a5a1c");
  m.superficie(20, 5, (u, v) => { const a = -u * Math.PI * 2, d = 0.235 * (1 - v); return [Math.cos(a) * d, 0.02 + 0.055 * Math.sin(v * Math.PI * 0.5), Math.sin(a) * d]; }, () => osc);
  for (let k = 0; k < 330; k++) {
    const q = k / 330, d = 0.236 * Math.sqrt(q), a = k * 2.39996, h = 0.022 + 0.055 * Math.sin((1 - d / 0.236) * Math.PI * 0.5), s = 0.0095 * (0.75 + 0.5 * q);
    const col = q > 0.72 ? cafe : q < 0.12 ? claro : osc, x = Math.cos(a) * d, z = Math.sin(a) * d, alto = (q > 0.72 ? 0.03 : 0.014) * mix(0.8, 1.3, r());
    const o = m.p.length / 3;
    for (const [dx, dz] of [[-s, -s], [s, -s], [s, s], [-s, s]]) { m.p.push(x + dx, h, z + dz); m.c.push(col[0] * 0.5, col[1] * 0.5, col[2] * 0.5); m.t.push(0, 0); }
    m.p.push(x * 1.03, h + alto, z * 1.03); m.c.push(col[0] * 1.5, col[1] * 1.4, col[2] * 1.3); m.t.push(0, 0);
    m.i.push(o + 1, o, o + 4, o + 2, o + 1, o + 4, o + 3, o + 2, o + 4, o, o + 3, o + 4);
  }
  // cáliz verde por debajo
  for (let k = 0; k < 16; k++) petalo(m, { a: (k / 16) * 6.283, r0: 0.08, L: 0.27, W: 0.05, eleva: -0.1, cae: 0.05, canal: 0.2, punta: 0.55, y: -0.05, nu: 2, nv: 4, color: (_, v) => [VERDE[0] * mix(0.7, 1.1, v), VERDE[1] * mix(0.7, 1.1, v), VERDE[2]] });
  m.bola(0, -0.06, 0, 0.12, VERDE, 10, 5); tallo(m, 1.6, 0.05);
  return { fijo: m };
}

function lirio() {
  const t = new Malla(), m = new Malla(), ant = lin("#8c3d12");
  for (let k = 0; k < 6; k++) petalo(t, {
    a: (k / 6) * 6.283 + 0.2, r0: 0.03, L: 0.64, W: k % 2 ? 0.155 : 0.115, eleva: 0.72, cae: k % 2 ? 0.72 : 0.82, canal: 0.35, punta: 0.85, y: k % 2 ? 0.012 : 0, nu: 8, nv: 12, onda: 0.012, f: k * 2, giro: 0.12,
    color: (u, v) => { const q = Math.abs(u * 2 - 1); return gris(mix(0.72, 1.06, suave(0, 0.5, v)) * (1 - 0.16 * Math.exp(-q * q * 40)) * (1 + 0.14 * q)); },
  });
  for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283, c = Math.cos(a), s = Math.sin(a); m.tubo([[0, 0, 0], [c * 0.06, 0.2, s * 0.06], [c * 0.17, 0.37, s * 0.17]], 0.008, lin("#dfe8b0"), 4); m.bola(c * 0.18, 0.38, s * 0.18, 0.03, ant, 6, 4); }
  m.tubo([[0, 0, 0], [0, 0.25, 0], [0.03, 0.47, 0.02]], 0.012, lin("#cfe09a"), 5); m.bola(0.03, 0.47, 0.02, 0.026, lin("#9a6b8c"), 6, 4);
  m.tubo([[0, -0.1, 0], [0.16, 0.08, 0.1], [0.28, 0.42, 0.2]], 0.02, TALLO, 5);
  m.superficie(8, 8, (u, v) => { const a = u * 6.283, r = 0.055 * Math.sin(Math.PI * (0.08 + 0.9 * v)); return [0.28 + 0.1 * v + Math.cos(a) * r, 0.4 + 0.38 * v, 0.2 + 0.07 * v + Math.sin(a) * r]; }, (_, v) => lin(v > 0.5 ? "#c9d28c" : "#8fae5a"));
  tallo(m, 1.6, 0.04);
  return { tinte: t, fijo: m };
}

/** Un tallo de astromelia: cinco flores con pétalos pintados con rayitas. */
function astromelia() {
  const t = new Malla(), m = new Malla(), flor = new Malla(), cen = new Malla(), r = azar(5);
  for (let k = 0; k < 6; k++) petalo(flor, {
    a: (k / 6) * 6.283, r0: 0.012, L: k % 2 ? 0.2 : 0.18, W: k % 2 ? 0.05 : 0.07, eleva: 0.95, cae: 0.62, canal: 0.5, punta: k % 2 ? 0.95 : 1.15, nu: 6, nv: 7, y: k % 2 ? 0.006 : 0,
    color: (_, v) => gris(mix(0.62, 1.04, suave(0, 0.5, v))),
  });
  // solo los pétalos angostos llevan rayas (uv); los anchos usan la parte lisa de la textura
  for (let k = 0; k < 6; k++) if (k % 2 === 0) for (let q = 0; q < 56; q++) flor.t[(k * 56 + q) * 2 + 1] *= 0.02;
  for (let k = 0; k < 5; k++) { const a = k * 1.3; cen.tubo([[0, 0, 0], [Math.cos(a) * 0.03, 0.1, Math.sin(a) * 0.03], [Math.cos(a) * 0.06, 0.15, Math.sin(a) * 0.06]], 0.004, lin("#e6a9b8"), 3); cen.bola(Math.cos(a) * 0.06, 0.152, Math.sin(a) * 0.06, 0.01, lin("#7a6a3a"), 4, 3); }
  for (let k = 0; k < 6; k++) {
    const a = k * 2.4, d = k ? 0.19 : 0, M = new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * d, 0.02 - d * 0.25 + r() * 0.05, Math.sin(a) * d), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * d * 3.6, r() * 6, -Math.cos(a) * d * 3.6, "XZY")), new THREE.Vector3().setScalar(mix(0.9, 1.15, r())));
    t.sumar(flor, M); m.sumar(cen, M);
    m.tubo([[Math.cos(a) * d, -d * 0.25 + 0.02, Math.sin(a) * d], [Math.cos(a) * d * 0.6, -0.2, Math.sin(a) * d * 0.6], [0, -0.45, 0]], 0.012, TALLO, 4);
  }
  tallo(m, 1.5, 0.025);
  return { tinte: t, fijo: m };
}

function clavel(va = 0) {
  const t = new Malla(), m = new Malla(), r = azar(21 + va * 8);
  const N = 30;
  for (let k = 0; k < N; k++) {
    const q = k / (N - 1), a0 = k * 2.39996, f = r() * 6, L = mix(0.24, 0.27, q), lean = mix(0.12, 1.25, q), W = mix(0.35, 0.55, q);
    t.superficie(10, 5, (uu, v) => {
      const u = uu * 2 - 1, ab = suave(0.3, 1, v), a = a0 + u * W * (0.3 + 0.9 * v) / (0.45 + 0.55 * q);
      const an = lean * (0.45 + 0.55 * v), d = 0.015 + L * v * Math.sin(an), riz = ab * 0.021 * Math.sin(u * 13 + f) + ab * 0.012 * Math.sin(u * 29 + f * 2);
      const y = L * v * Math.cos(an) + riz + (v > 0.95 ? 0.014 * (uu * 10 % 2 < 1 ? 1 : -1) : 0);
      return [Math.cos(a) * (d + riz * 0.6), y, Math.sin(a) * (d + riz * 0.6)];
    }, (_, v) => gris(mix(0.3, 1.08, suave(0.2, 1, v))));
  }
  m.superficie(8, 4, (u, v) => { const a = u * 6.283, d = mix(0.035, 0.07, Math.sqrt(v)); return [Math.cos(a) * d, -0.16 + 0.19 * v, Math.sin(a) * d]; }, () => VERDE);
  tallo(m, 1.5, 0.022);
  return { tinte: t, fijo: m };
}

function margarita() {
  const t = new Malla(), m = new Malla(), flor = new Malla(), cen = new Malla(), r = azar(9);
  for (let k = 0; k < 34; k++) petalo(flor, { a: (k / 17) * 6.283 + (k > 16 ? 0.18 : 0) + r() * 0.08, r0: 0.045, L: (k > 16 ? 0.2 : 0.24) * mix(0.9, 1.08, r()), W: 0.03, eleva: k > 16 ? 0.34 : 0.1, cae: 0.16, canal: 0.5, punta: 0.9, nu: 3, nv: 4, color: (_, v) => gris(mix(0.7, 1, suave(0, 0.5, v))) });
  const am = lin("#d9c02a"), ve = lin("#8fae2c");
  cen.bola(0, 0.005, 0, 0.055, am, 10, 6);
  for (let k = 0; k < 60; k++) { const q = k / 60, d = 0.056 * Math.sqrt(q), a = k * 2.39996; cen.bola(Math.cos(a) * d, 0.058 - 0.02 * q, Math.sin(a) * d, 0.008, q < 0.4 ? ve : am, 4, 2); }
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094, d = 0.23, M = new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * d, k * 0.03, Math.sin(a) * d), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.35, k, -Math.cos(a) * 0.35)), new THREE.Vector3().setScalar(1 - k * 0.06));
    t.sumar(flor, M); m.sumar(cen, M); m.tubo([[Math.cos(a) * d, k * 0.03, Math.sin(a) * d], [Math.cos(a) * 0.1, -0.25, Math.sin(a) * 0.1], [0, -0.6, 0]], 0.014, TALLO, 4);
  }
  tallo(m, 1.5, 0.022);
  return { tinte: t, fijo: m };
}

function minirosa() {
  const t = new Malla(), m = new Malla(), flor = new Malla(), cal = new Malla(), r = azar(31);
  rosa(flor, 13, 0.15, 0.2, 0.8, 6, 6, 8); caliz(cal, 0.13);
  for (let k = 0; k < 5; k++) {
    const a = k * 2.4, d = k ? 0.2 : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, y = -d * 0.3 + r() * 0.06;
    const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(z * 1.6, r() * 6, -x * 1.6, "XZY")), new THREE.Vector3().setScalar(mix(0.8, 1.05, r())));
    t.sumar(flor, M); m.sumar(cal, M); m.tubo([[x, y, z], [x * 0.5, -0.25, z * 0.5], [0, -0.6, 0]], 0.012, TALLO, 4);
  }
  tallo(m, 1.5, 0.022);
  return { tinte: t, fijo: m };
}

/** Flor de nube: ramillete fino con decenas de florecitas. */
function nube() {
  const m = new Malla(), r = azar(77), bl = lin("#fffdf8");
  for (let k = 0; k < 13; k++) {
    const a = k * 2.4, d = 0.3 * Math.sqrt(k / 13), x = Math.cos(a) * d, z = Math.sin(a) * d;
    m.tubo([[0, -0.9, 0], [x * 0.4, -0.35, z * 0.4], [x, -0.02, z]], 0.006, TALLO, 3);
    for (let j = 0; j < 7; j++) {
      const b = r() * 6.283, e = 0.03 + r() * 0.1, px = x + Math.cos(b) * e, pz = z + Math.sin(b) * e, py = 0.02 + r() * 0.16 - d * 0.2;
      m.tubo([[x, -0.06, z], [px, py, pz]], 0.003, VERDE, 3);
      const R = mix(0.018, 0.034, r());
      // florecita: tres bolitas aplastadas para que se vea doble
      m.bola(px, py, pz, R, bl, 5, 3);
      for (let q = 0; q < 4; q++) { const g = q * 1.57 + b; petalo2(m, px, py + R * 0.3, pz, g, R * 1.5, bl); }
    }
  }
  return { fijo: m };
}
function petalo2(m: Malla, x: number, y: number, z: number, a: number, L: number, c: V3) {
  const o = m.p.length / 3, ca = Math.cos(a), sa = Math.sin(a), w = L * 0.45;
  m.p.push(x, y, z, x + ca * L * 0.6 - sa * w, y + L * 0.35, z + sa * L * 0.6 + ca * w, x + ca * L, y + L * 0.3, z + sa * L, x + ca * L * 0.6 + sa * w, y + L * 0.35, z + sa * L * 0.6 - ca * w);
  for (let k = 0; k < 4; k++) { const s = k ? 1 : 0.75; m.c.push(c[0] * s, c[1] * s, c[2] * s); m.t.push(0, 0); }
  m.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
}

function statice() {
  const m = new Malla(), r = azar(41), a1 = lin("#7342c9"), a2 = lin("#9a6be0"), bl = lin("#efe6ff");
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4, d = 0.28 * Math.sqrt(k / 9), x = Math.cos(a) * d, z = Math.sin(a) * d;
    m.tubo([[0, -0.9, 0], [x * 0.5, -0.3, z * 0.5], [x, 0.02, z]], 0.012, VERDE, 4);
    for (let j = 0; j < 15; j++) {
      const b = r() * 6.283, e = r() * 0.1, px = x + Math.cos(b) * e, pz = z + Math.sin(b) * e, py = 0.02 + r() * 0.1 - d * 0.15, c = r() > 0.5 ? a1 : a2, L = mix(0.035, 0.05, r());
      for (let q = 0; q < 5; q++) petalo2(m, px, py, pz, q * 1.257 + b, L, c);
      if (j % 3 === 0) m.bola(px, py + 0.012, pz, 0.009, bl, 4, 2);
    }
  }
  return { fijo: m };
}

/** Ramita de hojas de té: brillantes, con nervio. */
export function hojas() {
  const m = new Malla(), r = azar(61);
  for (let k = 0; k < 7; k++) {
    const s = mix(0.8, 1.2, r()), y = -0.55 + k * 0.1;
    petalo(m, { a: k * 2.4, r0: 0.01, L: mix(0.36, 0.52, r()), W: 0.1, eleva: 0.95, cae: 0.45, canal: 0.5, punta: 0.8, y, nu: 4, nv: 7, onda: 0.01, f: k,
      color: (u) => { const n = Math.exp(-Math.pow((u - 0.5) * 12, 2)) * 0.35; return [mix(VERDE2[0], VERDE[0], n + 0.2) * s, mix(VERDE2[1], VERDE[1], n + 0.2) * s, VERDE2[2] * s]; } });
  }
  tallo(m, 1.4, 0.02);
  return m.geometria();
}

export type Piezas = { tinte?: THREE.BufferGeometry; fijo?: THREE.BufferGeometry };
/** Radio que ocupa cada flor dentro del ramo. */
export const RADIO: Record<Forma, number> = { rosa: 0.35, eterna: 0.33, girasol: 0.55, lirio: 0.56, astromelia: 0.33, clavel: 0.27, margarita: 0.4, minirosa: 0.33, nube: 0.33, statice: 0.32 };

/** Cuántas figuras distintas hay de cada flor, para que no salgan todas iguales. */
export const VARIANTES: Partial<Record<Forma, number>> = { rosa: 4, eterna: 2, girasol: 3, clavel: 2 };

export function crearFlor(f: Forma, va = 0): Piezas {
  if (f === "rosa") { const t = new Malla(), m = new Malla(); const [N, R, H, abre] = [[26, 0.36, 0.5, 1], [23, 0.335, 0.53, 0.66], [29, 0.375, 0.47, 1.22], [25, 0.35, 0.51, 0.86]][va % 4];
    rosa(t, N, R, H, abre, 14, 12, 3 + va * 17); caliz(m, 0.3); tallo(m); return { tinte: t.geometria(), fijo: m.geometria() }; }
  // la eterna es de cinta satinada: menos pétalos, más gruesos y parejos
  if (f === "eterna") { const t = new Malla(), m = new Malla(); rosa(t, 17, 0.33, 0.42, 0.75 + va * 0.2, 10, 8, 14 + va * 9); caliz(m, 0.24); tallo(m); return { tinte: t.geometria(), fijo: m.geometria() }; }
  const o: { tinte?: Malla; fijo?: Malla } = { girasol, lirio, astromelia, clavel, margarita, minirosa, nube, statice }[f](va);
  return { tinte: o.tinte?.geometria(), fijo: o.fijo?.geometria() };
}
