/** Escena 3D del ramo: acomoda las flores, arma el papel y maneja la cámara. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { COLORES, FLORES, LAZOS, PAPELES, type Diseno, type Forma } from "@/lib/ramo";
import { azar, crearFlor, hojas, Malla, RADIO, type Piezas } from "./geometrias";

export type Vista = "frente" | "arriba" | "abajo" | "lado" | "atras" | "cerca";
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function lienzo(w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void, color = true) {
  const el = document.createElement("canvas"); el.width = w; el.height = h;
  pinta(el.getContext("2d")!);
  const t = new THREE.CanvasTexture(el); t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class EscenaRamo {
  private r: THREE.WebGLRenderer;
  private s = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  private ctl: OrbitControls;
  private grupo = new THREE.Group();
  private sol: THREE.DirectionalLight;
  private piezas = new Map<Forma, Piezas>();
  private hoja = hojas();
  private mats: Record<string, THREE.Material>;
  private viva = true; private pedir = true; private anim: null | { t: number; de: THREE.Vector3; a: THREE.Vector3; de2: THREE.Vector3; a2: THREE.Vector3 } = null;
  private ultimo = 0; private ro: ResizeObserver; private centroY = 2.4; private tam = 1; private turno = 0;
  private peluches = new Map<string, Promise<THREE.BufferGeometry[]>>();
  private tex = new THREE.TextureLoader();
  alGirar?: (girando: boolean) => void;

  constructor(private canvas: HTMLCanvasElement, private rutaPeluche = "/real/peluches/3d/") {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.s.background = lienzo(512, 512, (c) => { const g = c.createRadialGradient(256, 215, 40, 256, 256, 370); g.addColorStop(0, "#fbf7f0"); g.addColorStop(0.6, "#f1e9de"); g.addColorStop(1, "#ddd0c0"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); });
    const pm = new THREE.PMREMGenerator(r); this.s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.s.environmentIntensity = 0.42; pm.dispose();
    const sol = (this.sol = new THREE.DirectionalLight("#fff3e2", 2.15)); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0012; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4;
    const azul = new THREE.DirectionalLight("#dfe9ff", 0.7); azul.position.set(-5, 3, 2);
    const atras = new THREE.DirectionalLight("#ffe9ef", 0.9); atras.position.set(1, 4, -6);
    this.s.add(sol, sol.target, azul, atras, new THREE.HemisphereLight("#ffffff", "#f3e6da", 0.5), this.grupo);

    // mesa: se ve desde arriba y desaparece al mirar desde abajo
    const piso = new THREE.Mesh(new THREE.CircleGeometry(14, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.13, color: "#3b2a1c" }));
    piso.receiveShadow = true; this.s.add(piso);

    const petaloBump = lienzo(256, 256, (c) => {
      c.fillStyle = "#808080"; c.fillRect(0, 0, 256, 256); const a = azar(2);
      for (let k = 0; k < 130; k++) { const x = a() * 256, g = a() > 0.5 ? 150 : 105; c.strokeStyle = `rgba(${g},${g},${g},.35)`; c.lineWidth = 0.6 + a() * 1.6; c.beginPath(); c.moveTo(128 + (x - 128) * 0.35, 256); c.quadraticCurveTo(x, 130, x + (x - 128) * 0.25, 0); c.stroke(); }
    }, false);
    const rayas = lienzo(128, 128, (c) => {
      c.fillStyle = "#fff"; c.fillRect(0, 0, 128, 128); const a = azar(4); c.strokeStyle = "#6b1030"; c.lineCap = "round";
      for (let k = 0; k < 24; k++) { const x = 22 + a() * 84, y = 30 + a() * 62; c.lineWidth = 1.5 + a() * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (64 - x) * 0.12, y + 9 + a() * 12); c.stroke(); }
      const g = c.createLinearGradient(0, 70, 0, 20); g.addColorStop(0, "rgba(255,226,90,.55)"); g.addColorStop(1, "rgba(255,226,90,0)"); c.globalCompositeOperation = "multiply"; c.fillStyle = g; c.fillRect(30, 20, 68, 70);
    });
    const pecas = lienzo(128, 256, (c) => {
      c.fillStyle = "#fff"; c.fillRect(0, 0, 128, 256); const a = azar(6);
      for (let k = 0; k < 60; k++) { c.fillStyle = "rgba(150,25,75,.5)"; c.beginPath(); c.arc(30 + a() * 68, 130 + a() * 110, 1 + a() * 1.6, 0, 7); c.fill(); }
    });
    // En la sombra de un pétalo el color se pone más profundo, no gris.
    const P = (o: THREE.MeshPhysicalMaterialParameters) => {
      const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, ...o });
      m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n float luz = min(color.r, 1.0);\n vColor.rgb = pow(instanceColor.rgb, vec3(1.0 + 1.5 * (1.0 - luz))) * mix(vec3(0.95, 0.8, 0.6), vec3(1.0), luz) * mix(color.r, 1.0, 0.36);\n#endif"); };
      return m;
    };
    this.mats = {
      rosa: P({ roughness: 0.56, bumpMap: petaloBump, bumpScale: 0.7, envMapIntensity: 0.8 }),
      eterna: P({ roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.35 }),
      lirio: P({ roughness: 0.5, map: pecas }), astromelia: P({ roughness: 0.55, map: rayas }),
      petalo: P({ roughness: 0.65 }), fijo: P({ roughness: 0.62 }), hoja: P({ roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
      oro: new THREE.MeshStandardMaterial({ color: "#e2b13c", metalness: 1, roughness: 0.24, side: THREE.DoubleSide, envMapIntensity: 2.2 }),
      perla: new THREE.MeshPhysicalMaterial({ color: "#fffaf3", roughness: 0.2, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color("#ffd9e6") }),
      tul: new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.32, side: THREE.DoubleSide, roughness: 0.8, depthWrite: false }),
    };

    const c = (this.ctl = new OrbitControls(this.cam, canvas));
    c.enableDamping = true; c.dampingFactor = 0.08; c.enablePan = false; c.minPolarAngle = 0.02; c.maxPolarAngle = Math.PI * 0.93; c.rotateSpeed = 0.8; c.zoomSpeed = 0.9;
    c.addEventListener("change", () => (this.pedir = true));
    c.addEventListener("start", () => { this.anim = null; this.girar(false); });
    this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(canvas.parentElement!); this.medir();
    requestAnimationFrame(this.cuadro);
  }

  private medir() {
    const p = this.canvas.parentElement!, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    this.r.setSize(w, h, false); this.cam.aspect = w / h;
    // sube un poco el ramo para que los botones de abajo no lo tapen
    this.cam.setViewOffset(w, h, 0, h < 340 ? 17 : 14, w, h); this.pedir = true;
  }
  private cuadro = (t: number) => {
    if (!this.viva) return;
    const dt = Math.min(0.05, (t - this.ultimo) / 1000); this.ultimo = t;
    if (this.anim) {
      const a = this.anim; a.t = Math.min(1, a.t + dt / 0.9); const k = suave(0, 1, a.t);
      // gira alrededor del ramo en vez de atravesarlo
      const A = new THREE.Spherical().setFromVector3(a.de), B = new THREE.Spherical().setFromVector3(a.a);
      let d = B.theta - A.theta; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      this.ctl.target.lerpVectors(a.de2, a.a2, k);
      this.cam.position.setFromSpherical(new THREE.Spherical(mix(A.radius, B.radius, k), mix(A.phi, B.phi, k), A.theta + d * k)).add(this.ctl.target);
      if (a.t >= 1) this.anim = null; this.pedir = true;
    }
    this.ctl.update(dt);
    if (this.pedir) {
      this.pedir = false; this.r.render(this.s, this.cam);
      // celular lento: baja la nitidez para que gire fluido
      if (this.girandoOAnimando() && dt > 0) { this.lentos = this.lentos * 0.9 + (dt > 0.042 ? 0.1 : 0); if (this.lentos > 0.75 && this.r.getPixelRatio() > 1) { this.r.setPixelRatio(Math.max(1, this.r.getPixelRatio() - 0.5)); this.lentos = 0; this.medir(); } }
    }
    requestAnimationFrame(this.cuadro);
  };

  private lentos = 0;
  private girandoOAnimando() { return this.ctl.autoRotate || this.anim !== null; }
  girar(si: boolean) { this.ctl.autoRotate = si; this.ctl.autoRotateSpeed = 1.6; this.pedir = true; this.alGirar?.(si); }
  zoom(f: number) { this.girar(false); this.anim = null; const v = this.cam.position.clone().sub(this.ctl.target); v.setLength(THREE.MathUtils.clamp(v.length() * f, this.ctl.minDistance, this.ctl.maxDistance)); this.irA(v, this.ctl.target.clone()); }
  private distancia() { const a = this.cam.aspect, v = Math.tan((this.cam.fov * Math.PI) / 360), R = this.tam; return Math.max(R / v, (R * 0.86) / (v * a)) * (this.canvas.clientHeight < 340 ? 1.12 : 1.04); }
  private irA(a: THREE.Vector3, blanco: THREE.Vector3, ya = false) {
    if (ya) { this.ctl.target.copy(blanco); this.cam.position.copy(blanco).add(a); this.ctl.update(); this.pedir = true; return; }
    this.anim = { t: 0, de: this.cam.position.clone().sub(this.ctl.target), a, de2: this.ctl.target.clone(), a2: blanco };
  }
  vista(v: Vista, ya = false) {
    this.girar(false);
    const d = this.distancia(), [az, el, f, y] = { frente: [0, 0.5, 1, 0], arriba: [0, 1.5, 0.86, 0.3], abajo: [0.5, -0.75, 1, 0], lado: [1.45, 0.25, 1, 0], atras: [Math.PI, 0.2, 1, 0], cerca: [0.15, 0.75, 0.46, this.tam * 0.45] }[v];
    this.irA(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d * f), new THREE.Vector3(0, this.centroY + y, 0), ya);
  }
  /** Foto del ramo para el carrito. */
  foto(lado = 360): string {
    const pos = this.cam.position.clone(), obj = this.ctl.target.clone(), asp = this.cam.aspect, an = this.anim; this.anim = null;
    const pr = this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(lado, lado, false); this.cam.aspect = 1; this.cam.clearViewOffset(); this.cam.updateProjectionMatrix();
    const d = this.distancia(); this.cam.position.set(0, this.centroY + d * 0.48, d * 0.88); this.cam.lookAt(0, this.centroY, 0);
    this.r.render(this.s, this.cam); const url = this.canvas.toDataURL("image/jpeg", 0.8);
    this.r.setPixelRatio(pr); this.cam.aspect = asp; this.cam.position.copy(pos); this.ctl.target.copy(obj); this.cam.lookAt(obj); this.anim = an; this.medir(); this.r.render(this.s, this.cam);
    return url;
  }
  destruir() { this.viva = false; this.ro.disconnect(); this.ctl.dispose(); this.vaciar(); for (const p of this.piezas.values()) { p.tinte?.dispose(); p.fijo?.dispose(); } this.r.dispose(); }

  private vaciar() {
    this.grupo.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); const m = o as THREE.Mesh; if (m.userData.propio) { m.geometry.dispose(); const t = m.material as THREE.MeshStandardMaterial; t.map?.dispose(); t.dispose(); } });
    this.grupo.clear();
  }
  private malla(g: THREE.BufferGeometry, m: THREE.Material, propio = true) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.userData.propio = propio && !Object.values(this.mats).includes(m); this.grupo.add(o); return o; }

  /** Rehace el ramo con el diseño dado. `peluche` = slug del peluche elegido. */
  armar(d: Diseno, peluche?: string, primera = false) {
    const turno = ++this.turno; this.vaciar();
    const rnd = azar(7), ramo = d.base === "ramo", largo = d.base === "cajita" || d.base === "bolso";
    // 1. Lista de flores, de la más grande a la más chica, intercaladas por color
    type Pieza = { id: string; forma: Forma; color: string; rad: number; x: number; z: number; rel: boolean; peso: number };
    const lista: Pieza[] = [];
    for (const f of FLORES) {
      const porcion = f.forma === "nube" || f.forma === "statice" ? 4 : 1, n = (d.flores[f.id] ?? 0) * porcion;
      for (let k = 0; k < n; k++) lista.push({ id: f.id, forma: f.forma, color: f.color, rad: RADIO[f.forma] * (porcion > 1 ? 0.62 : 1), x: 0, z: 0, rel: !!f.relleno, peso: (k + 0.5) / n + (f.relleno ? 0.55 : f.forma === "girasol" || f.forma === "lirio" ? -0.25 : 0) + FLORES.indexOf(f) * 0.0013 });
    }
    lista.sort((a, b) => a.peso - b.peso);
    const Rp = peluche ? 0.78 : 0;
    // 2. Empaque: parten de una espiral y se empujan hasta no pisarse
    const area = lista.reduce((s, p) => s + p.rad * p.rad, 0) + Rp * Rp, R0 = Math.sqrt(area) * 1.06;
    let acum = 0; lista.forEach((p, k) => { acum += p.rad * p.rad; const q = R0 * Math.sqrt(acum / area) * 0.95, a = k * 2.39996 + 0.6; p.x = Math.cos(a) * q; p.z = Math.sin(a) * q; });
    let pz = peluche ? -Math.max(0.42, R0 * 0.52) : 0;
    for (let it = 0; it < 260; it++) {
      const jala = it < 200 ? 0.035 : 0.006, cz = Rp ? 0.3 : 0;
      for (const p of lista) {
        p.x *= 1 - jala * (largo ? 0.55 : 1); p.z += (cz - p.z) * jala * (largo ? 1.7 : 1);
        if (Rp) { const dx = p.x, dz = p.z - pz, e = Math.hypot(dx, dz) || 1e-3, m = Rp * 0.82 + p.rad; if (e < m) { p.x += (dx / e) * (m - e); p.z += (dz / e) * (m - e); } }
      }
      for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
        const A = lista[i], B = lista[j], dx = B.x - A.x, dz = B.z - A.z, e = Math.hypot(dx, dz) || 1e-3, m = (A.rad + B.rad) * (A.rel !== B.rel ? 0.8 : 0.91);
        if (e < m) { const q = (m - e) / e / 2; A.x -= dx * q; A.z -= dz * q; B.x += dx * q; B.z += dz * q; }
      }
    }
    // centrar el conjunto (con el peluche) para que no quede un lado vacío
    for (let it = 0; it < 40; it++) {
      let mx = 0, mz = 0, lejos = 0; const todo = Rp ? [...lista, { x: 0, z: pz, rad: Rp * 0.45 }] : lista;
      for (const p of todo) { const e = Math.hypot(p.x, p.z) + p.rad; if (e > lejos) { lejos = e; mx = p.x; mz = p.z; } }
      const q = 0.12 / (1 + it * 0.15); for (const p of lista) { p.x -= mx * q; p.z -= mz * q; } if (Rp) pz -= mz * q;
    }
    let R = 0.62; for (const p of lista) R = Math.max(R, Math.hypot(p.x, p.z) + p.rad * 0.8);
    if (Rp) R = Math.max(R, -pz + 0.55);
    // en cajita y bolso el arreglo es alargado
    let Rx = R, Rz = R; if (largo) { Rx = Rz = 0.5; for (const p of lista) { Rx = Math.max(Rx, Math.abs(p.x) + p.rad * 0.7); Rz = Math.max(Rz, Math.abs(p.z) + p.rad * 0.7); } if (Rp) Rz = Math.max(Rz, -pz + 0.5); R = Math.max(Rx, Rz); }
    const alto = ramo ? 2.15 + R * 0.55 : d.base === "caja" ? 1.25 : 1.15; // altura del borde de las flores
    const curva = ramo ? 0.34 : 0.5, domoR = (q: number) => curva * Math.min(R, 1.6) * (1 - Math.min(1.15, q / R) ** 2);
    const norma = (x: number, z: number) => R * Math.hypot(x / Rx, z / Rz), domo = (x: number, z = 0) => domoR(norma(x, z));
    // 3. Flores como instancias (una sola figura repetida: liviano en el celular)
    const nudo = new THREE.Vector3(0, ramo ? 1.1 : alto - 2.2 - R, 0), dum = new THREE.Object3D(), arriba = new THREE.Vector3(0, 1, 0);
    const porId = new Map<string, Pieza[]>(); for (const p of lista) porId.set(p.id, [...(porId.get(p.id) ?? []), p]);
    for (const [, grupo] of porId) {
      const forma = grupo[0].forma; if (!this.piezas.has(forma)) this.piezas.set(forma, crearFlor(forma));
      const pz0 = this.piezas.get(forma)!, matT = this.mats[forma] ?? this.mats.petalo;
      for (const [g, mat, tinte] of [[pz0.tinte, matT, true], [pz0.fijo, this.mats.fijo, false]] as const) {
        if (!g) continue;
        const im = new THREE.InstancedMesh(g, mat, grupo.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        const az = azar(forma.length * 31 + 5), col = new THREE.Color();
        grupo.forEach((p, k) => {
          const sube = (az() - 0.5) * 0.07 + (p.rel ? -0.11 : 0);
          dum.position.set(p.x, alto + domo(p.x, p.z) + sube, p.z);
          // cada flor mira hacia afuera del domo y un poquito al frente
          const dir = new THREE.Vector3((p.x / Rx) * (ramo ? 0.62 : 0.85), 0, (p.z / Rz) * (ramo ? 0.62 : 0.85)).add(new THREE.Vector3((az() - 0.5) * 0.16, 1, 0.16 + (az() - 0.5) * 0.16)).normalize();
          dum.quaternion.setFromUnitVectors(arriba, dir).multiply(new THREE.Quaternion().setFromAxisAngle(arriba, az() * 6.283));
          const esc = mix(0.94, 1.07, az()); dum.scale.setScalar(esc); dum.updateMatrix(); im.setMatrixAt(k, dum.matrix);
          if (tinte) { col.set(p.color).offsetHSL((az() - 0.5) * 0.012, 0, (az() - 0.5) * 0.035); im.setColorAt(k, col); } else { az(); az(); }
        });
        this.grupo.add(im);
      }
    }
    // 4. Hojas de té en los huecos y alrededor; base verde oscura para que no se vea vacío
    const nh = Math.round(10 + R * 18), ih = new THREE.InstancedMesh(this.hoja, this.mats.hoja, nh); ih.castShadow = ih.receiveShadow = true; ih.frustumCulled = false;
    const usadas: [number, number][] = [];
    for (let k = 0; k < nh; k++) {
      const borde = k < nh * 0.55; let a = k * 2.39996 + 0.3, q = R * (ramo ? 0.84 : 0.62), baja = ramo ? 0.17 : 0.24;
      // las de adentro buscan el hueco más grande entre flores
      if (!borde) { let mejor = -9; for (let j = 0; j < 24; j++) { const b = rnd() * 6.283, w = R * (ramo ? 0.85 : 0.6) * Math.sqrt(rnd()), x = (Math.cos(b) * w * Rx) / R, z = (Math.sin(b) * w * Rz) / R; let m = 9; for (const p of lista) m = Math.min(m, Math.hypot(p.x - x, p.z - z) - p.rad); for (const u of usadas) m = Math.min(m, Math.hypot(u[0] - x, u[1] - z) - 0.12); if (m > mejor) { mejor = m; a = b; q = w; } } usadas.push([(Math.cos(a) * q * Rx) / R, (Math.sin(a) * q * Rz) / R]); baja = 0.3 + Math.max(0, 0.1 - mejor) * 1.6; }
      const hx = (Math.cos(a) * q * Rx) / R, hz = (Math.sin(a) * q * Rz) / R; dum.position.set(hx, alto + domo(hx, hz) - baja, hz);
      dum.quaternion.setFromUnitVectors(arriba, new THREE.Vector3(Math.cos(a) * (q / R) * (ramo ? 0.7 : 1.5), 1, Math.sin(a) * (q / R) * (ramo ? 0.7 : 1.5)).normalize()); dum.rotateY(rnd() * 6); dum.scale.setScalar(mix(0.8, 1.1, rnd())); dum.updateMatrix(); ih.setMatrixAt(k, dum.matrix);
    }
    this.grupo.add(ih);
    const fondo = new Malla(); fondo.superficie(28, 6, (u, v) => { const a = -u * 6.283, q = (ramo ? 0.97 : 0.66) * v, x = Math.cos(a) * q * Rx, z = Math.sin(a) * q * Rz; return [x, alto + domo(x, z) - 0.3 - (ramo ? 0.12 : 0.34) * v, z]; }, () => [0.02, 0.045, 0.015]);
    this.malla(fondo.geometria(), this.mats.fijo);

    const papel = COLORES.find((p) => p.id === d.papel)!.color, papel2 = PAPELES.find((p) => p.id === d.papel2)?.color ?? papel, lazo = LAZOS.find((l) => l.id === d.lazo)!.color;
    if (ramo) this.envolver(R, alto, nudo.y, papel, papel2, d.borde, lazo, d.adornos.includes("per"));
    else if (d.base === "caja") this.caja(R * 0.76, alto - 0.05, papel, lazo); else if (d.base === "canasta") this.canasta(R * 0.84, alto, papel, lazo, R); else this.cajon(Rx * 0.74, Math.max(0.42, Rz * 0.72), alto - 0.08, papel, lazo, d.base === "bolso", Rx);
    this.adornos(d, Rx, Rz, alto, domo, Rp);

    // 5. Encuadre, sombra y peluche
    const arco = d.base === "canasta" ? alto + R * 0.8 + 0.75 : d.base === "bolso" ? alto + Rx * 0.75 + 0.95 : 0;
    const top = Math.max(arco, alto + domo(0) + (peluche ? 1.95 : 0.6)); this.centroY = top * 0.5 + (ramo ? 0.25 : 0);
    this.tam = ramo ? Math.max(top * 0.56, R * 1.5 + 0.55) : Math.max(top * 0.6, Rx * 1.15 + 0.45);
    const dist = this.distancia(); this.ctl.minDistance = dist * 0.22; this.ctl.maxDistance = dist * 1.9; this.cam.far = dist * 5; this.cam.updateProjectionMatrix();
    this.sol.position.set(3.4, this.centroY + 7, 4.6); this.sol.target.position.set(0, this.centroY - 0.4, 0);
    const sc = this.sol.shadow.camera, e = this.tam * 1.35; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = 18; sc.updateProjectionMatrix();
    if (primera) this.vista("frente", true);
    else { const v = this.cam.position.clone().sub(this.ctl.target), t = new THREE.Vector3(0, this.centroY, 0); if (!this.anim && v.length() > dist * 0.75) this.irA(v.setLength(Math.max(v.length(), dist * 0.95)), t, true); }
    this.r.shadowMap.needsUpdate = true; this.pedir = true;
    if (peluche) void this.ponerPeluche(peluche, alto, pz, turno);
  }

  /** Papel coreano: pliegos en punta que se montan, cintura recogida y faldón. */
  private envolver(R: number, alto: number, yn: number, c1: string, c2: string, borde: boolean, lazo: string, perlas: boolean) {
    const Rb = R + 0.3, rc = 0.2 + R * 0.06, N = 10, rnd = azar(13);
    const papel = (c: string) => { // papel coreano mate
      const map = lienzo(512, 512, (x) => {
        x.fillStyle = c; x.fillRect(0, 0, 512, 512); const a = azar(3);
        for (let k = 0; k < 900; k++) { x.fillStyle = a() > 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.025)"; x.fillRect(a() * 512, a() * 512, 1 + a() * 40, 1); }
        if (borde) { const g = x.createLinearGradient(0, 0, 512, 0); ["#c79a2e", "#f0d27a", "#c9992c", "#efd180", "#c4962a"].forEach((q, k) => g.addColorStop(k / 4, q)); x.fillStyle = g; x.fillRect(0, 0, 512, 24); x.fillRect(0, 0, 13, 512); x.fillRect(499, 0, 13, 512); }
      });
      return new THREE.MeshPhysicalMaterial({ map, vertexColors: true, side: THREE.DoubleSide, roughness: 0.52, sheen: 0.35, sheenRoughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.5 });
    };
    const m1 = papel(c1), m2 = papel(c2);
    // de atrás hacia adelante; los del frente quedan más bajos para que luzcan las flores
    const orden = Array.from({ length: N }, (_, k) => k), blancoNegro = (): [number, number, number] => [1, 1, 1];
    for (const k of orden) {
      const a0 = Math.PI * 1.5 + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2 * Math.PI) / N, atras = (1 - Math.sin(a0)) / 2; // +z = frente
      const capa = (N - k) * 0.02, punta = mix(0.42, 1.0, atras) * (0.55 + R * 0.34) * mix(0.9, 1.1, rnd()), yb = alto + mix(-0.16, 0.2, atras), ang = mix(0.66, 0.74, rnd()), tuerce = (rnd() - 0.5) * 0.2;
      const g = new Malla();
      g.superficie(26, 26, (uu, v) => {
        const u = uu * 2 - 1, au = Math.abs(u);
        const ytop = yb + punta * (1 - au) * (1 + tuerce * u) - 0.2 * au, y = mix(yn, ytop, v), h = (y - yn) / (alto - yn);
        const abre = suave(0, 1, Math.min(1, h)) * 0.35 + Math.min(h, 1) * 0.65;
        let rad = mix(rc, Rb, abre) + Math.max(0, h - 1) * (alto - yn) * mix(0.62, 0.4, atras);
        rad += capa + 0.05 * v * v * (1 - au) 
        // doblez al centro del pliego
        rad += 0.014 * Math.exp(-u * u * 90) * suave(0.45, 1, v);
        const a = a0 + u * ang * (1 + 0.1 * v);
        // ondas comunes a todos los pliegos: así no se atraviesan
        rad += 0.03 * Math.sin(a * 6 + 1) * v + 0.03 * Math.cos(a * 24) * (1 - v) ** 3;
        return [Math.cos(a) * rad, y, Math.sin(a) * rad];
      }, blancoNegro);
      // v del mapa: la franja dorada va en el borde de arriba
      const o = this.malla(g.geometria(), Math.round(((a0 - Math.PI * 1.5) / (2 * Math.PI)) * N + N * 2) % 2 ? m2 : m1); o.userData.propio = true;
    }
    const fal = new Malla(), rf = rc + 0.34 + R * 0.12;
    fal.superficie(120, 14, (u, v) => {
      const a = -u * 6.283, pl = Math.sin(a * 13 + Math.sin(a * 3)) * mix(0.02, 0.055, v), q = mix(rc, rf, Math.pow(v, 0.85)) + pl;
      return [Math.cos(a) * q, yn * (1 - v) + 0.015 + 0.025 * v * (1 + Math.sin(a * 13)) * 0.5, Math.sin(a) * q];
    }, blancoNegro);
    for (let k = 1; k < fal.t.length; k += 2) fal.t[k] = fal.t[k] * 0.5 + 0.2;
    for (let k = 0; k < fal.t.length; k += 2) fal.t[k] = 0.1 + fal.t[k] * 0.8;
    this.malla(fal.geometria(), m1);
    const tapa = new Malla(); tapa.superficie(156, 6, (u, v) => { const a = u * 6.283, q = (rf - 0.05 + 0.03 * Math.sin(a * 13)) * v; return [Math.cos(a) * q, 0.05 + 0.5 * (1 - v) ** 1.5, Math.sin(a) * q]; }, (u, v) => { const g = mix(0.18, 0.9, v) * (0.88 + 0.12 * Math.sin(u * 6.283 * 26)); return [g, g, g]; });
    for (let k = 0; k < tapa.t.length; k++) tapa.t[k] = 0.2 + tapa.t[k] * 0.6;
    this.malla(tapa.geometria(), m1);
    this.lazo(rc + 0.09, yn, lazo, 1);
    if (perlas) {
      const radio = (a: number) => Rb - 0.1 + 0.05 * Math.sin(a * 11), alt = (a: number) => alto + 0.16 - 0.1 * Math.sin(a) + 0.1 * Math.sin(a * 11 + 1);
      const t = new Malla(); t.superficie(160, 4, (u, v) => { const a = -u * 6.283, q = mix(R * 0.86, radio(a), v); return [Math.cos(a) * q, mix(alto - 0.05, alt(a), v), Math.sin(a) * q]; }, blancoNegro);
      const o = this.malla(t.geometria(), this.mats.tul); o.castShadow = false;
      const n = Math.round(Rb * 105), im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 10, 8), this.mats.perla, n), M = new THREE.Matrix4(); im.castShadow = true;
      for (let k = 0; k < n; k++) { const a = -(k / n) * 6.283, q = radio(a); im.setMatrixAt(k, M.makeTranslation(Math.cos(a) * q, alt(a), Math.sin(a) * q)); }
      im.frustumCulled = false; this.grupo.add(im);
    }
  }

  /** Cinta satinada: lazadas, nudo y colas al frente. */
  private lazo(r: number, y: number, color: string, e: number, vuelta = true) {
    const mat = new THREE.MeshPhysicalMaterial({ color, side: THREE.DoubleSide, roughness: 0.3, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color(color).lerp(new THREE.Color("#fff"), 0.6), clearcoat: 0.2, vertexColors: true });
    const m = new Malla(), cinta = (pts: [number, number, number][], an: number, lado: (v: number) => number = () => 1) => {
      const cu = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), L = new THREE.Vector3();
      m.superficie(6, 30, (u, v) => {
        const p = cu.getPoint(v), t = cu.getTangent(v), s = (u - 0.5) * an * lado(v); L.set(0, 1, 0).addScaledVector(t, -t.y); if (L.lengthSq() < 0.12) L.set(1, 0, 0).addScaledVector(t, -t.x); L.normalize();
        p.addScaledVector(L, s); p.z += Math.sin(u * 9 + v * 4) * 0.008 * e; return [p.x, p.y, p.z];
      }, (u) => { const s = 0.9 + 0.1 * Math.sin(u * 12); return [s, s, s]; });
    };
    // vuelta en la cintura
    if (vuelta) m.superficie(48, 3, (u, v) => { const a = -u * 6.283; return [Math.cos(a) * r, y + (v - 0.5) * 0.2 * e, Math.sin(a) * r]; }, () => [0.95, 0.95, 0.95]);
    const z = r + 0.03, q = (v: number) => mix(0.45, 1, Math.sin(v * Math.PI) ** 0.6);
    for (const s of [-1, 1]) {
      cinta([[0, y, z], [s * 0.3 * e, y + 0.2 * e, z + 0.14 * e], [s * 0.66 * e, y + 0.22 * e, z + 0.12 * e], [s * 0.68 * e, y + 0.02 * e, z + 0.05 * e], [s * 0.34 * e, y - 0.04 * e, z + 0.02], [0, y, z]], 0.27 * e, q);
      cinta([[0, y, z + 0.04], [s * 0.2 * e, y + 0.26 * e, z + 0.2 * e], [s * 0.4 * e, y + 0.42 * e, z + 0.17 * e], [s * 0.5 * e, y + 0.26 * e, z + 0.1 * e], [s * 0.24 * e, y + 0.08 * e, z + 0.05], [0, y, z + 0.04]], 0.22 * e, q);
      // colas
      const lx = s * 0.1 * e, o = m.p.length;
      m.superficie(6, 16, (u, v) => { const c = (u - 0.5) * 0.2 * e, corte = v > 0.99 ? Math.abs(u - 0.5) * 0.16 * e : 0, yy = y - v * 0.92 * e - corte; return [lx + s * v * 0.3 * e + c, Math.max(yy, 0.03), z + 0.1 * e + 0.05 * Math.sin(v * 7 + s) * e + v * 0.2 * e]; }, (_, v) => { const k = 0.9 + 0.1 * Math.sin(v * 7); return [k, k, k]; }); void o;
    }
    m.superficie(12, 8, (u, v) => { const a = u * 6.283, b = v * Math.PI; return [Math.sin(b) * Math.cos(a) * 0.11 * e, y - Math.cos(b) * 0.12 * e, z + 0.07 * e + Math.sin(b) * Math.sin(a) * 0.09 * e]; }, () => [1, 1, 1]);
    this.malla(m.geometria(), mat);
  }

  private caja(R: number, alto: number, color: string, lazo: string) {
    const Rc = R, mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4, side: THREE.DoubleSide, vertexColors: true }), m = new Malla(), uno = (): [number, number, number] => [1, 1, 1];
    const perfil: [number, number][] = [[0, 0.01], [Rc - 0.03, 0.01], [Rc, 0.04], [Rc, alto - 0.14], [Rc - 0.01, alto - 0.12], [Rc - 0.045, alto - 0.14], [Rc - 0.05, alto - 0.6]];
    for (let k = 0; k < perfil.length - 1; k++) m.superficie(72, 1, (u, v) => { const a = -u * 6.283, q = mix(perfil[k][0], perfil[k + 1][0], v); return [Math.cos(a) * q, mix(perfil[k][1], perfil[k + 1][1], v), Math.sin(a) * q]; }, uno);
    this.malla(m.geometria(), mat); this.lazo(Rc + 0.012, alto * 0.45, lazo, 1);
  }
  /** Cajita rectangular o bolso floral con dos asas. */
  private cajon(w: number, f: number, h: number, color: string, lazo: string, bolso: boolean, Rx: number) {
    const m = new Malla(), b = new Malla(), uno = (): [number, number, number] => [1, 1, 1], ab = bolso ? 0.78 : 1, g = 0.03;
    const P = (x: number, y: number, z: number): [number, number, number] => { const e = mix(ab, 1, y / h); return [x * w * e, y + 0.01, z * f * mix(bolso ? 0.9 : 1, 1, y / h)]; };
    for (const [[x1, z1], [x2, z2]] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) {
      m.superficie(6, 6, (u, v) => P(mix(x1, x2, u), v * h, mix(z1, z2, u)), (_, v) => { const s = mix(0.86, 1, v); return [s, s, s]; });
      const q = 1 - g / Math.min(w, f), I = (u: number, y: number) => { const p = P(mix(x1, x2, u), y, mix(z1, z2, u)); return [p[0] * q, p[1], p[2] * q] as [number, number, number]; };
      m.superficie(2, 1, (u, v) => { const p = P(mix(x1, x2, u), h, mix(z1, z2, u)), i = I(u, h); return [mix(p[0], i[0], v), p[1], mix(p[2], i[2], v)]; }, uno);
      m.superficie(2, 1, (u, v) => I(u, h - 0.5 * v), () => [0.5, 0.5, 0.5]);
    }
    m.superficie(1, 1, (u, v) => P(u * 2 - 1, 0, v * 2 - 1), () => [0.7, 0.7, 0.7]);
    this.malla(m.geometria(), new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.35, side: THREE.DoubleSide, vertexColors: true }));
    if (bolso) {
      const H = h + Rx * 0.75 + 1.0;
      for (const s of [-1, 1]) { const p: [number, number, number][] = []; for (let k = 0; k <= 18; k++) { const t = (k / 18) * Math.PI; p.push([-Math.cos(t) * w * 0.62, h - 0.12 + Math.pow(Math.sin(t), 0.75) * (H - h), s * (f + 0.02) * mix(1, 0.72, Math.sin(t))]); } b.tubo(p, 0.032, [1, 1, 1], 7); for (const e of [-1, 1]) b.bola(e * w * 0.62, h - 0.12, s * (f + 0.03), 0.055, [1.3, 1.2, 1], 8, 5); }
      this.malla(b.geometria(), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color).multiplyScalar(0.72), roughness: 0.35, clearcoat: 0.4, vertexColors: true, side: THREE.DoubleSide }));
    } else {
      // cinta alrededor de la cajita
      const c = new Malla(), e = 1.008, y0 = h * 0.5 - 0.1;
      for (const [[x1, z1], [x2, z2]] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) c.superficie(2, 1, (u, v) => { const p = P(mix(x1, x2, u), y0 + v * 0.2, mix(z1, z2, u)); return [p[0] * e + Math.sign(x1 + x2) * 0.004, p[1], p[2] * e + Math.sign(z1 + z2) * 0.004]; }, uno);
      this.malla(c.geometria(), new THREE.MeshPhysicalMaterial({ color: lazo, roughness: 0.3, clearcoat: 0.2, side: THREE.DoubleSide, vertexColors: true }));
    }
    this.lazo(f * (bolso ? 0.95 : 1) + 0.005, h * (bolso ? 0.45 : 0.5), lazo, 0.95, false);
  }
  private canasta(R: number, alto: number, color: string, lazo: string, Rf: number) {
    const map = lienzo(1024, 256, (c) => {
      c.fillStyle = color; c.fillRect(0, 0, 1024, 256);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) { const g = c.createLinearGradient(0, y * 32, 0, y * 32 + 32), al = (x + y) % 2; g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(0.45, al ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(0,0,0,.5)"); c.fillStyle = g; c.fillRect(x * 32, y * 32, 32, 32); c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(x * 32, y * 32, 2, 32); }
    }); map.wrapS = THREE.RepeatWrapping; map.repeat.set(2, 1);
    const mat = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 3, roughness: 0.7, side: THREE.DoubleSide, vertexColors: true }), liso = new THREE.MeshStandardMaterial({ color, roughness: 0.65, side: THREE.DoubleSide, vertexColors: true });
    const ra = R * 0.96, rb = R * 0.72, ho = alto - 0.1, m = new Malla(), b = new Malla(), uno = (): [number, number, number] => [1, 1, 1];
    m.superficie(72, 8, (u, v) => { const a = -u * 6.283, q = mix(rb, ra, Math.sqrt(v)); return [Math.cos(a) * q, 0.02 + v * ho, Math.sin(a) * q]; }, uno);
    b.superficie(40, 1, (u, v) => { const a = -u * 6.283, q = rb * (1 - v); return [Math.cos(a) * q, 0.03, Math.sin(a) * q]; }, () => [0.6, 0.6, 0.6]);
    const anillo = (y: number, q: number, r: number, g: number) => { const p: [number, number, number][] = []; for (let k = 0; k <= 40; k++) { const a = (k / 40) * 6.283; p.push([Math.cos(a) * q, y + 0.012 * Math.sin(a * 20 + g), Math.sin(a) * q]); } b.tubo(p, r, [1, 1, 1], 6); };
    anillo(ho + 0.02, ra + 0.01, 0.055, 0); anillo(ho + 0.09, ra + 0.01, 0.045, 3); anillo(0.05, rb, 0.045, 0);
    const H = ho + Rf * 0.95 + 0.85; for (const s of [-0.035, 0.035]) { const p: [number, number, number][] = []; for (let k = 0; k <= 16; k++) { const t = (k / 16) * Math.PI; p.push([-Math.cos(t) * ra, ho + Math.pow(Math.sin(t), 0.8) * (H - ho), s * Math.cos(k * 2)]); } b.tubo(p, 0.045, [1, 1, 1], 7); }
    this.malla(m.geometria(), mat); this.malla(b.geometria(), liso); this.lazo(mix(rb, ra, 0.75) + 0.03, ho * 0.55, lazo, 1);
  }

  private adornos(d: Diseno, R: number, Rz: number, alto: number, domo: (x: number, z: number) => number, Rp: number) {
    const pon = (o: THREE.Object3D) => { this.grupo.add(o); o.traverse((x) => { x.castShadow = true; }); return o; };
    if (d.adornos.includes("mar")) for (const [x, z, g, e] of [[0.45, 0.42, 0.5, 1], [-0.5, 0.05, -0.6, 0.8]]) {
      // ala calada, como la filigrana de las mariposas de la tienda
      const map = lienzo(256, 384, (c) => {
        const ala = new Path2D("M4 200 C40 60 190 -10 240 40 C262 90 170 185 20 204 C130 205 190 262 160 330 C125 385 40 330 4 220 Z");
        c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 15; c.lineJoin = "round"; c.stroke(ala); c.save(); c.clip(ala); c.lineWidth = 8;
        for (const [x1, y1, x2, y2] of [[4, 200, 235, 45], [4, 200, 150, 20], [4, 200, 235, 110], [4, 200, 160, 160], [4, 212, 165, 240], [4, 212, 160, 320], [4, 212, 80, 350]]) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 - 8, (y1 + y2) / 2 - 16, x2, y2); c.stroke(); }
        for (const q of [90, 150, 200]) { c.beginPath(); c.arc(4, 205, q, -1.5, 1.4); c.stroke(); } c.restore();
      }, false);
      const mat = new THREE.MeshStandardMaterial({ color: "#e8b53c", metalness: 0.75, roughness: 0.32, side: THREE.DoubleSide, alphaMap: map, alphaTest: 0.5, envMapIntensity: 1.6 }), g0 = new THREE.PlaneGeometry(0.46, 0.69).translate(0.23, 0.03, 0), b = new THREE.Group();
      for (const s of [-1, 1]) { const w = new THREE.Mesh(g0, mat); w.scale.x = s; const p = new THREE.Group(); p.add(w); p.rotation.y = -s * 0.4; b.add(p); }
      const cu = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.22, 4, 8), this.mats.oro); b.add(cu);
      b.position.set(x * R, alto + domo(x * R, z * Rz) + 0.5, z * Rz); b.rotation.set(-0.75, g, g * 0.5); b.scale.setScalar(e * 0.95); pon(b);
    }
    if (d.adornos.includes("cor")) {
      const c = new THREE.Group(), r = 0.36, n = 10, aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 48).rotateX(Math.PI / 2), this.mats.oro), aro2 = aro.clone(); aro2.position.y = 0.09; c.add(aro, aro2);
      const g = new Malla(), per = new THREE.SphereGeometry(0.03, 10, 8);
      for (let k = 0; k < n; k++) { const a = (k / n) * 6.283, h = k % 2 ? 0.24 : 0.38, da = 0.27, P = (an: number, y: number, e = 1): [number, number, number] => [Math.cos(an) * r * e, y, Math.sin(an) * r * e]; g.tubo([P(a - da, 0.09), P(a - 0.1, h * 0.55, 1.04), P(a, h, 1.1)], 0.014, [1, 1, 1], 5); g.tubo([P(a + da, 0.09), P(a + 0.1, h * 0.55, 1.04), P(a, h, 1.1)], 0.014, [1, 1, 1], 5); const b = new THREE.Mesh(per, this.mats.perla); b.position.set(...P(a, h + 0.03, 1.1)); c.add(b); }
      c.add(new THREE.Mesh(g.geometria(), this.mats.oro));
      const x = Rp ? -R * 0.5 : 0, z = Rp ? 0.25 * Rz : -Rz * 0.12; c.position.set(x, alto + domo(x, z) + 0.42, z); c.rotation.set(0.16, 0, Rp ? 0.15 : 0); c.scale.setScalar(1.05); pon(c);
    }
    // tarjeta de dedicatoria (va gratis)
    const map = lienzo(320, 224, (c) => {
      c.fillStyle = "#fffdf9"; c.fillRect(0, 0, 320, 224); c.strokeStyle = "#c9a24a"; c.lineWidth = 4; c.strokeRect(12, 12, 296, 200);
      c.fillStyle = "#c81e35"; c.beginPath(); c.moveTo(160, 104); c.bezierCurveTo(120, 72, 128, 40, 148, 42); c.bezierCurveTo(156, 43, 160, 52, 160, 56); c.bezierCurveTo(160, 52, 164, 43, 172, 42); c.bezierCurveTo(192, 40, 200, 72, 160, 104); c.fill();
      c.fillStyle = "#015758"; c.textAlign = "center"; c.font = "italic 600 34px Georgia, serif"; c.fillText("Para ti", 160, 150); c.font = "500 17px Georgia, serif"; c.fillText("Detalles Cusco", 160, 184);
    });
    const t = new THREE.Group(), tj = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.012), [0, 1, 2, 3, 4, 5].map((k) => new THREE.MeshStandardMaterial({ color: k > 3 ? "#fff" : "#f4efe6", map: k > 3 ? map : null, roughness: 0.7 })));
    tj.position.y = 0.72; const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.1, 6), this.mats.perla); palo.position.y = 0; t.add(tj, palo);
    const lado = d.peluche ? 0.86 : 0.68, x = R * lado, z = -Rz * 0.42; t.position.set(x, alto + domo(x, z) + 0.12, z); t.rotation.set(-0.12, -0.28, -0.12); pon(t);
  }

  /** Peluche con relieve hecho a partir de la foto real. */
  private ponerPeluche(slug: string, alto: number, pz: number, turno: number) {
    const ruta = this.rutaPeluche + slug;
    if (!this.peluches.has(slug)) this.peluches.set(slug, this.tex.loadAsync(`${ruta}-relieve.png`).then((rel) => {
      const im = rel.image as HTMLImageElement, w = im.width, h = im.height, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d")!; x.drawImage(im, 0, 0); const px = x.getImageData(0, 0, w, h).data;
      const z = (u: number, v: number) => { const a = Math.min(w - 1.001, Math.max(0, u * w - 0.5)), b = Math.min(h - 1.001, Math.max(0, v * h - 0.5)), i = a | 0, j = b | 0, f = a - i, g = b - j, q = (m: number, n: number) => px[(n * w + m) * 4] / 255; return mix(mix(q(i, j), q(i + 1, j), f), mix(q(i, j + 1), q(i + 1, j + 1), f), g); };
      const H = 2.05, W = (H * w) / h, nx = Math.round(96 * Math.max(0.6, w / h)), ny = 110, zm = Math.min(0.3, 0.42 * (w / h)) * H;
      return [1, -0.8].map((s) => {
        const m = new Malla(); m.superficie(nx, ny, (u, v) => { const q = Math.pow(z(u, 1 - v), 0.9); return [(u - 0.5) * W, v * H, s * q * zm]; }, () => [1, 1, 1]);
        if (s < 0) for (let k = 0; k < m.i.length; k += 3) { const t = m.i[k]; m.i[k] = m.i[k + 1]; m.i[k + 1] = t; }
        return m.geometria();
      });
    }));
    return Promise.all([this.peluches.get(slug)!, this.tex.loadAsync(`${ruta}.webp`)]).then(([[fr, tr], map]) => {
      if (turno !== this.turno || !this.viva) { map.dispose(); return; }
      map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
      // espalda: los mismos colores sin la cara
      const im = map.image as HTMLImageElement, back = lienzo(im.width, im.height, (c) => {
        const p = document.createElement("canvas"); p.width = 5; p.height = 12; p.getContext("2d")!.drawImage(im, 0, 0, 5, 12); c.imageSmoothingQuality = "high"; for (let k = 0; k < 3; k++) c.drawImage(p, 0, 0, im.width, im.height); c.globalCompositeOperation = "destination-in"; c.drawImage(im, 0, 0);
      });
      const g = new THREE.Group(); [[fr, map], [tr, back]].forEach(([geo, t]) => { const o = new THREE.Mesh(geo as THREE.BufferGeometry, new THREE.MeshPhysicalMaterial({ map: t as THREE.Texture, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95, envMapIntensity: 0.8 })); o.castShadow = o.receiveShadow = true; g.add(o); });
      g.position.set(0, alto + 0.12, pz); g.rotation.x = -0.1; this.grupo.add(g); this.r.shadowMap.needsUpdate = true; this.pedir = true;
    }).catch(() => undefined);
  }
}
