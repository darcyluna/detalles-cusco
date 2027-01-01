/** Escena 3D del ramo: acomoda las flores, arma el papel y maneja la cámara. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { COLORES, FLORES, GLOBOS, LAZOS, PAPELES, ramitas, type Diseno, type Forma } from "@/lib/ramo";
import { azar, crearFlor, hojas, Malla, RADIO, VARIANTES, type Piezas } from "./geometrias";

export type Vista = "frente" | "arriba" | "abajo" | "lado" | "atras" | "cerca" | "tarjeta";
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
  private raiz = new THREE.Group();
  private sol: THREE.DirectionalLight;
  private piezas = new Map<string, Piezas>();
  private hoja = hojas();
  private mats: Record<string, THREE.Material>;
  private viva = true; private pedir = true; private anim: null | { t: number; de: THREE.Vector3; a: THREE.Vector3; de2: THREE.Vector3; a2: THREE.Vector3 } = null;
  private ultimo = 0; private ro: ResizeObserver; private centroY = 2.4; private tam = 1; private turno = 0;
  private peluches = new Map<string, Promise<THREE.BufferGeometry[]>>();
  private armados = new Map<string, THREE.Group>();
  private tex = new THREE.TextureLoader();
  private piso: THREE.Mesh; private mensaje = ""; private tarjeta: null | { map: THREE.CanvasTexture; grupo: THREE.Group } = null;
  private arruga: THREE.Texture; private estudio: THREE.Texture; private foto0: THREE.Texture | null = null;
  // mover piezas con el dedo
  private sueltas = new Map<string, { x: number; z: number; y: number; en: { im: THREE.InstancedMesh; k: number }[]; grupo?: THREE.Object3D }>();
  private forma = { Rx: 1, Rz: 1, alto: 1, domo: (x: number, z: number) => x * z * 0 }; private moviendo = false;
  private agarrada: null | { clave: string; dx: number; dz: number; id: number } = null; private rayo = new THREE.Raycaster();
  alMover?: (clave: string, x: number, z: number) => void;
  alGirar?: (girando: boolean) => void;

  constructor(private canvas: HTMLCanvasElement, private rutaPeluche = "/real/peluches/3d/") {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.s.background = this.estudio = lienzo(512, 512, (c) => { const g = c.createRadialGradient(256, 215, 40, 256, 256, 370); g.addColorStop(0, "#fbf7f0"); g.addColorStop(0.6, "#f1e9de"); g.addColorStop(1, "#ddd0c0"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); });
    const pm = new THREE.PMREMGenerator(r); this.s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.s.environmentIntensity = 0.42; pm.dispose();
    const sol = (this.sol = new THREE.DirectionalLight("#fff3e2", 2.15)); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0012; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4;
    const azul = new THREE.DirectionalLight("#dfe9ff", 0.7); azul.position.set(-5, 3, 2);
    const atras = new THREE.DirectionalLight("#ffe9ef", 0.9); atras.position.set(1, 4, -6);
    this.raiz.add(sol, sol.target, this.grupo); this.s.add(azul, atras, new THREE.HemisphereLight("#ffffff", "#f3e6da", 0.5), this.raiz);

    // mesa: se ve desde arriba y desaparece al mirar desde abajo
    const mancha = lienzo(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 8, 128, 128, 128); g.addColorStop(0, "rgba(66,42,24,.5)"); g.addColorStop(0.25, "rgba(66,42,24,.3)"); g.addColorStop(0.6, "rgba(66,42,24,.09)"); g.addColorStop(1, "rgba(66,42,24,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
    this.piso = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, toneMapped: false })); this.raiz.add(this.piso);

    const petaloBump = lienzo(256, 256, (c) => {
      c.fillStyle = "#808080"; c.fillRect(0, 0, 256, 256); const a = azar(2);
      for (let k = 0; k < 130; k++) { const x = a() * 256, g = a() > 0.5 ? 150 : 105; c.strokeStyle = `rgba(${g},${g},${g},.35)`; c.lineWidth = 0.6 + a() * 1.6; c.beginPath(); c.moveTo(128 + (x - 128) * 0.35, 256); c.quadraticCurveTo(x, 130, x + (x - 128) * 0.25, 0); c.stroke(); }
    }, false);
    const venas = lienzo(256, 256, (c) => {
      c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 256); const a = azar(12);
      for (let k = 0; k < 90; k++) { const x = a() * 256; c.strokeStyle = `rgba(95,20,45,${0.03 + a() * 0.07})`; c.lineWidth = 0.5 + a() * 1.3; c.beginPath(); c.moveTo(128 + (x - 128) * 0.3, 256); c.quadraticCurveTo(x, 150, x + (x - 128) * 0.3, a() * 70); c.stroke(); }
      for (let k = 0; k < 26; k++) { const x = a() * 256, y = a() * 256, q = 18 + a() * 46, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(110,35,50,${0.02 + a() * 0.05})`); g.addColorStop(1, "rgba(110,35,50,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
      const g = c.createLinearGradient(0, 256, 0, 130); g.addColorStop(0, "rgba(190,200,110,.35)"); g.addColorStop(1, "rgba(190,200,110,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    });
    // arrugas del papel: facetas como las de un papel que ya se dobló con las manos
    const arruga = lienzo(256, 256, (c) => {
      const a = azar(19), pts = Array.from({ length: 34 }, () => [a() * 256, a() * 256, a() - 0.5, a() - 0.5]), im = c.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        let h = 0, w = 0; for (const [px, py, gx, gy] of pts) { const dx = x - px, dy = (y - py) * 0.6, q = Math.exp(-(dx * dx + dy * dy) / 420); h += q * (gx * dx + gy * dy); w += q; }
        const v = 128 + (h / (w + 1e-4)) * 5 + Math.sin(x * 0.11 + Math.sin(y * 0.02) * 2) * 7, i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
      }
      c.putImageData(im, 0, 0);
    }, false);
    this.arruga = arruga;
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
      m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n float luz = min(color.r, 1.0);\n vColor.rgb = pow(instanceColor.rgb, vec3(1.0 + 1.5 * (1.0 - luz))) * mix(vec3(0.95, 0.8, 0.6), vec3(1.0), luz) * mix(color.r, 1.0, 0.36);\n#endif");
        // borde aterciopelado: el pétalo deja pasar un poco de luz por la orilla
        sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (0.035 + 0.3 * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5));"); };
      return m;
    };
    this.mats = {
      rosa: P({ roughness: 0.6, map: venas, bumpMap: petaloBump, bumpScale: 1.1, envMapIntensity: 0.7 }),
      eterna: P({ roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.35 }),
      lirio: P({ roughness: 0.5, map: pecas }), astromelia: P({ roughness: 0.55, map: rayas }),
      petalo: P({ roughness: 0.65, bumpMap: petaloBump, bumpScale: 0.6 }), fijo: P({ roughness: 0.62 }), hoja: P({ roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
      oro: new THREE.MeshStandardMaterial({ color: "#e2b13c", metalness: 1, roughness: 0.24, side: THREE.DoubleSide, envMapIntensity: 2.2 }),
      perla: new THREE.MeshPhysicalMaterial({ color: "#fffaf3", roughness: 0.2, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color("#ffd9e6") }),
      tul: new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.32, side: THREE.DoubleSide, roughness: 0.8, depthWrite: false }),
    };

    const c = (this.ctl = new OrbitControls(this.cam, canvas));
    c.enableDamping = true; c.dampingFactor = 0.08; c.enablePan = false; c.minPolarAngle = 0.02; c.maxPolarAngle = Math.PI * 0.93; c.rotateSpeed = 0.8; c.zoomSpeed = 0.9;
    c.addEventListener("change", () => (this.pedir = true));
    c.addEventListener("start", () => { this.anim = null; this.girar(false); });
    canvas.addEventListener("pointerdown", this.agarrar, { capture: true });
    canvas.addEventListener("pointermove", this.arrastrar); canvas.addEventListener("pointerup", this.soltar); canvas.addEventListener("pointercancel", this.soltar);
    this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(canvas.parentElement!); this.medir();
    requestAnimationFrame(this.cuadro);
  }

  private medir() {
    const p = this.canvas.parentElement!, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    if (this.r.xr.isPresenting) return;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.encajarFoto();
    this.cam.updateProjectionMatrix(); this.pedir = true;
  }
  private cuadro = (t: number) => {
    if (!this.viva) return;
    if (this.r.xr.isPresenting) { this.ultimo = t; requestAnimationFrame(this.cuadro); return; }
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
  private distancia() { const a = this.cam.aspect, v = Math.tan((this.cam.fov * Math.PI) / 360), R = this.tam; return Math.max(R / v, (R * 0.86) / (v * a)) * (this.canvas.clientHeight < 400 ? 1.24 : 1.1); }
  private irA(a: THREE.Vector3, blanco: THREE.Vector3, ya = false) {
    if (ya) { this.ctl.target.copy(blanco); this.cam.position.copy(blanco).add(a); this.ctl.update(); this.pedir = true; return; }
    this.anim = { t: 0, de: this.cam.position.clone().sub(this.ctl.target), a, de2: this.ctl.target.clone(), a2: blanco };
  }
  vista(v: Vista, ya = false) {
    this.girar(false);
    if (v === "tarjeta") {
      if (!this.tarjeta) return; const g = this.tarjeta.grupo; g.updateWorldMatrix(true, false);
      const c = new THREE.Vector3(0, 0.72, 0).applyMatrix4(g.matrixWorld), n = new THREE.Vector3(0, 0.1, 1).transformDirection(g.matrixWorld);
      return this.irA(n.multiplyScalar(Math.max(this.ctl.minDistance, 2 / Math.min(1, this.cam.aspect))), c, ya);
    }
    const d = this.distancia(), [az, el, f, y] = { frente: [0, 0.5, 1, 0], arriba: [0, 1.5, 0.86, 0.3], abajo: [0.5, -0.75, 1, 0], lado: [1.45, 0.25, 1, 0], atras: [Math.PI, 0.2, 1, 0], cerca: [0.15, 0.75, 0.46, this.tam * 0.45] }[v] as [number, number, number, number];
    this.irA(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d * f), new THREE.Vector3(0, this.centroY + y, 0), ya);
  }
  /** Pone la foto del lugar del cliente como fondo; null vuelve al estudio. */
  fondo(c: HTMLCanvasElement | null) {
    this.foto0?.dispose(); this.foto0 = null;
    if (c) { const t = (this.foto0 = new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.userData.asp = c.width / c.height; this.encajarFoto(); this.girar(false); }
    this.s.background = this.foto0 ?? this.estudio; this.ctl.enablePan = !!c; this.ctl.screenSpacePanning = true; this.r.toneMapping = THREE.NeutralToneMapping; if (!c) this.vista("frente"); this.pedir = true;
  }
  private encajarFoto() { const t = this.foto0; if (!t) return; const q = this.cam.aspect / t.userData.asp; t.repeat.set(Math.min(1, q), Math.min(1, 1 / q)); t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2); }

  /** Modo para acomodar las piezas: se toca una flor o el peluche y se arrastra. */
  mover(si: boolean) { this.moviendo = si; if (si) this.girar(false); }
  private apunta(e: PointerEvent) { const b = this.canvas.getBoundingClientRect(); this.rayo.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), this.cam); return this.rayo; }
  private enPlano(e: PointerEvent, y: number) {
    const q = this.apunta(e).ray, n = new THREE.Vector3(0, 1, 0);
    // si se mira muy de costado, se arrastra sobre un plano inclinado hacia el cliente
    if (Math.abs(q.direction.y) < 0.3) n.addScaledVector(new THREE.Vector3(q.direction.x, 0, q.direction.z).normalize(), q.direction.y > 0 ? 0.8 : -0.8).normalize();
    return q.intersectPlane(new THREE.Plane(n, -n.y * y), new THREE.Vector3());
  }
  private agarrar = (e: PointerEvent) => {
    if (!this.moviendo || this.agarrada || !e.isPrimary || e.button) return;
    const cosas: THREE.Object3D[] = []; for (const p of this.sueltas.values()) { for (const { im } of p.en) if (!cosas.includes(im)) cosas.push(im); if (p.grupo) cosas.push(p.grupo); }
    const t = this.apunta(e).intersectObjects(cosas, true)[0]; if (!t) return;
    const clave = t.instanceId !== undefined ? (t.object.userData.claves as string[])[t.instanceId] : "pe", p = this.sueltas.get(clave)!, q = this.enPlano(e, p.y); if (!q) return;
    this.anim = null; this.ctl.enabled = false; this.canvas.setPointerCapture(e.pointerId); this.agarrada = { clave, dx: p.x - q.x, dz: p.z - q.z, id: e.pointerId }; this.ubica(p, p.x, p.z, 0.16);
  };
  private arrastrar = (e: PointerEvent) => {
    const a = this.agarrada; if (!a) { if (this.moviendo && e.pointerType === "mouse") this.canvas.style.cursor = "grab"; return; } if (e.pointerId !== a.id) return;
    const p = this.sueltas.get(a.clave), q = p && this.enPlano(e, p.y); if (!p || !q) return;
    let x = q.x + a.dx, z = q.z + a.dz; const { Rx, Rz } = this.forma, m = Math.hypot(x / (Rx * 0.92), z / (Rz * 0.92)); if (m > 1) { x /= m; z /= m; }
    this.ubica(p, x, z, 0.16);
  };
  private soltar = (e: PointerEvent) => {
    const a = this.agarrada; if (!a || e.pointerId !== a.id) return; this.agarrada = null; this.ctl.enabled = true;
    const p = this.sueltas.get(a.clave); if (p) { this.ubica(p, p.x, p.z, 0); this.alMover?.(a.clave, Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100); }
  };
  private ubica(p: { x: number; z: number; y: number; en: { im: THREE.InstancedMesh; k: number }[]; grupo?: THREE.Object3D }, x: number, z: number, sube: number) {
    const { alto, domo } = this.forma, M = new THREE.Matrix4(); p.x = x; p.z = z;
    for (const { im, k } of p.en) { im.getMatrixAt(k, M); M.setPosition(x, alto + domo(x, z) + sube, z); im.setMatrixAt(k, M); im.instanceMatrix.needsUpdate = true; im.boundingSphere = null; }
    if (p.grupo) { p.grupo.position.x = x; p.grupo.position.z = z; }
    this.r.shadowMap.needsUpdate = true; this.pedir = true;
  }

  camara() { return this.cam; }
  /** Lo que necesita la vista con cámara (ar.ts). */
  paraAR() { return { r: this.r, s: this.s, raiz: this.raiz, grupo: this.grupo, piso: this.piso, sol: this.sol, volver: () => { this.raiz.scale.setScalar(1); this.raiz.position.set(0, 0, 0); this.raiz.rotation.set(0, 0, 0); this.raiz.visible = true; this.s.background = this.foto0 ?? this.estudio; this.sol.shadow.normalBias = 0.03; this.medir(); } }; }
  /** Foto del ramo para el carrito. */
  foto(lado = 360): string {
    const pos = this.cam.position.clone(), obj = this.ctl.target.clone(), asp = this.cam.aspect, an = this.anim; this.anim = null;
    const pr = this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(lado, lado, false); this.cam.aspect = 1; this.cam.updateProjectionMatrix();
    const d = this.distancia(); this.cam.position.set(0, this.centroY + d * 0.48, d * 0.88); this.cam.lookAt(0, this.centroY, 0);
    this.s.background = this.estudio; this.r.render(this.s, this.cam); const url = this.canvas.toDataURL("image/jpeg", 0.8); this.s.background = this.foto0 ?? this.estudio;
    this.r.setPixelRatio(pr); this.cam.aspect = asp; this.cam.position.copy(pos); this.ctl.target.copy(obj); this.cam.lookAt(obj); this.anim = an; this.medir(); this.r.render(this.s, this.cam);
    return url;
  }
  destruir() { this.viva = false; this.foto0?.dispose(); this.canvas.removeEventListener("pointerdown", this.agarrar, { capture: true }); this.canvas.removeEventListener("pointermove", this.arrastrar); this.canvas.removeEventListener("pointerup", this.soltar); this.canvas.removeEventListener("pointercancel", this.soltar); this.ro.disconnect(); this.ctl.dispose(); this.vaciar(); for (const p of this.piezas.values()) { p.tinte?.dispose(); p.fijo?.dispose(); } this.r.dispose(); }

  private vaciar() {
    this.grupo.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); const m = o as THREE.Mesh; if (m.userData.propio) { m.geometry.dispose(); for (const t of [m.material].flat() as THREE.MeshStandardMaterial[]) { t.map?.dispose(); t.dispose(); } } });
    this.grupo.clear();
  }
  private malla(g: THREE.BufferGeometry, m: THREE.Material, propio = true) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.userData.propio = propio && !Object.values(this.mats).includes(m); this.grupo.add(o); return o; }

  /** Rehace el ramo con el diseño dado. `peluche` = slug del peluche elegido. */
  armar(d: Diseno, peluche?: string, primera = false) {
    const turno = ++this.turno; this.vaciar();
    const rnd = azar(7), ramo = d.base === "ramo", largo = d.base === "cajita" || d.base === "bolso";
    // 1. Lista de flores, de la más grande a la más chica, intercaladas por color
    type Pieza = { clave: string; fija?: boolean; id: string; forma: Forma; color: string; rad: number; x: number; z: number; rel: boolean; peso: number };
    const lista: Pieza[] = [];
    for (const f of FLORES) {
      const porcion = ramitas(f), n = (d.flores[f.id] ?? 0) * porcion;
      for (let k = 0; k < n; k++) lista.push({ clave: f.id + k, id: f.id, forma: f.forma, color: f.color, rad: RADIO[f.forma] * (porcion > 1 ? 0.62 : 1), x: 0, z: 0, rel: !!f.relleno, peso: (k + 0.5) / n + (f.relleno ? 0.55 : f.forma === "girasol" || f.forma === "lirio" ? -0.25 : 0) + FLORES.indexOf(f) * 0.0013 });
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
    // piezas que el cliente ya movió: se quedan donde las puso y las demás les hacen sitio
    let px = 0;
    if (Object.keys(d.lugares).length) {
      for (const p of lista) { const q = d.lugares[p.clave]; if (q) { [p.x, p.z] = q; p.fija = true; } }
      const pel = Rp ? d.lugares.pe : undefined; if (pel) [px, pz] = pel;
      for (let it = 0; it < 90; it++) {
        for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
          const A = lista[i], B = lista[j]; if (A.fija && B.fija) continue;
          const dx = B.x - A.x, dz = B.z - A.z, e = Math.hypot(dx, dz) || 1e-3, m = (A.rad + B.rad) * (A.rel !== B.rel ? 0.8 : 0.9); if (e >= m) continue;
          const q = ((m - e) / e) * 0.5, a = A.fija ? 0 : B.fija ? 1 : 0.5, b = 1 - a; A.x -= dx * q * a; A.z -= dz * q * a; B.x += dx * q * b; B.z += dz * q * b;
        }
        if (Rp) for (const p of lista) if (!p.fija) { const dx = p.x - px, dz = p.z - pz, e = Math.hypot(dx, dz) || 1e-3, m = Rp * 0.82 + p.rad; if (e < m) { p.x += (dx / e) * (m - e); p.z += (dz / e) * (m - e); } }
      }
    }
    let R = 0.62; for (const p of lista) R = Math.max(R, Math.hypot(p.x, p.z) + p.rad * 0.8);
    if (Rp) R = Math.max(R, Math.hypot(px, pz) + 0.55);
    // en cajita y bolso el arreglo es alargado
    let Rx = R, Rz = R; if (largo) { Rx = Rz = 0.5; for (const p of lista) { Rx = Math.max(Rx, Math.abs(p.x) + p.rad * 0.7); Rz = Math.max(Rz, Math.abs(p.z) + p.rad * 0.7); } if (Rp) Rz = Math.max(Rz, Math.abs(pz) + 0.5); R = Math.max(Rx, Rz); }
    const alto = ramo ? 2.15 + R * 0.55 : d.base === "caja" ? 1.25 : 1.15; // altura del borde de las flores
    const curva = ramo ? 0.34 : 0.5, domoR = (q: number) => curva * Math.min(R, 1.6) * (1 - Math.min(1.15, q / R) ** 2);
    const norma = (x: number, z: number) => R * Math.hypot(x / Rx, z / Rz), domo = (x: number, z = 0) => domoR(norma(x, z));
    this.forma = { Rx, Rz, alto, domo }; this.sueltas.clear();
    // 3. Flores como instancias (una sola figura repetida: liviano en el celular)
    const nudo = new THREE.Vector3(0, ramo ? 1.1 : alto - 2.2 - R, 0), dum = new THREE.Object3D(), arriba = new THREE.Vector3(0, 1, 0);
    const porId = new Map<string, Pieza[]>(); lista.forEach((p, k) => { const c = `${p.id}|${(k * 7 + (k >> 2)) % (VARIANTES[p.forma] ?? 1)}`; porId.set(c, [...(porId.get(c) ?? []), p]); });
    for (const [clave, grupo] of porId) {
      const forma = grupo[0].forma, va = +clave.split("|")[1], cp = forma + va; if (!this.piezas.has(cp)) this.piezas.set(cp, crearFlor(forma, va));
      const pz0 = this.piezas.get(cp)!, matT = this.mats[forma] ?? this.mats.petalo;
      for (const [g, mat, tinte] of [[pz0.tinte, matT, true], [pz0.fijo, this.mats.fijo, false]] as const) {
        if (!g) continue;
        const im = new THREE.InstancedMesh(g, mat, grupo.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        im.userData.claves = grupo.map((p) => p.clave);
        const az = azar(forma.length * 31 + 5 + va * 101), col = new THREE.Color();
        grupo.forEach((p, k) => {
          const sube = (az() - 0.5) * 0.07 + (p.rel ? -0.11 : 0);
          dum.position.set(p.x, alto + domo(p.x, p.z) + sube, p.z);
          // cada flor mira hacia afuera del domo y un poquito al frente
          const dir = new THREE.Vector3((p.x / Rx) * (ramo ? 0.62 : 0.85), 0, (p.z / Rz) * (ramo ? 0.62 : 0.85)).add(new THREE.Vector3((az() - 0.5) * 0.16, 1, 0.16 + (az() - 0.5) * 0.16)).normalize();
          dum.quaternion.setFromUnitVectors(arriba, dir).multiply(new THREE.Quaternion().setFromAxisAngle(arriba, az() * 6.283));
          const esc = mix(0.9, 1.09, az()); dum.scale.setScalar(esc); dum.updateMatrix(); im.setMatrixAt(k, dum.matrix);
          const su = this.sueltas.get(p.clave) ?? { x: p.x, z: p.z, y: dum.position.y, en: [] }; su.en.push({ im, k }); this.sueltas.set(p.clave, su);
          if (tinte) { col.set(p.color).offsetHSL((az() - 0.5) * 0.016, (az() - 0.5) * 0.06, (az() - 0.5) * 0.05); im.setColorAt(k, col); } else { az(); az(); }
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
      if (!borde) { let mejor = -9; for (let j = 0; j < 24; j++) { const b = rnd() * 6.283, w = R * (ramo ? 0.85 : 0.6) * Math.sqrt(rnd()), x = (Math.cos(b) * w * Rx) / R, z = (Math.sin(b) * w * Rz) / R; let m = 9; for (const p of lista) m = Math.min(m, Math.hypot(p.x - x, p.z - z) - p.rad); for (const u of usadas) m = Math.min(m, Math.hypot(u[0] - x, u[1] - z) - 0.12); if (m > mejor) { mejor = m; a = b; q = w; } } usadas.push([(Math.cos(a) * q * Rx) / R, (Math.sin(a) * q * Rz) / R]); baja = 0.34 + Math.max(0, 0.16 - mejor) * 1.9; }
      const hx = (Math.cos(a) * q * Rx) / R, hz = (Math.sin(a) * q * Rz) / R; dum.position.set(hx, alto + domo(hx, hz) - baja, hz);
      dum.quaternion.setFromUnitVectors(arriba, new THREE.Vector3(Math.cos(a) * (q / R) * (ramo ? 0.7 : 1.5), 1, Math.sin(a) * (q / R) * (ramo ? 0.7 : 1.5)).normalize()); dum.rotateY(rnd() * 6); dum.scale.setScalar(mix(0.8, 1.1, rnd())); dum.updateMatrix(); ih.setMatrixAt(k, dum.matrix);
    }
    this.grupo.add(ih);
    const fondo = new Malla(); fondo.superficie(28, 6, (u, v) => { const a = -u * 6.283, q = (ramo ? 0.97 : 0.66) * v, x = Math.cos(a) * q * Rx, z = Math.sin(a) * q * Rz; return [x, alto + domo(x, z) - 0.3 - (ramo ? 0.12 : 0.34) * v, z]; }, () => [0.02, 0.045, 0.015]);
    this.malla(fondo.geometria(), this.mats.fijo);

    const papel = COLORES.find((p) => p.id === d.papel)!.color, papel2 = PAPELES.find((p) => p.id === d.papel2)?.color ?? papel, lazo = LAZOS.find((l) => l.id === d.lazo)!.color;
    if (ramo) this.envolver(R, alto, nudo.y, papel, papel2, d.borde, lazo, d.adornos.includes("per"));
    else if (d.base === "caja") this.caja(R * 0.76, alto - 0.05, papel, lazo); else if (d.base === "canasta") this.canasta(R * 0.84, alto, papel, lazo, R); else this.cajon(Rx * 0.74, Math.max(0.42, Rz * 0.72), alto - 0.08, papel, lazo, d.base === "bolso", Rx);
    this.adornos(d, Rx, Rz, alto, domo, Rp); this.extras(d, Rx, Rz, alto, domo, Rp);

    // 5. Encuadre, sombra y peluche
    const arco = d.base === "canasta" ? alto + R * 0.8 + 0.75 : d.base === "bolso" ? alto + Rx * 0.75 + 0.95 : 0;
    const top = Math.max(arco, d.globo ? alto + (peluche ? 4.1 : 3.6) : 0,  alto + domo(0) + (peluche ? 1.95 : 0.6)); this.centroY = top * 0.5 + (ramo ? 0.25 : 0);
    this.tam = ramo ? Math.max(top * 0.56, R * 1.5 + 0.55) : Math.max(top * 0.6, Rx * 1.15 + 0.45);
    const dist = this.distancia(); this.ctl.minDistance = Math.min(1.9, dist * 0.22); this.ctl.maxDistance = dist * 1.9; this.cam.far = dist * 5; this.cam.updateProjectionMatrix();
    this.sol.position.set(3.4, this.centroY + 7, 4.6); this.sol.target.position.set(0, this.centroY - 0.4, 0);
    const sc = this.sol.shadow.camera, e = this.tam * 1.35; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = 18; sc.updateProjectionMatrix();
    if (primera) this.vista("frente", true);
    else { const v = this.cam.position.clone().sub(this.ctl.target), t = new THREE.Vector3(0, this.centroY, 0); if (!this.anim && v.length() > dist * 0.75) this.irA(v.setLength(Math.max(v.length(), dist * 0.95)), t, true); }
    const base = ramo ? 1.5 + R * 0.5 : Math.max(Rx, 0.9) * 1.55; this.piso.scale.set(base, 1, ramo || !largo ? base : Math.max(Rz, 0.7) * 1.7); this.piso.position.set(-0.12, 0.004, -0.12);
    this.r.shadowMap.needsUpdate = true; this.pedir = true;
    if (peluche) void this.ponerPeluche(peluche, alto, px, pz, turno);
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
      return new THREE.MeshPhysicalMaterial({ map, vertexColors: true, side: THREE.DoubleSide, roughness: 0.56, sheen: 0.3, sheenRoughness: 0.5, clearcoat: 0.1, clearcoatRoughness: 0.5, bumpMap: this.arruga, bumpScale: 2.2, emissive: c, emissiveIntensity: 0.07 });
    };
    const m1 = papel(c1), m2 = papel(c2);
    // de atrás hacia adelante; los del frente quedan más bajos para que luzcan las flores
    const orden = Array.from({ length: N }, (_, k) => k), blancoNegro = (): [number, number, number] => [1, 1, 1];
    for (const k of orden) {
      const a0 = Math.PI * 1.5 + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2 * Math.PI) / N, atras = (1 - Math.sin(a0)) / 2; // +z = frente
      const capa = (N - k) * 0.02, punta = mix(0.42, 1.0, atras) * (0.55 + R * 0.34) * mix(0.9, 1.1, rnd()), yb = alto + mix(-0.16, 0.2, atras), ang = mix(0.66, 0.74, rnd()), tuerce = (rnd() - 0.5) * 0.2;
      const g = new Malla();
      g.superficie(34, 30, (uu, v) => {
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
    const map = lienzo(720, 504, (c) => this.pintarTarjeta(c)); map.anisotropy = 8;
    const t = new THREE.Group(), tj = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.012), [0, 1, 2, 3, 4, 5].map((k) => new THREE.MeshStandardMaterial({ color: k > 3 ? "#fff" : "#f4efe6", map: k > 3 ? map : null, roughness: 0.7 })));
    tj.position.y = 0.72; const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.1, 6), this.mats.perla); palo.position.set(0, 0, -0.02); t.add(tj, palo);
    const lado = d.peluche ? 0.86 : 0.68, x = R * lado, z = -Rz * 0.42; t.position.set(x, alto + domo(x, z) + 0.12, z); t.rotation.set(-0.12, -0.28, -0.12); pon(t); this.tarjeta = { map, grupo: t };
  }

  /** Cinta con frase, globo burbuja y chocolates. */
  private extras(d: Diseno, R: number, Rz: number, alto: number, domo: (x: number, z: number) => number, Rp: number) {
    const poner = (o: THREE.Object3D) => { o.traverse((x) => { x.castShadow = true; if (x instanceof THREE.Mesh) x.userData.propio = !Object.values(this.mats).includes(x.material); }); this.grupo.add(o); };
    const oro = (c: CanvasRenderingContext2D, x0: number, x1: number) => { const g = c.createLinearGradient(x0, 0, x1, 60); ["#6f4d0c", "#b98a22", "#7a5610", "#c39a35", "#6f4d0c", "#a87d1c"].forEach((q, k) => g.addColorStop(k / 5, q)); return g; };
    const frase = d.cinta.trim();
    if (frase) {
      // se apoya sobre las flores, como en los ramos eternos de la tienda
      const largo = R * 1.9, an = 0.34, map = lienzo(2048, 256, (c) => {
        c.fillStyle = "#fffaf5"; c.fillRect(0, 0, 2048, 256); c.textAlign = "center"; c.textBaseline = "middle"; const W = (256 * largo) / an, k = 2048 / W; c.scale(k, 1);
        let px = 170; do { c.font = `italic 700 ${px}px "Brush Script MT", "Snell Roundhand", "Dancing Script", Georgia, serif`; px -= 6; } while (px > 50 && c.measureText(frase).width > W * 0.82);
        c.fillStyle = oro(c, 0, W); c.fillText(frase, W / 2, 134);
      }); map.anisotropy = 8;
      const m = new Malla(), zc = Rz * 0.42; m.superficie(48, 4, (u, v) => { const x = (u - 0.5) * largo, z = zc + x * 0.16 + (0.5 - v) * an * 0.8, q = Math.abs(u * 2 - 1); return [x, alto + Math.max(domo(x, z), 0) + 0.53 - 0.42 * q ** 6 + (v - 0.5) * an * 0.6 + 0.02 * Math.sin(u * 19), z]; }, () => [1, 1, 1]);
      poner(new THREE.Mesh(m.geometria(), new THREE.MeshPhysicalMaterial({ map, side: THREE.DoubleSide, roughness: 0.34, clearcoat: 0.25 })));
    }
    const globo = GLOBOS.find((g) => g.id === d.globo);
    if (globo) {
      const color = new THREE.Color(LAZOS.find((l) => l.id === d.lazo)!.color), g = new THREE.Group(), r = 1.02, x = -R * (Rp ? 0.72 : 0.3), z = -Rz * 0.62, y = alto + (Rp ? 3 : 2.5);
      const bola = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.17, roughness: 0.04, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false })); g.add(bola);
      for (const [a, b, c, q] of [[-0.34, -0.45, 0.1, 0.42], [0.36, -0.42, 0.05, 0.4], [0.02, -0.3, -0.34, 0.44]]) { const e = new THREE.Mesh(new THREE.SphereGeometry(q, 24, 18), new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.6 })); e.position.set(a, b, c); g.add(e); }
      const a = azar(33), conf = new THREE.InstancedMesh(new THREE.CircleGeometry(0.035, 7), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.4 }), 46), dum = new THREE.Object3D();
      for (let k = 0; k < 46; k++) { const t = a() * 6.283, f = Math.acos(1 - a() * 1.1); dum.position.setFromSphericalCoords(r * 0.97, f, t); dum.lookAt(0, 0, 0); dum.updateMatrix(); conf.setMatrixAt(k, dum.matrix); } g.add(conf);
      const map = lienzo(1024, 512, (c) => { c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; const f = globo.nombre.split(" "); f.forEach((t, k) => { c.font = `italic 700 ${f.length > 1 ? 165 : 190}px "Brush Script MT", "Snell Roundhand", Georgia, serif`; const y0 = 256 + (k - (f.length - 1) / 2) * 180; c.strokeStyle = "#fff"; c.lineWidth = 26; c.strokeText(t, 512, y0, 940); c.fillStyle = `#${color.clone().multiplyScalar(0.55).getHexString()}`; c.fillText(t, 512, y0, 940); }); });
      const le = new THREE.Mesh(new THREE.SphereGeometry(r * 1.005, 40, 20, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.5, 0.96), new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.35 })); g.add(le);
      const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, y - alto + 0.3, 8), this.mats.perla); palo.position.y = -(y - alto + 0.3) / 2 - r * 0.9; g.add(palo);
      const mo = new Malla(); for (const s of [-1, 1]) mo.superficie(8, 12, (u, v) => { const t = v * 6.283; return [s * (0.15 - 0.15 * Math.cos(t)) * 1.1, 0.13 * Math.sin(t), (u - 0.5) * 0.12]; }, () => [1, 1, 1]);
      const mo2 = new THREE.Mesh(mo.geometria(), new THREE.MeshPhysicalMaterial({ color, side: THREE.DoubleSide, roughness: 0.3, clearcoat: 0.3 })); mo2.position.set(0, -r - 0.04, 0.05); g.add(mo2);
      g.position.set(x, y, z); poner(g); bola.castShadow = false; le.castShadow = false;
    }
    // chocolates parados atrás, entre las flores y el papel
    const cara: Record<string, { w: number; h: number; f: number; pinta: (c: CanvasRenderingContext2D, W: number, H: number) => void; lado: string }> = {
      fe: { w: 0.95, h: 1.45, f: 0.34, lado: "#c49a2c", pinta: (c, W, H) => {
        c.fillStyle = "#d9b23e"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,246,200,.5)"; c.lineWidth = 1; for (let k = -H; k < W + H; k += 12) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + H, H); c.moveTo(k, H); c.lineTo(k + H, 0); c.stroke(); }
        for (const y of [H * 0.15, H * 0.85]) { c.fillStyle = "#5b3a12"; c.beginPath(); c.roundRect(W * 0.12, y - H * 0.09, W * 0.76, H * 0.18, 16); c.fill(); for (const x of [0.32, 0.68]) { const g = c.createRadialGradient(W * x - 8, y - 10, 3, W * x, y, H * 0.085); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.4, "#d9a92e"); g.addColorStop(1, "#7d5713"); c.fillStyle = g; c.beginPath(); c.arc(W * x, y, H * 0.08, 0, 7); c.fill(); } }
        c.fillStyle = "#fffdf6"; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.42, H * 0.18, 0, 0, 7); c.fill(); c.fillStyle = "#6a4517"; c.font = `600 ${W * 0.15}px Georgia, serif`; c.fillText("FERRERO", W / 2, H * 0.47); c.fillText("ROCHER", W / 2, H * 0.55); } },
      di: { w: 0.85, h: 1.5, f: 0.3, lado: "#8c1220", pinta: (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#c81e35"); g.addColorStop(1, "#7c0f1d"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = "#f4d9a0"; c.font = `italic 700 ${W * 0.2}px Georgia, serif`; c.fillText("Dulce", W / 2, H * 0.36); c.fillText("Ilusión", W / 2, H * 0.5); c.font = `500 ${W * 0.1}px Georgia, serif`; c.fillText("La Ibérica", W / 2, H * 0.66); } },
      vc: { w: 0.62, h: 1.1, f: 0.16, lado: "#3b1f12", pinta: (c, W, H) => this.vizzio(c, W, H) }, vg: { w: 0.8, h: 1.35, f: 0.2, lado: "#3b1f12", pinta: (c, W, H) => this.vizzio(c, W, H) },
    };
    const sitios = Rp ? [2.75, 0.8, 3.25, 2.25, 0.1] : [2.2, 1.55, 2.75, 0.9, 3.1];
    d.dulces.forEach((id, k) => {
      const a = sitios[k], g = new THREE.Group(); let alt = 1.3;
      if (id === "co") {
        const f = new THREE.Shape(); f.moveTo(0, -0.38); f.bezierCurveTo(-0.62, 0.02, -0.42, 0.46, -0.16, 0.42); f.bezierCurveTo(-0.05, 0.4, 0, 0.3, 0, 0.25); f.bezierCurveTo(0, 0.3, 0.05, 0.4, 0.16, 0.42); f.bezierCurveTo(0.42, 0.46, 0.62, 0.02, 0, -0.38);
        const h = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 20 }), new THREE.MeshPhysicalMaterial({ color: "#c20f26", metalness: 0.45, roughness: 0.25, clearcoat: 0.6, envMapIntensity: 1.6 })); g.add(h); alt = 1.15;
        const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.2, 6), this.mats.perla); palo.position.y = -0.9; g.add(palo);
      } else {
        const c = cara[id], map = lienzo(Math.round(c.w * 340), Math.round(c.h * 340), (x) => { x.textAlign = "center"; x.textBaseline = "middle"; c.pinta(x, x.canvas.width, x.canvas.height); });
        g.add(new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, c.f), [0, 1, 2, 3, 4, 5].map((q) => new THREE.MeshPhysicalMaterial({ color: q > 3 ? "#fff" : c.lado, map: q > 3 ? map : null, roughness: 0.35, clearcoat: 0.4 })))); alt = c.h / 2 + 0.4;
      }
      const x = Math.cos(a) * R * 0.74, z = -Math.sin(a) * Rz * 0.7; g.position.set(x, alto + Math.max(0, domo(x, z)) + alt - 0.12, z); g.rotation.set(-0.16, -x * 0.12, (-x / R) * -0.16); poner(g);
    });
  }
  private vizzio(c: CanvasRenderingContext2D, W: number, H: number) { c.fillStyle = "#4a2413"; c.fillRect(0, 0, W, H); c.fillStyle = "#e9c46a"; c.fillRect(0, H * 0.3, W, H * 0.2); c.fillStyle = "#4a2413"; c.font = `italic 700 ${W * 0.25}px Georgia, serif`; c.fillText("Vizzio", W / 2, H * 0.4); for (const [x, y] of [[0.3, 0.68], [0.62, 0.72], [0.45, 0.85]]) { const g = c.createRadialGradient(W * x - 6, H * y - 8, 2, W * x, H * y, W * 0.16); g.addColorStop(0, "#a8673c"); g.addColorStop(1, "#2a1208"); c.fillStyle = g; c.beginPath(); c.ellipse(W * x, H * y, W * 0.16, W * 0.12, 0.4, 0, 7); c.fill(); } }

  /** Escribe la dedicatoria del cliente en la tarjeta; el tamaño de letra se ajusta solo. */
  dedicatoria(texto: string) {
    this.mensaje = texto.trim(); if (!this.tarjeta) return;
    this.pintarTarjeta((this.tarjeta.map.image as HTMLCanvasElement).getContext("2d")!); this.tarjeta.map.needsUpdate = true; this.pedir = true;
  }
  private pintarTarjeta(c: CanvasRenderingContext2D) {
    const W = 720, H = 504, msj = this.mensaje || "Para ti"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "#fffdf9"; c.fillRect(0, 0, W, H); c.strokeStyle = "#c9a24a"; c.lineWidth = 8; c.strokeRect(24, 24, W - 48, H - 48); c.lineWidth = 2; c.strokeRect(38, 38, W - 76, H - 76);
    c.save(); c.translate(W / 2, 62); c.scale(0.95, 0.95); c.fillStyle = "#c81e35"; c.beginPath(); c.moveTo(0, 62); c.bezierCurveTo(-40, 30, -32, 0, -12, 0); c.bezierCurveTo(-4, 1, 0, 10, 0, 14); c.bezierCurveTo(0, 10, 4, 1, 12, 0); c.bezierCurveTo(32, 0, 40, 30, 0, 62); c.fill(); c.restore();
    let px = 82, filas: string[] = [];
    for (; px >= 26; px -= 4) {
      c.font = `italic 600 ${px}px Georgia, "Times New Roman", serif`; filas = [];
      for (const parrafo of msj.split("\n")) { let f = ""; for (const p of parrafo.split(/\s+/)) { const q = f ? `${f} ${p}` : p; if (f && c.measureText(q).width > W - 130) { filas.push(f); f = p; } else f = q; } filas.push(f); }
      if (filas.length * px * 1.22 <= 268 && filas.every((f) => c.measureText(f).width <= W - 120)) break;
    }
    c.fillStyle = "#015758"; filas.forEach((f, k) => c.fillText(f, W / 2, 274 + (k - (filas.length - 1) / 2) * px * 1.22, W - 110));
    c.font = "500 26px Georgia, serif"; c.fillStyle = "#8a6a25"; c.fillText("Detalles Cusco", W / 2, 440);
  }

  /** Peluche con relieve hecho a partir de la foto real. */
  private ponerPeluche(slug: string, alto: number, px: number, pz: number, turno: number) {
    const ruta = this.rutaPeluche + slug;
    const poner = (g: THREE.Group) => { g.position.set(px, alto + 0.12, pz); g.rotation.x = -0.1; this.sueltas.set("pe", { x: px, z: pz, y: alto + 0.8, en: [], grupo: g }); this.grupo.add(g); this.r.shadowMap.needsUpdate = true; this.pedir = true; };
    // ya armado: se vuelve a poner al instante, sin parpadeo
    const listo = this.armados.get(slug); if (listo) return poner(listo);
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
      const g = new THREE.Group(); [[fr, map], [tr, back]].forEach(([geo, t]) => {
        const mat = new THREE.MeshPhysicalMaterial({ map: t as THREE.Texture, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95, envMapIntensity: 0.8 });
        mat.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFn; varying vec3 vFp;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vFn = normal; vFp = position;");
          sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vFn; varying vec3 vFp;
float azarF(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float felpa(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(azarF(i), azarF(i + vec3(1,0,0)), f.x), mix(azarF(i + vec3(0,1,0)), azarF(i + vec3(1,1,0)), f.x), f.y), mix(mix(azarF(i + vec3(0,0,1)), azarF(i + vec3(1,0,1)), f.x), mix(azarF(i + vec3(0,1,1)), azarF(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
            .replace("#include <map_fragment>", `vec4 nitido = texture2D(map, vMapUv);
 float canto = 1.0 - smoothstep(0.34, 0.86, abs(normalize(vFn).z));
 vec3 tono = textureLod(map, vMapUv, 5.0).rgb;
 float pelo = felpa(vFp * vec3(34.0, 20.0, 34.0)) * 0.6 + felpa(vFp * 75.0) * 0.4;
 diffuseColor *= vec4(mix(nitido.rgb, tono, canto * 0.92) * mix(1.0, 0.8 + 0.34 * pelo, 0.35 + 0.65 * canto), nitido.a);`);
        };
        const o = new THREE.Mesh(geo as THREE.BufferGeometry, mat); o.castShadow = o.receiveShadow = true; g.add(o); });
this.armados.set(slug, g); poner(g);
    }).catch(() => undefined);
  }
}
